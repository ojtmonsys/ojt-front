import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Loader2, Pencil, Minus, Users, Map } from 'lucide-react';
import { Card, CardBody } from '../components/Card';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { CreateCompanyModal } from '../components/CreateCompanyModal';
import { EditSafeZoneModal } from '../components/EditSafeZoneModal';

interface Company {
    _id: string;
    name: string;
    address: string;
    description: string;
    active?: number;
    total?: number;
    safeZone?: any;
    safeZoneLabel?: string;
    program?: 'BSIT' | 'BSBA' | 'ALL';
    supervisor?: string;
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

export const Companies: React.FC = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [isSafeZoneModalOpen, setIsSafeZoneModalOpen] = useState(false);
    const [selectedCompanyForSafeZone, setSelectedCompanyForSafeZone] = useState<Company | null>(null);
    const { token, user } = useAuth();


    const fetchCompanies = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/company`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                let filteredData = data;
                if (user?.role === 'coordinator' && user.program) {
                    const userProgram = user.program.toUpperCase();
                    filteredData = data.filter(c =>
                        !c.program || c.program === 'ALL' || c.program === userProgram
                    );
                }
                setCompanies(filteredData);
            } else {
                setCompanies([]);
            }
        } catch (error) {
            console.error('Failed to fetch companies', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, [token]);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this company?')) return;

        try {
            await fetch(`${API_BASE_URL}/company/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setCompanies(companies.filter(c => c._id !== id));
        } catch (error) {
            console.error('Failed to delete company', error);
        }
    };

    const handleEdit = (company: Company) => {
        setSelectedCompany(company);
        setIsModalOpen(true);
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
                    <h2 className="text-2xl font-extrabold text-amber-900 dark:text-amber-400 flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50 rounded-2xl shadow-sm dark:shadow-none">
                            <Building2 className="text-amber-600 dark:text-amber-400" size={24} />
                        </div>
                        HTEs
                    </h2>
                    <p className="text-amber-700 dark:text-amber-500 mt-1 ml-1 font-medium text-sm">Manage partner HTEs and internship opportunities</p>
                </div>

                <Button
                    className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200 dark:shadow-none border-none gap-2 shadow-sm"
                    onClick={() => {
                        setSelectedCompany(null);
                        setIsModalOpen(true);
                    }}
                >
                    <Plus size={20} /> Add HTE
                </Button>
            </motion.div>

            {isLoading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="animate-spin text-green-600 dark:text-green-400" size={32} />
                </div>
            ) : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                    {companies.length > 0 ? companies.map((company) => (
                        <motion.div key={company._id} variants={item}>
                            <Card className="hover:shadow-xl transition-all border-none bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm group ring-1 ring-black/5 dark:ring-white/10">
                                <CardBody className="p-4 sm:p-6">
                                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                                        <div className="flex gap-3 sm:gap-4 w-full">
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/50 dark:to-orange-900/50 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform shadow-inner dark:shadow-none">
                                                <Building2 className="w-6 h-6 sm:w-7 sm:h-7" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base sm:text-lg group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors break-words leading-tight">{company.name}</h3>
                                                <div className="text-slate-500 dark:text-slate-400 text-sm mt-1 flex items-center gap-2 flex-wrap">
                                                    <span>{company.address}</span>
                                                    {company.program && (
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${company.program === 'BSIT' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' :
                                                            company.program === 'BSBA' ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800' :
                                                                'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                                                            } font-bold`}>
                                                            {company.program === 'ALL' ? 'ALL PROGRAMS' : company.program}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-3 transition-opacity">
                                            <button
                                                className="text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                                                onClick={() => {
                                                    setSelectedCompanyForSafeZone(company);
                                                    setIsSafeZoneModalOpen(true);
                                                }}
                                                title="Edit Safe Zone (Geofence)"
                                            >
                                                <Map size={18} />
                                            </button>
                                            <button
                                                className="text-amber-500 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors"
                                                onClick={() => handleEdit(company)}
                                                title="Edit HTE"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                            <button
                                                className="text-rose-400 hover:text-rose-600 dark:hover:text-rose-300 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-colors"
                                                onClick={() => handleDelete(company._id)}
                                                title="Delete HTE"
                                            >
                                                <Minus size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 line-clamp-2 bg-amber-50/50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-100/50 dark:border-amber-800/30">
                                        {company.description}
                                    </p>

                                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                                        <div className="flex items-center text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wide">
                                            <Users size={14} className="mr-2 text-amber-500 dark:text-amber-400" />
                                            <span>Interns</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-md text-xs font-bold">
                                                {company.active || 0} Active
                                            </span>
                                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md text-xs font-bold">
                                                {company.total || 0} Total
                                            </span>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </motion.div>
                    )) : (
                        <div className="col-span-2 text-center text-gray-500 dark:text-gray-400 py-8">
                            No HTEs found
                        </div>
                    )}
                </motion.div>
            )}



            <CreateCompanyModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedCompany(null);
                }}
                onSuccess={fetchCompanies}
                companyToEdit={selectedCompany}
            />

            <EditSafeZoneModal
                isOpen={isSafeZoneModalOpen}
                onClose={() => {
                    setIsSafeZoneModalOpen(false);
                    setSelectedCompanyForSafeZone(null);
                }}
                onSuccess={fetchCompanies}
                company={selectedCompanyForSafeZone}
                existingCompanies={companies}
            />
        </div>
    );
};
