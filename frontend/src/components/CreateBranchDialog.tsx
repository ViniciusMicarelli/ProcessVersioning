import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, GitBranch, Loader2 } from 'lucide-react';
import { gitService } from '../services/gitService';

interface CreateBranchDialogProps {
    processId: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const CreateBranchDialog: React.FC<CreateBranchDialogProps> = ({
    processId, isOpen, onClose, onSuccess
}) => {
    const [name, setName] = useState('');
    const [startEmpty, setStartEmpty] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setLoading(true);
        setError(null);
        try {
            console.log('--- Creating branch ---', { processId, name, startEmpty });
            await gitService.createBranch(processId, name, startEmpty);
            onSuccess();
            onClose();
            setName('');
        } catch (err: any) {
            console.error('Create branch error:', err);
            setError(err.response?.data?.detail || 'Failed to create branch. Ensure main branch exists.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-lg shadow-2xl w-full max-w-md overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-[#161b22]">
                            <h2 className="text-lg font-semibold flex items-center gap-2 truncate">
                                <GitBranch className="w-5 h-5 text-gray-400" />
                                Create branch
                            </h2>
                            <button onClick={onClose} className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-4 space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-md animate-in fade-in slide-in-from-top-1">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Branch name</label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. feature/my-cool-feature"
                                    className="w-full px-3 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all shadow-sm"
                                />
                                <p className="text-xs text-gray-500">Branches allow you to work on separate features safely.</p>
                            </div>

                            <div className="flex items-start gap-3 p-3 bg-github-bg-light dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md">
                                <div className="flex items-center h-5">
                                    <input
                                        id="startEmpty"
                                        type="checkbox"
                                        checked={startEmpty}
                                        onChange={(e) => setStartEmpty(e.target.checked)}
                                        className="w-4 h-4 text-github-link border-gray-300 rounded focus:ring-github-link"
                                    />
                                </div>
                                <div className="text-sm">
                                    <label htmlFor="startEmpty" className="font-medium text-gray-900 dark:text-github-text-dark">
                                        Start from scratch (empty)
                                    </label>
                                    <p className="text-gray-500 text-xs">If unchecked, the branch will be initialized with a copy of the <b>main</b> branch.</p>
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-3 text-sm">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 font-medium bg-white dark:bg-[#21262d] border border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-[#30363d] rounded-md transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !name.trim()}
                                    className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-2 rounded-md font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create branch'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
