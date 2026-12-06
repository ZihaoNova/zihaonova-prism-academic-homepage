'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { Award, Briefcase, Code2, FileDown, GraduationCap, MapPin, Mic, Users, Wrench, type LucideIcon } from 'lucide-react';
import { CardItem, CardPageConfig, CardSection } from '@/types/page';
import { withBasePath } from '@/lib/sitePath.mjs';
import { useMessages } from '@/lib/i18n/useMessages';

const sectionIcons: Record<string, LucideIcon> = {
    briefcase: Briefcase,
    education: GraduationCap,
    'graduation-cap': GraduationCap,
    mic: Mic,
    talk: Mic,
    award: Award,
    users: Users,
    wrench: Wrench,
    code: Code2,
};

// Sort key from the first "YYYY" or "YYYY.MM" in the date string (newest first).
function dateSortKey(date?: string): number {
    const match = date?.match(/(\d{4})(?:[.\-/](\d{1,2}))?(?:[.\-/](\d{1,2}))?/);
    if (!match) return -Infinity;
    return Number(match[1]) * 10000 + Number(match[2] || 0) * 100 + Number(match[3] || 0);
}

function isOngoing(date?: string): boolean {
    return /present|now|至今|今/i.test(date || '');
}

function sortByDateDesc(items: CardItem[]): CardItem[] {
    return [...items].sort((a, b) => {
        const diff = dateSortKey(b.date) - dateSortKey(a.date);
        if (diff !== 0) return diff;
        return Number(isOngoing(b.date)) - Number(isOngoing(a.date));
    });
}

