import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Loader2, CheckCircle, Edit2 } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export const ProfilePage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const [fullName, setFullName] = useState(user?.full_name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [username, setUsername] = useState(user?.username || '');
    const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            setFullName(user.full_name || '');
            setEmail(user.email || '');
            setUsername(user.username || '');
            setAvatarUrl(user.avatar_url || '');
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            await userService.updateMe({
                full_name: fullName,
                email: email,
                username: username,
                avatar_url: avatarUrl
            });
            await refreshUser();
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-2xl font-bold mb-2">Public profile</h1>
                <p className="text-gray-500 dark:text-gray-400">Control how your profile appears to others on the platform.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <AnimatePresence>
                            {success && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-md flex items-center gap-2"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    Profile updated successfully!
                                </motion.div>
                            )}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-md"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold block">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                                    placeholder="Your public name"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold block">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold block">Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-2 bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md focus:ring-2 focus:ring-github-link outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold block">Avatar</label>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => document.getElementById('avatar-upload')?.click()}
                                    className="px-4 py-2 bg-white dark:bg-[#21262d] border border-github-border-light dark:border-github-border-dark rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#30363d] transition-all shadow-sm flex items-center gap-2"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    Change Avatar
                                </button>
                                {avatarUrl && (
                                    <button
                                        type="button"
                                        onClick={() => setAvatarUrl('')}
                                        className="text-xs text-red-500 hover:underline"
                                    >
                                        Remove Avatar
                                    </button>
                                )}
                                <input
                                    id="avatar-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setAvatarUrl(reader.result as string);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </div>
                            <p className="text-[10px] text-gray-500 italic mt-1">Image will be converted to Base64 and stored locally.</p>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-2 bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-sm"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Profile'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border border-github-border-light dark:border-github-border-dark rounded-md bg-white dark:bg-[#161b22]">
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-gray-400" />
                            Security Tip
                        </h3>
                        <p className="text-sm text-gray-500 border-l-2 border-github-link pl-3">Keep your email updated to receive notifications and account recovery links.</p>
                    </div>

                    <div className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-lg p-6 shadow-sm">
                        <h3 className="text-sm font-semibold mb-4">Profile Preview</h3>

                        <div className="text-center p-6 border-2 border-dashed border-github-border-light dark:border-github-border-dark rounded-lg">
                            <img
                                src={avatarUrl || `https://github.com/identicons/${user?.username}.png`}
                                alt="Avatar"
                                className="w-32 h-32 rounded-full mx-auto mb-4 border-2 border-github-border-light dark:border-github-border-dark shadow-sm object-cover"
                            />
                            <p className="text-sm text-gray-500">{avatarUrl ? 'Custom Image' : 'Profile picture is generated from your username.'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
