import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { heuristics } from '../data/heuristicsData';
import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronRight, ChevronLeft } from 'lucide-react';

export const HeuristicDetailPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();

    const currentIndex = heuristics.findIndex(h => h.slug === slug);
    const heuristic = heuristics[currentIndex];

    if (!heuristic) {
        return <div className="text-center py-20">Heuristic not found</div>;
    }

    const IconComponent = (Icons as any)[heuristic.icon];
    const prevHeuristic = currentIndex > 0 ? heuristics[currentIndex - 1] : null;
    const nextHeuristic = currentIndex < heuristics.length - 1 ? heuristics[currentIndex + 1] : null;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <button
                onClick={() => navigate('/heuristics')}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to All Heuristics
            </button>

            <motion.div
                key={slug}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-2xl p-8 shadow-sm"
            >
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 bg-github-link/10 rounded-2xl text-github-link">
                        {IconComponent && <IconComponent className="w-10 h-10" />}
                    </div>
                    <div>
                        <span className="text-sm font-bold text-github-link uppercase tracking-wider">Heuristic #{currentIndex + 1}</span>
                        <h1 className="text-3xl font-bold">{heuristic.title}</h1>
                    </div>
                </div>

                <div className="prose dark:prose-invert max-w-none">
                    <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
                        {heuristic.details}
                    </p>

                    <div className="bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-xl p-6">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Icons.CheckCircle2 className="w-5 h-5 text-green-500" />
                            Why it matters
                        </h2>
                        <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                            <li>• Enhances user trust through transparency</li>
                            <li>• Reduces user anxiety by providing clarity</li>
                            <li>• Helps users feel in control of their experience</li>
                            <li>• Minimizes the risk of errors and frustration</li>
                        </ul>
                    </div>
                </div>
            </motion.div>

            <div className="flex items-center justify-between gap-4 pt-8 border-t border-github-border-light dark:border-github-border-dark">
                {prevHeuristic ? (
                    <button
                        onClick={() => navigate(`/heuristics/${prevHeuristic.slug}`)}
                        className="flex flex-col items-start gap-1 p-4 rounded-xl border border-github-border-light dark:border-github-border-dark hover:border-github-link transition-all group max-w-[45%]"
                    >
                        <div className="flex items-center gap-1 text-xs text-gray-500 font-bold uppercase">
                            <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                            Previous
                        </div>
                        <span className="text-sm font-bold truncate w-full">{prevHeuristic.title}</span>
                    </button>
                ) : <div />}

                {nextHeuristic ? (
                    <button
                        onClick={() => navigate(`/heuristics/${nextHeuristic.slug}`)}
                        className="flex flex-col items-end gap-1 p-4 rounded-xl border border-github-border-light dark:border-github-border-dark hover:border-github-link transition-all group text-right max-w-[45%]"
                    >
                        <div className="flex items-center gap-1 text-xs text-gray-500 font-bold uppercase">
                            Next
                            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </div>
                        <span className="text-sm font-bold truncate w-full">{nextHeuristic.title}</span>
                    </button>
                ) : <div />}
            </div>
        </div>
    );
};
