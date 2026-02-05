import React, { useState } from 'react';
import { X, Mail, Shield, Loader2 } from 'lucide-react';
import { inviteService } from '../services/inviteService';
import { motion } from 'framer-motion';

interface InviteDialogProps {
    orgId: string;
    isOpen: boolean;
    onClose: () => void;
    currentUserRole?: string | null;
}

export const InviteDialog: React.FC<InviteDialogProps> = ({ orgId, isOpen, onClose, currentUserRole }) => {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await inviteService.createInvite(orgId, email, role);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setEmail('');
                onClose();
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to send invitation');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-lg shadow-xl w-full max-w-md overflow-hidden"
            >
                <div className="flex items-center justify-between p-4 border-b border-github-border-light dark:border-github-border-dark">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Mail className="w-5 h-5 text-gray-400" />
                        Invite someone
                    </h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm rounded-md">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 text-sm rounded-md">
                            Invitation sent successfully!
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Email address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="e.g. name@example.com"
                            className="w-full px-3 py-2 bg-[#f6f8fa] dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Role</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setRole('MEMBER')}
                                className={`flex items-center justify-center gap-2 px-3 py-2 border rounded-md text-sm font-medium transition-all ${role === 'MEMBER'
                                    ? 'border-github-link bg-github-link/10 text-github-link ring-1 ring-github-link'
                                    : 'border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600'
                                    }`}
                            >
                                Member
                            </button>
                            <button
                                type="button"
                                disabled={currentUserRole === 'MEMBER'}
                                onClick={() => setRole('ADMIN')}
                                className={`flex items-center justify-center gap-2 px-3 py-2 border rounded-md text-sm font-medium transition-all ${role === 'ADMIN'
                                    ? 'border-github-link bg-github-link/10 text-github-link ring-1 ring-github-link'
                                    : 'border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600'
                                    } ${currentUserRole === 'MEMBER' ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                            >
                                <Shield className="w-4 h-4" />
                                Admin
                            </button>
                        </div>
                        {currentUserRole === 'MEMBER' && (
                            <p className="text-[10px] text-gray-500 mt-1">
                                Only administrators can invite other administrators.
                            </p>
                        )}
                    </div>

                    <div className="pt-2 flex justify-end gap-2 text-sm">
                        <button
                            type="submit"
                            disabled={loading || success}
                            className="bg-[#2da44e] hover:bg-[#2c974b] text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send invitation'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};
