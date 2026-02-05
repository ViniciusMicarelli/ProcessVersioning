import React from 'react';
import { GitCommit, User, Calendar, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import type { Version } from '../services/gitService';
import { motion } from 'framer-motion';

interface CommitHistoryProps {
    versions: Version[];
    currentVersionId?: string;
    onSelectVersion: (version: Version) => void;
}

export const CommitHistory: React.FC<CommitHistoryProps> = ({ versions, currentVersionId, onSelectVersion }) => {
    return (
        <div className="border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden bg-white dark:bg-[#0d1117]">
            <div className="bg-[#f6f8fa] dark:bg-[#161b22] px-4 py-2 border-b border-github-border-light dark:border-github-border-dark flex items-center gap-2">
                <GitCommit className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-semibold">Commits</span>
            </div>
            <div className="divide-y divide-github-border-light dark:divide-github-border-dark">
                {versions.map((v, index) => (
                    <motion.div
                        key={v.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-[#161b22] cursor-pointer transition-colors group flex items-center justify-between ${currentVersionId === v.id ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                            }`}
                        onClick={() => onSelectVersion(v)}
                    >
                        <div className="flex gap-4">
                            <div className="mt-1 flex flex-col items-center">
                                <div className={`w-3 h-3 rounded-full border-2 ${currentVersionId === v.id ? 'bg-blue-500 border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-gray-300 dark:bg-gray-600 border-transparent'
                                    }`} />
                                {index < versions.length - 1 && (
                                    <div className="w-[2px] h-full bg-gray-200 dark:bg-gray-800 mt-1" />
                                )}
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-github-link">{v.message}</h4>
                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center gap-1">
                                        <User className="w-3 h-3" />
                                        <span>User ID: {v.author_id.substring(0, 8)}...</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        <span>{format(new Date(v.created_at), 'MMM d, yyyy HH:mm')}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <code className="text-[10px] px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded border border-github-border-light dark:border-github-border-dark text-gray-600 dark:text-gray-400 font-mono">
                                {v.id.substring(0, 7)}
                            </code>
                            <ArrowRight className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                        </div>
                    </motion.div>
                ))}
                {versions.length === 0 && (
                    <div className="p-8 text-center text-gray-500 italic">No history found for this process.</div>
                )}
            </div>
        </div>
    );
};
