import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Loader2, Globe, Lock, ArrowLeft } from 'lucide-react';
import { organizationService } from '../services/organizationService';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export const CreateOrganizationPage: React.FC = () => {
    useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        visibility: 'PUBLIC' as 'PUBLIC' | 'PRIVATE'
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await organizationService.createOrganization({
                name: formData.name,
                slug: formData.slug
            });
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create organization');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4 space-y-4">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back
            </button>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                <div className="text-center">
                    <div className="inline-flex items-center justify-center p-3 bg-github-link/10 rounded-full mb-4">
                        <Building2 className="w-10 h-10 text-github-link" />
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Create a new organization</h1>
                    <p className="text-gray-500 mt-2">Bring your team together and start collaborating on repositories.</p>
                </div>

                <div className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md p-6 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-md font-medium">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-1">Organization name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-8-]/g, '');
                                        setFormData({ ...formData, name, slug });
                                    }}
                                    placeholder="Enter your organization name"
                                    className="w-full px-3 py-2 bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                                />
                            </div>

                            {/* Slug field is now hidden and automated */}
                            <input type="hidden" name="slug" value={formData.slug} />
                        </div>

                        <div className="space-y-3">
                            <label className="block text-sm font-semibold">Visibility</label>
                            <label className="flex items-start gap-3 p-3 border border-github-border-light dark:border-github-border-dark rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1 accent-github-link"
                                    checked={formData.visibility === 'PUBLIC'}
                                    onChange={() => setFormData({ ...formData, visibility: 'PUBLIC' })}
                                />
                                <div>
                                    <div className="flex items-center gap-2 font-semibold text-sm">
                                        <Globe className="w-4 h-4 text-gray-500" /> Public
                                    </div>
                                    <p className="text-xs text-gray-500">Anyone on the internet can see this organization.</p>
                                </div>
                            </label>

                            <label className="flex items-start gap-3 p-3 border border-github-border-light dark:border-github-border-dark rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1 accent-github-link"
                                    checked={formData.visibility === 'PRIVATE'}
                                    onChange={() => setFormData({ ...formData, visibility: 'PRIVATE' })}
                                />
                                <div>
                                    <div className="flex items-center gap-2 font-semibold text-sm">
                                        <Lock className="w-4 h-4 text-gray-500" /> Private
                                    </div>
                                    <p className="text-xs text-gray-500">You choose who can see this organization.</p>
                                </div>
                            </label>
                        </div>

                        <div className="pt-4 border-t border-github-border-light dark:border-github-border-dark">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#2da44e] hover:bg-[#2c974b] text-white py-2 rounded-md font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                            >
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                Create organization
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};
