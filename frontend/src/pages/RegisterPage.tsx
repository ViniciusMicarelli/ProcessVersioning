import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Loader2, Mail, Lock, User as UserIcon, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { motion } from 'framer-motion';

export const RegisterPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await authService.register({
                email,
                username,
                password,
                full_name: fullName
            });
            setSuccess(true);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to register');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f6f8fa] dark:bg-[#0d1117] p-4 text-center">
                <div className="max-w-md w-full bg-white dark:bg-[#161b22] p-8 rounded-lg border border-github-border-light dark:border-github-border-dark shadow-sm">
                    <Mail className="w-12 h-12 text-github-link mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Check your email</h2>
                    <p className="text-gray-500 mb-6">
                        We've sent a verification link to <strong>{email}</strong>. Please verify your email to continue.
                    </p>
                    <Link to="/login" className="text-github-link hover:underline">Back to sign in</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f6f8fa] dark:bg-[#0d1117] p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full space-y-8"
            >
                <div className="flex flex-col items-center">
                    <Github className="w-12 h-12 text-github-text-light dark:text-github-text-dark" />
                    <h2 className="mt-6 text-2xl font-bold text-center">Create your account</h2>
                </div>

                <div className="bg-white dark:bg-[#161b22] p-8 rounded-lg border border-github-border-light dark:border-github-border-dark shadow-sm">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Username</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2 border border-github-border-light dark:border-github-border-dark rounded-md bg-transparent focus:ring-2 focus:ring-github-link outline-none"
                                />
                                <UserIcon className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Email</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2 border border-github-border-light dark:border-github-border-dark rounded-md bg-transparent focus:ring-2 focus:ring-github-link outline-none"
                                />
                                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Full Name (Optional)</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2 border border-github-border-light dark:border-github-border-dark rounded-md bg-transparent focus:ring-2 focus:ring-github-link outline-none"
                                />
                                <UserIcon className="w-4 h-4 absolute left-3 top-2.5 text-gray-400 opacity-50" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-3 py-2 border border-github-border-light dark:border-github-border-dark rounded-md bg-transparent focus:ring-2 focus:ring-github-link outline-none"
                                />
                                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">Make sure it's at least 8 characters.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#2da44e] hover:bg-[#2c974b] text-white py-2 rounded-md font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create an account'}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-github-border-light dark:border-github-border-dark text-center">
                        <p className="text-sm text-gray-500">
                            Already have an account? <Link to="/login" className="text-github-link hover:underline">Sign in</Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
