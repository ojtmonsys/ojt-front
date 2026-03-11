import { API_BASE_URL } from '../config';
import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Input } from './Input';
import { useAuth } from '../context/AuthContext';
import { Loader2, ChevronDown, Check } from 'lucide-react';


interface CreateCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    companyToEdit?: any; // Using any for flexibility or match the interface
    existingCompanies?: any[];
}

export const CreateCompanyModal: React.FC<CreateCompanyModalProps> = ({ isOpen, onClose, onSuccess, companyToEdit }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        description: '',
        contactEmail: '',
        contactPerson: '',
        contactPhone: '',
        program: 'ALL',
        supervisor: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const { token, user } = useAuth();

    useEffect(() => {
        if (isOpen) {
            if (companyToEdit) {
                setFormData({
                    name: companyToEdit.name || '',
                    address: companyToEdit.address || '',
                    description: companyToEdit.description || '',
                    contactEmail: companyToEdit.contactEmail || '',
                    contactPerson: companyToEdit.contactPerson || '',
                    contactPhone: companyToEdit.contactPhone || '',
                    program: companyToEdit.program || 'ALL',
                    supervisor: companyToEdit.supervisor || ''
                });
            } else {
                setFormData({
                    name: '',
                    address: '',
                    description: '',
                    contactEmail: '',
                    contactPerson: '',
                    contactPhone: '',
                    program: (user?.role === 'coordinator' && user?.program) ? user.program.toUpperCase() : 'ALL',
                    supervisor: ''
                });
            }
        }
    }, [isOpen, companyToEdit]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const url = companyToEdit
                ? `${API_BASE_URL}/company`
                : `${API_BASE_URL}/company`;

            const method = companyToEdit ? 'PATCH' : 'POST';

            const body = companyToEdit
                ? { ...formData, _id: companyToEdit._id }
                : formData;

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to ${companyToEdit ? 'update' : 'create'} company`);
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const isDisabled = user?.role === 'coordinator' && !!user?.program;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={companyToEdit ? "Edit Company" : "Add New Company"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-100 dark:border-red-800">{error}</div>}

                <Input
                    label="Company Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                />

                <Input
                    label="Address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                />

                <Input
                    label="Contact Person"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    required
                />

                <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Description</label>
                    <textarea
                        className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all bg-gray-50/50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Contact Email"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        required
                        pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                        title="Please enter a valid email address"
                    />
                    <Input
                        label="Contact Number"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        required
                    />
                </div>

                <Input
                    label="Supervisor (In-Charge)"
                    value={formData.supervisor}
                    onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                    placeholder="Coordinate signatory name"
                />

                <div className="space-y-1 relative">
                    <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Program</label>
                    <button
                        type="button"
                        onClick={() => !isDisabled && setIsDropdownOpen(!isDropdownOpen)}
                        disabled={isDisabled}
                        className={`w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent transition-all bg-gray-50/50 dark:bg-slate-800 text-gray-900 dark:text-slate-100 flex items-center justify-between ${isDisabled
                            ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-slate-800'
                            : 'border-gray-300 dark:border-slate-700 hover:border-gray-400 dark:hover:border-slate-600'
                            }`}
                    >
                        <span>
                            {formData.program === 'ALL' ? 'All Programs' : formData.program}
                        </span>
                        <ChevronDown size={18} className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && !isDisabled && (
                        <>
                            <div
                                className="fixed inset-0 z-[60]"
                                onClick={() => setIsDropdownOpen(false)}
                            />
                            <div className="absolute top-full left-0 mt-1 w-full bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-[70] flex flex-col">
                                {['ALL', 'BSIT', 'BSBA'].map((opt) => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => {
                                            setFormData({ ...formData, program: opt });
                                            setIsDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-3 py-2 text-sm transition-colors flex items-center justify-between ${formData.program === opt
                                            ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 font-semibold'
                                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        <span>{opt === 'ALL' ? 'All Programs' : opt}</span>
                                        {formData.program === opt && <Check size={14} className="text-green-600 dark:text-green-400" />}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    {isDisabled && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1">
                            Automatically set to your program ({user?.program})
                        </p>
                    )}
                </div>



                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading} className="w-full sm:w-auto">
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700 w-full sm:w-auto">
                        {isLoading ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
                        {companyToEdit ? 'Update Company' : 'Add Company'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
