import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, GitBranch, Loader2, AlertCircle, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import type { Branch, FileDiff } from '../services/gitService';
import { gitService } from '../services/gitService';
import { motion, AnimatePresence } from 'framer-motion';

export const NewPullRequestPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [diff, setDiff] = useState<FileDiff[]>([]);
    const [loadingDiff, setLoadingDiff] = useState(false);
    const [showDiff, setShowDiff] = useState(true);

    const [formData, setFormData] = useState({
        source: '',
        target: 'main',
        title: '',
        description: ''
    });

    useEffect(() => {
        const fetchBranches = async () => {
            if (!slug) return;
            try {
                const data = await gitService.getBranches(slug);
                setBranches(data);
                if (data.length > 0) {
                    const main = data.find(b => b.name === 'main') || data[0];
                    const firstNonMain = data.find(b => b.name !== 'main') || data[0];
                    setFormData(prev => ({
                        ...prev,
                        target: main.name,
                        source: firstNonMain.name,
                        title: firstNonMain.name !== 'main' ? `Merge ${firstNonMain.name}` : ''
                    }));
                }
            } catch (err) {
                console.error('Failed to fetch branches', err);
            } finally {
                setLoading(false);
            }
        };
        fetchBranches();
    }, [slug]);

    useEffect(() => {
        const fetchDiff = async () => {
            if (!slug || !formData.source || !formData.target || formData.source === formData.target) {
                setDiff([]);
                return;
            }

            setLoadingDiff(true);
            try {
                const sourceBranch = branches.find(b => b.name === formData.source);
                const targetBranch = branches.find(b => b.name === formData.target);
                if (sourceBranch && targetBranch) {
                    const diffData = await gitService.getPullRequestPreviewDiff(slug, sourceBranch.id, targetBranch.id);
                    setDiff(diffData);
                }
            } catch (err) {
                console.error('Failed to fetch preview diff', err);
            } finally {
                setLoadingDiff(false);
            }
        };

        if (branches.length > 0) {
            fetchDiff();
        }
    }, [formData.source, formData.target, slug, branches]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!slug) return;

        setSubmitting(true);
        setError(null);

        const sourceBranch = branches.find(b => b.name === formData.source);
        const targetBranch = branches.find(b => b.name === formData.target);

        if (!sourceBranch || !targetBranch) {
            setError('Invalid branches selected');
            setSubmitting(false);
            return;
        }

        try {
            await gitService.createPullRequest(slug, {
                source_branch_id: sourceBranch.id,
                target_branch_id: targetBranch.id,
                title: formData.title,
                description: formData.description
            });
            navigate(`/repo/${slug}/pulls`);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create pull request');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-github-link" /></div>;

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-github-link mb-4 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to pull requests
            </button>

            <div className="flex items-center justify-between mb-8 border-b border-github-border-light dark:border-github-border-dark pb-4">
                <h1 className="text-2xl font-bold">Open a pull request</h1>
            </div>

            <div className="bg-[#f6f8fa] dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md p-4 mb-6 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md">
                    <GitBranch className="w-3 h-3 text-gray-500" />
                    <span className="font-semibold">base:</span>
                    <select
                        value={formData.target}
                        onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                        className="bg-transparent outline-none cursor-pointer"
                    >
                        {branches.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                    </select>
                </div>
                <span className="text-gray-400">←</span>
                <div className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md">
                    <GitBranch className="w-3 h-3 text-gray-500" />
                    <span className="font-semibold">compare:</span>
                    <select
                        value={formData.source}
                        onChange={(e) => {
                            const name = e.target.value;
                            setFormData({ ...formData, source: name, title: name !== 'main' ? `Merge ${name}` : formData.title });
                        }}
                        className="bg-transparent outline-none cursor-pointer"
                    >
                        {branches.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                    </select>
                </div>
                {formData.source === formData.target && (
                    <div className="flex items-center gap-1 text-red-500">
                        <AlertCircle className="w-4 h-4" />
                        <span>Base and compare branches must be different.</span>
                    </div>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 shadow-sm border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-md">
                        {error}
                    </div>
                )}

                <div className="space-y-2">
                    <input
                        type="text"
                        required
                        placeholder="Title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full text-lg font-bold px-3 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                    />
                    <textarea
                        placeholder="Leave a comment"
                        rows={6}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-3 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all resize-none font-mono text-sm"
                    />
                </div>

                <div className="flex justify-end pt-4 border-t border-github-border-light dark:border-github-border-dark">
                    <button
                        type="submit"
                        disabled={submitting || formData.source === formData.target || !formData.title}
                        className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-6 py-2 rounded-md font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
                    >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        Create pull request
                    </button>
                </div>
            </form>

            <div className="mt-8 border-t border-github-border-light dark:border-github-border-dark pt-6">
                <button
                    onClick={() => setShowDiff(!showDiff)}
                    className="flex items-center justify-between w-full py-2 hover:text-github-link transition-colors"
                >
                    <div className="flex items-center gap-2 font-semibold">
                        <FileText className="w-5 h-5" />
                        <span>Files changed ({diff.length})</span>
                    </div>
                    {showDiff ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                <AnimatePresence>
                    {showDiff && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="mt-4 space-y-4 overflow-hidden"
                        >
                            {loadingDiff ? (
                                <div className="py-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" /></div>
                            ) : diff.length === 0 ? (
                                <div className="py-8 text-center text-gray-500 border-2 border-dashed border-github-border-light dark:border-github-border-dark rounded-md italic">
                                    No changes between these branches.
                                </div>
                            ) : (
                                diff.map((file, idx) => (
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
                                ))
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
