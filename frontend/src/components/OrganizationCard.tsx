import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Settings, Trash2, ShieldCheck, MoreHorizontal } from 'lucide-react';
import type { Organization } from '../services/organizationService';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface OrganizationCardProps {
    organization: Organization;
    onDelete?: (id: string) => void;
    onEdit?: (id: string) => void;
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({ organization, onDelete, onEdit }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const canEdit = organization.permissions.includes('org:edit');
    const canDelete = organization.permissions.includes('org:delete');
    const isAdmin = organization.permissions.includes('org:admin');

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between p-4 border border-github-border-light dark:border-github-border-dark rounded-md hover:bg-[#f6f8fa] dark:hover:bg-[#161b22] transition-colors group"
        >
            <div className="flex items-center gap-4">
                <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-md">
                    <Building2 className="w-6 h-6 text-gray-500" />
                </div>
                <div>
                    <h3
                        onClick={() => navigate(`/org/${organization.slug}`)}
                        className="font-semibold text-github-link hover:underline cursor-pointer"
                    >
                        {organization.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400">@{organization.slug}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full border border-github-border-light dark:border-github-border-dark font-medium uppercase text-gray-500">
                            {t(`org.${organization.role?.toLowerCase() || 'member'}`)}
                        </span>
                        {isAdmin && (
                            <ShieldCheck className="w-3 h-3 text-green-600" />
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {canEdit && (
                    <button
                        onClick={() => onEdit?.(organization.id)}
                        className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"
                        title={t('common.edit')}
                    >
                        <Settings className="w-4 h-4" />
                    </button>
                )}
                {canDelete && (
                    <button
                        onClick={() => onDelete?.(organization.id)}
                        className="p-1.5 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors"
                        title={t('common.delete')}
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
                <button className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
};
