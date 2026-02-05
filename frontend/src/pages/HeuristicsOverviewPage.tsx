import React from 'react';
import { useNavigate } from 'react-router-dom';
import { heuristics } from '../data/heuristicsData';
import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';

export const HeuristicsOverviewPage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <header className="text-center space-y-4">
                <h1 className="text-4xl font-bold tracking-tight">10 Heuristics for UI Design</h1>
                <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                    Nielsen's heuristics are the most-used usability inspection methods in the field of human-computer interaction.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {heuristics.map((h, index) => {
                    const IconComponent = (Icons as any)[h.icon];
                    return (
                        <motion.div
                            key={h.slug}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => navigate(`/heuristics/${h.slug}`)}
                            className="group p-6 bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-xl hover:border-github-link cursor-pointer transition-all shadow-sm hover:shadow-md"
                        >
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-github-link/10 rounded-lg text-github-link group-hover:bg-github-link group-hover:text-white transition-colors">
                                    {IconComponent && <IconComponent className="w-6 h-6" />}
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-lg font-bold group-hover:text-github-link transition-colors">
                                        {index + 1}. {h.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 leading-relaxed">
                                        {h.description}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
