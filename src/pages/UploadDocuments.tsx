import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Upload as UploadIcon, FileText, X, Loader2, Clock, Download } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../components/Card';
import { Button } from '../components/Button';
import { Select } from '../components/Select';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

interface Requirement {
    _id: string;
    name: string;
    program: string;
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
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
};

export const UploadDocuments: React.FC = () => {
    const [documentName, setDocumentName] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [isDragging, setIsDragging] = useState(false);

    const { user, token } = useAuth();
    const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [requirements, setRequirements] = useState<Requirement[]>([]);

    useEffect(() => {
        if (user) {
            fetchDocuments();
            fetchRequirements();
        }
    }, [user]);

    const fetchRequirements = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/requirements`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (response.ok && Array.isArray(data)) {
                // Filter requirements based on user's program
                const userProgram = user?.program?.toLowerCase();
                const filtered = data.filter((req: Requirement) => req.program === userProgram);
                setRequirements(filtered);
            }
        } catch (err) {
            console.error("Failed to fetch requirements", err);
        }
    };

    const fetchDocuments = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/document/student/${user?._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setUploadedDocuments(data);
            }
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };

    const [uploading, setUploading] = useState(false);

    const handleUpload = async () => {
        if (!files.length || !documentName) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('student', user?._id || '');
        formData.append('documentName', documentName);
        files.forEach((file) => {
            formData.append('files', file);
        });

        try {
            const response = await fetch(`${API_BASE_URL}/document`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                alert('Documents uploaded successfully!');
                setFiles([]);
                setDocumentName('');
                fetchDocuments();
            } else {
                const errorData = await response.json();
                alert(`Failed to upload documents: ${errorData.message || response.statusText}`);
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert('An error occurred during upload. Please check your network connection.');
        } finally {
            setUploading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files) {
            const validFiles: File[] = [];
            Array.from(e.dataTransfer.files).forEach(file => {
                if (file.size > 4 * 1024 * 1024) {
                    alert(`File "${file.name}" is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). limit is 4MB.`);
                } else {
                    validFiles.push(file);
                }
            });
            setFiles(prev => [...prev, ...validFiles]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = e.target.files;
        if (selectedFiles) {
            const validFiles: File[] = [];
            Array.from(selectedFiles).forEach(file => {
                // Vercel Serverless Function Limit is 4.5MB. We set 4MB to be safe.
                if (file.size > 4 * 1024 * 1024) {
                    alert(`File "${file.name}" is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). limit is 4MB.`);
                } else {
                    validFiles.push(file);
                }
            });
            setFiles(prev => [...prev, ...validFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const requirementOptions = requirements.map(req => ({
        value: req.name,
        label: req.name
    }));

    return (
        <div className="space-y-6">
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
                <div>
                    <h1 className="text-2xl font-bold text-violet-900 dark:text-violet-400 flex items-center gap-3">
                        <div className="p-2 bg-violet-100 dark:bg-violet-900/50 rounded-lg text-violet-600 dark:text-violet-300">
                            <UploadIcon size={20} />
                        </div>
                        Upload Documents
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage and submit your required internship documents</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Requirements List */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border border-slate-200 dark:border-slate-800 shadow-lg bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm h-full">
                        <CardHeader className="bg-transparent border-b border-slate-200 dark:border-slate-800 p-6">
                            <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-3">
                                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
                                    <FileText size={20} />
                                </div>
                                Required Files
                            </h2>
                            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg">
                                <span className="uppercase tracking-wider">Program:</span>
                                <span className="font-bold text-slate-700 dark:text-slate-200">{user?.program || 'N/A'}</span>
                            </div>
                        </CardHeader>
                        <CardBody className="p-6">
                            <motion.ul
                                variants={container}
                                initial="hidden"
                                animate="show"
                                className="space-y-3"
                            >
                                {requirements.length > 0 ? (
                                    requirements.map((req) => (
                                        <motion.li key={req._id} variants={item} className="flex items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group">
                                            <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                <FileText size={18} />
                                            </div>
                                            <div className="flex-1 font-semibold text-slate-700 dark:text-slate-200 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{req.name}</div>
                                        </motion.li>
                                    ))
                                ) : (
                                    <li className="text-slate-500 dark:text-slate-400 italic text-center py-10">
                                        No requirements found.
                                    </li>
                                )}
                            </motion.ul>
                        </CardBody>
                    </Card>
                </div>

                {/* Right Column: Upload Area & History */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 overflow-hidden relative">
                        <CardBody className="space-y-6 p-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
                                    Document Type <span className="text-rose-500">*</span>
                                </label>
                                <Select
                                    placeholder="Select which requirement this file fulfills..."
                                    value={documentName}
                                    onChange={(value) => setDocumentName(value)}
                                    options={requirementOptions}
                                    className="text-slate-800 dark:text-slate-200 w-full"
                                />
                            </div>

                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('file-upload')?.click()}
                                className={`
                                    relative group cursor-pointer
                                    border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 overflow-hidden
                                    ${isDragging
                                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 scale-[1.01] shadow-xl shadow-violet-100 dark:shadow-none'
                                        : 'border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    }
                                `}
                            >
                                <input
                                    id="file-upload"
                                    type="file"
                                    multiple
                                    accept="image/*,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    className="hidden"
                                    onChange={handleFileSelect}
                                />

                                <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0)) pointer-events-none"></div>

                                <div className="relative z-10 flex flex-col items-center justify-center gap-4">
                                    <div className={`
                                        w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500
                                        ${isDragging
                                            ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 scale-110 rotate-12'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-violet-50 dark:group-hover:bg-violet-900/20 group-hover:text-violet-500 dark:group-hover:text-violet-400 group-hover:scale-110'
                                        }
                                    `}>
                                        <UploadIcon size={36} strokeWidth={1.5} />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-lg font-bold text-slate-700 dark:text-slate-200 transition-colors group-hover:text-violet-700 dark:group-hover:text-violet-300">
                                            Click or drag files to upload
                                        </p>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">
                                            Images, Word (max. 4MB)
                                        </p>
                                    </div>
                                    <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                                        Browse Computer
                                    </div>
                                </div>
                            </div>

                            {files.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-3"
                                >
                                    <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 px-1">
                                        <span>Selected Files ({files.length})</span>
                                        <button onClick={() => setFiles([])} className="text-rose-500 hover:text-rose-600 hover:underline">Clear all</button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3">
                                        {files.map((file, index) => (
                                            <motion.div
                                                layout
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                key={index}
                                                className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl group hover:border-violet-300 dark:hover:border-violet-500/50 hover:shadow-md transition-all"
                                            >
                                                <div className="flex items-center gap-4 overflow-hidden">
                                                    <div className="w-12 h-12 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                                                        <FileText size={24} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate pr-4">{file.name}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">{(file.size / 1024).toFixed(1)} KB</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => removeFile(index)}
                                                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                                                    title="Remove file"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            <div className="pt-2">
                                <Button
                                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg shadow-violet-200 dark:shadow-none py-4 text-base font-bold rounded-xl transition-all active:scale-[0.98]"
                                    disabled={files.length === 0 || !documentName || uploading}
                                    onClick={handleUpload}
                                >
                                    {uploading ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2 className="animate-spin" size={20} />
                                            <span>Uploading Files...</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center gap-2">
                                            <UploadIcon size={20} />
                                            <span>Submit Documents</span>
                                        </div>
                                    )}
                                </Button>
                            </div>
                        </CardBody>
                    </Card>

                    {/* Upload History */}
                    {uploadedDocuments.length > 0 && (
                        <div className="mt-8">
                            <div className="flex items-center justify-between mb-4 px-1">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Recent Uploads</h3>
                            </div>
                            <motion.div
                                variants={container}
                                initial="hidden"
                                animate="show"
                                className={`grid gap-4 ${uploadedDocuments.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}
                            >
                                {uploadedDocuments.map((doc: any) => (
                                    <motion.div key={doc._id} variants={item} className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 hover:border-violet-300 dark:hover:border-violet-500/50 hover:shadow-lg transition-all group">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="p-3 bg-violet-50 dark:bg-violet-900/20 rounded-xl text-violet-600 dark:text-violet-400 group-hover:bg-violet-100 dark:group-hover:bg-violet-900/40 transition-colors">
                                                {doc.documents && doc.documents[0] && /\.(jpg|jpeg|png|gif|webp)$/i.test(doc.documents[0]) ? (
                                                    <div
                                                        className="cursor-pointer hover:opacity-80 transition-opacity"
                                                        onClick={() => setSelectedImage(doc.documents[0])}
                                                    >
                                                        <img
                                                            src={doc.documents[0]}
                                                            alt="Preview"
                                                            className="w-8 h-8 object-cover rounded-lg"
                                                        />
                                                    </div>
                                                ) : (
                                                    <a
                                                        href={doc.documents && doc.documents[0]}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="cursor-pointer hover:text-violet-500 transition-colors"
                                                        title="Download/View Document"
                                                    >
                                                        <FileText size={24} />
                                                    </a>
                                                )}
                                            </div>
                                            <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${doc.status === 'approved' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' :
                                                doc.status === 'rejected' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800' :
                                                    (doc.status === 'pending' && doc.remarks) ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800' :
                                                        'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                                }`}>
                                                {(doc.status === 'pending' && doc.remarks) ? 'Returned' : doc.status}
                                            </span>
                                        </div>

                                        <div className="mb-3">
                                            <p className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors line-clamp-1">{doc.documentName}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                                                <Clock size={12} />
                                                {new Date(doc.uploadedAt || doc.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>

                                        {doc.remarks && (
                                            <div className={`mt-auto p-3 rounded-xl text-xs border ${doc.status === 'approved'
                                                ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/20'
                                                : 'bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800/20'
                                                }`}>
                                                <span className="font-bold">Note:</span> {doc.remarks}
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </motion.div>
                        </div>
                    )}
                </div>
            </div>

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
