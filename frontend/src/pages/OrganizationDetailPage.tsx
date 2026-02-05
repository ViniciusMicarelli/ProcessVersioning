import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Search, Loader2, GitBranch, Layout, Settings, Users, Mail, ArrowLeft } from 'lucide-react';
import { processService, type Process } from '../services/processService';
import { organizationService, type Organization, type OrganizationMember } from '../services/organizationService';
import { CreateProcessDialog } from '../components/CreateProcessDialog';
import { InviteDialog } from '../components/InviteDialog';

export const OrganizationDetailPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();

    const [organization, setOrganization] = useState<Organization | null>(null);
    const [processes, setProcesses] = useState<Process[]>([]);
    const [members, setMembers] = useState<OrganizationMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'processes' | 'members'>('processes');

    const fetchData = async () => {
        if (!slug) return;
        try {
            const orgData = await organizationService.getOrganization(slug);
            setOrganization(orgData);

            const [processesData, membersData] = await Promise.all([
                processService.getProcesses(orgData.id),
                organizationService.getMembers(orgData.id)
            ]);
            setOrganization(orgData);
            setProcesses(processesData);
            setMembers(membersData);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [slug]);

    const filteredProcesses = processes.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <Loader2 className="w-10 h-10 animate-spin text-github-link" />
            </div>
        );
    }

    if (!organization) {
        return <div>Organization not found</div>;
    }

    return (
        <div className="space-y-6">
            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </button>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-github-border-light dark:border-github-border-dark pb-6">
                <div>
                    <h1 className="text-2xl font-semibold flex items-center gap-2">
                        <Layout className="w-6 h-6 text-gray-500" />
                        {organization.name}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        @{organization.slug}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {organization.permissions.includes('org:edit') && (
                        <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors">
                            <Settings className="w-4 h-4" />
                            Settings
                        </button>
                    )}
                    <button
                        onClick={() => setIsCreateDialogOpen(true)}
                        className="flex items-center gap-2 bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        New Process
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-6 border-b border-github-border-light dark:border-github-border-dark">
                <button
                    onClick={() => setActiveTab('processes')}
                    className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'processes'
                        ? 'border-github-link text-github-text-light dark:text-github-text-dark'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                >
                    <GitBranch className="w-4 h-4" />
                    Processes
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full text-[10px]">
                        {processes.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('members')}
                    className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === 'members'
                        ? 'border-github-link text-github-text-light dark:text-github-text-dark'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                        }`}
                >
                    <Users className="w-4 h-4" />
                    Members
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full text-[10px]">
                        {members.length}
                    </span>
                </button>
            </div>

            {activeTab === 'processes' ? (
                <>
                    <div className="flex items-center gap-4">
                        <div className="flex-1 relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Find a process..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-1.5 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md text-sm focus:ring-2 focus:ring-github-link focus:border-transparent outline-none transition-shadow"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                        {filteredProcesses.length > 0 ? (
                            filteredProcesses.map(process => (
                                <div
                                    key={process.id}
                                    className="flex items-center justify-between p-4 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#0d1117] hover:bg-gray-50 dark:hover:bg-[#161b22] transition-colors"
                                >
                                    <div className="flex items-start gap-3">
                                        <GitBranch className="w-5 h-5 text-gray-500 mt-1" />
                                        <div>
                                            <h3
                                                onClick={() => navigate(`/repo/${process.id}`)}
                                                className="text-base font-semibold text-github-link hover:underline cursor-pointer"
                                            >
                                                {process.name}
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Updated recently
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs px-2 py-0.5 rounded-full border border-github-border-light dark:border-github-border-dark text-gray-500 font-medium">
                                            {process.visibility}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 border border-dashed border-github-border-light dark:border-github-border-dark rounded-md">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No processes yet</h3>
                                <p className="text-gray-500 mt-1">Get started by creating a new process.</p>
                                <button
                                    onClick={() => setIsCreateDialogOpen(true)}
                                    className="mt-4 text-github-link hover:underline text-sm font-medium"
                                >
                                    Create your first process
                                </button>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-github-border-light dark:border-github-border-dark pb-4">
                        <h2 className="text-lg font-semibold">Organization Members</h2>
                        <button
                            onClick={() => setIsInviteDialogOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md text-sm font-medium transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                            Invite User
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                        {members.map(member => (
                            <div
                                key={member.user.id}
                                className="flex items-center justify-between p-4 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#0d1117]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-github-link/10 flex items-center justify-center text-github-link font-bold">
                                        {(member.user.full_name || member.user.username || '?').charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-github-text-light dark:text-github-text-dark">
                                            {member.user.full_name || member.user.username}
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            {member.user.email}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs px-2 py-0.5 rounded-full border border-github-border-light dark:border-github-border-dark text-gray-500 bg-gray-50 dark:bg-gray-800">
                                        {member.role}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <CreateProcessDialog
                isOpen={isCreateDialogOpen}
                onClose={() => setIsCreateDialogOpen(false)}
                onSuccess={fetchData}
                orgId={organization.id}
            />

            <InviteDialog
                isOpen={isInviteDialogOpen}
                onClose={() => setIsInviteDialogOpen(false)}
                orgId={organization.id}
                currentUserRole={organization.role}
            />
        </div>
    );
};
