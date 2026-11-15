'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpenCheck,
    Cpu,
    ExternalLink,
    FileText,
    GraduationCap,
    ShieldCheck,
} from 'lucide-react';
import {
    AcademicRolesSection,
    ReviewServiceSection,
    ServiceJournal,
    ServiceMetric,
    ServicesPageConfig,
    ServiceWorkflowsSection,
} from '@/types/page';
import { useMessages } from '@/lib/i18n/useMessages';

/**
 * Top snapshot bar summarizing verified academic service, research tooling, and IP credentials.
 */
function MetricsStrip({ metrics, embedded }: { metrics: ServiceMetric[]; embedded: boolean }) {
    if (metrics.length === 0) {
        return null;
    }

    return (
        <div className={`grid grid-cols-2 ${embedded ? 'sm:grid-cols-2' : 'lg:grid-cols-4'} gap-3 mb-8`}>
            {metrics.map((metric) => {
                const body = (
                    <div className="h-full rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-3.5 py-2.5 transition-all duration-200 hover:border-accent/50 hover:shadow-sm flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                            <span className="font-serif text-lg sm:text-xl font-bold text-primary tabular-nums leading-tight">
                                {metric.value}
                            </span>
                            {metric.url && (
                                <ExternalLink className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                            )}
                        </div>
                        <div className="mt-1.5">
                            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-500 leading-snug">
                                {metric.label}
                            </p>
                            {metric.hint && (
                                <p className="text-[11px] font-medium text-accent mt-0.5 tabular-nums">
                                    {metric.hint}
                                </p>
                            )}
                        </div>
                    </div>
                );

                if (metric.url) {
                    return (
                        <a
                            key={metric.label}
                            href={metric.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                            {body}
                        </a>
                    );
                }

                return <div key={metric.label}>{body}</div>;
            })}
        </div>
    );
}

/**
 * Single SCI journal review tile styled compactly in academic bibliography typography with indexing and review-count badges.
 */
function JournalTile({ journal }: { journal: ServiceJournal }) {
    return (
        <div className="rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 border-l-2 border-l-accent/80 p-3.5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-2.5">
            <div>
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif italic font-semibold text-sm text-primary leading-snug">
                        {journal.name}
                    </h3>
                    {journal.short_name && (
                        <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-300/70 dark:border-slate-700">
                            {journal.short_name}
                        </span>
                    )}
                </div>
                {journal.field && (
                    <p className="text-xs text-neutral-600 dark:text-neutral-500 mt-1 leading-snug">
                        {journal.field}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {journal.indexing && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800/60">
                        {journal.indexing}
                    </span>
                )}
                {journal.publisher && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-700">
                        {journal.publisher}
                    </span>
                )}
                {journal.reviews && (
                    <span className="ml-auto inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-accent/10 text-accent border border-accent/25 tabular-nums">
                        {journal.reviews}
                    </span>
                )}
            </div>
        </div>
    );
}

/**
 * Selects balanced column density (4-col for 4/8 items, 3-col default) so cards maintain compact dimensions.
 */
function journalGridClass(count: number, embedded: boolean): string {
    if (embedded) {
        return count === 2 || count === 4 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';
    }
    if (count === 4 || count === 8) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

/**
 * Peer review section featuring domain filter tabs, active review tenure, ORCID verification link,
 * and a structured matrix of reviewed SCI journals.
 */
function JournalMatrixSection({
    section,
    allLabel,
    embedded,
}: {
    section: ReviewServiceSection;
    allLabel: string;
    embedded: boolean;
}) {
    const [activeCategory, setActiveCategory] = useState<string>('all');

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        for (const journal of section.journals) {
            counts.set(journal.category, (counts.get(journal.category) || 0) + 1);
        }
        return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
    }, [section.journals]);

    const visibleJournals = useMemo(() => {
        if (activeCategory === 'all') {
            return section.journals;
        }
        return section.journals.filter((j) => j.category === activeCategory);
    }, [activeCategory, section.journals]);

    return (
        <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
        >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="flex items-center gap-3 text-2xl font-serif font-bold text-primary">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <BookOpenCheck className="h-5 w-5" />
                    </span>
                    {section.title}
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                    {section.date && (
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-300/70 dark:border-slate-700 px-2.5 py-1 rounded-md tabular-nums">
                            {section.date}
                        </span>
                    )}
                    {section.verify_url && section.verify_label && (
                        <a
                            href={section.verify_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-accent/10 text-accent border border-accent/25 hover:bg-accent hover:text-white transition-colors duration-200"
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>{section.verify_label}</span>
                            <ExternalLink className="h-3 w-3" />
                        </a>
                    )}
                </div>
            </div>

            {section.summary && (
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-500 leading-relaxed mb-4">
                    {section.summary}
                </p>
            )}

            {categories.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 mb-5">
                    <button
                        type="button"
                        onClick={() => setActiveCategory('all')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 border ${
                            activeCategory === 'all'
                                ? 'bg-accent text-white border-accent'
                                : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-500 border-neutral-200 dark:border-neutral-800 hover:border-accent/50'
                        }`}
                    >
                        {allLabel} ({section.journals.length})
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.label}
                            type="button"
                            onClick={() => setActiveCategory(cat.label)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 border ${
                                activeCategory === cat.label
                                    ? 'bg-accent text-white border-accent'
                                    : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-500 border-neutral-200 dark:border-neutral-800 hover:border-accent/50'
                            }`}
                        >
                            {cat.label} ({cat.count})
                        </button>
                    ))}
                </div>
            )}

            <div className={`grid ${journalGridClass(visibleJournals.length, embedded)} gap-3`}>
                {visibleJournals.map((journal) => (
                    <JournalTile key={journal.name} journal={journal} />
                ))}
            </div>
        </motion.section>
    );
}

