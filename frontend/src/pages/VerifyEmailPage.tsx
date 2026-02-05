import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { authService } from '../services/authService';

export const VerifyEmailPage: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

    useEffect(() => {
        const verify = async () => {
            if (!token) {
                setStatus('error');
                return;
            }
            try {
                await authService.verifyEmail(token);
                setStatus('success');
            } catch (error) {
                setStatus('error');
            }
        };
        verify();
    }, [token]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f6f8fa] dark:bg-[#0d1117] p-4 text-center">
            <div className="max-w-md w-full bg-white dark:bg-[#161b22] p-8 rounded-lg border border-github-border-light dark:border-github-border-dark shadow-sm">
                <img src="/git.svg" alt="Logo" className="w-12 h-12 mx-auto mb-6" />

                {status === 'loading' && (
                    <div className="space-y-4">
                        <Loader2 className="w-10 h-10 animate-spin text-github-link mx-auto" />
                        <h2 className="text-xl font-bold">Verifying your email...</h2>
                    </div>
                )}

                {status === 'success' && (
                    <div className="space-y-6">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                        <h2 className="text-2xl font-bold text-green-600">Email Verified Successfully!</h2>
                        <p className="text-gray-500">
                            Your email has been verified. You can now log in to your account.
                        </p>
                        <Link
                            to="/login"
                            className="inline-block w-full py-3 px-6 bg-[#2da44e] hover:bg-[#2c974b] text-white font-bold rounded-md transition-all shadow-sm"
                        >
                            Go to Login
                        </Link>
                    </div>
                )}

                {status === 'error' && (
                    <div className="space-y-4">
                        <XCircle className="w-12 h-12 text-red-500 mx-auto" />
                        <h2 className="text-xl font-bold text-red-600">Verification Failed</h2>
                        <p className="text-gray-500">
                            The verification link is invalid or has expired.
                        </p>
                        <Link to="/register" className="text-github-link hover:underline inline-block">Try registering again</Link>
                    </div>
                )}
            </div>
        </div>
    );
};
