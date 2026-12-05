'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    CalendarIcon,
    BookOpenIcon,
    ClipboardDocumentIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';
import { Publication } from '@/types/publication';
import { PublicationPageConfig } from '@/types/page';
import { cn } from '@/lib/utils';
import { withBasePath } from '@/lib/sitePath.mjs';
import { useMessages } from '@/lib/i18n/useMessages';
import FormattedBibTeXText from './FormattedBibTeXText';
import PublicationImageCarousel from './PublicationImageCarousel';
import PublicationMetricBadges from './PublicationMetricBadges';

const HIGHLIGHTED_NAMES = new Set(['Zihao Huang', '黄子豪']);

function HighlightedPeopleList({ names, className }: { names: string[]; className: string }) {
    return (
        <p className={className}>
            {names.map((person, idx) => (
                <span key={`${person}-${idx}`}>
                    <span className={HIGHLIGHTED_NAMES.has(person.trim()) ? 'font-semibold text-accent' : ''}>
                        {person}
                    </span>
                    {idx < names.length - 1 && ', '}
                </span>
            ))}
        </p>
    );
}

interface PublicationsListProps {
    config: PublicationPageConfig;
    publications: Publication[];
    embedded?: boolean;
}

export default function PublicationsList({ config, publications, embedded = false }: PublicationsListProps) {
    const messages = useMessages();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
    const [selectedType, setSelectedType] = useState<string | 'all'>('all');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedBibtexId, setExpandedBibtexId] = useState<string | null>(null);
    const [expandedAbstractId, setExpandedAbstractId] = useState<string | null>(null);
    const [activeSection, setActiveSection] = useState<'all' | 'papers' | 'patents' | 'software'>('all');

    const patents = useMemo(() => config.patents ?? [], [config.patents]);
    const software = useMemo(() => config.software ?? [], [config.software]);
    const hasPatents = patents.length > 0;
    const hasSoftware = software.length > 0;
    const showSectionTabs = hasPatents || hasSoftware;

    const sectionTabs = useMemo(() => {
        if (!showSectionTabs) return [];
        const papersCount = publications.length;
        const patentsCount = patents.length;
        const softwareCount = software.reduce((sum, item) => sum + (item.count ?? 1), 0);
        const totalCount = papersCount + patentsCount + softwareCount;

        const tabs: Array<{ id: 'all' | 'papers' | 'patents' | 'software'; label: string; count: number }> = [
            { id: 'all', label: messages.common.all, count: totalCount },
            { id: 'papers', label: messages.publications.papersTab, count: papersCount },
        ];
        if (hasPatents) {
            tabs.push({ id: 'patents', label: config.patents_title || messages.publications.patentsTab, count: patentsCount });
        }
        if (hasSoftware) {
            tabs.push({ id: 'software', label: config.software_title || messages.publications.softwareTab, count: softwareCount });
        }
        return tabs;
    }, [showSectionTabs, publications.length, patents.length, software, hasPatents, hasSoftware, messages.common.all, messages.publications.papersTab, messages.publications.patentsTab, messages.publications.softwareTab, config.patents_title, config.software_title]);

    useEffect(() => {
        const handleHashChange = () => {
            if (window.location.hash === '#patents' || window.location.hash === '#software') {
                setActiveSection('all');
            }
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    // Extract unique years and types for filters
    const years = useMemo(() => {
        const uniqueYears = Array.from(new Set(publications.map(p => p.year)));
        return uniqueYears.sort((a, b) => b - a);
    }, [publications]);

    const types = useMemo(() => {
        const uniqueTypes = Array.from(new Set(publications.map(p => p.type)));
        return uniqueTypes.sort();
    }, [publications]);

    // Filter publications
    const filteredPublications = useMemo(() => {
        return publications.filter(pub => {
            const matchesSearch =
                pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                pub.authors.some(author => author.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                pub.journal?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                pub.conference?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesYear = selectedYear === 'all' || pub.year === selectedYear;
            const matchesType = selectedType === 'all' || pub.type === selectedType;

            return matchesSearch && matchesYear && matchesType;
        });
    }, [publications, searchQuery, selectedYear, selectedType]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={showSectionTabs ? 'mb-6' : 'mb-8'}>
                <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
                {config.description && (
                    <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl`}>
                        {config.description}
                    </p>
                )}
            </div>

            {showSectionTabs && (
                <div className="flex flex-wrap items-center gap-2 mb-8">
                    {sectionTabs.map((tab) => {
                        const isActive = activeSection === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveSection(tab.id)}
                                className={cn(
                                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all duration-200',
                                    isActive
                                        ? 'bg-accent/15 text-accent border-accent/50 shadow-sm'
                                        : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-500 border-neutral-200 dark:border-neutral-800 hover:border-accent/40 hover:text-primary',
                                )}
                            >
                                <span>{tab.label}</span>
                                <span className="text-xs opacity-75 tabular-nums">({tab.count})</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {(activeSection === 'all' || activeSection === 'papers') && (
                <>
                    {/* Search and Filter Controls */}
            <div className="mb-8 space-y-4">
                {/* ... (keep existing controls) ... */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-grow">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                            type="text"
                            placeholder={messages.publications.searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "flex items-center justify-center px-4 py-2 rounded-lg border transition-all duration-200",
                            showFilters
                                ? "bg-accent text-white border-accent"
                                : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:border-accent hover:text-accent"
                        )}
                    >
                        <FunnelIcon className="h-5 w-5 mr-2" />
                        {messages.publications.filters}
                    </button>
                </div>

                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-200 dark:border-neutral-800 flex flex-wrap gap-6">
                                {/* Year Filter */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center">
                                        <CalendarIcon className="h-4 w-4 mr-1" /> {messages.publications.year}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setSelectedYear('all')}
                                            className={cn(
                                                "px-3 py-1 text-xs rounded-full transition-colors",
                                                selectedYear === 'all'
                                                    ? "bg-accent text-white"
                                                    : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                            )}
                                        >
                                            {messages.common.all}
                                        </button>
                                        {years.map(year => (
                                            <button
                                                key={year}
                                                onClick={() => setSelectedYear(year)}
                                                className={cn(
                                                    "px-3 py-1 text-xs rounded-full transition-colors",
                                                    selectedYear === year
                                                        ? "bg-accent text-white"
                                                        : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                                )}
                                            >
                                                {year}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Type Filter */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center">
                                        <BookOpenIcon className="h-4 w-4 mr-1" /> {messages.publications.type}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setSelectedType('all')}
                                            className={cn(
                                                "px-3 py-1 text-xs rounded-full transition-colors",
                                                selectedType === 'all'
                                                    ? "bg-accent text-white"
                                                    : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                            )}
                                        >
                                            {messages.common.all}
                                        </button>
                                        {types.map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setSelectedType(type)}
                                                className={cn(
                                                    "px-3 py-1 text-xs rounded-full capitalize transition-colors",
                                                    selectedType === type
                                                        ? "bg-accent text-white"
                                                        : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                                )}
                                            >
                                                {type.replace('-', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Publications Grid */}
            <div className="space-y-6">
                {filteredPublications.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                        {messages.publications.noResults}
                    </div>
                ) : (
                    filteredPublications.map((pub, index) => {
                        const articleUrl = pub.doi ? `https://doi.org/${pub.doi}` : pub.url;
                        return (
                        <motion.div
                            key={pub.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 * index }}
                            className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200"
                        >
                            <div className="flex flex-col gap-6 md:flex-row md:items-stretch">
                                {embedded ? (
                                    (pub.previews?.[0] || pub.preview) && (
                                        <div className="w-full md:w-48 flex-shrink-0">
                                            <div className="aspect-video md:aspect-[4/3] relative rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                                                <Image
                                                    src={withBasePath(`/papers/${pub.previews?.[0] || pub.preview}`)}
                                                    alt={pub.title}
                                                    fill
                                                    className="object-cover"
                                                    sizes="(max-width: 768px) 100vw, 192px"
                                                />
                                            </div>
                                        </div>
                                    )
                                ) : (
                                    <PublicationImageCarousel
                                        images={pub.previews || (pub.preview ? [pub.preview] : [])}
                                        title={pub.title}
                                    />
                                )}
                                <div className="flex-grow flex flex-col">
                                    <h3 className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary mb-2 leading-tight`}>
                                        {articleUrl ? (
                                            <a
                                                href={articleUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-accent hover:underline underline-offset-4 transition-colors duration-200"
                                            >
                                                <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                                            </a>
                                        ) : (
                                            <FormattedBibTeXText nodes={pub.titleNodes} fallback={pub.title} />
                                        )}
                                    </h3>
                                    <p className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-neutral-400 mb-2`}>
                                        {pub.authors.map((author, idx) => (
                                            <span key={idx}>
                                                <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                                                    {author.name}
                                                </span>
                                                {author.isCorresponding && (
                                                    <sup className={`ml-0.5 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-400'}`}>*</sup>
                                                )}
                                                {idx < pub.authors.length - 1 && ', '}
                                            </span>
                                        ))}
                                    </p>
                                    <p className="text-sm font-medium text-neutral-800 dark:text-neutral-600 mb-3 flex flex-wrap items-center gap-y-1">
                                        <span>{pub.journal || pub.conference} {pub.year}</span>
                                        <PublicationMetricBadges impactFactor={pub.impactFactor} quartile={pub.quartile} />
                                    </p>

                                    {pub.description && (
                                        <p className="text-sm text-neutral-600 dark:text-neutral-500 mb-4 line-clamp-3">
                                            {pub.description}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-2 mt-auto">
                                        {pub.doi && (
                                            <a
                                                href={`https://doi.org/${pub.doi}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white transition-colors"
                                            >
                                                DOI
                                            </a>
                                        )}
                                        {pub.code && (
                                            <a
                                                href={pub.code}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white transition-colors"
                                            >
                                                {messages.publications.code}
                                            </a>
                                        )}
                                        {pub.abstract && (
                                            <button
                                                onClick={() => setExpandedAbstractId(expandedAbstractId === pub.id ? null : pub.id)}
                                                className={cn(
                                                    "inline-flex items-center px-3 py-1 rounded-md text-xs font-medium transition-colors",
                                                    expandedAbstractId === pub.id
                                                        ? "bg-accent text-white"
                                                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white"
                                                )}
                                            >
                                                <DocumentTextIcon className="h-3 w-3 mr-1.5" />
                                                {messages.publications.abstract}
                                            </button>
                                        )}
                                        {pub.bibtex && (
                                            <button
                                                onClick={() => setExpandedBibtexId(expandedBibtexId === pub.id ? null : pub.id)}
                                                className={cn(
                                                    "inline-flex items-center px-3 py-1 rounded-md text-xs font-medium transition-colors",
                                                    expandedBibtexId === pub.id
                                                        ? "bg-accent text-white"
                                                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white"
                                                )}
                                            >
                                                <BookOpenIcon className="h-3 w-3 mr-1.5" />
                                                {messages.publications.bibtex}
                                            </button>
                                        )}
                                    </div>

                                    <AnimatePresence>
                                        {expandedAbstractId === pub.id && pub.abstract ? (
                                            <motion.div
                                                key="abstract"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="overflow-hidden mt-4"
                                            >
                                                <div className="bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                                                    <p className="text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                                        {pub.abstract}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ) : null}
                                        {expandedBibtexId === pub.id && pub.bibtex ? (
                                            <motion.div
                                                key="bibtex"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="overflow-hidden mt-4"
                                            >
                                                <div className="relative bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                                                    <pre className="text-xs text-neutral-600 dark:text-neutral-500 overflow-x-auto whitespace-pre-wrap font-mono">
                                                        {pub.bibtex}
                                                    </pre>
                                                    <button
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(pub.bibtex || '');
                                                            // Optional: Show copied feedback
                                                        }}
                                                        className="absolute top-2 right-2 p-1.5 rounded-md bg-white dark:bg-neutral-700 text-neutral-500 hover:text-accent shadow-sm border border-neutral-200 dark:border-neutral-600 transition-colors"
                                                        title={messages.common.copyToClipboard}
                                                    >
                                                        <ClipboardDocumentIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ) : null}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                        );
                    })
                )}
            </div>
                </>
            )}

            {/* Invention Patents */}
            {config.patents && config.patents.length > 0 && (activeSection === 'all' || activeSection === 'patents') && (
                <section id="patents" className={`${activeSection === 'all' ? 'mt-12' : 'mt-2'} scroll-mt-24`}>
                    <h2 className={`${embedded ? 'text-xl' : 'text-2xl'} font-serif font-bold text-primary mb-4`}>
                        {config.patents_title || messages.publications.patentsTitle}
                    </h2>
                    <div className="space-y-4">
                        {config.patents.map((patent) => (
                            <div
                                key={patent.id}
                                className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200"
                            >
                                <h3 className={`${embedded ? 'text-lg' : 'text-xl'} font-semibold text-primary mb-2 leading-tight`}>
                                    {patent.title}
                                </h3>
                                {patent.inventors && patent.inventors.length > 0 && (
                                    <HighlightedPeopleList
                                        names={patent.inventors}
                                        className={`${embedded ? 'text-sm' : 'text-base'} text-neutral-600 dark:text-neutral-400 mb-2`}
                                    />
                                )}
                                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 mb-3">
                                    <span className="font-mono px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                        {messages.publications.patentNumber}: {patent.patent_number}
                                    </span>
                                    {patent.publication_number && (
                                        <span className="font-mono px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                            {messages.publications.publicationNumber}: {patent.publication_number}
                                        </span>
                                    )}
                                    {patent.status && (
                                        <span className="px-2.5 py-1 rounded-md bg-accent/10 text-accent font-medium">
                                            {patent.status}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2 flex flex-wrap gap-x-4 gap-y-1">
                                    <span>{messages.publications.grantDate}: {patent.grant_date}</span>
                                    {patent.application_date && (
                                        <span>{messages.publications.applicationDate}: {patent.application_date}</span>
                                    )}
                                    {patent.certificate_number && (
                                        <span>{messages.publications.certificateNumber}: {patent.certificate_number}</span>
                                    )}
                                    {patent.patentee && (
                                        <span>{messages.publications.patentee}: {patent.patentee}</span>
                                    )}
                                </p>
                                {patent.summary && (
                                    <p className="text-sm text-neutral-600 dark:text-neutral-500 mt-2 leading-relaxed">
                                        {patent.summary}
                                    </p>
                                )}
                                {patent.url && (
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        <a
                                            href={patent.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white transition-colors"
                                        >
                                            {messages.publications.viewRecord}
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Software Copyrights */}
            {config.software && config.software.length > 0 && (activeSection === 'all' || activeSection === 'software') && (
                <section id="software" className={`${activeSection === 'all' ? 'mt-10' : 'mt-2'} scroll-mt-24`}>
                    <h2 className={`${embedded ? 'text-xl' : 'text-2xl'} font-serif font-bold text-primary mb-4`}>
                        {config.software_title || messages.publications.softwareTitle}
                    </h2>
                    <div className="space-y-4">
                        {config.software.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200"
                            >
                                <h3 className={`${embedded ? 'text-lg' : 'text-xl'} font-semibold text-primary mb-2 leading-tight`}>
                                    {item.title}
                                </h3>
                                {item.developers && item.developers.length > 0 && (
                                    <HighlightedPeopleList
                                        names={item.developers}
                                        className={`${embedded ? 'text-sm' : 'text-base'} text-neutral-600 dark:text-neutral-400 mb-2`}
                                    />
                                )}
                                {(item.registration_number || item.date || item.status) && (
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 mb-2">
                                        {item.registration_number && (
                                            <span className="font-mono px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                                {messages.publications.registrationNumber}: {item.registration_number}
                                            </span>
                                        )}
                                        {item.date && (
                                            <span className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                                {item.date}
                                            </span>
                                        )}
                                        {item.status && (
                                            <span className="px-2.5 py-1 rounded-md bg-accent/10 text-accent font-medium">
                                                {item.status}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {item.summary && (
                                    <p className="text-sm text-neutral-600 dark:text-neutral-500 mt-2 leading-relaxed">
                                        {item.summary}
                                    </p>
                                )}
                                {item.url && (
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white transition-colors"
                                        >
                                            {messages.publications.viewRecord}
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </motion.div>
    );
}
