import React from 'react';
import { Settings as SettingsIcon, Bell, Lock, Globe, Monitor, CreditCard } from 'lucide-react';

export const SettingsPage: React.FC = () => {
    const settingsSections = [
        { icon: Globe, label: 'Appearance', desc: 'Customize themes and interface languages.' },
        { icon: Bell, label: 'Notifications', desc: 'Configure how you receive updates.' },
        { icon: Lock, label: 'Security', desc: 'Password, 2FA and active sessions.' },
        { icon: Monitor, label: 'Desktop App', desc: 'Sync settings with your desktop client.' },
        { icon: CreditCard, label: 'Billing', desc: 'Manage your subscription and invoices.' },
    ];

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8 border-b border-github-border-light dark:border-github-border-dark pb-4">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <SettingsIcon className="w-6 h-6 text-gray-400" />
                    Account Settings
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {settingsSections.map((section) => (
                    <button
                        key={section.label}
                        className="flex items-start gap-4 p-4 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#161b22] hover:bg-gray-50 dark:hover:bg-[#1f2428] transition-colors text-left group"
                    >
                        <div className="p-2 bg-gray-100 dark:bg-[#0d1117] rounded-lg group-hover:bg-github-link/10 transition-colors">
                            <section.icon className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-github-link transition-colors" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">{section.label}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{section.desc}</p>
                        </div>
                    </button>
                ))}
            </div>

            <div className="mt-8 p-6 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-md">
                <h3 className="text-red-700 dark:text-red-400 font-bold mb-2">Danger Zone</h3>
                <p className="text-sm text-red-600 dark:text-red-400/70 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition-colors">
                    Delete Account
                </button>
            </div>
        </div>
    );
};
