import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GitPullRequest, ArrowLeft, Loader2, CheckCircle2, MessageSquare, FileText } from 'lucide-react';
import type { PullRequest, FileDiff } from '../services/gitService';
import { gitService } from '../services/gitService';
import { motion, AnimatePresence } from 'framer-motion';

export const PullRequestDetailPage: React.FC = () => {
    const { slug, prId } = useParams<{ slug: string, prId: string }>();
    const navigate = useNavigate();
    const [pr, setPr] = useState<PullRequest | null>(null);
    const [diff, setDiff] = useState<FileDiff[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'conversation' | 'files'>('conversation');

    useEffect(() => {
        const fetchData = async () => {
            if (!prId) return;
            try {
                const prList = await gitService.getPullRequests(slug!);
                const found = prList.find(p => p.id === prId);
                if (found) {
                    setPr(found);
                    const diffData = await gitService.getPullRequestDiff(prId);
                    setDiff(diffData);
                }
            } catch (err) {
                console.error('Failed to fetch PR details', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [slug, prId]);

    if (loading) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-github-link" /></div>;
    if (!pr) return <div className="p-12 text-center">Pull request not found</div>;

    return (
        <div className="max-w-6xl mx-auto py-6 px-4">
            <button
                onClick={() => navigate(`/repo/${slug}/pulls`)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-github-link mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to pull requests
            </button>

            <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-3xl font-regular">
                        <span className="font-bold">{pr.title}</span> <span className="text-gray-400">#{pr.id.slice(0, 8)}</span>
                    </h1>
                </div>
                <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold text-white ${pr.status === 'OPEN' ? 'bg-[#2da44e]' : 'bg-[#8250df]'}`}>
                        <GitPullRequest className="w-4 h-4" />
                        {pr.status}
                    </div>
                    <p className="text-sm text-gray-500">
                        <span className="font-bold text-gray-700 dark:text-github-text-dark">{pr.author_id.slice(0, 8)}</span> wants to merge changes into <span className="bg-github-link/10 text-github-link px-1.5 py-0.5 rounded font-mono text-xs">{pr.target_branch_id.slice(0, 8)}</span> from <span className="bg-github-link/10 text-github-link px-1.5 py-0.5 rounded font-mono text-xs">{pr.source_branch_id.slice(0, 8)}</span>
                    </p>
                </div>
            </div>

            <div className="flex border-b border-github-border-light dark:border-github-border-dark mb-6">
                <button
                    onClick={() => setActiveTab('conversation')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'conversation' ? 'border-orange-500 text-gray-900 dark:text-github-text-dark' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <MessageSquare className="w-4 h-4" />
                    Conversation
                </button>
                <button
                    onClick={() => setActiveTab('files')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'files' ? 'border-orange-500 text-gray-900 dark:text-github-text-dark' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                    <FileText className="w-4 h-4" />
                    Files changed
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full text-xs">{diff.length}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    <AnimatePresence mode="wait">
                        {activeTab === 'conversation' ? (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-6"
                            >
                                <div className="border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden">
                                    <div className="bg-[#f6f8fa] dark:bg-[#161b22] px-4 py-2 border-b border-github-border-light dark:border-github-border-dark flex items-center justify-between">
                                        <span className="text-xs font-bold">{pr.author_id.slice(0, 8)} commented</span>
                                        <span className="text-xs text-gray-500">{new Date(pr.created_at).toLocaleString()}</span>
                                    </div>
                                    <div className="p-4 bg-white dark:bg-[#0d1117]">
                                        <p className="text-sm whitespace-pre-wrap">{pr.description || 'No description provided.'}</p>
                                    </div>
                                </div>

                                <div className="border border-github-border-light dark:border-github-border-dark rounded-md p-4 bg-[#f6f8fa] dark:bg-[#161b22] flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {pr.status === 'MERGED' ? (
                                            <CheckCircle2 className="w-6 h-6 text-purple-600" />
                                        ) : (
                                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                                        )}
                                        <div>
                                            <h4 className="text-sm font-bold">
                                                {pr.status === 'MERGED' ? 'This pull request has been merged' : 'This branch has no conflicts with the base branch'}
                                            </h4>
                                            <p className="text-xs text-gray-500">
                                                {pr.status === 'MERGED' ? 'Changes are now part of the base branch.' : 'Merging can be performed automatically.'}
                                            </p>
                                        </div>
                                    </div>
                                    {pr.status === 'OPEN' && (
                                        <button
                                            onClick={async () => {
                                                if (!prId) return;
                                                setLoading(true);
                                                try {
                                                    await gitService.mergePullRequest(prId);
                                                    const prList = await gitService.getPullRequests(slug!);
                                                    const found = prList.find(p => p.id === prId);
                                                    if (found) setPr(found);
                                                } catch (err: any) {
                                                    alert(err.response?.data?.detail || 'Failed to merge PR');
                                                } finally {
                                                    setLoading(false);
                                                }
                                            }}
                                            disabled={loading}
                                            className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-1.5 rounded-md text-sm font-bold transition-all shadow-sm disabled:opacity-50"
                                        >
                                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Merge pull request'}
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-4"
                            >
                                {diff.map((file, idx) => (
                                    <div key={idx} className="border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden bg-white dark:bg-[#0d1117]">
                                        <div className="bg-[#f6f8fa] dark:bg-[#161b22] px-4 py-2 border-b border-github-border-light dark:border-github-border-dark flex items-center gap-2">
                                            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${file.type === 'added' ? 'bg-green-100 text-green-700' :
                                                file.type === 'deleted' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                                                }`}>
                                                {file.type}
                                            </span>
                                            <span className="text-sm font-mono truncate">{file.path}</span>
                                        </div>
                                        <div className="p-0 font-mono text-xs overflow-x-auto">
                                            {file.content_after && (
                                                <div className="bg-green-50/30 dark:bg-green-950/20 p-4">
                                                    <pre>{file.content_after}</pre>
                                                </div>
                                            )}
                                            {file.type === 'deleted' && (
                                                <div className="bg-red-50/30 dark:bg-red-950/20 p-4 opacity-70 italic">
                                                    File was removed.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <div className="space-y-2 pb-4 border-b border-github-border-light dark:border-github-border-dark">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">Reviewers</h4>
                        <p className="text-xs text-gray-400">No reviewers</p>
                    </div>
                    <div className="space-y-2 pb-4 border-b border-github-border-light dark:border-github-border-dark">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">Assignees</h4>
                        <p className="text-xs text-gray-400">No one assigned</p>
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">Labels</h4>
                        <p className="text-xs text-gray-400">None yet</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