function TimelineSections({ sections, embedded }: { sections: CardSection[]; embedded: boolean }) {
    return (
        <div className={embedded ? 'space-y-8 print:space-y-5' : 'space-y-12 print:space-y-6'}>
            {sections.map((section, sectionIndex) => (
                <motion.section
                    key={section.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 * sectionIndex }}
                >
                    <SectionHeader section={section} />

                    <ol className="relative ml-[1.1rem] border-l-2 border-neutral-200 dark:border-neutral-800 print:border-neutral-300 space-y-5 print:space-y-3">
                        {sortByDateDesc(section.items).map((item, index) => (
                            <li key={`${item.title}-${index}`} className="relative pl-6 print:break-inside-avoid">
                                <span
                                    aria-hidden="true"
                                    className={`absolute -left-[7px] top-6 print:top-4 h-3 w-3 rounded-full ring-4 ring-background print:ring-white ${isOngoing(item.date) ? 'bg-accent' : 'bg-neutral-300 dark:bg-neutral-600 print:bg-neutral-400'}`}
                                />
                                <div className="bg-white dark:bg-neutral-900 print:bg-white p-5 print:p-3.5 rounded-xl shadow-sm print:shadow-none border border-neutral-200 dark:border-neutral-800 print:border-neutral-200 hover:shadow-lg transition-all duration-200 hover:scale-[1.01]">
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-2 text-sm">
                                        {item.date && (
                                            <span className="font-medium text-neutral-600 dark:text-slate-300 print:text-slate-700 bg-neutral-100 dark:bg-neutral-800 print:bg-slate-100 px-2 py-0.5 rounded tabular-nums">
                                                {item.date}
                                            </span>
                                        )}
                                        {item.location && (
                                            <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-slate-400 print:text-slate-600">
                                                <MapPin className="h-3.5 w-3.5" />
                                                {item.location}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-serif font-semibold text-primary print:text-slate-900 leading-snug">{item.title}</h3>
                                    {item.subtitle && (
                                        <p className="text-accent font-medium mt-1">{item.subtitle}</p>
                                    )}
                                    {item.content && (
                                        <div className="mt-3 print:mt-2 text-sm text-neutral-600 dark:text-slate-400 print:text-slate-700 leading-relaxed">
                                            <ReactMarkdown components={markdownComponents}>{item.content}</ReactMarkdown>
                                        </div>
                                    )}
                                    {item.tags && item.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-3 print:mt-2">
                                            {item.tags.map((tag) => (
                                                <span key={tag} className="text-xs text-neutral-500 print:text-slate-600 bg-neutral-50 dark:bg-neutral-800/50 print:bg-slate-50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800 print:border-slate-200">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </motion.section>
            ))}
        </div>
    );
}

const markdownComponents = {
    p: ({ children }: React.ComponentProps<'p'>) => <p className="mb-3 last:mb-0">{children}</p>,
    ul: ({ children }: React.ComponentProps<'ul'>) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
    ol: ({ children }: React.ComponentProps<'ol'>) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
    li: ({ children }: React.ComponentProps<'li'>) => <li className="mb-1">{children}</li>,
    a: ({ ...props }) => (
        <a
            {...props}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
        />
    ),
    blockquote: ({ children }: React.ComponentProps<'blockquote'>) => (
        <blockquote className="border-l-4 border-accent/50 pl-4 italic my-4 text-neutral-600 dark:text-neutral-500">
            {children}
        </blockquote>
    ),
    strong: ({ children }: React.ComponentProps<'strong'>) => <strong className="font-semibold text-primary">{children}</strong>,
    em: ({ children }: React.ComponentProps<'em'>) => <em className="italic">{children}</em>,
    code: ({ children }: React.ComponentProps<'code'>) => (
        <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[0.95em]">{children}</code>
    ),
};

function SectionHeader({ section }: { section: CardSection }) {
    const Icon = (section.icon && sectionIcons[section.icon]) || Briefcase;
    return (
        <h2 className="flex items-center gap-3 text-2xl print:text-xl font-serif font-bold text-primary print:text-slate-900 mb-6 print:mb-4 print:break-after-avoid">
            <span className="inline-flex h-9 w-9 print:h-8 print:w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Icon className="h-5 w-5 print:h-4 print:w-4" />
            </span>
            {section.title}
        </h2>
    );
}

function GridSections({ sections, embedded }: { sections: CardSection[]; embedded: boolean }) {
    return (
        <div className={embedded ? 'space-y-8 print:space-y-5' : 'space-y-12 print:space-y-6'}>
            {sections.map((section, sectionIndex) => (
                <motion.section
                    key={section.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 * sectionIndex }}
                >
                    <SectionHeader section={section} />
                    <div className={`grid ${section.columns === 2 && !embedded ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} ${embedded ? 'gap-4' : 'gap-6'}`}>
                        {section.items.map((item, index) => (
                            <StandardCard key={`${item.title}-${index}`} item={item} index={index} embedded={embedded} />
                        ))}
                    </div>
                </motion.section>
            ))}
        </div>
    );
}

function StandardCard({ item, index, embedded }: { item: CardItem; index: number; embedded: boolean }) {
    const messages = useMessages();
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * index }}
            className={`bg-white dark:bg-neutral-900 print:bg-white ${embedded ? "p-4" : "p-6"} print:p-4 rounded-xl shadow-sm print:shadow-none border border-neutral-200 dark:border-neutral-800 print:border-neutral-200 hover:shadow-lg transition-all duration-200 hover:scale-[1.01] flex flex-col print:break-inside-avoid`}
        >
            {item.image && (
                <div className="relative mb-4 aspect-video overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
                    <Image
                        src={withBasePath(item.image)}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes={embedded ? "(max-width: 1024px) 100vw, 640px" : "(max-width: 1024px) 100vw, 768px"}
                    />
                </div>
            )}
            <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className={`${embedded ? "text-lg" : "text-lg sm:text-xl"} font-serif font-semibold text-primary print:text-slate-900 leading-snug`}>{item.title}</h3>
                {item.date && (
                    <span className="shrink-0 text-sm text-neutral-500 dark:text-slate-300 print:text-slate-700 font-medium bg-neutral-100 dark:bg-neutral-800 print:bg-slate-100 px-2 py-1 rounded tabular-nums">
                        {item.date}
                    </span>
                )}
            </div>
            {item.subtitle && (
                <p className={`${embedded ? "text-sm" : "text-base"} text-accent font-medium mb-3`}>{item.subtitle}</p>
            )}
            {item.content && (
                <div className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-slate-400 print:text-slate-700 leading-relaxed flex-1`}>
                    <ReactMarkdown components={markdownComponents}>
                        {item.content}
                    </ReactMarkdown>
                </div>
            )}
            {item.tags && (
                <div className="flex flex-wrap gap-2 mt-4">
                    {item.tags.map(tag => (
                        <span key={tag} className="text-xs text-neutral-500 print:text-slate-600 bg-neutral-50 dark:bg-neutral-800/50 print:bg-slate-50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800 print:border-slate-200">
                            {tag}
                        </span>
                    ))}
                </div>
            )}
            {item.link && (
                <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex text-sm font-medium text-accent transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
                >
                    {messages.common.learnMore}
                </a>
            )}
        </motion.div>
    );
}

export default function CardPage({ config, embedded = false }: { config: CardPageConfig; embedded?: boolean }) {
    const messages = useMessages();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={embedded ? "mb-4" : "mb-8 print:mb-5"}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4 print:mb-2">
                    <h1 className={`${embedded ? "text-2xl" : "text-3xl sm:text-4xl print:text-3xl"} font-serif font-bold tracking-tight text-primary print:text-slate-900`}>{config.title}</h1>
                    {config.pdf_url && !embedded && (
                        <a
                            href={withBasePath(config.pdf_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="print:hidden inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-slate-200 border border-neutral-200 dark:border-neutral-700 hover:bg-accent hover:text-white hover:border-accent transition-colors duration-200"
                        >
                            <FileDown className="h-4 w-4" />
                            <span>{messages.common.downloadCv}</span>
                        </a>
                    )}
                </div>
                {config.description && (
                    <div className={`${embedded ? "text-base" : "text-lg print:text-base"} text-neutral-600 dark:text-slate-400 print:text-slate-700 max-w-2xl leading-relaxed`}>
                        <ReactMarkdown components={markdownComponents}>
                            {config.description}
                        </ReactMarkdown>
                    </div>
                )}
            </div>

            {config.sections && config.sections.length > 0 && (
                config.layout === 'grid'
                    ? <GridSections sections={config.sections} embedded={embedded} />
                    : <TimelineSections sections={config.sections} embedded={embedded} />
            )}

            {config.items && config.items.length > 0 && (
                <div className={`grid ${embedded ? "gap-4" : "gap-6"}`}>
                    {config.items.map((item, index) => (
                        <StandardCard key={index} item={item} index={index} embedded={embedded} />
                    ))}
                </div>
            )}
        </motion.div>
    );
}
