'use client';

import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import FeaturedProjects from '@/components/home/FeaturedProjects';
import SelectedPublications from '@/components/home/SelectedPublications';
import News, { NewsItem } from '@/components/home/News';
import PublicationsList from '@/components/publications/PublicationsList';
import TextPage from '@/components/pages/TextPage';
import CardPage from '@/components/pages/CardPage';
import ProjectsPage from '@/components/pages/ProjectsPage';
import ServicesPage from '@/components/pages/ServicesPage';
import ResearchPage from '@/components/pages/ResearchPage';
import type { SiteConfig } from '@/lib/config';
import { Publication } from '@/types/publication';
import { CardPageConfig, ProfilePersonalNote, ProjectItem, ProjectsPageConfig, PublicationPageConfig, ResearchPageConfig, ServiceMetric, ServicesPageConfig, TextPageConfig } from '@/types/page';
import { useLocaleStore } from '@/lib/stores/localeStore';

interface SectionConfig {
  id: string;
  type: 'markdown' | 'publications' | 'list' | 'projects' | 'research';
  title?: string;
  source?: string;
  filter?: string;
  limit?: number;
  content?: string;
  publications?: Publication[];
  projects?: ProjectItem[];
  viewAllHref?: string;
  items?: NewsItem[];
}

type PageData =
  | { type: 'about'; id: string; sections: SectionConfig[] }
  | { type: 'publication'; id: string; config: PublicationPageConfig; publications: Publication[]; coauthoredPublications?: Publication[] }
  | { type: 'text'; id: string; config: TextPageConfig; content: string }
  | { type: 'card'; id: string; config: CardPageConfig }
  | { type: 'projects'; id: string; config: ProjectsPageConfig }
  | { type: 'services'; id: string; config: ServicesPageConfig }
  | { type: 'research'; id: string; config: ResearchPageConfig };

export interface HomePageLocaleData {
  author: SiteConfig['author'];
  social: SiteConfig['social'];
  features: SiteConfig['features'];
  enableOnePageMode?: boolean;
  researchInterests?: string[];
  profileMetrics?: ServiceMetric[];
  personalNote?: ProfilePersonalNote | null;
  pagesToShow: PageData[];
}

interface HomePageClientProps {
  dataByLocale: Record<string, HomePageLocaleData>;
  defaultLocale: string;
}

export default function HomePageClient({ dataByLocale, defaultLocale }: HomePageClientProps) {
  const locale = useLocaleStore((state) => state.locale);
  const fallback = dataByLocale[defaultLocale] || Object.values(dataByLocale)[0];
  const data = dataByLocale[locale] || fallback;

  if (!data) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-background min-h-screen">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <Profile
            author={data.author}
            social={data.social}
            features={data.features}
            researchInterests={data.researchInterests}
            profileMetrics={data.profileMetrics}
            personalNote={data.personalNote}
          />
        </div>

        <div className="lg:col-span-2 space-y-8">
          {data.pagesToShow.map((page) => (
            <section key={page.id} id={page.id} className="scroll-mt-24 space-y-8">
              {page.type === 'about' && page.sections.map((section: SectionConfig) => {
                switch (section.type) {
                  case 'markdown':
                    return (
                      <About
                        key={section.id}
                        content={section.content || ''}
                        title={section.title}
                      />
                    );
                  case 'publications':
                    return (
                      <SelectedPublications
                        key={section.id}
                        publications={section.publications || []}
                        title={section.title}
                        enableOnePageMode={data.enableOnePageMode}
                      />
                    );
                  case 'projects':
                    return (
                      <FeaturedProjects
                        key={section.id}
                        projects={section.projects || []}
                        title={section.title}
                        viewAllHref={section.viewAllHref}
                        enableOnePageMode={data.enableOnePageMode}
                      />
                    );
                  case 'research':
                    return (
                      <FeaturedProjects
                        key={section.id}
                        projects={
                          data.enableOnePageMode
                            ? (section.projects || []).map((project) => ({ ...project, href: '/#research' }))
                            : (section.projects || [])
                        }
                        title={section.title}
                        viewAllHref={data.enableOnePageMode ? '/#research' : (section.viewAllHref || '/research')}
                        enableOnePageMode={data.enableOnePageMode}
                      />
                    );
                  case 'list':
                    return (
                      <News
                        key={section.id}
                        items={section.items || []}
                        title={section.title}
                      />
                    );
                  default:
                    return null;
                }
              })}
              {page.type === 'publication' && (
                <PublicationsList
                  config={page.config}
                  publications={page.publications}
                  coauthoredPublications={page.coauthoredPublications}
                  embedded={true}
                />
              )}
              {page.type === 'text' && (
                <TextPage
                  config={page.config}
                  content={page.content}
                  embedded={true}
                />
              )}
              {page.type === 'card' && (
                <CardPage
                  config={page.config}
                  embedded={true}
                />
              )}
              {page.type === 'projects' && (
                <ProjectsPage
                  config={page.config}
                  embedded={true}
                />
              )}
              {page.type === 'services' && (
                <ServicesPage
                  config={page.config}
                  embedded={true}
                />
              )}
              {page.type === 'research' && (
                <ResearchPage
                  config={page.config}
                  embedded={true}
                />
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
