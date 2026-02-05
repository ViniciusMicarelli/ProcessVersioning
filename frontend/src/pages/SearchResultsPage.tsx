import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, GitBranch, Building, Loader2, Info } from 'lucide-react';
import type { ProcessResult, OrganizationResult } from '../services/searchService';
import { searchService } from '../services/searchService';
import { motion } from 'framer-motion';

export const SearchResultsPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const query = searchParams.get('q') || '';

    const [processes, setProcesses] = useState<ProcessResult[]>([]);
    const [organizations, setOrganizations] = useState<OrganizationResult[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const performSearch = async () => {
            if (!query) return;
            setLoading(true);
            try {
                const [procResults, orgResults] = await Promise.all([
                    searchService.searchProcesses(query),
                    searchService.searchOrganizations(query)
                ]);
                setProcesses(procResults);
                setOrganizations(orgResults);
            } catch (err) {
                console.error('Search failed', err);
            } finally {
                setLoading(false);
            }
        };

        performSearch();
    }, [query]);

    if (!query) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4">
                <Search className="w-16 h-16 text-gray-300 mb-4" />
                <h2 className="text-xl font-bold mb-2">Search our platform</h2>
                <p className="text-gray-500">Enter a query in the search bar above to find repositories or organizations.</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-github-border-light dark:border-github-border-dark">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Search className="w-5 h-5 text-gray-400" />
                    Search results for "{query}"
                </h1>
                <div className="text-sm text-gray-500">
                    Found {processes.length + organizations.length} results
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-github-link" />
                    <p className="mt-4 text-sm text-gray-500">Searching across the universe...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <section>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 px-1">Repositories ({processes.length})</h2>
                            {processes.length > 0 ? (
                                <div className="space-y-3">
                                    {processes.map((proc) => (
                                        <motion.div
                                            key={proc.id}
                                            whileHover={{ x: 4 }}
                                            onClick={() => navigate(`/repo/${proc.id}`)}
                                            className="p-4 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#161b22] hover:border-github-link cursor-pointer transition-all shadow-sm group"
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-3">
                                                    <GitBranch className="w-5 h-5 text-gray-400 group-hover:text-github-link transition-colors" />
                                                    <h3 className="font-bold text-lg text-github-link group-hover:underline">{proc.name}</h3>
                                                </div>
                                                <span className="text-[10px] px-2 py-0.5 border border-github-border-light dark:border-github-border-dark rounded-full text-gray-500 font-bold">
                                                    {proc.visibility}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                                {proc.description || 'No description provided.'}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center bg-gray-50 dark:bg-[#161b22]/50 border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                                    <p className="text-sm text-gray-500">No repositories matching your query.</p>
                                </div>
                            )}
                        </section>
                    </div>

                    <aside className="space-y-6">
                        <section>
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 px-1">Organizations ({organizations.length})</h2>
                            {organizations.length > 0 ? (
                                <div className="space-y-3">
                                    {organizations.map((org) => (
                                        <div
                                            key={org.id}
                                            onClick={() => navigate(`/org/${org.id}`)}
                                            className="p-3 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#161b22] hover:bg-gray-50 dark:hover:bg-[#1f2428] cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <Building className="w-4 h-4 text-gray-400" />
                                                <h4 className="font-bold text-sm text-github-link">{org.name}</h4>
                                            </div>
                                            <p className="text-xs text-gray-500 truncate">{org.description || 'Global organization portal.'}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-4 text-center text-xs text-gray-500 border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                                    No organizations found.
                                </div>
                            )}
                        </section>

                        <div className="p-4 rounded-md bg-[#ddf4ff] dark:bg-[#0c2d6b]/30 text-[#0969da] dark:text-[#58a6ff] text-xs flex gap-3">
                            <Info className="w-4 h-4 shrink-0" />
                            <p>Try searching by exact keywords or slug identifiers for more precise results.</p>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};
