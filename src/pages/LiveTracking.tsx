import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Map as MapIcon, RefreshCw, User, Navigation, ChevronDown, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { LocationMap } from '../components/LocationMap';
import { formatDistanceToNow } from 'date-fns';

import { useSearchParams } from 'react-router-dom';

export const LiveTracking: React.FC = () => {
    const { token, user } = useAuth();
    const [searchParams] = useSearchParams();
    const [companies, setCompanies] = useState<any[]>([]);
    const [selectedCompany, setSelectedCompany] = useState<any>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [students, setStudents] = useState<any[]>([]);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Fetch Companies
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/company`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (Array.isArray(data)) {
                    // Filter companies based on user program if coordinator
                    let filteredCompanies = data;
                    if (user?.role === 'coordinator' && user.program) {
                        const userProgram = user.program.toUpperCase();
                        filteredCompanies = data.filter(c =>
                            !c.program || c.program === 'ALL' || c.program === userProgram
                        );
                    }

                    setCompanies(filteredCompanies);

                    // Check URL param
                    const companyIdParam = searchParams.get('companyId');
                    const targetCompany = companyIdParam ? filteredCompanies.find(c => c._id === companyIdParam) : null;

                    if (targetCompany) {
                        setSelectedCompany(targetCompany);
                    } else if (filteredCompanies.length > 0 && !selectedCompany) {
                        setSelectedCompany(filteredCompanies[0]); // Auto-select first company
                    }
                }
            } catch (error) {
                console.error('Failed to fetch companies', error);
            }
        };
        fetchCompanies();
    }, [token, searchParams]);

    // Fetch Students (Polling)
    const fetchStudents = async () => {
        if (!selectedCompany?._id || !token) return;
        try {
            const res = await fetch(`${API_BASE_URL}/company/${selectedCompany._id}/students`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setStudents(data);
                setLastUpdated(new Date());
            }
        } catch (error) {
            console.error("Failed to fetch live locations", error);
        }
    };

    useEffect(() => {
        if (selectedCompany) {
            setStudents([]); // Clear prev students
            fetchStudents();
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = setInterval(fetchStudents, 5000);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [selectedCompany, token]);

    const activeStudents = students.filter(s => {
        if (!s.latestLocation || !s.latestLocation.lat || !s.latestLocation.timestamp) return false;

        // Filter by program if user is coordinator
        if (user?.role === 'coordinator' && user.program && s.program) {
            // Case-insensitive comparison
            if (s.program.toLowerCase() !== user.program.toLowerCase()) {
                return false;
            }
        }

        const lastUpdate = new Date(s.latestLocation.timestamp).getTime();
        const diffInMinutes = (new Date().getTime() - lastUpdate) / 1000 / 60;
        return diffInMinutes <= 60; // Only show students active in the last hour
    });

    const markers = activeStudents.map(s => ({
        position: [s.latestLocation.lat, s.latestLocation.lng] as [number, number],
        label: `${s.firstName} ${s.lastName}`,
        popup: (
            <div className="p-1 min-w-[150px]">
                <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-xs ring-2 ring-white dark:ring-slate-800 shadow-sm">
                        {s.avatar ? <img src={s.avatar} className="w-full h-full rounded-full object-cover" /> : (s.firstName?.[0] || 'U')}
                    </div>
                    <div>
                        <p className="font-bold text-sm leading-tight text-slate-800 dark:text-slate-900">{s.firstName} {s.middleName ? s.middleName + ' ' : ''}{s.lastName}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-600">{s.program?.toUpperCase()} Student</p>
                    </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-600 pt-1 mt-1">
                    <p className="text-xs text-slate-600 dark:text-slate-600 flex items-center gap-1">
                        <Navigation size={10} />
                        {s.latestLocation.timestamp
                            ? `Updated ${formatDistanceToNow(new Date(s.latestLocation.timestamp), { addSuffix: true })}`
                            : "Recently"}
                    </p>
                </div>
            </div>
        )
    }));

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col gap-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0"
            >
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    <h2 className="text-2xl font-extrabold text-indigo-900 dark:text-indigo-400 flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/50 dark:to-violet-900/50 rounded-2xl shadow-sm dark:shadow-none">
                            <MapIcon className="text-indigo-600 dark:text-indigo-400" size={24} />
                        </div>
                        Live Tracking
                    </h2>
                    <p className="text-indigo-700/70 dark:text-indigo-400/70 mt-1 ml-1 font-medium text-sm">Real-time location monitoring of interns</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="relative z-50"
                >
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors min-w-[200px] justify-between"
                    >
                        <div className="flex items-center gap-2 text-left">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">HTE:</span>
                            <span className="truncate max-w-[150px]">{selectedCompany?.name || 'Select HTE'}</span>
                        </div>
                        <ChevronDown size={16} className={`text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-[40]"
                                onClick={() => setIsDropdownOpen(false)}
                            />
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="absolute top-full right-0 mt-2 w-full sm:w-[280px] bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-[50] max-h-[300px] flex flex-col"
                            >
                                <div className="overflow-y-auto custom-scrollbar p-1">
                                    {companies.map(c => (
                                        <button
                                            key={c._id}
                                            onClick={() => {
                                                setSelectedCompany(c);
                                                setIsDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between group ${selectedCompany?._id === c._id
                                                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold'
                                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                                                }`}
                                        >
                                            <span className="truncate">{c.name}</span>
                                            {selectedCompany?._id === c._id && <Check size={14} className="text-indigo-600 dark:text-indigo-400" />}
                                        </button>
                                    ))}
                                    {companies.length === 0 && (
                                        <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                                            No HTEs found
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </>
                    )}
                </motion.div>
            </motion.div>

            <div className="flex-1 grid grid-cols-1 grid-rows-[1fr_auto] lg:grid-rows-1 lg:grid-cols-4 gap-4 lg:gap-6 min-h-0">
                {/* Map Area */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden relative group h-full"
                >
                    <LocationMap
                        readOnly={true}
                        initialSafeZone={selectedCompany?.safeZone}
                        zoneLabel={selectedCompany?.safeZoneLabel || selectedCompany?.name}
                        markers={markers}
                        height="100%"
                        className="h-full w-full"
                        lockOnSafeZone={true}
                    />

                    {/* Floating Info */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.5 }}
                        className="absolute top-2 right-2 md:top-4 md:right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-1.5 md:p-3 rounded-lg shadow-lg border border-white/50 dark:border-slate-700/50 z-[400] text-[9px] md:text-xs space-y-0.5 md:space-y-1 max-w-[120px] md:max-w-none pointer-events-none select-none"
                    >
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Status</span>
                            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                                <RefreshCw size={8} className={`md:w-[10px] md:h-[10px] ${activeStudents.length > 0 ? "animate-spin" : ""}`} />
                                <span className="scale-90 origin-right">{lastUpdated.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 ring-1 ring-red-100 dark:ring-red-900/30"></span>
                            <span className="text-slate-600 dark:text-slate-400">Active: <span className="font-bold text-slate-800 dark:text-slate-200">{activeStudents.length}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-emerald-100 dark:ring-emerald-900/30 opacity-50"></span>
                            <span className="text-slate-600 dark:text-slate-400 truncate">HTE: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedCompany?.name || 'N/A'}</span></span>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Sidebar List */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden h-64 lg:h-full"
                >
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800">
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                            <User size={16} className="text-indigo-500 dark:text-indigo-400" />
                            Active Students
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar dark:bg-slate-900/50">
                        {activeStudents.length > 0 ? activeStudents.map(student => (
                            <motion.div
                                key={student._id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700 rounded-xl cursor-pointer transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                                            {student.avatar ? <img src={student.avatar} className="w-full h-full rounded-full object-cover" /> : (student.firstName?.[0] || 'U')}
                                        </div>
                                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                            {student.firstName} {student.middleName ? student.middleName + ' ' : ''}{student.lastName}
                                        </h4>
                                        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                            <Navigation size={10} />
                                            <span>
                                                {student.latestLocation.timestamp
                                                    ? formatDistanceToNow(new Date(student.latestLocation.timestamp), { addSuffix: true })
                                                    : 'Just now'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="text-center py-10 text-slate-400 dark:text-slate-500 text-sm">
                                <p>No active students found in this HTE.</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
