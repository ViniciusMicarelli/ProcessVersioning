import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Globe, Lock, Building2, User, ArrowLeft } from 'lucide-react';
import { processService } from '../services/processService';
import { organizationService, type Organization } from '../services/organizationService';
import { motion } from 'framer-motion';

export const CreateProcessPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        visibility: 'PUBLIC' as 'PUBLIC' | 'PRIVATE',
        owner: 'personal' 
    });

    useEffect(() => {
        const fetchOrgs = async () => {
            try {
                const data = await organizationService.getMyOrganizations();
                setOrganizations(data);
            } catch (err) {
                console.error('Failed to fetch organizations', err);
            }
        };
        fetchOrgs();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const process = await processService.createProcess({
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                visibility: formData.visibility,
                owner_org_id: formData.owner === 'personal' ? undefined : formData.owner
            });
            navigate(`/repo/${process.slug}`);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create process');
        } finally {
            setLoading(false);
        }
    };

    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
    };

    return (
        <div className="max-w-3xl mx-auto py-12 px-4 space-y-4">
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
                <div className="border-b border-github-border-light dark:border-github-border-dark pb-6">
                    <h1 className="text-3xl font-extrabold tracking-tight">Create a new process</h1>
                    <p className="text-gray-500 mt-2">
                        A process contains all your workflow files, including the revision history.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-md font-medium">
                            {error}
                        </div>
                    )}

                    <div className="flex items-end gap-3">
                        <div className="flex-1 max-w-[200px]">
                            <label className="block text-sm font-semibold mb-1 text-github-text-light dark:text-github-text-dark">Owner</label>
                            <div className="relative">
                                <select
                                    value={formData.owner}
                                    onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                                    className="w-full pl-3 pr-10 py-1.5 bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link outline-none appearance-none cursor-pointer"
                                >
                                    <option value="personal">Personal</option>
                                    {organizations.map(org => (
                                        <option key={org.id} value={org.id}>{org.name}</option>
                                    ))}
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                    {formData.owner === 'personal' ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                                </div>
                            </div>
                        </div>
                        <div className="text-2xl text-gray-400 mb-1">/</div>
                        <div className="flex-[2]">
                            <label className="block text-sm font-semibold mb-1 text-github-text-light dark:text-github-text-dark">Process name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => {
                                    const name = e.target.value;
                                    setFormData(prev => ({
                                        ...prev,
                                        name,
                                        slug: generateSlug(name)
                                    }));
                                }}
                                placeholder="my-awesome-process"
                                className="w-full px-3 py-1.5 bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link outline-none transition-all"
                            />
                        </div>
                    </div>

                    <p className="text-xs text-gray-500">
                        Great process names are short and memorable. Need inspiration? How about <span className="font-bold text-green-600">fuzzy-workflow</span>?
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1 text-github-text-light dark:text-github-text-dark">Description <span className="text-xs font-normal text-gray-500">(optional)</span></label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-3 py-1.5 bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link outline-none transition-all"
                            />
                        </div>

                        <div className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden">
                            <label className={`flex items-start gap-3 p-4 border-b border-github-border-light dark:border-github-border-dark cursor-pointer transition-colors ${formData.visibility === 'PUBLIC' ? 'bg-blue-50/30 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}>
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1 accent-github-link"
                                    checked={formData.visibility === 'PUBLIC'}
                                    onChange={() => setFormData({ ...formData, visibility: 'PUBLIC' })}
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 font-semibold text-sm">
                                        <Globe className="w-4 h-4 text-gray-500" /> Public
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">Anyone on the internet can see this process. You choose who can commit.</p>
                                </div>
                            </label>

                            <label className={`flex items-start gap-3 p-4 cursor-pointer transition-colors ${formData.visibility === 'PRIVATE' ? 'bg-blue-50/30 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}>
                                <input
                                    type="radio"
                                    name="visibility"
                                    className="mt-1 accent-github-link"
                                    checked={formData.visibility === 'PRIVATE'}
                                    onChange={() => setFormData({ ...formData, visibility: 'PRIVATE' })}
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 font-semibold text-sm">
                                        <Lock className="w-4 h-4 text-gray-500" /> Private
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">You choose who can see and commit to this process.</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-github-border-light dark:border-github-border-dark">
                        <button
                            type="submit"
                            disabled={loading || !formData.name}
                            className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-6 py-2 rounded-md font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
                        >
                            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                            Create process
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};
