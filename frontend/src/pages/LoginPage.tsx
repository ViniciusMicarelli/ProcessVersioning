import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Github, Loader2, Mail, Lock, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';

export const LoginPage: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login: handleLogin } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const response = await authService.login(email, password);
            await handleLogin(response.access_token);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f6f8fa] dark:bg-[#0d1117] p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full space-y-8"
            >
                <div className="flex flex-col items-center">
                    <Github className="w-12 h-12 text-github-text-light dark:text-github-text-dark" />
                    <h2 className="mt-6 text-2xl font-bold text-center">{t('common.login_title', 'Sign in to Process Versioning GitHub')}</h2>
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
                            <div className="flex justify-between mb-1">
                                <label className="text-sm font-medium">Password</label>
                                <Link to="/forgot-password" px-2 className="text-xs text-github-link hover:underline">Forgot password?</Link>
                            </div>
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
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#2da44e] hover:bg-[#2c974b] text-white py-2 rounded-md font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign in'}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-github-border-light dark:border-github-border-dark text-center">
                        <p className="text-sm text-gray-500">
                            New here? <Link to="/register" className="text-github-link hover:underline">Create an account</Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
