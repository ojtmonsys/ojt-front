import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { motion } from 'framer-motion';

export const PrivacyPolicy: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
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
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200/50 dark:border-slate-700/50 shrink-0">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                            Privacy Policy
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Last updated: January 20, 2026</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
                            This Privacy Policy describes how we collect, use, and disclose your personal information in compliance with the <a href="https://privacy.gov.ph/data-privacy-act/" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">Data Privacy Act of 2012 (Republic Act 10173)</a>.
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 group"
                    >
                        <span className="text-sm font-medium hidden sm:block">Close</span>
                        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                    <div className="max-w-none space-y-8">
                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">1</span>
                                Information We Collect
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                We collect information that you provide directly to us, including:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Personal information (name, email address, contact details)</li>
                                <li>Account credentials (username and password)</li>
                                <li>OJT-related information (company assignments, tasks, submissions)</li>
                                <li>Documents and files you upload to the system</li>
                                <li>Messages and communications within the platform</li>
                                <li>Location data when using attendance features</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">2</span>
                                How We Use Your Information
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                We use the information we collect to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Provide, maintain, and improve our services</li>
                                <li>Process and track your OJT progress and requirements</li>
                                <li>Facilitate communication between students, coordinators, and companies</li>
                                <li>Send you notifications and updates related to your OJT</li>
                                <li>Monitor and analyze usage patterns to improve user experience</li>
                                <li>Ensure the security and integrity of our platform</li>
                                <li>Comply with legal obligations and institutional requirements</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">3</span>
                                Information Sharing
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                We may share your information with:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Your assigned OJT coordinator(s)</li>
                                <li>Your host company supervisors and authorized personnel</li>
                                <li>Educational institution administrators as required</li>
                                <li>Service providers who assist in operating our platform</li>
                                <li>Legal authorities when required by law</li>
                            </ul>
                            <p className="text-slate-600 dark:text-slate-300 mt-3 leading-relaxed pl-10">
                                We do not sell your personal information to third parties.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">4</span>
                                Data Security
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">5</span>
                                Data Retention
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                We retain your personal information for as long as necessary to fulfill the purposes outlined in this privacy policy, unless a longer retention period is required by law or institutional policy. OJT records may be retained for academic and compliance purposes.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">6</span>
                                Your Rights
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 mb-3 leading-relaxed pl-10">
                                You have the right to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-14">
                                <li>Access and review your personal information</li>
                                <li>Request corrections to inaccurate data</li>
                                <li>Request deletion of your data (subject to institutional requirements)</li>
                                <li>Opt-out of certain communications</li>
                                <li>Lodge a complaint with relevant data protection authorities</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">7</span>
                                Cookies and Tracking
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                We use cookies and similar tracking technologies to enhance your experience, analyze usage, and maintain session security. You can control cookie preferences through your browser settings.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">8</span>
                                Children's Privacy
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                Our service is intended for students enrolled in OJT programs. If you are under 18, you should use this service under the supervision of a parent, guardian, or educational institution.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">9</span>
                                Changes to This Policy
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last updated" date.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-8 h-8 rounded-lg flex items-center justify-center text-sm">10</span>
                                Contact Us
                            </h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-10">
                                If you have any questions about this Privacy Policy, please contact your OJT coordinator or system administrator.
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
