import { getBibtexContent } from './content';
import { parseBibTeX } from './bibtexParser';
import { PublicationPageConfig, ServiceMetric } from '@/types/page';
import { Publication } from '@/types/publication';

/**
 * Loads primary and optional co-authored BibTeX datasets declared by a publication page config.
 */
export function loadPublicationPageDatasets(
  pubConfig: PublicationPageConfig,
  locale?: string,
): {
  publications: Publication[];
  coauthoredPublications: Publication[];
} {
  const bibtex = getBibtexContent(pubConfig.source, locale);
  const coauthoredBibtex = pubConfig.coauthored_source
    ? getBibtexContent(pubConfig.coauthored_source, locale)
    : '';

  return {
    publications: parseBibTeX(bibtex, locale),
    coauthoredPublications: coauthoredBibtex ? parseBibTeX(coauthoredBibtex, locale) : [],
  };
}

/**
 * Resolves dynamic profile metrics backed by local BibTeX files while leaving manual metrics untouched.
 */
export function resolveDynamicProfileMetrics(
  metrics: ServiceMetric[] | undefined,
  locale?: string,
): ServiceMetric[] | undefined {
  if (!metrics || metrics.length === 0) {
    return metrics;
  }

  const hasAutoMetric = metrics.some((metric) => metric.auto_source === 'first_author_count');
  if (!hasAutoMetric) {
    return metrics;
  }

  const firstAuthorCount = parseBibTeX(getBibtexContent('publications.bib', locale), locale).length;
  return metrics.map((metric) =>
    metric.auto_source === 'first_author_count'
      ? { ...metric, value: String(firstAuthorCount) }
      : metric,
  );
}
