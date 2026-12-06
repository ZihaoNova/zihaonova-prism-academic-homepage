/**
 * @typedef {Object} ProfilePersonalNote
 * @property {string} symbol
 * @property {string} trigger_label
 * @property {string} badge
 * @property {string} quote
 * @property {string[]} tags
 */

/**
 * Normalize optional `[profile.personal_note]` TOML data into a render-safe object.
 * Returns `null` when absent or missing any required text field.
 *
 * @param {unknown} raw
 * @returns {ProfilePersonalNote | null}
 */
export function normalizePersonalNote(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const record = /** @type {Record<string, unknown>} */ (raw);
  const trigger_label = typeof record.trigger_label === 'string' ? record.trigger_label.trim() : '';
  const badge = typeof record.badge === 'string' ? record.badge.trim() : '';
  const quote = typeof record.quote === 'string' ? record.quote.trim() : '';

  if (!trigger_label || !badge || !quote) {
    return null;
  }

  const rawSymbol = typeof record.symbol === 'string' ? record.symbol.trim() : '';
  const symbol = rawSymbol || '♑';

  const tags = Array.isArray(record.tags)
    ? record.tags
        .filter((item) => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  return {
    symbol,
    trigger_label,
    badge,
    quote,
    tags,
  };
}
