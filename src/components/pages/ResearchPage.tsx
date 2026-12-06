'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { ArrowRight, ExternalLink, X, ZoomIn } from 'lucide-react';
import {
    ResearchPageConfig,
    ResearchPillarItem,
    ResearchPipelineStep,
} from '@/types/page';
import { withBasePath } from '@/lib/sitePath.mjs';
import { useLocaleStore } from '@/lib/stores/localeStore';

function PipelineBanner({
    title,
    steps,
}: {
    title?: string;
    steps: ResearchPipelineStep[];
}) {
    if (!steps || steps.length === 0) return null;

    return (
        <div className="mb-12 rounded-xl bg-neutral-100/70 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-neutral-800 p-5 sm:p-6">
            {title && (
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-4">
                    {title}
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                {steps.map((step) => (
                    <div key={step.step} className="relative flex items-stretch">
                        <a
                            href={`#${step.target_id}`}
                            className="group w-full rounded-lg bg-white dark:bg-neutral-800/90 border border-neutral-200/80 dark:border-neutral-700/60 p-4 hover:border-accent/60 hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <span className="text-xs font-semibold text-accent">
                                        {step.step} · {step.phase}
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5 text-neutral-400 group-hover:text-accent group-hover:translate-x-0.5 transition-all duration-200" />
                                </div>
                                <h3 className="text-sm sm:text-base font-bold text-primary leading-snug mb-2">
                                    {step.title}
                                </h3>
                            </div>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed pt-2 border-t border-neutral-100 dark:border-neutral-700/50">
                                {step.methods}
                            </p>
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
}

function PillarSection({
    pillar,
    index,
    isZh,
    onOpenImage,
}: {
    pillar: ResearchPillarItem;
    index: number;
    isZh: boolean;
    onOpenImage: (src: string, title: string) => void;
}) {
    const isReversed = index % 2 === 1;

    return (
        <motion.section
            id={pillar.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 * index }}
            className="scroll-mt-24 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5 sm:p-7 shadow-xs"
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                {/* Visual Figure Column */}
                <div
                    className={`lg:col-span-5 ${
                        isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                >
                    <button
                        type="button"
                        onClick={() => onOpenImage(pillar.image, pillar.title)}
                        className="group relative block w-full overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/70 dark:border-neutral-700/60 focus:outline-none"
                    >
                        <div className="relative aspect-4/3 w-full">
                            <Image
                                src={withBasePath(pillar.image)}
                                alt={pillar.title}
                                fill
                                className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                                sizes="(max-width: 1024px) 100vw, 420px"
                            />
                        </div>
                        <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-neutral-900/75 text-white px-2 py-1 text-[11px] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <ZoomIn className="h-3 w-3" />
                            <span>{isZh ? '点击放大' : 'Zoom'}</span>
                        </div>
                    </button>
                    {pillar.caption && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2.5 text-center leading-relaxed">
                            {pillar.caption}
                        </p>
                    )}
                </div>

                {/* Detailed Content Column */}
                <div
                    className={`lg:col-span-7 ${
                        isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-accent/15 text-accent">
                            {pillar.step} · {pillar.phase}
                        </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-primary leading-snug mb-1.5">
                        {pillar.title}
                    </h2>

                    <p className="text-sm font-medium text-accent mb-3.5">
                        {pillar.subtitle}
                    </p>

                    <p className="text-sm sm:text-base text-neutral-700 dark:text-slate-300 leading-relaxed mb-4">
                        {pillar.overview}
                    </p>

                    {pillar.highlights && pillar.highlights.length > 0 && (
                        <ul className="space-y-1.5 mb-5 text-sm text-neutral-600 dark:text-slate-400">
                            {pillar.highlights.map((point, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                                    <span className="leading-relaxed">{point}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {pillar.papers && pillar.papers.length > 0 && (
                        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                            <div className="text-xs font-semibold text-neutral-500 dark:text-slate-400 mb-2.5">
                                {isZh ? '该方向代表性论文' : 'Representative Publications'}
                            </div>
                            <div className="space-y-2">
                                {pillar.papers.map((paper, i) => (
                                    <a
                                        key={i}
                                        href={paper.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex items-baseline gap-2.5 text-xs sm:text-sm text-neutral-700 dark:text-slate-300 hover:text-accent transition-colors duration-200"
                                    >
                                        <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-slate-300 border border-neutral-200/80 dark:border-neutral-700/60 tabular-nums">
                                            {paper.venue}
                                        </span>
                                        <span className="flex-1 leading-snug group-hover:underline">
                                            {paper.title}
                                        </span>
                                        <ExternalLink className="h-3 w-3 shrink-0 text-neutral-400 group-hover:text-accent translate-y-0.5" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.section>
    );
}

export default function ResearchPage({
    config,
    embedded = false,
}: {
    config: ResearchPageConfig;
    embedded?: boolean;
}) {
    const locale = useLocaleStore((state) => state.locale);
    const isZh = locale.startsWith('zh');
    const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <div className={embedded ? 'mb-6' : 'mb-8'}>
                <h1
                    className={`${
                        embedded ? 'text-2xl' : 'text-3xl sm:text-4xl'
                    } font-serif font-bold tracking-tight text-primary mb-3`}
                >
                    {config.title}
                </h1>
                {config.description && (
                    <p
                        className={`${
                            embedded ? 'text-base' : 'text-lg'
                        } text-neutral-600 dark:text-slate-400 max-w-2xl leading-relaxed`}
                    >
                        {config.description}
                    </p>
                )}
            </div>

            {config.pipeline && config.pipeline.length > 0 && (
                <PipelineBanner
                    title={config.framework_title}
                    steps={config.pipeline}
                />
            )}

            <div className="space-y-8">
                {config.pillars.map((pillar, index) => (
                    <PillarSection
                        key={pillar.id}
                        pillar={pillar}
                        index={index}
                        isZh={isZh}
                        onOpenImage={(src, title) => setLightbox({ src, title })}
                    />
                ))}
            </div>

            {/* Image Lightbox Modal */}
            <AnimatePresence>
                {lightbox && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
                        onClick={() => setLightbox(null)}
                    >
                        <div
                            className="relative max-w-5xl w-full bg-white dark:bg-neutral-900 rounded-2xl p-3 sm:p-5 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-neutral-200 dark:border-neutral-800">
                                <h3 className="text-sm sm:text-base font-semibold text-primary">
                                    {lightbox.title}
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setLightbox(null)}
                                    className="p-1.5 rounded-lg text-neutral-500 hover:text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                                    aria-label="Close"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="relative w-full h-[65vh] sm:h-[75vh]">
                                <Image
                                    src={withBasePath(lightbox.src)}
                                    alt={lightbox.title}
                                    fill
                                    className="object-contain"
                                    sizes="100vw"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
