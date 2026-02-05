import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Check, X, Loader2, Building2 } from 'lucide-react';
import type { Invite } from '../services/inviteService';
import { inviteService } from '../services/inviteService';
import { motion, AnimatePresence } from 'framer-motion';

export const InvitesPage: React.FC = () => {
    const { t } = useTranslation();
    const [invites, setInvites] = useState<Invite[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<string | null>(null);

    const fetchInvites = async () => {
        try {
            const data = await inviteService.getMyInvites();
            setInvites(data);
        } catch (error) {
            console.error('Failed to fetch invites', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvites();
    }, []);

    const handleAccept = async (token: string, id: string) => {
        setProcessing(id);
        try {
            await inviteService.acceptInvite(token);
            setInvites(invites.filter(i => i.id !== id));
        } catch (error) {
            console.error('Failed to accept invite', error);
        } finally {
            setProcessing(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-github-link" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="flex items-center gap-2 mb-6">
                <Mail className="w-6 h-6 text-gray-500" />
                <h1 className="text-2xl font-bold">{t('invites.title', 'Invitations')}</h1>
            </div>

            {invites.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-[#161b22] rounded-lg border border-github-border-light dark:border-github-border-dark">
                    <Mail className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h2 className="text-xl font-semibold mb-2">{t('invites.empty_title', 'No pending invitations')}</h2>
                    <p className="text-gray-500">{t('invites.empty_desc', "You don't have any invitations to join organizations at the moment.")}</p>
                </div>
            ) : (
                <div className="space-y-4">
                    <AnimatePresence>
                        {invites.map((invite) => (
                            <motion.div
                                key={invite.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex items-center justify-between p-4 bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md shadow-sm"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-md">
                                        <Building2 className="w-6 h-6 text-github-link" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">
                                            Invitation to join <span className="text-github-link">{invite.organization?.name || 'an organization'}</span>
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            Role: <span className="font-medium text-gray-700 dark:text-gray-300">{invite.role}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleAccept(invite.token, invite.id)}
                                        disabled={!!processing}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                                    >
                                        {processing === invite.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                        Accept
                                    </button>
                                    <button
                                        disabled={!!processing}
                                        className="flex items-center gap-1 px-3 py-1.5 border border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-gray-800 text-red-600 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                                    >
                                        <X className="w-4 h-4" />
                                        Decline
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};
