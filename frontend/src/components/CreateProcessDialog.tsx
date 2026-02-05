import React, { useState } from 'react';
import { X, Loader2, Globe, Lock } from 'lucide-react';
import { processService } from '../services/processService';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

interface CreateProcessDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    orgId?: string;
}

export const CreateProcessDialog: React.FC<CreateProcessDialogProps> = ({ isOpen, onClose, onSuccess, orgId }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        visibility: 'PUBLIC' as 'PUBLIC' | 'PRIVATE'
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await processService.createProcess({
                ...formData,
                owner_org_id: orgId
            });
            onSuccess();
            onClose();
            setFormData({ name: '', slug: '', description: '', visibility: 'PUBLIC' });
        } catch (error) {
            console.error('Failed to create process', error);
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
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-[#1c2128] p-6 text-left align-middle shadow-xl transition-all border border-github-border-light dark:border-github-border-dark">
                                <div className="flex items-center justify-between mb-4">
                                    <Dialog.Title as="h3" className="text-lg font-medium leading-6">
                                        Create new process
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Name
                                        </label>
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
                                            className="w-full px-3 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link focus:border-transparent outline-none transition-shadow"
                                            placeholder="My Process"
                                        />
                                    </div>

                                    {/* Slug field is now hidden and automated */}
                                    <input type="hidden" name="slug" value={formData.slug} />

                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Description
                                        </label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-3 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link focus:border-transparent outline-none transition-shadow h-24 resize-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Visibility
                                        </label>
                                        <div className="flex gap-4">
                                            <label className={`flex-1 flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${formData.visibility === 'PUBLIC' ? 'border-github-link bg-blue-50 dark:bg-blue-900/20' : 'border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    className="mt-1"
                                                    checked={formData.visibility === 'PUBLIC'}
                                                    onChange={() => setFormData({ ...formData, visibility: 'PUBLIC' })}
                                                />
                                                <div>
                                                    <div className="flex items-center gap-2 font-medium">
                                                        <Globe className="w-4 h-4" />
                                                        Public
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1">Anyone can see this process.</p>
                                                </div>
                                            </label>

                                            <label className={`flex-1 flex items-start gap-3 p-3 border rounded-md cursor-pointer transition-colors ${formData.visibility === 'PRIVATE' ? 'border-github-link bg-blue-50 dark:bg-blue-900/20' : 'border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                                                <input
                                                    type="radio"
                                                    name="visibility"
                                                    className="mt-1"
                                                    checked={formData.visibility === 'PRIVATE'}
                                                    onChange={() => setFormData({ ...formData, visibility: 'PRIVATE' })}
                                                />
                                                <div>
                                                    <div className="flex items-center gap-2 font-medium">
                                                        <Lock className="w-4 h-4" />
                                                        Private
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1">You choose who can see and commit.</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#2da44e] hover:bg-[#2c974b] rounded-md transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                            Create process
                                        </button>
                                    </div>
                                </form>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};
