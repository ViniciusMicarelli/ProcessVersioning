import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GitBranch, Plus, GitCommit, ChevronDown, Check, GitPullRequest, Clock, FileCode, ArrowLeft } from 'lucide-react';
import { Menu, Transition } from '@headlessui/react';
import { FileBrowser } from '../components/FileBrowser';
import { FileUploader } from '../components/FileUploader';
import { CreateBranchDialog } from '../components/CreateBranchDialog';
import { FileContentModal } from '../components/FileContentModal';
import { CommitHistory } from '../components/CommitHistory';
import { gitService, type Version, type Branch } from '../services/gitService';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

export const RepositoryPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [branches, setBranches] = useState<Branch[]>([]);
    const [currentBranch, setCurrentBranch] = useState<Branch | null>(null);
    const [version, setVersion] = useState<Version | null>(null);
    const [history, setHistory] = useState<Version[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUploaderOpen, setIsUploaderOpen] = useState(false);
    const [isBranchDialogOpen, setIsBranchDialogOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<{ id: string; name: string; path: string; content?: string | null } | null>(null);
    const [activeTab, setActiveTab] = useState<'files' | 'history'>('files');

    const fetchData = async () => {
        if (!slug) return;
        setError(null);
        try {
            const [branchList, historyData] = await Promise.all([
                gitService.getBranches(slug),
                gitService.getHistory(slug)
            ]);

            setBranches(branchList);
            setHistory(historyData);

            if (branchList.length > 0) {
                if (!currentBranch || !branchList.find(b => b.id === currentBranch.id)) {
                    const main = branchList.find(b => b.name === 'main') || branchList[0];
                    setCurrentBranch(main);
                    const versionData = await gitService.getVersion(main.current_version_id);
                    setVersion(versionData);
                } else {
                    const updated = branchList.find(b => b.id === currentBranch.id)!;
                    setCurrentBranch(updated);
                }
            }
        } catch (error: any) {
            console.error('Failed to fetch repo data', error);
            if (error.response?.status === 403) {
                setError("Access Denied: You don't have permission to view this private repository.");
            } else {
                setError("Failed to load repository. It might have been deleted or moved.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [slug]);

    const handleBranchChange = async (branch: Branch) => {
        setCurrentBranch(branch);
        setLoading(true);
        setActiveTab('files');
        setError(null);
        try {
            const versionData = await gitService.getVersion(branch.current_version_id);
            setVersion(versionData);
        } catch (err: any) {
            console.error('Failed to switch branch', err);
            setError("Failed to load branch data.");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectHistoryVersion = async (v: Version) => {
        setVersion(v);
        setActiveTab('files');
    };

    const handleUpload = async (newFiles: { name: string, content: string, path: string }[], commitMessage: string) => {
        if (!currentBranch || !version) return;

        try {
            const newVersion = await gitService.commitChanges(
                currentBranch.id,
                commitMessage,
                {}
            );

            await gitService.uploadFiles(newVersion.id, newFiles);
            await fetchData();

            const updatedBranches = await gitService.getBranches(slug!);
            const current = updatedBranches.find(b => b.id === currentBranch.id);
            if (current) {
                const refreshedVersion = await gitService.getVersion(current.current_version_id);
                setVersion(refreshedVersion);
            }

            setIsUploaderOpen(false);
        } catch (error: any) {
            console.error('Failed to upload files', error);
            const msg = error.response?.data?.detail || 'Failed to upload files. You might not have permission.';
            toast.error(msg);
        }
    };

    const handleSaveFile = async (newContent: string, commitMessage: string) => {
        if (!currentBranch || !selectedFile) return;

        try {
            const newVersion = await gitService.saveFile(
                currentBranch.id,
                selectedFile.path,
                selectedFile.name,
                newContent,
                commitMessage
            );

            await fetchData();
            setVersion(newVersion);

            const updatedFile = newVersion.files?.find(f => f.path === selectedFile.path && f.name === selectedFile.name);
            if (updatedFile) {
                setSelectedFile(updatedFile);
            }
        } catch (error: any) {
            console.error('Failed to save file', error);
            throw error;
        }
    };

    if (loading && !version && !error) {
        return <div className="p-8 text-center text-gray-500">Loading repository...</div>;
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto py-20 px-4 text-center">
                <div className="p-8 border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 rounded-lg">
                    <h2 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">Oops! Something went wrong</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-4 py-2 bg-github-link text-white rounded-md font-medium hover:bg-opacity-90 transition-all"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto py-6 px-4 space-y-4">
            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-github-link transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </button>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <Menu as="div" className="relative">
                        <Menu.Button className="flex items-center gap-2 px-3 py-1.5 bg-[#f6f8fa] dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md text-sm font-medium hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
                            <GitBranch className="w-4 h-4 text-gray-500" />
                            <span className="truncate max-w-[120px]">{currentBranch?.name || 'Branches'}</span>
                            <ChevronDown className="w-3 h-3 text-gray-400" />
                        </Menu.Button>

                        <Transition
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                        >
                            <Menu.Items className="absolute left-0 mt-1 w-64 origin-top-left bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md shadow-lg z-30 overflow-hidden focus:outline-none">
                                <div className="p-2 border-b border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-[#21262d] flex items-center justify-between">
                                    <span className="text-xs font-bold px-2">Switch branches</span>
                                    <button
                                        onClick={() => setIsBranchDialogOpen(true)}
                                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors flex items-center gap-1"
                                        title="Create new branch"
                                    >
                                        <div className="relative">
                                            <GitBranch className="w-3.5 h-3.5" />
                                            <Plus className="w-2 h-2 absolute -top-0.5 -right-0.5 font-bold" />
                                        </div>
                                    </button>
                                </div>
                                <div className="max-h-60 overflow-y-auto">
                                    {branches.map(b => (
                                        <Menu.Item key={b.id}>
                                            {({ active }) => (
                                                <button
                                                    onClick={() => handleBranchChange(b)}
                                                    className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-colors ${active ? 'bg-github-link text-white' : ''
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-2 truncate">
                                                        <GitBranch className="w-3 h-3 opacity-50" />
                                                        <span className="truncate">{b.name}</span>
                                                    </div>
                                                    {currentBranch?.id === b.id && <Check className="w-3 h-3" />}
                                                </button>
                                            )}
                                        </Menu.Item>
                                    ))}
                                </div>
                            </Menu.Items>
                        </Transition>
                    </Menu>

                    <div className="h-4 w-[1px] bg-gray-300 dark:bg-gray-700 mx-1 hidden md:block"></div>

                    <div
                        onClick={() => navigate(`/repo/${slug}/pulls`)}
                        className="flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-github-link cursor-pointer transition-colors"
                    >
                        <GitPullRequest className="w-4 h-4 mr-1 opacity-70" />
                        <span>Pull Requests</span>
                    </div>

                    <div className="h-4 w-[1px] bg-gray-300 dark:bg-gray-700 mx-1 hidden md:block"></div>

                    <div className="flex items-center text-sm font-medium text-gray-600 dark:text-gray-400">
                        <GitCommit className="w-4 h-4 mr-1 opacity-70" />
                        <span className="font-bold text-gray-900 dark:text-github-text-dark">{branches.length}</span>
                        <span className="ml-1">branches</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsBranchDialogOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#f6f8fa] dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <GitBranch className="w-4 h-4" />
                        New branch
                    </button>
                    <button
                        onClick={() => setIsUploaderOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#f6f8fa] dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add item
                    </button>
                    <button
                        onClick={() => navigate(`/repo/${slug}/pulls/new`)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md text-sm font-medium transition-colors shadow-sm"
                    >
                        New Pull Request
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 mb-4 border-b border-github-border-light dark:border-github-border-dark px-2">
                <button
                    onClick={() => setActiveTab('files')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all relative ${activeTab === 'files' ? 'text-github-link' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                        }`}
                >
                    <FileCode className="w-4 h-4" />
                    Files
                    {activeTab === 'files' && <motion.div layoutId="repo-tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-github-link" />}
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all relative ${activeTab === 'history' ? 'text-github-link' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                        }`}
                >
                    <Clock className="w-4 h-4" />
                    History
                    {activeTab === 'history' && <motion.div layoutId="repo-tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-github-link" />}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 min-h-[400px]">
                <AnimatePresence mode="wait">
                    {activeTab === 'files' ? (
                        <motion.div
                            key="files"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            {version && (
                                <FileBrowser
                                    files={version.files || []}
                                    onFileSelect={(file: any) => setSelectedFile(file)}
                                />
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="history"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <CommitHistory
                                versions={history}
                                currentVersionId={version?.id}
                                onSelectVersion={handleSelectHistoryVersion}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <FileUploader
                isOpen={isUploaderOpen}
                onClose={() => setIsUploaderOpen(false)}
                onUpload={handleUpload}
            />

            <FileContentModal
                isOpen={!!selectedFile}
                onClose={() => setSelectedFile(null)}
                fileName={selectedFile?.name || ''}
                content={selectedFile?.content || null}
                onSave={handleSaveFile}
            />

            <CreateBranchDialog
                isOpen={isBranchDialogOpen}
                onClose={() => setIsBranchDialogOpen(false)}
                onSuccess={fetchData}
                processId={slug!}
            />
        </div>
    );
};
