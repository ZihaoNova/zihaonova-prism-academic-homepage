'use client';

import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import ProjectsPage from '@/components/pages/ProjectsPage';
import ServicesPage from '@/components/pages/ServicesPage';
import ResearchPage from '@/components/pages/ResearchPage';
import { Publication } from '@/types/publication';
import {
  PublicationPageConfig,
  TextPageConfig,
  CardPageConfig,
  ProjectsPageConfig,
  ServicesPageConfig,
  ResearchPageConfig,
} from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

export type DynamicPageLocaleData =
  | { type: 'publication'; config: PublicationPageConfig; publications: Publication[]; coauthoredPublications?: Publication[] }
  | { type: 'text'; config: TextPageConfig; content: string }
  | { type: 'card'; config: CardPageConfig }
  | { type: 'projects'; config: ProjectsPageConfig }
  | { type: 'services'; config: ServicesPageConfig }
  | { type: 'research'; config: ResearchPageConfig };

interface DynamicPageClientProps {
  dataByLocale: Record<string, DynamicPageLocaleData>;
  defaultLocale: string;
}

export default function DynamicPageClient({ dataByLocale, defaultLocale }: DynamicPageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const pageData = dataByLocale[locale] || fallback;

  if (!pageData) {
    return null;
  }

  const containerWidth =
    pageData.type === 'research' || pageData.type === 'projects'
      ? 'max-w-6xl'
      : 'max-w-5xl';

  return (
    <div className={`${containerWidth} mx-auto px-4 sm:px-6 lg:px-8 py-12 print:py-0 print:px-0 print:max-w-none`}>
      {pageData.type === 'publication' && (
        <PublicationsList
          config={pageData.config}
          publications={pageData.publications}
          coauthoredPublications={pageData.coauthoredPublications}
        />
      )}
      {pageData.type === 'text' && (
        <TextPage config={pageData.config} content={pageData.content} />
      )}
      {pageData.type === 'card' && (
        <CardPage config={pageData.config} />
      )}
      {pageData.type === 'projects' && (
        <ProjectsPage config={pageData.config} />
      )}
      {pageData.type === 'services' && (
        <ServicesPage config={pageData.config} />
      )}
      {pageData.type === 'research' && (
        <ResearchPage config={pageData.config} />
      )}
    </div>
  );
}
