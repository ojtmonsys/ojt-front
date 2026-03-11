import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export const TermsOfService: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const navigate = useNavigate();

    const handleClose = () => {
        if (onClose) {
            onClose();
        } else {
            navigate(-1);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">

            {/* Modal-like Card */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="bg-white/95 dark:bg-slate-900/30 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/30 w-full max-w-4xl max-h-[90vh] flex flex-col"
            >
                {/* Header - Fixed at top of card */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200/50 dark:border-slate-700/50 shrink-0">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                            Terms of Service
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Last updated: January 20, 2026</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-2 group"
                    >
                        <span className="text-sm font-medium hidden sm:block">Close</span>
                        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                    </button>
                </div>

                {/* Content - Scrollable area */}
                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                    <div className="max-w-none space-y-8">
                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">1</span>
                                Acceptance of Terms
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                By accessing and using the OJT Monitoring System, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use this service.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">2</span>
                                Use License
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                Permission is granted to temporarily access the OJT Monitoring System for personal, non-commercial use only. This is the grant of a license, not a transfer of title, and under this license you may not:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Modify or copy the materials</li>
                                <li>Use the materials for any commercial purpose</li>
                                <li>Attempt to decompile or reverse engineer any software contained in the system</li>
                                <li>Remove any copyright or other proprietary notations from the materials</li>
                                <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">3</span>
                                User Accounts
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">4</span>
                                User Conduct
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                You agree not to use the service to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Upload or transmit any harmful, threatening, abusive, or otherwise objectionable content</li>
                                <li>Violate any applicable laws or regulations</li>
                                <li>Impersonate any person or entity</li>
                                <li>Interfere with or disrupt the service or servers</li>
                                <li>Collect or store personal data about other users without their consent</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">5</span>
                                Content Ownership
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                You retain all rights to the content you upload to the system. By uploading content, you grant us a license to use, store, and display that content as necessary to provide the service.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">6</span>
                                Disclaimer
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                The materials on the OJT Monitoring System are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">7</span>
                                Limitations
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                In no event shall the OJT Monitoring System or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on the system.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">8</span>
                                Revisions
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                We may revise these terms of service at any time without notice. By using this system, you are agreeing to be bound by the then current version of these terms of service.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">9</span>
                                Contact Information
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                If you have any questions about these Terms of Service, please contact your OJT coordinator or system administrator.
                            </p>
                        </section>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-700/50 flex justify-end">
                        <button
                            onClick={handleClose}
                            className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
                        >
                            I Understand
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
