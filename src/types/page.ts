export interface BasePageConfig {
    type: 'about' | 'publication' | 'card' | 'text' | 'projects' | 'services' | 'research';
    title: string;
    description?: string;
}

export interface PatentItem {
    id: string;
    title: string;
    inventors: string[];
    patent_number: string;
    publication_number?: string;
    certificate_number?: string;
    patentee?: string;
    application_date?: string;
    grant_date: string;
    status?: string;
    summary?: string;
    url?: string;
    tags?: string[];
}

export interface SoftwareItem {
    id: string;
    title: string;
    developers?: string[];
    registration_number?: string;
    date?: string;
    status?: string;
    count?: number;
    summary?: string;
    url?: string;
    tags?: string[];
}

export interface PublicationPageConfig extends BasePageConfig {
    type: 'publication';
    source: string;
    coauthored_source?: string;
    patents_title?: string;
    patents?: PatentItem[];
    software_title?: string;
    software?: SoftwareItem[];
}

export interface TextPageConfig extends BasePageConfig {
    type: 'text';
    source: string;
}

export interface CardItem {
    title: string;
    subtitle?: string;
    date?: string;
    content?: string;
    tags?: string[];
    link?: string;
    image?: string;
    location?: string;
}

export interface CardSection {
    title: string;
    icon?: string;
    columns?: 1 | 2;
    items: CardItem[];
}

export interface CardPageConfig extends BasePageConfig {
    type: 'card';
    layout?: 'grid' | 'timeline';
    pdf_url?: string;
    items?: CardItem[];
    sections?: CardSection[];
}

export interface ProjectLink {
    label: string;
    url: string;
    kind?: 'paper' | 'code' | 'demo' | 'website' | 'patent';
}

export interface ProjectItem {
    id: string;
    title: string;
    category: string;
    category_label?: string;
    subtitle?: string;
    summary: string;
    description?: string;
    image?: string;
    date?: string;
    status?: string;
    role?: string;
    funding?: string;
    code_id?: string;
    featured?: boolean;
    home_featured?: boolean;
    href?: string;
    tags?: string[];
    links?: ProjectLink[];
}

export interface ProjectCategory {
    id: string;
    label: string;
}

export interface ProjectsPageConfig extends BasePageConfig {
    type: 'projects';
    categories?: ProjectCategory[];
    items: ProjectItem[];
}

export interface ServiceMetric {
    value: string;
    label: string;
    hint?: string;
    url?: string;
    auto_source?: 'first_author_count';
}

export interface ProfilePersonalNote {
    symbol: string;
    trigger_label: string;
    badge: string;
    quote: string;
    footnote?: string;
}

export interface ServiceJournal {
    name: string;
    short_name?: string;
    category: string;
    field?: string;
    indexing?: string;
    publisher?: string;
    reviews?: string;
    role?: string;
}

export interface ReviewServiceSection {
    title: string;
    role?: string;
    date?: string;
    summary?: string;
    verify_label?: string;
    verify_url?: string;
    journals: ServiceJournal[];
}

export interface AcademicRoleItem {
    title: string;
    role_type?: string;
    subtitle?: string;
    date?: string;
    description: string;
    tags?: string[];
}

export interface AcademicRolesSection {
    title: string;
    items: AcademicRoleItem[];
}

export interface ServiceWorkflowItem {
    title: string;
    category?: string;
    subtitle?: string;
    description: string;
    provenance?: string;
    link_label?: string;
    link_url?: string;
    tags?: string[];
}

export interface ServiceWorkflowsSection {
    title: string;
    items: ServiceWorkflowItem[];
}

export interface ServicesPageConfig extends BasePageConfig {
    type: 'services';
    metrics?: ServiceMetric[];
    review_service?: ReviewServiceSection;
    academic_roles?: AcademicRolesSection;
    workflows?: ServiceWorkflowsSection;
}

export interface ResearchPipelineStep {
    step: string;
    phase: string;
    title: string;
    methods: string;
    target_id: string;
}

export interface ResearchPaperRef {
    venue: string;
    title: string;
    url: string;
}

export interface ResearchPillarItem {
    id: string;
    step: string;
    phase: string;
    title: string;
    subtitle: string;
    image: string;
    caption?: string;
    overview: string;
    highlights?: string[];
    tags?: string[];
    papers?: ResearchPaperRef[];
}

export interface ResearchPageConfig extends BasePageConfig {
    type: 'research';
    framework_title?: string;
    pipeline?: ResearchPipelineStep[];
    pillars: ResearchPillarItem[];
}
