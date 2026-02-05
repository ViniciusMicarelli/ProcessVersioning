import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { processService, type Process } from '../services/processService';
import { GitBranch, Plus, Loader2, Search, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const ProcessListPage: React.FC = () => {
    const navigate = useNavigate();
    const [processes, setProcesses] = useState<Process[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchProcesses = async () => {
            try {
                const data = await processService.getProcesses();
                setProcesses(data || []);
            } catch (error) {
                console.error('Failed to fetch processes', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProcesses();
    }, []);

    const filteredProcesses = processes.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </button>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-github-border-light dark:border-github-border-dark pb-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <GitBranch className="w-6 h-6 text-gray-500" />
                        My Processes
                    </h1>
                    <p className="text-gray-500 mt-1">All processes you own or have access to.</p>
                </div>
                <button
                    onClick={() => navigate('/process/new')}
                    className="flex items-center gap-2 bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-2 rounded-md text-sm font-bold transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    New Process
                </button>
            </div>

            <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Find a process..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link focus:border-transparent outline-none transition-shadow"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-github-link" />
                </div>
            ) : filteredProcesses.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                    {filteredProcesses.map((process, index) => (
                        <motion.div
                            key={process.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.03 }}
                            onClick={() => navigate(`/repo/${process.slug}`)}
                            className="flex items-center justify-between p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <GitBranch className="w-5 h-5 text-gray-400" />
                                <div>
                                    <h3 className="font-bold text-github-link hover:underline">{process.name}</h3>
                                    <p className="text-xs text-gray-500">{process.description || 'No description'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] px-2 py-0.5 border border-github-border-light dark:border-github-border-dark rounded-full text-gray-500 font-medium">
                                    {process.visibility}
                                </span>
                                {process.owner_org_id && (
                                    <span className="text-[10px] px-2 py-0.5 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-full font-medium">
                                        ORG
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                    <GitBranch className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No processes found</h3>
                    <p className="text-gray-500 mt-1">Get started by creating your first process.</p>
                    <button
                        onClick={() => navigate('/process/new')}
                        className="mt-4 text-github-link hover:underline text-sm font-bold"
                    >
                        Create a new process
                    </button>
                </div>
            )}
        </div>
    );
};
