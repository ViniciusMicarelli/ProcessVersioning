import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { organizationService, type Organization } from '../services/organizationService';
import { Building2, Plus, Loader2, Search, ArrowLeft, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export const OrganizationListPage: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const data = await organizationService.getMyOrganizations();
                setOrganizations(data || []);
            } catch (error) {
                console.error('Failed to fetch organizations', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrganizations();
    }, []);

    const filteredOrganizations = organizations.filter(o =>
        o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.slug.toLowerCase().includes(searchQuery.toLowerCase())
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
                        <Building2 className="w-6 h-6 text-gray-500" />
                        My Organizations
                    </h1>
                    <p className="text-gray-500 mt-1">All organizations you belong to or manage.</p>
                </div>
                <button
                    onClick={() => navigate('/org/new')}
                    className="flex items-center gap-2 bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-2 rounded-md text-sm font-bold transition-colors shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    New Organization
                </button>
            </div>

            <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Find an organization..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link focus:border-transparent outline-none transition-shadow"
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-github-link" />
                </div>
            ) : filteredOrganizations.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                    {filteredOrganizations.map((org, index) => {
                        const isAdmin = org.permissions?.includes('org:admin');
                        return (
                            <motion.div
                                key={org.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.03 }}
                                onClick={() => navigate(`/org/${org.slug}`)}
                                className="flex items-center justify-between p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-md">
                                        <Building2 className="w-6 h-6 text-gray-500" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-github-link hover:underline">{org.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-500">@{org.slug}</span>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full border border-github-border-light dark:border-github-border-dark font-medium uppercase text-gray-500">
                                                {t(`org.${org.role?.toLowerCase() || 'member'}`)}
                                            </span>
                                            {isAdmin && (
                                                <ShieldCheck className="w-3 h-3 text-green-600" />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-16 border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                    <Building2 className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No organizations found</h3>
                    <p className="text-gray-500 mt-1">Create or join an organization to collaborate with your team.</p>
                    <button
                        onClick={() => navigate('/org/new')}
                        className="mt-4 text-github-link hover:underline text-sm font-bold"
                    >
                        Create a new organization
                    </button>
                </div>
            )}
        </div>
    );
};
