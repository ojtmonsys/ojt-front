import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, Upload, Shield, Moon, Sun } from 'lucide-react';
import { Card, CardBody } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { ImageCropper } from '../components/ImageCropper';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

// Animation Variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export const Profile: React.FC = () => {
    const { user, token, login } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [showCropper, setShowCropper] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Account Security State
    const [username, setUsername] = useState('');

    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

    // Password Reset Modal State
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordStep, setPasswordStep] = useState<1 | 2 | 3>(1);
    const [resetEmail, setResetEmail] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [resetNewPassword, setResetNewPassword] = useState('');
    const [isResetting, setIsResetting] = useState(false);

    // Username Change Modal State
    const [isUsernameModalOpen, setIsUsernameModalOpen] = useState(false);
    const [newUsername, setNewUsername] = useState('');
    const [usernamePassword, setUsernamePassword] = useState(''); // Password for username change verification

    useEffect(() => {
        if (user) {
            setUsername(user.username);
        }
    }, [user]);

    const handlePasswordModalOpen = () => {
        setIsPasswordModalOpen(true);
        setPasswordStep(1);
        setVerificationCode('');
        setResetNewPassword('');
        setResetEmail('');
        setMessage(null);
    };

    const handleInitiateReset = async () => {
        setIsResetting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/initiate-password-reset`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                setResetEmail(data.email);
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
                setMessage({ type: 'success', text: 'Password changed successfully!' });
            } else {
                setMessage({ type: 'error', text: data.message || 'Failed to reset password.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error.' });
        } finally {
            setIsResetting(false);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            setShowCropper(true);
            setMessage(null);
            // Reset input value to allow selecting same file again
            e.target.value = '';
        }
    };

    const handleCropComplete = (croppedImage: Blob) => {
        const file = new File([croppedImage], "avatar.jpg", { type: "image/jpeg" });
        setSelectedFile(file);
        setShowCropper(false);
        // Clean up preview url
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
    };

    const handleCancelCrop = () => {
        setShowCropper(false);
        setSelectedFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile || !user) return;
        setIsUploading(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('image', selectedFile);

        try {
            const response = await fetch(`${API_BASE_URL}/user/upload/${user._id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Avatar updated successfully!' });
                if (data.avatar) {
                    // Update user context
                    login(token!, { ...user, avatar: data.avatar });
                }
                setSelectedFile(null);
            } else {
                setMessage({ type: 'error', text: data.message || 'Upload failed' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred during upload' });
        } finally {
            setIsUploading(false);
        }
    };



    const handleUpdateUsername = async () => {
        if (!user || !newUsername || !usernamePassword) return;
        setIsUpdatingProfile(true);
        setMessage(null);

        try {
            const response = await fetch(`${API_BASE_URL}/user`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    _id: user._id,
                    userName: newUsername, // Note: backend expects 'userName' but usually maps 'username' too. Checking model: 'userName'. Client `user` has 'username'.
                    // Wait, the backend model uses `userName` but the login response might be mapping it. 
                    // Let's check `UserContext`. 
                    // The `userController` checks `req.body.userName`.
                    // So I should send `userName`.
                    currentPassword: usernamePassword
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Username updated successfully!' });
                login(token!, { ...user, username: data.userName || newUsername });
                setIsUsernameModalOpen(false);
                setNewUsername('');
                setUsernamePassword('');
                setUsername(data.userName || newUsername);
            } else {
                setMessage({ type: 'error', text: data.message || 'Update failed' });
                // Keep modal open to show error?
                // But error is shown in main page 'message'. Better to show it in modal or alert.
                // The current component design uses a global 'message' state.
                // We'll let it show there, but maybe also alert if modal closes?
                // Actually, if we close modal, users might miss the error if they don't look at the profile page.
                // Better: don't close modal on error.
                // But `message` is rendered outside modal. 
                // I'll assume users will see the red message.
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred during update' });
        } finally {
            setIsUpdatingProfile(false);
        }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
            {showCropper && previewUrl && (
                <ImageCropper
                    image={previewUrl}
                    onCropComplete={handleCropComplete}
                    onCancel={handleCancelCrop}
                />
            )}

            <motion.h2
                variants={item}
                className="text-2xl font-bold text-gray-900 dark:text-white col-span-full"
            >
                My Profile
            </motion.h2>

            {/* Avatar Section - Full Width */}
            <motion.div variants={item} className="col-span-full">
                <Card className="overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md dark:shadow-none dark:bg-slate-800">
                    <div className="h-48 bg-emerald-600 relative overflow-hidden">
                        {/* Main Gradient Overlay - Lighter Emerald/Teal */}
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/90 via-teal-500/90 to-emerald-600/95 z-10 mix-blend-multiply dark:mix-blend-overlay dark:from-emerald-900/60 dark:to-teal-900/60" />

                        {/* Secondary Gradient for depth */}
                        <div className="absolute inset-0 bg-gradient-to-t from-emerald-700 via-transparent to-transparent z-10 opacity-60" />

                        {/* Background Image */}
                        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30 dark:opacity-50 mix-blend-overlay dark:mix-blend-normal grayscale z-0" />
                    </div>
                    <CardBody className="pt-0 relative z-20">
                        <div className="flex flex-col items-center -mt-20">
                            <div className="relative group">
                                <div className="w-40 h-40 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center p-1 shadow-xl">
                                    <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center overflow-hidden relative">
                                        {selectedFile ? (
                                            <img src={URL.createObjectURL(selectedFile)} alt="Preview" className="w-full h-full object-cover" />
                                        ) : user?.avatar ? (
                                            <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-5xl font-bold text-slate-400 dark:text-slate-500">
                                                {user?.username?.[0]?.toUpperCase()}
                                            </span>
                                        )}

                                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-20" accept="image/*" onChange={handleFileSelect} />
                                    </div>
                                    {/* Floating Camera Icon */}
                                    <div className="absolute bottom-1 right-1 bg-indigo-600 text-white p-2 rounded-full border-4 border-white dark:border-slate-800 shadow-lg z-30 pointer-events-none">
                                        <Camera size={20} />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 text-center">
                                <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{user?.username}</h3>
                                <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">{user?.email}</p>
                                <span className={`inline-flex mt-4 px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide border shadow-sm ${user?.role === 'student' ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' :
                                    user?.role === 'coordinator' ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' :
                                        'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800'
                                    }`}>
                                    {user?.role || 'User'}
                                </span>
                            </div>

                            {selectedFile && (
                                <div className="mt-8 flex flex-col items-center space-y-3 animate-fade-in w-full max-w-xs">
                                    <div className="text-sm text-slate-600 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                                        Selected: <span className="font-semibold text-slate-900">New Avatar Image</span>
                                    </div>
                                    <Button onClick={handleUpload} isLoading={isUploading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200">
                                        <Upload size={18} className="mr-2" />
                                        Upload New Avatar
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardBody>
                </Card>
            </motion.div>

            {/* Appearance Section */}
            <motion.div variants={item} className="h-full">
                <Card className="dark:bg-slate-800 dark:border-slate-700 h-full">
                    <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex items-center space-x-2">
                        {theme === 'dark' ? <Moon className="text-indigo-400 w-5 h-5" /> : <Sun className="text-amber-500 w-5 h-5" />}
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Appearance</h3>
                    </div>
                    <CardBody>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark themes</p>
                            </div>
                            <button
                                onClick={toggleTheme}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-200'}`}
                            >
                                <span className="sr-only">Enable Dark Mode</span>
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`}
                                />
                            </button>
                        </div>
                    </CardBody>
                </Card>
            </motion.div>

            {/* Account Security Section */}
            <motion.div variants={item} className="h-full">
                <Card className="dark:bg-slate-800 dark:border-slate-700 h-full">
                    <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex items-center space-x-2">
                        <Shield className="text-primary-600 dark:text-primary-400 w-5 h-5" />
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Account Security</h3>
                    </div>
                    <CardBody>
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">Username</p>
                                    <p className="text-xs text-gray-500 dark:text-slate-400">{username}</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => setIsUsernameModalOpen(true)} className="w-full sm:w-auto dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                                    Change Username
                                </Button>
                            </div>

                            <div className="pt-2 border-t border-gray-100 dark:border-slate-700 mt-4">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">Password</p>
                                        <p className="text-xs text-gray-500 dark:text-slate-400">Change your password securely</p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={handlePasswordModalOpen} className="w-full sm:w-auto dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                                        Change Password
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </motion.div>



            {message && (
                <div className={`col-span-full p-4 rounded-lg text-sm w-full text-center ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {message.text}
                </div>
            )}

            {/* Password Reset Modal */}
            <Modal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                title="Change Password"
            >
                <div className="space-y-4">
                    {passwordStep === 1 && (
                        <div className="text-center space-y-4">
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400">
                                <Shield size={32} />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">Security Verification</h4>
                                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">To change your password, we need to send a verification code to your email.</p>
                            </div>
                            <Button onClick={handleInitiateReset} isLoading={isResetting} className="w-full">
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
                                placeholder="Enter 6-digit code"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="text-center letter-spacing-2 text-sm"
                            />
                            <Button onClick={handleVerifyCode} isLoading={isResetting} className="w-full">
                                Verify Code
                            </Button>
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
            </Modal>

            {/* Username Change Modal */}
            <Modal
                isOpen={isUsernameModalOpen}
                onClose={() => setIsUsernameModalOpen(false)}
                title="Change Username"
            >
                <div className="space-y-4">
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 p-3 rounded-lg text-sm border border-yellow-200 dark:border-yellow-900/50">
                        <p className="font-semibold flex items-center gap-2"><Shield size={16} /> Important</p>
                        <p className="mt-1">For security reasons, you can only change your username once every 30 days. You will need to provide your current password.</p>
                    </div>

                    <Input
                        label="New Username"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="Enter new username"
                    />

                    <Input
                        label="Current Password"
                        type="password"
                        value={usernamePassword}
                        onChange={(e) => setUsernamePassword(e.target.value)}
                        placeholder="Confirm with password"
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" type="button" onClick={() => setIsUsernameModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateUsername}
                            isLoading={isUpdatingProfile}
                            disabled={!newUsername || !usernamePassword}
                        >
                            Update Username
                        </Button>
                    </div>
                </div>
            </Modal>
        </motion.div>
    );
};
