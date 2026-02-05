import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Search, Bell, ChevronDown, Languages, Plus, Building2, GitBranch } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';


export const Navbar: React.FC = () => {
    const { t, i18n } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNewOpen, setIsNewOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleLanguage = () => {
        const nextLng = i18n.language === 'en' ? 'pt' : 'en';
        i18n.changeLanguage(nextLng);
    };

    return (
        <nav className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-[#f6f8fa] dark:bg-[#010409] border-b border-github-border-light dark:border-github-border-dark">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
                    <img src="/git.png" alt="Git Clone" className="w-8 h-8 object-contain hover:opacity-70 transition-opacity" />
                    <span className="hidden lg:block font-bold text-sm">Git Clone</span>
                </div>

                <nav className="hidden sm:flex items-center gap-4 text-sm font-semibold">
                    <button onClick={() => navigate('/dashboard')} className="hover:text-github-link transition-colors">Dashboard</button>
                    <button onClick={() => navigate('/search')} className="hover:text-github-link transition-colors">Repositories</button>
                </nav>

                <div className="hidden md:flex items-center bg-white dark:bg-transparent border border-github-border-light dark:border-github-border-dark rounded-md px-2 py-1 w-64 focus-within:ring-2 focus-within:ring-github-link">
                    <Search className="w-4 h-4 text-gray-500 mr-2" />
                    <input
                        type="text"
                        placeholder={t('common.search')}
                        className="bg-transparent border-none outline-none text-sm w-full dark:text-github-text-dark"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                navigate(`/search?q=${encodeURIComponent(e.currentTarget.value)}`);
                            }
                        }}
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <button onClick={toggleLanguage} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors" title={t('common.language')}>
                    <Languages className="w-5 h-5" />
                </button>

                <button onClick={toggleTheme} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors">
                    {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>

                <button
                    onClick={() => navigate('/invites')}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors relative"
                    title={t('common.notifications', 'Invitations')}
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#f6f8fa] dark:border-[#010409]"></span>
                </button>

                <div className="relative">
                    <button
                        onClick={() => setIsNewOpen(!isNewOpen)}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors flex items-center gap-1"
                        title="Create new..."
                    >
                        <Plus className="w-5 h-5" />
                        <ChevronDown className="w-3 h-3" />
                    </button>

                    <AnimatePresence>
                        {isNewOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsNewOpen(false)} />
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md shadow-lg z-50 overflow-hidden"
                                >
                                    <div className="py-1">
                                        <button
                                            onClick={() => { navigate('/process/new'); setIsNewOpen(false); }}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-github-link hover:text-white transition-colors flex items-center gap-2"
                                        >
                                            <GitBranch className="w-4 h-4" /> New process
                                        </button>
                                        <button
                                            onClick={() => { navigate('/org/new'); setIsNewOpen(false); }}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-github-link hover:text-white transition-colors flex items-center gap-2"
                                        >
                                            <Building2 className="w-4 h-4" /> New organization
                                        </button>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                <div className="relative">
                    <div
                        className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                        <img
                            src={user?.avatar_url || `https://github.com/identicons/${user?.username || 'antigravity'}.png`}
                            alt="Avatar"
                            className="w-6 h-6 rounded-full border border-github-border-light dark:border-github-border-dark object-cover"
                        />
                        <ChevronDown className="w-4 h-4" />
                    </div>

                    <AnimatePresence>
                        {isProfileOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-md shadow-lg z-50 overflow-hidden"
                                >
                                    <div className="px-4 py-2 border-b border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-transparent">
                                        <p className="text-xs text-gray-500">Signed in as</p>
                                        <p className="text-sm font-bold truncate">{user?.username}</p>
                                    </div>
                                    <div className="py-1">
                                        <button
                                            onClick={() => { navigate('/profile'); setIsProfileOpen(false); }}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-github-link hover:text-white transition-colors"
                                        >
                                            Your profile
                                        </button>
                                        <button
                                            onClick={() => { navigate('/settings'); setIsProfileOpen(false); }}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-github-link hover:text-white transition-colors"
                                        >
                                            Settings
                                        </button>
                                    </div>
                                    <div className="py-1 border-t border-github-border-light dark:border-github-border-dark">
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm hover:bg-red-600 hover:text-white transition-colors"
                                        >
                                            Sign out
                                        </button>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </nav>
    );
};
