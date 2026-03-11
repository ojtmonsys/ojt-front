import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, Clock, AlertCircle, ChevronRight, ChevronDown, Download, FileText, X } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

interface Task {
    _id: string;
    title: string;
    description: string;
    status: 'pending' | 'in-progress' | 'completed';
    dueDate: string;
    priority: 'low' | 'medium' | 'high';
    submissionProofUrl?: string[];
    submissions?: any[];
}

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

export const MyTasks: React.FC = () => {
    const { user, token } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [submissionFiles, setSubmissionFiles] = useState<File[]>([]);
    const [filter, setFilter] = useState('all');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        if (user) {
            fetchTasks();
        }
    }, [user, token]); // Added token to dependency array

    // Check for highlight param and open modal
    useEffect(() => {
        const highlightId = searchParams.get('highlight');
        if (highlightId && tasks.length > 0) {
            const taskToOpen = tasks.find(t => t._id === highlightId);
            if (taskToOpen) {
                setSelectedTask(taskToOpen);
            }
        }
    }, [searchParams, tasks]);

    const fetchTasks = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/task/student/${user?._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setTasks(data);
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setSubmissionFiles(Array.from(e.target.files));
        }
    };

    const handleSubmitReport = async () => {
        if (!selectedTask || !submissionFiles.length) return;

        const formData = new FormData();
        submissionFiles.forEach(file => formData.append('files', file));

        try {
            const response = await fetch(`${API_BASE_URL}/task/add-files/${selectedTask._id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                alert('Task report submitted successfully!');
                setSelectedTask(null);
                setSubmissionFiles([]);
                fetchTasks(); // Refresh tasks
            } else {
                alert('Failed to submit report.');
            }
        } catch (error) {
            console.error("Submission error:", error);
            alert('Error submitting report.');
        }
    };

    const getEffectiveStatus = (task: Task): 'pending' | 'in-progress' | 'completed' | 'returned' => {
        const mySubmission = task.submissions?.find((s: any) =>
            (typeof s.student === 'object' ? s.student._id : s.student) === user?._id
        );
        if (mySubmission) {
            if (mySubmission.status === 'approved') return 'completed';
            if (mySubmission.status === 'pending' && mySubmission.files.length > 0) return 'in-progress'; // Submitted but waiting approval
            // If status is pending and remarks exist, maybe 'returned'?
            if (mySubmission.status === 'pending' && mySubmission.remarks) return 'returned';
        }
        return task.status;
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'all') return true;
        return getEffectiveStatus(task) === filter;
    });

    const getStatusColor = (status: 'pending' | 'in-progress' | 'completed') => {
        switch (status) {
            case 'pending': return 'bg-gray-100 text-gray-700';
            case 'in-progress': return 'bg-green-50 text-green-700';
            case 'completed': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getDownloadUrl = (url: string) => {
        return url;
    };



    return (
        <div className="space-y-6">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
                <div>
                    <h1 className="text-2xl font-bold text-indigo-900 dark:text-indigo-400 flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-300">
                            <CheckCircle size={24} />
                        </div>
                        My Tasks
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Track your progress and manage your assigned responsibilities</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="appearance-none px-4 py-2.5 pr-10 border border-indigo-100 dark:border-indigo-800 rounded-xl text-sm bg-white dark:bg-slate-800 text-indigo-900 dark:text-indigo-200 font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none w-full shadow-sm hover:border-indigo-200 dark:hover:border-indigo-700 transition-colors cursor-pointer"
                        >
                            <option value="all" className="bg-white dark:bg-slate-800">All Tasks</option>
                            <option value="pending" className="bg-white dark:bg-slate-800">Pending</option>
                            <option value="in-progress" className="bg-white dark:bg-slate-800">In Progress</option>
                            <option value="completed" className="bg-white dark:bg-slate-800">Completed</option>
                        </select>
                        <ChevronDown
                            size={18}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-600 dark:text-indigo-400 pointer-events-none"
                        />
                    </div>
                </div>
            </motion.div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid gap-4"
            >
                {filteredTasks.length === 0 ? (
                    <div className="text-center text-gray-500 dark:text-gray-400 py-12 bg-gray-50 dark:bg-slate-800/50 rounded-xl border-dashed border-2 border-gray-200 dark:border-slate-700">
                        <CheckCircle className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
                        <p className="text-lg font-medium text-gray-600 dark:text-gray-300">No tasks found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500">Get started by asking for a task!</p>
                    </div>
                ) : (
                    filteredTasks.map(task => {
                        const effectiveStatus = getEffectiveStatus(task);

                        const statusColors = {
                            'pending': 'border-l-amber-500',
                            'in-progress': 'border-l-blue-500',
                            'completed': 'border-l-emerald-500',
                            'returned': 'border-l-rose-500'
                        };

                        const statusBadgeStyles = {
                            'pending': 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                            'in-progress': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
                            'completed': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                            'returned': 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        };

                        const priorityStyles = {
                            'high': 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-100 dark:border-rose-800',
                            'medium': 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-orange-100 dark:border-orange-800',
                            'low': 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-100 dark:border-slate-700'
                        };

                        return (
                            <motion.div key={task._id} variants={item}>
                                <Card
                                    className={`group hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700 overflow-hidden ${statusColors[effectiveStatus] || 'border-l-gray-300'} border-l-4 bg-white dark:bg-slate-900`}
                                    onClick={() => setSelectedTask(task)}
                                >
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className={`p-3 rounded-2xl shadow-sm ${effectiveStatus === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' :
                                                effectiveStatus === 'in-progress' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                                    'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                                                }`}>
                                                {effectiveStatus === 'completed' ? <CheckCircle size={24} /> :
                                                    effectiveStatus === 'in-progress' ? <Clock size={24} /> :
                                                        <AlertCircle size={24} />}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between">
                                                    <h3 className="font-bold text-gray-800 dark:text-slate-100 text-lg group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors mb-1">{task.title}</h3>
                                                </div>
                                                <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">{task.description}</p>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize border ${statusBadgeStyles[effectiveStatus]}`}>
                                                        {effectiveStatus.replace('-', ' ')}
                                                    </span>

                                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize border flex items-center gap-1 ${priorityStyles[task.priority]}`}>
                                                        {task.priority === 'high' && <AlertCircle size={10} />}
                                                        {task.priority} Priority
                                                    </span>

                                                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-full border border-slate-100 dark:border-slate-700">
                                                        <Clock size={12} />
                                                        Due {new Date(task.dueDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-gray-300 dark:text-slate-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-transform group-hover:translate-x-1 hidden sm:block">
                                            <ChevronRight size={28} />
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        );
                    })
                )}
            </motion.div>

            {selectedTask && (
                <Modal
                    isOpen={!!selectedTask && !selectedImage}
                    onClose={() => {
                        setSelectedTask(null);
                        setSubmissionFiles([]);
                    }}
                    title="Task Details"
                >
                    <div className="space-y-6">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${getStatusColor(selectedTask.status)}`}>
                                    {selectedTask.status.replace('-', ' ')}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-slate-400">
                                    Due {new Date(selectedTask.dueDate).toLocaleDateString()}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{selectedTask.title}</h3>
                            <p className="text-gray-600 dark:text-slate-300 leading-relaxed">{selectedTask.description}</p>

                            {selectedTask.submissionProofUrl && selectedTask.submissionProofUrl.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                        <FileText size={16} className="text-green-600 dark:text-green-400" />
                                        Task Attachments
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                        {selectedTask.submissionProofUrl.map((url, i) => {
                                            const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(url);

                                            // Extract filename from URL if possible, or fallback
                                            const filename = url.split('/').pop()?.split('?')[0] || `Attachment ${i + 1}`;
                                            const displayName = filename.length > 20 ? filename.substring(0, 15) + '...' + filename.substring(filename.length - 4) : filename;

                                            return (
                                                <div key={i} className="group relative border border-gray-200 dark:border-slate-700 rounded-lg p-2 hover:border-green-300 dark:hover:border-green-500 transition-colors bg-white dark:bg-slate-800">
                                                    {isImage ? (
                                                        <div
                                                            className="cursor-pointer"
                                                            onClick={() => setSelectedImage(url)}
                                                        >
                                                            <img
                                                                src={url}
                                                                alt={`Attachment ${i + 1}`}
                                                                className="w-full h-32 object-cover rounded-md bg-gray-50 dark:bg-slate-700"
                                                            />
                                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center">
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <a
                                                            href={url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex flex-col items-center justify-center h-32 text-center p-2 gap-2 text-gray-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400 group-hover:bg-slate-50 dark:group-hover:bg-slate-700/50 rounded-md transition-all"
                                                            download
                                                            title={filename}
                                                        >
                                                            <FileText size={32} />
                                                            <span className="text-xs truncate w-full px-1">{displayName}</span>
                                                            <Download size={16} className="transition-opacity opacity-0 group-hover:opacity-100 absolute top-2 right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" />
                                                        </a>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Show submission form if not approved (completed) */}
                        {getEffectiveStatus(selectedTask) !== 'completed' && (
                            <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-4 border border-gray-100 dark:border-slate-700">
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                    <FileText size={16} />
                                    Submit Deliverables
                                </h4>
                                <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
                                    Please attach your report or required documents here.
                                </p>
                                <div className="mb-4">
                                    <input
                                        type="file"
                                        multiple
                                        onChange={handleFileSelect}
                                        accept="image/*,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        className="block w-full text-sm text-gray-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 dark:file:bg-green-900/30 file:text-green-700 dark:file:text-green-400 hover:file:bg-green-100 dark:hover:file:bg-green-900/50"
                                    />
                                    {submissionFiles.length > 0 && (
                                        <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                                            {submissionFiles.length} file(s) selected
                                        </div>
                                    )}
                                </div>
                                <Button
                                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                                    onClick={handleSubmitReport}
                                    disabled={submissionFiles.length === 0}
                                >
                                    Submit Task Report
                                </Button>
                            </div>
                        )}


                        {selectedTask.submissions && selectedTask.submissions.length > 0 && (() => {
                            // Find submission for current student
                            const mySubmission = selectedTask.submissions.find((sub: any) =>
                                (typeof sub.student === 'object' ? sub.student._id : sub.student) === user?._id
                            );

                            if (mySubmission && mySubmission.files.length > 0) {
                                return (
                                    <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-gray-100 dark:border-slate-700">
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Submitted Files</h4>
                                        <ul className="list-disc pl-5 text-sm text-green-600 dark:text-green-400">
                                            {mySubmission.files.map((url: string, i: number) => (
                                                <li key={i}>
                                                    <a href={getDownloadUrl(url)} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                                        Attachment {i + 1}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
                                            Submitted on {new Date(mySubmission.submittedAt).toLocaleString()}
                                        </p>
                                        {mySubmission.remarks && (
                                            <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 rounded-lg">
                                                <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-1">Teacher Remarks:</p>
                                                <p className="text-sm text-red-600 dark:text-red-300">{mySubmission.remarks}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            }
                            return null;
                        })()}
                    </div>
                </Modal>
            )}

            {/* Image Viewer Modal */}
            {selectedImage && createPortal(
                <div
                    className="fixed inset-0 z-[10000] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="absolute top-6 right-6 flex items-center gap-4 z-50">
                        <button
                            onClick={async (e) => {
                                e.stopPropagation();
                                try {
                                    const response = await fetch(selectedImage);
                                    const blob = await response.blob();
                                    const url = window.URL.createObjectURL(blob);
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.download = `task-attachment-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                    window.URL.revokeObjectURL(url);
                                } catch (error) {
                                    console.error('Download failed:', error);
                                    window.open(selectedImage, '_blank');
                                }
                            }}
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
                            title="Download"
                        >
                            <Download size={24} />
                        </button>
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md"
                            title="Close"
                        >
                            <X size={24} />
                        </button>
                    </div>
                    <motion.img
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        src={selectedImage}
                        alt="Full size"
                        className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>,
                document.body
            )}
        </div>
    );
};
