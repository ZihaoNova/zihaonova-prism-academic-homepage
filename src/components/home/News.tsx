'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useMessages } from '@/lib/i18n/useMessages';

export interface NewsItem {
    date: string;
    content: string;
    tag?: string;
    link?: string;
}

interface NewsProps {
    items: NewsItem[];
    title?: string;
}

export default function News({ items, title }: NewsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.news;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
        >
            <h2 className="text-2xl font-serif font-bold tracking-tight text-primary mb-4">{resolvedTitle}</h2>
            <div className="space-y-3">
                {items.map((item, index) => (
                    <div key={index} className="flex items-baseline space-x-3">
                        <span className="text-xs text-neutral-500 dark:text-slate-400 w-14 flex-shrink-0 tabular-nums">
                            {item.date}
                        </span>
                        {item.tag && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-slate-300 border border-neutral-200 dark:border-slate-700/60 min-w-[4rem] text-center flex-shrink-0 leading-normal">
                                {item.tag}
                            </span>
                        )}
                        {item.link ? (
                            item.link.startsWith('/') && !item.link.startsWith('//') ? (
                                <Link
                                    href={item.link}
                                    prefetch={true}
                                    className="text-sm text-neutral-700 dark:text-slate-200 hover:text-accent transition-colors duration-200"
                                >
                                    {item.content}
                                </Link>
                            ) : (
                                <a
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-neutral-700 dark:text-slate-200 hover:text-accent transition-colors duration-200"
                                >
                                    {item.content}
                                </a>
                            )
                        ) : (
                            <p className="text-sm text-neutral-700 dark:text-slate-200">{item.content}</p>
                        )}
                    </div>
                ))}
            </div>
        </motion.section>
    );
}