/**
 * Academic roles, faculty service, and scholarly collaboration section.
 */
function AcademicRolesSectionView({
    section,
    embedded,
}: {
    section: AcademicRolesSection;
    embedded: boolean;
}) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
        >
            <h2 className="flex items-center gap-3 text-2xl font-serif font-bold text-primary mb-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <GraduationCap className="h-5 w-5" />
                </span>
                {section.title}
            </h2>

            <div className={`grid grid-cols-1 ${embedded ? '' : 'md:grid-cols-2'} gap-4`}>
                {section.items.map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                    >
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                {item.role_type && (
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                                        {item.role_type}
                                    </span>
                                )}
                                {item.date && (
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-300/70 dark:border-slate-700 px-2 py-0.5 rounded tabular-nums">
                                        {item.date}
                                    </span>
                                )}
                            </div>
                            <h3 className="text-lg font-serif font-semibold text-primary leading-snug">
                                {item.title}
                            </h3>
                            {item.subtitle && (
                                <p className="text-sm font-medium text-accent mt-1">{item.subtitle}</p>
                            )}
                            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                                {item.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/60 px-2 py-0.5 rounded border border-slate-200/80 dark:border-slate-700/70"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </motion.section>
    );
}

/**
 * Reproducible research workflows section anchored to published papers, software copyrights, and patents.
 */
function WorkflowsSectionView({
    section,
    embedded,
}: {
    section: ServiceWorkflowsSection;
    embedded: boolean;
}) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
        >
            <h2 className="flex items-center gap-3 text-2xl font-serif font-bold text-primary mb-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Cpu className="h-5 w-5" />
                </span>
                {section.title}
            </h2>

            <div className={`grid grid-cols-1 ${embedded ? '' : 'md:grid-cols-2'} gap-4`}>
                {section.items.map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                    >
                        <div>
                            {item.category && (
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-accent mb-1.5">
                                    {item.category}
                                </p>
                            )}
                            <h3 className="text-lg font-serif font-semibold text-primary leading-snug">
                                {item.title}
                            </h3>
                            {item.subtitle && (
                                <p className="text-sm font-medium text-accent mt-1">{item.subtitle}</p>
                            )}
                            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                {item.description}
                            </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
                            {(item.provenance || (item.link_url && item.link_label)) && (
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    {item.provenance && (
                                        <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-500 font-medium">
                                            <FileText className="h-3.5 w-3.5 text-accent shrink-0" />
                                            <span>{item.provenance}</span>
                                        </span>
                                    )}
                                    {item.link_url && item.link_label && (
                                        <a
                                            href={item.link_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-accent hover:underline shrink-0"
                                        >
                                            <span>{item.link_label}</span>
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            )}

                            {item.tags && item.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {item.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/60 px-2 py-0.5 rounded border border-slate-200/80 dark:border-slate-700/70"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </motion.section>
    );
}

/**
 * Dedicated Academic Services & Reproducible Research Workflows page.
 */
export default function ServicesPage({
    config,
    embedded = false,
}: {
    config: ServicesPageConfig;
    embedded?: boolean;
}) {
    const messages = useMessages();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
        >
            <div className={embedded ? 'mb-6' : 'mb-8'}>
                <h1 className={`${embedded ? 'text-2xl' : 'text-4xl'} font-serif font-bold text-primary mb-3`}>
                    {config.title}
                </h1>
                {config.description && (
                    <p className={`${embedded ? 'text-base' : 'text-lg'} text-neutral-600 dark:text-neutral-500 max-w-2xl leading-relaxed`}>
                        {config.description}
                    </p>
                )}
            </div>

            {config.metrics && config.metrics.length > 0 && (
                <MetricsStrip metrics={config.metrics} embedded={embedded} />
            )}

            <div className={embedded ? 'space-y-8' : 'space-y-12'}>
                {config.review_service && config.review_service.journals.length > 0 && (
                    <JournalMatrixSection
                        section={config.review_service}
                        allLabel={messages.common.all}
                        embedded={embedded}
                    />
                )}

                {config.academic_roles && config.academic_roles.items.length > 0 && (
                    <AcademicRolesSectionView
                        section={config.academic_roles}
                        embedded={embedded}
                    />
                )}

                {config.workflows && config.workflows.items.length > 0 && (
                    <WorkflowsSectionView
                        section={config.workflows}
                        embedded={embedded}
                    />
                )}
            </div>
        </motion.div>
    );
}
