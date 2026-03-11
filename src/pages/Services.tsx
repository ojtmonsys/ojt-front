import React from 'react';
import { ArrowLeft, CheckCircle, Users, FileText, MessageSquare, MapPin, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export const Services: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const navigate = useNavigate();

    const handleClose = () => {
        if (onClose) {
            onClose();
        } else {
            navigate(-1);
        }
    };

    const services = [
        {
            icon: <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />,
            title: "Task Management",
            description: "Track and manage OJT tasks assigned by coordinators. Submit deliverables, view feedback, and monitor your progress in real-time."
        },
        {
            icon: <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />,
            title: "Document Submission",
            description: "Upload and manage required OJT documents including reports, certificates, and other requirements. Receive approval status and feedback from coordinators."
        },
        {
            icon: <MapPin className="w-8 h-8 text-red-600 dark:text-red-400" />,
            title: "Attendance Tracking",
            description: "Log your daily time records (DTR) with location verification. Coordinators can monitor your attendance and ensure compliance with OJT hours."
        },
        {
            icon: <MessageSquare className="w-8 h-8 text-purple-600 dark:text-purple-400" />,
            title: "Real-time Messaging",
            description: "Communicate directly with your OJT coordinator and peers. Get instant support and updates through our integrated messaging system."
        },
        {
            icon: <Bell className="w-8 h-8 text-orange-600 dark:text-orange-400" />,
            title: "Notifications",
            description: "Stay informed with real-time notifications for task assignments, document approvals, announcements, and important updates."
        },
        {
            icon: <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />,
            title: "HTE Management",
            description: "View your assigned HTE details, safe zones, and supervisor information. Track your integration with the host organization."
        }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">

            {/* Modal-like Card */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="bg-white/95 dark:bg-slate-900/30 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/30 w-full max-w-6xl max-h-[90vh] flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200/50 dark:border-slate-700/50 shrink-0">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent">
                            Our Services
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Comprehensive tools for your OJT experience
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-2 group"
                    >
                        <span className="text-sm font-medium hidden sm:block">Close</span>
                        <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg group-hover:bg-orange-100 dark:group-hover:bg-orange-900/30 transition-colors">
                            <ArrowLeft size={18} />
                        </div>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                    <p className="text-lg text-slate-600 dark:text-slate-300 mb-12 leading-relaxed">
                        The OJT Monitoring System provides comprehensive tools to streamline your on-the-job training experience.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6 mb-12">
                        {services.map((service, index) => (
                            <div
                                key={index}
                                className="p-6 rounded-2xl bg-white/90 dark:bg-slate-800/50 backdrop-blur-sm border border-white/30 dark:border-slate-700/50 hover:bg-white/95 dark:hover:bg-slate-800/70 transition-all hover:shadow-xl hover:scale-[1.02] duration-300"
                            >
                                <div className="mb-4">{service.icon}</div>
                                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                                    {service.title}
                                </h3>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {service.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-slate-200/50 dark:border-slate-700/50 pt-8">
                        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-4">For Coordinators</h2>
                        <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                            Coordinators have access to additional features including:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-slate-600 dark:text-slate-300 ml-4">
                            <li>Student progress monitoring and analytics</li>
                            <li>Task creation and assignment management</li>
                            <li>Document review and approval workflows</li>
                            <li>Company and student management</li>
                            <li>Announcement broadcasting</li>
                            <li>Live location tracking for safety monitoring</li>
                            <li>Comprehensive reporting and data export</li>
                        </ul>
                    </div>

                    <div className="border-t border-slate-200/50 dark:border-slate-700/50 pt-8 mt-8">
                        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-4">Platform Features</h2>
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-orange-100/50 to-amber-100/50 dark:from-orange-900/20 dark:to-amber-900/20 backdrop-blur-sm border border-white/30 dark:border-slate-700/50">
                                <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent mb-2">24/7</div>
                                <p className="text-sm text-slate-600 dark:text-slate-300">Access Anytime</p>
                            </div>
                            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-orange-100/50 to-amber-100/50 dark:from-orange-900/20 dark:to-amber-900/20 backdrop-blur-sm border border-white/30 dark:border-slate-700/50">
                                <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent mb-2">Real-time</div>
                                <p className="text-sm text-slate-600 dark:text-slate-300">Updates & Sync</p>
                            </div>
                            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-orange-100/50 to-amber-100/50 dark:from-orange-900/20 dark:to-amber-900/20 backdrop-blur-sm border border-white/30 dark:border-slate-700/50">
                                <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400 bg-clip-text text-transparent mb-2">Secure</div>
                                <p className="text-sm text-slate-600 dark:text-slate-300">Data Protection</p>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-200/50 dark:border-slate-700/50 pt-8 mt-8">
                        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-4">Need Help?</h2>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            If you have questions about our services or need assistance, please contact your OJT coordinator or system administrator.
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
