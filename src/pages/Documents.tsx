import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FileText, Search, Loader2, CheckCircle, XCircle, Trash2, X, Download } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardHeader, CardBody } from '../components/Card';

import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

interface Student {
    _id: string; // Ensure ID is present
    firstName: string;
    lastName: string;
    middleName?: string; // Added middleName
    program?: string;
    avatar?: string;
}

interface Document {
    _id: string;
    student: Student | string;
    documentName: string;
    documents: string[];
    status: string;
    uploadedAt: string;
    remarks?: string;
}

// Animation Variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05
        }
    }
};

const item = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
};

export const Documents: React.FC = () => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState('');

    const [searchParams] = useSearchParams();
    const { user, token } = useAuth(); // Destructure user from useAuth
    const navigate = useNavigate();

    const fetchDocuments = async (query = '') => {
        setIsLoading(true);
        try {
            const endpoint = query ? `${API_BASE_URL}/document/search` : `${API_BASE_URL}/document`;
            const method = query ? 'POST' : 'GET';
            const body = query ? JSON.stringify({ query }) : undefined;

            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body
            });

            const text = await response.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                if (!response.ok) {
                    throw new Error(text || 'Failed to fetch documents');
                }
                // If response is OK but not JSON (unexpected), use text or fallback
                throw new Error('Invalid server response');
            }

            if (!response.ok) throw new Error(data.message || 'Failed to fetch documents');

            setDocuments(Array.isArray(data) ? data : []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    // Redirect students
    useEffect(() => {
        if (user && user.role === 'student') {
            navigate('/upload-documents', { replace: true });
        }
    }, [user, navigate]);

    useEffect(() => {
        fetchDocuments();
    }, [token]);

    // Check for highlight param and scroll/highlight
    useEffect(() => {
        const highlightId = searchParams.get('highlight');
        if (highlightId && documents.length > 0) {
            const element = document.getElementById(`doc-${highlightId}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                element.classList.add('bg-yellow-100');
                setTimeout(() => {
                    element.classList.remove('bg-yellow-100');
                }, 3000);
            }
        }
    }, [searchParams, documents]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchDocuments(searchQuery);
    };

    const handleStatusUpdate = async (id: string, newStatus: 'approved' | 'rejected') => {
        if (!confirm(`Are you sure you want to ${newStatus === 'approved' ? 'approve' : 'reject'} this document?`)) return;

        try {
            const endpoint = newStatus === 'approved'
                ? `${API_BASE_URL}/document/approve/${id}`
                : `${API_BASE_URL}/document/disapprove/${id}`;

            const payload = newStatus === 'rejected'
                ? { remarks: 'Rejected by admin' }
                : {};

            const response = await fetch(endpoint, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const text = await response.text();
                try {
                    const errorData = JSON.parse(text);
                    throw new Error(errorData.message || `Failed to ${newStatus} document`);
                } catch (e) {
                    throw new Error(text || `Failed to ${newStatus} document`);
                }
            }

            alert(`Document ${newStatus} successfully`);
            fetchDocuments(searchQuery);
        } catch (err: any) {
            console.error('Error updating status:', err);
            alert(err.message);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to move this document to the archive?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/document/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
            });

            if (!response.ok) {
                const text = await response.text();
                try {
                    const errorData = JSON.parse(text);
                    throw new Error(errorData.message || 'Failed to delete document');
                } catch (e) {
                    throw new Error(text || 'Failed to delete document');
                }
            }
            fetchDocuments(searchQuery);
        } catch (err: any) {
            alert(err.message);
        }
    };

    const getStudentName = (student: Student | string | any) => {
        if (typeof student === 'object' && student !== null) {
            return `${student.firstName} ${student.middleName ? student.middleName + ' ' : ''}${student.lastName} `;
        }
        return 'Unknown Student';
    };

    const getProgram = (student: Student | string | any) => {
        if (typeof student === 'object' && student !== null) {
            return student.program || 'N/A';
        }
        return 'N/A';
    };

    return (
        <div className="flex-1 min-h-0 flex flex-col gap-6">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0"
            >
                <div>
                    <h1 className="text-2xl font-extrabold text-violet-900 dark:text-violet-400 flex items-center gap-3">
                        <div className="p-2 bg-violet-50 dark:bg-violet-900/50 rounded-2xl shadow-sm dark:shadow-none">
                            <FileText className="text-violet-600 dark:text-violet-300" size={24} />
                        </div>
                        Student Documents
                    </h1>
                    <p className="text-violet-600 dark:text-violet-400 mt-1 ml-1 font-medium text-sm">View and manage uploaded student requirements</p>
                </div>
            </motion.div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg flex-shrink-0">
                    {error}
                </div>
            )}

            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <Card className="border-none shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm overflow-hidden ring-1 ring-black/5 dark:ring-white/10 flex-1 flex flex-col min-h-0 h-full">
                    <CardHeader className="bg-white dark:bg-slate-900/50 border-b border-violet-100 dark:border-slate-800 p-6 flex-shrink-0">
                        <form onSubmit={handleSearch} className="relative max-w-lg w-full">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="text-violet-400" size={20} />
                            </div>
                            <input
                                placeholder="Search documents or student name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2.5 border border-violet-200 dark:border-slate-700 rounded-xl leading-5 bg-violet-50/30 dark:bg-slate-800 placeholder-violet-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 sm:text-sm transition-all duration-200"
                            />
                        </form>
                        <div className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                            Showing {documents.length} document{documents.length !== 1 ? 's' : ''}
                        </div>
                    </CardHeader>

                    <CardBody className="p-0 flex-1 overflow-hidden flex flex-col">
                        {isLoading ? (
                            <div className="flex justify-center items-center py-20">
                                <Loader2 className="animate-spin text-violet-600 dark:text-violet-400" size={40} />
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="text-center py-16 bg-violet-50/20 dark:bg-slate-900/50">
                                <div className="w-20 h-20 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
                                    <FileText className="text-violet-400" size={40} />
                                </div>
                                <h3 className="text-lg font-semibold text-violet-900 dark:text-violet-300">No documents found</h3>
                                <p className="text-violet-500 dark:text-violet-400 mt-1">Try adjusting your search query</p>
                            </div>
                        ) : (
                            <div className="overflow-auto custom-scrollbar flex-1">
                                <table className="w-full text-left border-collapse relative">
                                    <thead className="sticky top-0 z-10">
                                        <tr className="bg-violet-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-violet-100 dark:border-slate-700 text-violet-900 dark:text-violet-300 text-xs uppercase tracking-wider font-semibold shadow-sm">
                                            <th className="px-6 py-4 rounded-tl-lg">Student</th>
                                            <th className="px-6 py-4">Document</th>
                                            <th className="px-6 py-4">Uploaded</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right rounded-tr-lg">Actions</th>
                                        </tr>
                                    </thead>
                                    <motion.tbody
                                        variants={container}
                                        initial="hidden"
                                        animate="show"
                                        className="divide-y divide-violet-50 dark:divide-slate-800"
                                    >
                                        <AnimatePresence>
                                            {documents.map((doc) => (
                                                <motion.tr
                                                    key={doc._id}
                                                    variants={item}
                                                    layout
                                                    id={`doc-${doc._id}`}
                                                    className="hover:bg-violet-50/40 dark:hover:bg-violet-900/10 transition-colors group"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="h-10 w-10 rounded-full bg-violet-500 overflow-hidden flex items-center justify-center text-white font-bold text-sm shadow-md border-2 border-white dark:border-slate-800">
                                                                {doc.student && typeof doc.student !== 'string' ? (
                                                                    doc.student.avatar ? (
                                                                        <img src={doc.student.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                                                    ) : doc.student.firstName[0]
                                                                ) : 'U'}
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-bold text-slate-800 dark:text-slate-200">{getStudentName(doc.student)}</div>
                                                                <div className="text-xs font-medium text-violet-500 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30 px-2 py-0.5 rounded-full inline-block mt-0.5">
                                                                    {getProgram(doc.student)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div
                                                                className={`relative group/preview ${doc.documents && doc.documents.length > 0 ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                                                                onClick={() => {
                                                                    if (!doc.documents || doc.documents.length === 0) return;
                                                                    const url = doc.documents[0];
                                                                    if (url && /\.(jpg|jpeg|png|gif|webp)$/i.test(url)) {
                                                                        setSelectedImage(url);
                                                                    } else if (url) {
                                                                        window.open(url, '_blank');
                                                                    }
                                                                }}
                                                            >
                                                                {doc.documents && doc.documents.length > 0 && /\.(jpg|jpeg|png|gif|webp)$/i.test(doc.documents[0]) ? (
                                                                    <div className="w-12 h-12 rounded-lg border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden relative">
                                                                        <img
                                                                            src={doc.documents[0]}
                                                                            alt="Preview"
                                                                            className="w-full h-full object-cover transition-transform duration-300 group-hover/preview:scale-110"
                                                                        />
                                                                        <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/10 transition-colors" />
                                                                    </div>
                                                                ) : (
                                                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors ${doc.documents && doc.documents.length > 0
                                                                        ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-500 dark:text-violet-400 hover:bg-violet-200 dark:hover:bg-violet-900/50'
                                                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600'
                                                                        }`}>
                                                                        <FileText size={24} />
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <span className={`text-sm font-medium ${doc.documents && doc.documents.length > 0 ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500 italic'}`}>
                                                                {doc.documentName}
                                                                {(!doc.documents || doc.documents.length === 0) && <span className="block text-[10px] font-normal opacity-70">No file attached</span>}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-sm text-slate-500 dark:text-slate-400">
                                                            {format(new Date(doc.uploadedAt), 'MMM dd, yyyy')}
                                                        </span>
                                                        <div className="text-xs text-slate-400 dark:text-slate-500">
                                                            {new Date(doc.uploadedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border shadow-sm
                                                            ${doc.status === 'approved' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' :
                                                                doc.status === 'rejected' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800' :
                                                                    (doc.status === 'pending' && doc.remarks) ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800' :
                                                                        'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                                                            } `}>
                                                            {doc.status === 'approved' && <CheckCircle size={12} className="mr-1.5" />}
                                                            {(doc.status === 'rejected' || (doc.status === 'pending' && doc.remarks)) && <XCircle size={12} className="mr-1.5" />}
                                                            {doc.status === 'approved' ? 'Approved' :
                                                                doc.status === 'rejected' ? 'Rejected' :
                                                                    (doc.status === 'pending' && doc.remarks) ? 'Returned' : 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end gap-2 transition-opacity">
                                                            <button
                                                                onClick={async () => {
                                                                    if (!doc.documents || doc.documents.length === 0) return;
                                                                    const url = doc.documents[0];
                                                                    try {
                                                                        const response = await fetch(url);
                                                                        const blob = await response.blob();
                                                                        const blobUrl = window.URL.createObjectURL(blob);
                                                                        const link = document.createElement('a');
                                                                        link.href = blobUrl;

                                                                        const filename = url.split('/').pop()?.split('?')[0] || doc.documentName || 'download';
                                                                        link.download = filename;
                                                                        document.body.appendChild(link);
                                                                        link.click();
                                                                        document.body.removeChild(link);
                                                                        window.URL.revokeObjectURL(blobUrl);
                                                                    } catch (error) {
                                                                        console.error('Download failed:', error);
                                                                        window.open(url, '_blank');
                                                                    }
                                                                }}
                                                                disabled={!doc.documents || doc.documents.length === 0}
                                                                className={`p-2 rounded-lg transition-colors ${!doc.documents || doc.documents.length === 0
                                                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                                                    : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
                                                                    }`}
                                                                title={!doc.documents || doc.documents.length === 0 ? "No file to download" : "Download Document"}
                                                            >
                                                                <Download size={18} />
                                                            </button>

                                                            <button
                                                                onClick={() => handleStatusUpdate(doc._id, 'approved')}
                                                                className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                                                                title="Approve"
                                                            >
                                                                <CheckCircle size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(doc._id, 'rejected')}
                                                                className="p-2 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors"
                                                                title="Reject"
                                                            >
                                                                <XCircle size={18} />
                                                            </button>

                                                            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1"></div>

                                                            <button
                                                                onClick={() => handleDelete(doc._id)}
                                                                className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </motion.tbody>
                                </table>
                            </div>
                        )}
                    </CardBody>
                </Card>
            </div>

            {/* Image Viewer Modal */}
            {selectedImage && createPortal(
                <div
                    className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md"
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
                                    link.download = `document-preview-${Date.now()}.${blob.type.split('/')[1] || 'png'}`;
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
