from pathlib import Path
import shutil
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
ORIGINALS_DIR = ROOT / "assets" / "originals"

TARGET_DIRS = [PUBLIC_DIR / "research", PUBLIC_DIR / "papers"]
RASTER_EXTS = {".png", ".jpg", ".jpeg"}
MAX_DIM = 1800
WEBP_QUALITY = 85


def archive_unused_bio() -> None:
    bio = PUBLIC_DIR / "bio.jpg"
    if bio.exists():
        dest = ORIGINALS_DIR / "bio.jpg"
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(bio, dest)
        assert dest.stat().st_size == bio.stat().st_size
        bio.unlink()
        print(f"Archived unused bio.jpg -> {dest.relative_to(ROOT)}")


def convert_directory(target_dir: Path) -> tuple[int, int, int]:
    count = 0
    before_bytes = 0
    after_bytes = 0

    for src in sorted(target_dir.rglob("*")):
        if not src.is_file() or src.suffix.lower() not in RASTER_EXTS:
            continue

        rel = src.relative_to(PUBLIC_DIR)
        archive_dest = ORIGINALS_DIR / rel
        archive_dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, archive_dest)
        orig_size = src.stat().st_size
        assert archive_dest.stat().st_size == orig_size

        webp_dest = src.with_suffix(".webp")
        with Image.open(src) as img:
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGBA" if "transparency" in img.info else "RGB")
            w, h = img.size
            if max(w, h) > MAX_DIM:
                scale = MAX_DIM / max(w, h)
                img = img.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
            img.save(webp_dest, format="WEBP", quality=WEBP_QUALITY, method=6)

        new_size = webp_dest.stat().st_size
        src.unlink()

        count += 1
        before_bytes += orig_size
        after_bytes += new_size
        ratio = (1 - new_size / orig_size) * 100
        print(f"{rel} -> {webp_dest.relative_to(PUBLIC_DIR)}: {orig_size/1024:.1f} KB -> {new_size/1024:.1f} KB (-{ratio:.1f}%)")

    return count, before_bytes, after_bytes


def main() -> None:
    archive_unused_bio()
    total_count = 0
    total_before = 0
    total_after = 0

    for directory in TARGET_DIRS:
        if directory.exists():
            c, b, a = convert_directory(directory)
            total_count += c
            total_before += b
            total_after += a

    savings = (1 - total_after / total_before) * 100 if total_before else 0.0
    print(
        f"\nConverted {total_count} images: {total_before/1024/1024:.2f} MB -> "
        f"{total_after/1024/1024:.2f} MB (-{savings:.1f}%)"
    )


if __name__ == "__main__":
    main()
