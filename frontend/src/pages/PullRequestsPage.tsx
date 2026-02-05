import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GitPullRequest, Loader2, MessageSquare, Clock, ArrowLeft } from 'lucide-react';
import type { PullRequest } from '../services/gitService';
import { gitService } from '../services/gitService';
import { motion } from 'framer-motion';

export const PullRequestsPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [pulls, setPulls] = useState<PullRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPulls = async () => {
            if (!slug) return;
            try {
                const data = await gitService.getPullRequests(slug);
                setPulls(data);
            } catch (err) {
                console.error('Failed to fetch PRs', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPulls();
    }, [slug]);

    return (
        <div className="max-w-6xl mx-auto py-6 px-4 space-y-4">
            <button
                onClick={() => navigate(`/repo/${slug}`)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Repository
            </button>

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <GitPullRequest className="w-6 h-6 text-github-text-light dark:text-github-text-dark" />
                    Pull Requests
                </h1>
                <button
                    onClick={() => navigate(`/repo/${slug}/pulls/new`)}
                    className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors shadow-sm"
                >
                    New pull request
                </button>
            </div>

            <div className="border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden bg-white dark:bg-[#0d1117]">
                <div className="bg-[#f6f8fa] dark:bg-[#161b22] p-4 border-b border-github-border-light dark:border-github-border-dark flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm font-medium">
                        <div className="flex items-center gap-1 text-gray-900 dark:text-github-text-dark">
                            <GitPullRequest className="w-4 h-4" />
                            <span>{pulls.filter(p => p.status === 'OPEN').length} Open</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-500 hover:text-gray-900 dark:hover:text-github-text-dark cursor-pointer transition-colors">
                            <span className="opacity-50">✓</span>
                            <span>{pulls.filter(p => p.status !== 'OPEN').length} Closed</span>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="w-8 h-8 animate-spin text-github-link" />
                        <p className="text-gray-500">Loading pull requests...</p>
                    </div>
                ) : pulls.length > 0 ? (
                    <div className="divide-y divide-github-border-light dark:divide-github-border-dark">
                        {pulls.map(pr => (
                            <motion.div
                                key={pr.id}
                                whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                                className="p-4 hover:bg-[#f6f8fa] dark:hover:bg-[#161b22]/50 transition-colors cursor-pointer"
                                onClick={() => navigate(`/repo/${slug}/pulls/${pr.id}`)}
                            >
                                <div className="flex items-start gap-2">
                                    <GitPullRequest className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-base font-bold text-gray-900 dark:text-github-text-dark hover:text-github-link truncate">
                                            {pr.title}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                            <span>#{pr.id.slice(0, 8)}</span>
                                            <span>opened by <span className="font-semibold">{pr.author_id.slice(0, 8)}</span></span>
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(pr.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                                        <div className="flex items-center gap-1">
                                            <MessageSquare className="w-4 h-4" />
                                            <span>{pr.comments_count || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="p-20 text-center">
                        <GitPullRequest className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h2 className="text-xl font-bold">Welcome to pull requests!</h2>
                        <p className="text-gray-500 mt-2 max-w-md mx-auto">
                            Pull requests help you collaborate on code with other people. As pull requests are created, they’ll appear here.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};
