import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { User, Lock, Eye, EyeOff, ArrowRight, LayoutDashboard, Shield } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { motion } from 'framer-motion';
import { TermsOfService } from './TermsOfService';
import { PrivacyPolicy } from './PrivacyPolicy';
import { Services } from './Services';

export const Login: React.FC = () => {
    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);


    // Forgot Password State
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordStep, setPasswordStep] = useState<1 | 2 | 3>(1);
    const [resetEmail, setResetEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [resetNewPassword, setResetNewPassword] = useState('');
    const [isResetting, setIsResetting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Legal Pages Modal State
    const [activeModal, setActiveModal] = useState<'terms' | 'privacy' | 'services' | null>(null);

    const { login } = useAuth();
    const navigate = useNavigate();

    // Load remembered username on mount
    React.useEffect(() => {
        const rememberedUsername = localStorage.getItem('rememberedUsername');
        if (rememberedUsername) {
            setUserName(rememberedUsername);
            setRememberMe(true);
        }
    }, []);

    const handleForgotPasswordClick = () => {
        setIsPasswordModalOpen(true);
        setPasswordStep(1);
        setVerificationCode('');
        setResetNewPassword('');
        setResetEmail('');
        setMessage(null);
    };

    const handleSendResetCode = async () => {
        if (!resetEmail) {
            setMessage({ type: 'error', text: 'Please enter your email address.' });
            return;
        }
        setIsResetting(true);
        setMessage(null);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail })
            });
            const data = await response.json();
            if (response.ok) {
                setPasswordStep(2);
                setMessage({ type: 'success', text: 'Verification code sent to your email.' });
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to send code.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error occurred.' });
        } finally {
            setIsResetting(false);
        }
    };

    const handleVerifyCode = async () => {
        setIsResetting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/verify-reset-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail, code: verificationCode })
            });
            const data = await response.json();
            if (response.ok) {
                setPasswordStep(3);
                setMessage({ type: 'success', text: 'Code verified. Enter new password.' });
            } else {
                setMessage({ type: 'error', text: data.message || 'Invalid code.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error.' });
        } finally {
            setIsResetting(false);
        }
    };

    const handleResetPasswordFinal = async () => {
        setIsResetting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail, code: verificationCode, newPassword: resetNewPassword })
            });
            const data = await response.json();
            if (response.ok) {
                setIsPasswordModalOpen(false);
                setError(''); // Clear any main page errors
                // Optional: Show a success message on the login form itself?
                // For now, alerting or just closing is fine, user can login with new password.
                alert('Password changed successfully! Please login with your new password.');
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to reset password.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error.' });
        } finally {
            setIsResetting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName, password, role: 'student' }), // Default role check, backend dictates actual role
            });

            const data = await response.json();

            if (response.ok && data.status === 'success') {
                // Handle remember me
                if (rememberMe) {
                    localStorage.setItem('rememberedUsername', userName);
                } else {
                    localStorage.removeItem('rememberedUsername');
                }

                login(data.data.accessToken, data.data.user);
                navigate('/dashboard');
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-[100dvh] overflow-y-auto flex bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Left Side - Brand & Visuals (Hidden on mobile) */}
            {/* Left Side - Brand & Visuals (Hidden on mobile) */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="hidden lg:flex lg:w-1/2 relative bg-emerald-950 overflow-hidden items-center justify-center p-12"
            >
                {/* Main Gradient Overlay - Deep Teal/Emerald */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 via-teal-900/90 to-emerald-950/95 z-10 mix-blend-multiply" />

                {/* Secondary Gradient for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-transparent z-10 opacity-60" />

                {/* Background Image */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay grayscale z-0" />

                {/* Floating Shapes Animation (Subtle) */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] z-10"
                />
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[100px] z-10"
                />

                <div className="relative z-20 text-white max-w-lg space-y-8">
                    <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl shadow-emerald-900/20">
                        <LayoutDashboard size={36} className="text-emerald-50" />
                    </div>

                    <h1 className="text-6xl font-bold tracking-tight leading-[1.1] text-white drop-shadow-sm">
                        Streamline Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-200">
                            Training Journey
                        </span>
                    </h1>

                    <p className="text-emerald-50/90 text-lg leading-relaxed font-light tracking-wide max-w-md">
                        Track your progress, manage requirements, and connect with coordinators seamlessly with our modern OJT monitoring platform.
                    </p>
                </div>
            </motion.div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex p-6 sm:p-12 relative">
                <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-900/50 [mask-image:linear-gradient(0deg,white,transparent)] -z-10 lg:hidden" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="w-full max-w-md space-y-8 m-auto"
                >
                    <div className="text-center lg:text-left space-y-2">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Welcome back</h2>
                        <p className="text-slate-500 dark:text-slate-400">Please enter your details to sign in.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <Input
                                label="Username"
                                type="text"
                                placeholder="Anjulius"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                icon={<User size={18} />}
                                required
                                className="bg-white dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500"
                            />

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full pl-10 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:focus:ring-primary-400/20 focus:border-primary-500 dark:focus:border-primary-400 transition-all sm:text-sm"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 dark:text-slate-400">
                                    Remember me
                                </label>
                            </div>
                            <div className="text-sm">
                                <button
                                    type="button"
                                    onClick={handleForgotPasswordClick}
                                    className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 border-none bg-transparent p-0 cursor-pointer"
                                >
                                    Forgot password?
                                </button>
                            </div>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-900/50 flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
                                {error}
                            </motion.div>
                        )}

                        <Button
                            type="submit"
                            className="w-full py-3 text-base flex justify-center items-center gap-2 group"
                            isLoading={isLoading}
                        >
                            Sign In
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </form>

                    {/* Legal Links */}
                    <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                            By signing in, you agree to our{' '}
                            <button
                                type="button"
                                onClick={() => setActiveModal('terms')}
                                className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 underline bg-transparent border-none cursor-pointer p-0"
                            >
                                Terms of Service
                            </button>
                            ,{' '}
                            <button
                                type="button"
                                onClick={() => setActiveModal('privacy')}
                                className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 underline bg-transparent border-none cursor-pointer p-0"
                            >
                                Privacy Policy
                            </button>
                            {' '}and{' '}
                            <button
                                type="button"
                                onClick={() => setActiveModal('services')}
                                className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 underline bg-transparent border-none cursor-pointer p-0"
                            >
                                Services
                            </button>
                        </p>
                    </div>

                </motion.div>
            </div>
            {/* Password Reset Modal */}
            <Modal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                title="Reset Password"
            >
                <div className="space-y-4">
                    {message && (
                        <div className={`p-3 rounded-lg text-sm text-center ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                            {message.text}
                        </div>
                    )}

                    {passwordStep === 1 && (
                        <div className="space-y-4">
                            <div className="text-center">
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 mb-4">
                                    <Shield size={32} />
                                </div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">Forgot Password?</h4>
                                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                                    Enter your email address to receive a verification code.
                                </p>
                            </div>
                            <Input
                                label="Email Address"
                                placeholder="name@example.com"
                                type="email"
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                                title="Please enter a valid email address"
                            />
                            <Button onClick={handleSendResetCode} isLoading={isResetting} className="w-full">
                                Send Verification Code
                            </Button>
                        </div>
                    )}

                    {passwordStep === 2 && (
                        <div className="space-y-4">
                            <div className="text-center">
                                <h4 className="font-semibold text-gray-900 dark:text-white">Enter Verification Code</h4>
                                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Sent to {resetEmail}</p>
                            </div>
                            <Input
                                label="Verification Code"
                                placeholder="Enter code"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="text-center letter-spacing-2"
                            />
                            <div className="flex gap-2">
                                <Button variant="ghost" onClick={() => setPasswordStep(1)} className="w-1/3">Back</Button>
                                <Button onClick={handleVerifyCode} isLoading={isResetting} className="w-2/3">
                                    Verify Code
                                </Button>
                            </div>
                        </div>
                    )}

                    {passwordStep === 3 && (
                        <div className="space-y-4">
                            <div className="text-center">
                                <h4 className="font-semibold text-gray-900 dark:text-white">Set New Password</h4>
                            </div>
                            <Input
                                type="password"
                                label="New Password"
                                placeholder="Enter new password"
                                value={resetNewPassword}
                                onChange={(e) => setResetNewPassword(e.target.value)}
                            />
                            <Button onClick={handleResetPasswordFinal} isLoading={isResetting} className="w-full">
                                Reset Password
                            </Button>
                        </div>
                    )}
                </div>
            </Modal >

            {/* Legal Pages Modals */}
            {activeModal === 'terms' && (
                <div className="fixed inset-0 z-[100]">
                    <TermsOfService onClose={() => setActiveModal(null)} />
                </div>
            )}
            {activeModal === 'privacy' && (
                <div className="fixed inset-0 z-[100]">
                    <PrivacyPolicy onClose={() => setActiveModal(null)} />
                </div>
            )}
            {activeModal === 'services' && (
                <div className="fixed inset-0 z-[100]">
                    <Services onClose={() => setActiveModal(null)} />
                </div>
            )}
        </div >
    );
};

