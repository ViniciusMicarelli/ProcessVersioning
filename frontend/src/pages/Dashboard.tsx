import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { organizationService, type Organization } from '../services/organizationService';
import { processService, type Process } from '../services/processService';
import { OrganizationCard } from '../components/OrganizationCard';
import { GitBranch, Mail, List as ListIcon, Activity, Plus, Loader2, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [personalProcesses, setPersonalProcesses] = useState<Process[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [orgsData, processesData] = await Promise.all([
                organizationService.getMyOrganizations(),
                processService.getProcesses()
            ]);
            setOrganizations(orgsData);
            setPersonalProcesses((processesData || []).filter(p => !p.owner_org_id));
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id: string) => {
        if (window.confirm(t('org.delete_warning'))) {
            try {
                await organizationService.deleteOrganization(id);
                setOrganizations(prev => prev.filter(org => org.id !== id));
            } catch (error) {
                alert("Failed to delete organization");
            }
        }
    };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                    onClick={() => navigate('/process/new')}
                    className="p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-all group"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-md text-[#2da44e]">
                            <Plus className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold">New Process</h3>
                    </div>
                    <p className="text-sm text-gray-500">Create a new workflow process from scratch.</p>
                </div>

                <div
                    onClick={() => navigate('/org/new')}
                    className="p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-all group"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-md text-github-link">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold">New Organization</h3>
                    </div>
                    <p className="text-sm text-gray-500">Collaborate with others in a shared workspace.</p>
                </div>

                <div
                    onClick={() => navigate('/invites')}
                    className="p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-all group"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-md text-purple-600">
                            <Mail className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold">Pending Invites</h3>
                    </div>
                    <p className="text-sm text-gray-500">Check and accept invitations to organizations.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <GitBranch className="w-5 h-5 text-gray-400" />
                                Personal Processes
                            </h2>
                        </div>
                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-github-link" /></div>
                        ) : personalProcesses.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                                {personalProcesses.map(process => (
                                    <div
                                        key={process.id}
                                        onClick={() => navigate(`/repo/${process.slug}`)}
                                        className="flex items-center justify-between p-4 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md hover:border-github-link cursor-pointer transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <GitBranch className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <h4 className="font-bold text-github-link">{process.name}</h4>
                                                <p className="text-xs text-gray-500">{process.description || 'No description'}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 border border-github-border-light dark:border-github-border-dark rounded-full text-gray-500">
                                            {process.visibility}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                                <p className="text-sm text-gray-500">You don't have any personal processes yet.</p>
                                <button onClick={() => navigate('/process/new')} className="text-github-link text-sm font-bold mt-2 hover:underline">Create your first process</button>
                            </div>
                        )}
                    </section>

                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-gray-400" />
                                My Organizations
                            </h2>
                        </div>
                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-github-link" /></div>
                        ) : organizations.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2">
                                {organizations.map(org => (
                                    <OrganizationCard
                                        key={org.id}
                                        organization={org}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                                <p className="text-sm text-gray-500">You don't belong to any organizations yet.</p>
                                <button onClick={() => navigate('/org/new')} className="text-github-link text-sm font-bold mt-2 hover:underline">Create an organization</button>
                            </div>
                        )}
                    </section>
                </div>

                <div className="space-y-6">
                    <section className="bg-[#f6f8fa] dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md p-4">
                        <h2 className="text-base font-bold mb-4 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-gray-400" />
                            Recent activity
                        </h2>
                        <div className="space-y-4">
                            <p className="text-xs text-gray-500">No recent activity to show.</p>
                            {/* In the future, we can list recent commits or PRs here */}
                        </div>
                    </section>

                    <section className="p-4 border border-github-border-light dark:border-github-border-dark rounded-md">
                        <h3 className="text-sm font-bold mb-3">Explore</h3>
                        <ul className="space-y-2 text-sm text-github-link">
                            <li className="hover:underline flex items-center gap-2 cursor-pointer" onClick={() => navigate('/search')}>
                                <ListIcon className="w-4 h-4 text-gray-400 text-small" />
                                Browse all repositories
                            </li>
                            <li className="hover:underline flex items-center gap-2 cursor-pointer text-purple-600 dark:text-purple-400" onClick={() => navigate('/heuristics')}>
                                <Activity className="w-4 h-4 opacity-70" />
                                Review UI Heuristics
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
};
