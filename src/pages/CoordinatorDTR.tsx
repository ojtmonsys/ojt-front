import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import XLSX from 'xlsx-js-style';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { ChevronDown, Check, FileSpreadsheet, Calendar, Clock, MapPin, Search } from 'lucide-react';
import { Button } from '../components/Button';
import { format } from 'date-fns';

const getLocationString = (loc: any) => {
    if (!loc) return '';
    if (
        loc &&
        typeof loc === 'object' &&
        Array.isArray(loc.coordinates) &&
        loc.coordinates.length >= 2 &&
        typeof loc.coordinates[0] === 'number' &&
        typeof loc.coordinates[1] === 'number'
    ) {
        return `${loc.coordinates[1].toFixed(6)}, ${loc.coordinates[0].toFixed(6)}`;
    }
    if (typeof loc === 'object') {
        return 'Location pinned';
    }
    return String(loc);
};

const renderLocation = (loc: any) => {
    if (!loc) return null;
    if (typeof loc === 'object') {
        if (loc.coordinates && Array.isArray(loc.coordinates) && loc.coordinates.length >= 2) {
            const [lng, lat] = loc.coordinates;
            if (typeof lat === 'number' && typeof lng === 'number') {
                return (
                    <a
                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                    >
                        View Map
                    </a>
                );
            }
        }
        return 'Location pinned';
    }
    return loc;
};

// Animation Variants

export const CoordinatorDTR: React.FC = () => {
    const { token, user } = useAuth();
    const [companies, setCompanies] = useState<any[]>([]);
    const [selectedCompany, setSelectedCompany] = useState<any>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [dtrRecords, setDtrRecords] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch Companies
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/company`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (Array.isArray(data)) {
                    let filteredCompanies = data;
                    if (user?.role === 'coordinator' && user.program) {
                        const userProgram = user.program.toUpperCase();
                        filteredCompanies = data.filter(c =>
                            !c.program || c.program === 'ALL' || c.program.toUpperCase() === userProgram
                        );
                    }
                    setCompanies(filteredCompanies);
                    // Only set selected company if not already set or if current selection is invalid
                    if (filteredCompanies.length > 0 && !selectedCompany) {
                        setSelectedCompany(filteredCompanies[0]);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch companies', error);
            }
        };
        fetchCompanies();
    }, [token, user]);

    // Fetch DTRs when company changes
    useEffect(() => {
        const fetchDTRs = async () => {
            if (!selectedCompany?._id) return;
            setIsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/dtr/company/${selectedCompany._id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    if (Array.isArray(data)) {
                        setDtrRecords(data);
                    } else {
                        console.error('DTR data is not an array:', data);
                        setDtrRecords([]);
                    }
                } else {
                    setDtrRecords([]);
                }
            } catch (error) {
                console.error('Failed to fetch DTRs', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDTRs();
    }, [selectedCompany, token]);

    // Helper to calculate hours between two dates
    const calculateHours = (timeIn: string | Date, timeOut?: string | Date) => {
        if (!timeIn || !timeOut) return 0;
        const start = new Date(timeIn).getTime();
        const end = new Date(timeOut).getTime();
        const diff = end - start;
        return diff > 0 ? diff / (1000 * 60 * 60) : 0;
    };

    // Calculate detailed stats per student for the selected company
    const getStudentStats = () => {
        const stats: Record<string, { name: string; totalHours: number; deploymentDate?: string }> = {};

        dtrRecords.forEach(record => {
            if (!record.user) return;
            const studentId = record.user._id;
            const studentName = `${record.user.firstName} ${record.user.lastName}`;

            if (!stats[studentId]) {
                stats[studentId] = {
                    name: studentName,
                    totalHours: 0,
                    deploymentDate: record.user.metadata?.deploymentDate
                };
            }

            if (record.timeIn && record.timeOut) {
                stats[studentId].totalHours += calculateHours(record.timeIn, record.timeOut);
            }
        });

        return Object.values(stats);
    };

    const studentStats = getStudentStats();

    const handleExport = () => {
        if (!selectedCompany) return;

        const wb = XLSX.utils.book_new();

        // 1. Group records by Student -> MonthStr (e.g., "Doe, John" -> "January 2024")
        const groupedData: Record<string, Record<string, any[]>> = {};

        dtrRecords.forEach(record => {
            if (!record.user) return;
            const studentName = `${record.user.firstName} ${record.user.lastName}`.trim();
            const date = new Date(record.date);
            // Use Manila time for month grouping
            const monthStr = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'Asia/Manila' });

            if (!groupedData[studentName]) groupedData[studentName] = {};
            if (!groupedData[studentName][monthStr]) groupedData[studentName][monthStr] = [];

            groupedData[studentName][monthStr].push(record);
        });

        // 2. Generate Sheet for each Student-Month
        Object.keys(groupedData).forEach(studentName => {
            Object.keys(groupedData[studentName]).forEach(monthStr => {
                const monthRecords = groupedData[studentName][monthStr];

                // --- CS Form 48 Layout Configuration ---

                const wsData: any[][] = [];
                const styles: any = {
                    headerTitle: { font: { bold: true, sz: 14 }, alignment: { horizontal: 'center' } },
                    headerSub: { font: { sz: 10 }, alignment: { horizontal: 'center' } },
                    fieldLabel: { font: { sz: 10 } },
                    tableHeader: {
                        font: { bold: true, sz: 9 },
                        alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
                        border: { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } }
                    },
                    cellCenter: {
                        alignment: { horizontal: 'center', vertical: 'center' },
                        border: { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } },
                        font: { sz: 10 }
                    },
                    cellBorder: {
                        border: { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } },
                        font: { sz: 10 }
                    },
                    signatureLine: {
                        border: { bottom: { style: 'thin' } },
                        alignment: { horizontal: 'center' },
                        font: { bold: true }
                    }
                };

                // --- Rows Construction ---

                // Row 1-2: Header
                // Civil Service Form No. 48
                wsData.push([{ v: "Civil Service Form No. 48", s: styles.headerSub }]);
                // DAILY TIME RECORD
                wsData.push([{ v: "DAILY TIME RECORD", s: styles.headerTitle }]);
                wsData.push([]); // Spacer

                // Row 4: Name
                wsData.push([
                    { v: studentName, s: { font: { bold: true, sz: 12 }, alignment: { horizontal: "center" }, border: { bottom: { style: "thin" } } } }
                ]);

                // Row 5: For the month of
                wsData.push([
                    { v: "For the month of:", s: styles.fieldLabel },
                    { v: "", s: styles.fieldLabel }, // Placeholder for merge
                    { v: monthStr, s: { border: { bottom: { style: "thin" } }, font: { bold: true } } }
                ]);

                // Row 6: Official Hours
                wsData.push([
                    { v: "Official hours for arrival", s: { ...styles.fieldLabel, alignment: { horizontal: 'center' } } },
                    { v: "", s: styles.fieldLabel }, // Merge A-C
                    { v: "", s: styles.fieldLabel }, // Merge A-C
                    { v: "Regular Days:", s: styles.fieldLabel },
                    { v: "", s: { border: { bottom: { style: "thin" } } } } // Value
                ]);
                wsData.push([
                    { v: "and departure", s: { ...styles.fieldLabel, alignment: { horizontal: 'center' } } },
                    { v: "", s: styles.fieldLabel }, // Merge A-C
                    { v: "", s: styles.fieldLabel }, // Merge A-C
                    { v: "Saturdays:", s: styles.fieldLabel },
                    { v: "", s: { border: { bottom: { style: "thin" } } } } // Value
                ]);
                wsData.push([]); // Spacer

                // Row 9: Table Header Row 1 (Day, AM, PM, Undertime)

                wsData.push([
                    { v: "Day", s: styles.tableHeader },       // A
                    { v: "A.M.", s: styles.tableHeader },   // B
                    { v: "", s: styles.tableHeader },       // C
                    { v: "P.M.", s: styles.tableHeader },   // D
                    { v: "", s: styles.tableHeader },       // E
                    { v: "UNDERTIME", s: styles.tableHeader }, // F
                    { v: "", s: styles.tableHeader }        // G
                ]);

                // Row 10: Table Header Row 2 (Arrival, Departure...)
                wsData.push([
                    { v: "", s: styles.tableHeader },    // A
                    { v: "Arrival", s: styles.tableHeader },// B
                    { v: "Departure", s: styles.tableHeader }, // C
                    { v: "Arrival", s: styles.tableHeader },// D
                    { v: "Departure", s: styles.tableHeader }, // E
                    { v: "Hours", s: styles.tableHeader }, // F
                    { v: "Remarks", s: styles.tableHeader } // G - Was Minutes
                ]);


                // Get the month boundaries
                const firstRecordDate = new Date(monthRecords[0].date);
                const monthStart = new Date(firstRecordDate.getFullYear(), firstRecordDate.getMonth(), 1);
                const monthEnd = new Date(firstRecordDate.getFullYear(), firstRecordDate.getMonth() + 1, 0);

                // Get deployment date from first record's user
                const deploymentDate = monthRecords[0]?.user?.metadata?.deploymentDate
                    ? new Date(monthRecords[0].user.metadata.deploymentDate)
                    : null;

                // Determine starting date and day counter
                let currentDate: Date;
                let dayCounter = 1;

                if (deploymentDate) {
                    // Start from deployment date
                    currentDate = new Date(deploymentDate);

                    // If deployment was before this month, start from month start
                    // and calculate day counter based on days since deployment
                    if (currentDate < monthStart) {
                        const daysSinceDeployment = Math.floor((monthStart.getTime() - deploymentDate.getTime()) / (1000 * 60 * 60 * 24));
                        dayCounter = daysSinceDeployment + 1;
                        currentDate = new Date(monthStart);
                    }
                } else {
                    // No deployment date - use traditional 1-31 numbering
                    currentDate = new Date(monthStart);
                }

                // Generate rows for each day
                let rowsGenerated = 0;
                let totalRenderedHours = 0;
                while (currentDate <= monthEnd) {
                    // Find record for this specific date
                    const record = monthRecords.find(r => {
                        const recordDate = new Date(r.date);
                        return recordDate.getDate() === currentDate.getDate() &&
                            recordDate.getMonth() === currentDate.getMonth() &&
                            recordDate.getFullYear() === currentDate.getFullYear();
                    });

                    let amArr = '', amDep = '', pmArr = '', pmDep = '';
                    let dailyHours = 0;

                    if (record) {
                        if (record.timeIn) {
                            const d = new Date(record.timeIn);
                            const h = d.getHours();
                            const timeStr = format(d, 'hh:mm');
                            if (h < 12) amArr = timeStr;
                            else pmArr = timeStr;
                        }

                        if (record.timeOut) {
                            const d = new Date(record.timeOut);
                            const h = d.getHours();
                            const timeStr = format(d, 'hh:mm');
                            if (h >= 12) pmDep = timeStr;
                            else amDep = timeStr;
                        }

                        if (record.timeIn && record.timeOut) {
                            dailyHours = calculateHours(record.timeIn, record.timeOut);
                        }
                    }

                    totalRenderedHours += dailyHours;

                    wsData.push([
                        { v: dayCounter, s: styles.cellCenter },
                        { v: amArr, s: styles.cellCenter },
                        { v: amDep, s: styles.cellCenter },
                        { v: pmArr, s: styles.cellCenter },
                        { v: pmDep, s: styles.cellCenter },
                        { v: dailyHours > 0 ? dailyHours.toFixed(2) : "", s: styles.cellBorder }, // Hours
                        { v: "", s: styles.cellBorder }  // Remarks
                    ]);

                    // Move to next day
                    currentDate.setDate(currentDate.getDate() + 1);
                    dayCounter++;
                    rowsGenerated++;
                }

                // Fill remaining rows to reach 31 lines (preserves layout)
                while (rowsGenerated < 31) {
                    wsData.push([
                        { v: dayCounter, s: styles.cellCenter }, // Empty Day with Number
                        { v: "", s: styles.cellCenter },
                        { v: "", s: styles.cellCenter },
                        { v: "", s: styles.cellCenter },
                        { v: "", s: styles.cellCenter },
                        { v: "", s: styles.cellBorder },
                        { v: "", s: styles.cellBorder }
                    ]);
                    dayCounter++;
                    rowsGenerated++;
                }

                // Total Row
                wsData.push([
                    { v: "Total", s: { font: { bold: true }, border: { top: { style: 'thick' } } } },
                    { v: "", s: { border: { top: { style: 'thick' } } } },
                    { v: "", s: { border: { top: { style: 'thick' } } } },
                    { v: "", s: { border: { top: { style: 'thick' } } } },
                    { v: "", s: { border: { top: { style: 'thick' } } } },
                    { v: totalRenderedHours.toFixed(2), s: { font: { bold: true }, alignment: { horizontal: 'center' }, border: { top: { style: 'thick' } } } },
                    { v: "", s: { border: { top: { style: 'thick' } } } }
                ]);

                // Certification
                wsData.push([]);
                wsData.push([{ v: "I CERTIFY on my honor that the above is a true and correct report of the hours of work performed, record of which was made daily at the arrival and departure from office.", s: { font: { sz: 8, italic: true }, alignment: { wrapText: true } } }]);

                wsData.push([]);
                wsData.push([]);

                // Signature
                wsData.push([
                    { v: "", s: {} },
                    { v: "", s: {} },
                    { v: "", s: {} }, // Offset to column D
                    { v: "VERIFIED as to the prescribed office hours:", s: { font: { sz: 8 } } }
                ]);

                wsData.push([]);

                // Company Signatory
                wsData.push([
                    { v: "", s: {} },
                    { v: "", s: {} },
                    { v: "", s: {} }, // Offset to column D
                    { v: (selectedCompany.supervisor?.trim() || user?.firstName + ' ' + user?.lastName).toUpperCase(), s: styles.signatureLine }
                ]);
                wsData.push([
                    { v: "", s: {} },
                    { v: "", s: {} },
                    { v: "", s: {} }, // Offset to column D
                    { v: "Supervisor", s: { alignment: { horizontal: 'center' }, font: { sz: 9 } } }
                ]);


                // --- Create Sheet ---
                const ws = XLSX.utils.aoa_to_sheet(wsData);

                // Merges
                ws['!merges'] = [
                    { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }, // Header 1
                    { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } }, // Header 2

                    // Name Line (Row 3, updated to span A-G)
                    { s: { r: 3, c: 0 }, e: { r: 3, c: 6 } },

                    // Month Line (Row 4)
                    { s: { r: 4, c: 0 }, e: { r: 4, c: 1 } }, // "For the month of:" (A-B)
                    { s: { r: 4, c: 2 }, e: { r: 4, c: 6 } }, // MonthStr (C-G)

                    // Official Hours (Row 5)
                    { s: { r: 5, c: 0 }, e: { r: 5, c: 2 } }, // "Official hours..." (A-C)
                    // Col D is "Regular Days", no merge needed? Or maybe fine.
                    { s: { r: 5, c: 4 }, e: { r: 5, c: 6 } }, // line (E-G)

                    // Departure (Row 6)
                    { s: { r: 6, c: 0 }, e: { r: 6, c: 2 } }, // "and departure" (A-C)
                    { s: { r: 6, c: 4 }, e: { r: 6, c: 6 } }, // line (E-G)

                    // Table Headers
                    { s: { r: 8, c: 1 }, e: { r: 8, c: 2 } }, // AM Span
                    { s: { r: 8, c: 3 }, e: { r: 8, c: 4 } }, // PM Span
                    { s: { r: 8, c: 5 }, e: { r: 8, c: 6 } }, // Undertime Span

                    // Day Vertical Merge 
                    { s: { r: 8, c: 0 }, e: { r: 9, c: 0 } }, // Day Header

                    // Certification Text (Row 43)
                    { s: { r: 43, c: 0 }, e: { r: 45, c: 6 } },
                ];

                // Column Widths
                ws['!cols'] = [
                    { wch: 6 }, // Day
                    { wch: 12 }, // AM Arr
                    { wch: 12 }, // AM Dep
                    { wch: 12 }, // PM Arr
                    { wch: 12 }, // PM Dep
                    { wch: 10 }, // Under H
                    { wch: 10 }  // Under M
                ];

                const sheetName = `${studentName.split(' ')[0]}-${monthStr.split(' ')[0]}`.substring(0, 30); // Excel sheet max 31 chars
                XLSX.utils.book_append_sheet(wb, ws, sheetName);
            });
        });

        if (wb.SheetNames.length === 0) {
            alert("No records to export.");
            return;
        }

        XLSX.writeFile(wb, `${selectedCompany.name.replace(/[^a-zA-Z0-9]/g, '_')}_DTR_Form48.xlsx`);
    };

    // Helper to determine grid columns
    const getGridCols = (count: number) => {
        if (count >= 6) return 'lg:grid-cols-6';
        if (count === 5) return 'lg:grid-cols-5';
        if (count === 4) return 'lg:grid-cols-4';
        if (count === 3) return 'lg:grid-cols-3';
        if (count === 2) return 'lg:grid-cols-2';
        return 'lg:grid-cols-1';
    };

    return (
        <div className="space-y-6">
            {/* Header & Controls */}


            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Clock className="text-indigo-600 dark:text-indigo-400" />
                        Daily Time Records
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        Monitor attendance and export reports
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto"
                >
                    {/* Search Input */}
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="text-slate-400" size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search student..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 shadow-sm"
                        />
                    </div>

                    {/* Company Dropdown */}
                    <div className="relative z-30">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="w-full sm:w-64 flex items-center justify-between px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors shadow-sm"
                        >
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                                {selectedCompany?.name || 'Select Company'}
                            </span>
                            <ChevronDown size={16} className={`text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isDropdownOpen && (
                            <>
                                <div className="fixed inset-0 z-20" onClick={() => setIsDropdownOpen(false)} />
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute top-full right-0 mt-2 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-40 max-h-60 overflow-y-auto custom-scrollbar"
                                >
                                    {companies.map(c => (
                                        <button
                                            key={c._id}
                                            onClick={() => {
                                                setSelectedCompany(c);
                                                setIsDropdownOpen(false);
                                            }}
                                            className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between group transition-colors"
                                        >
                                            <span className={`truncate ${selectedCompany?._id === c._id ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-slate-700 dark:text-slate-200'}`}>
                                                {c.name}
                                            </span>
                                            {selectedCompany?._id === c._id && <Check size={16} className="text-indigo-600 dark:text-indigo-400" />}
                                        </button>
                                    ))}
                                    {companies.length === 0 && (
                                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                            No HTEs found
                                        </div>
                                    )}
                                </motion.div>
                            </>
                        )}
                    </div>

                    <Button
                        onClick={handleExport}
                        disabled={!selectedCompany || dtrRecords.length === 0}
                        className="bg-green-600 hover:bg-green-700 text-white gap-2 shadow-sm"
                    >
                        <FileSpreadsheet size={18} />
                        Export Excel
                    </Button>
                </motion.div>
            </motion.div>

            {/* Student Statistics Summary */}
            {selectedCompany && studentStats.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`grid grid-cols-1 md:grid-cols-2 ${getGridCols(studentStats.length)} gap-4`}
                >
                    {studentStats.map((stat, idx) => (
                        <div key={idx} className="bg-white dark:bg-slate-800 p-3 md:p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-1 md:gap-2">
                            <div className="flex justify-start items-center gap-2">
                                <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm md:text-base">{stat.name}</h3>
                                <div className={`px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold ${stat.totalHours >= 40 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                    {stat.totalHours.toFixed(1)}h
                                </div>
                            </div>
                            <div className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400">
                                <p>Started: {stat.deploymentDate ? new Date(stat.deploymentDate).toLocaleDateString('en-US', { timeZone: 'Asia/Manila' }) : 'N/A'}</p>
                                <div className="mt-1 md:mt-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${stat.totalHours >= 40 ? 'bg-green-500' : 'bg-orange-500'}`}
                                        style={{ width: `${Math.min(100, (stat.totalHours / 486) * 100)}%` }} // Assuming 486h total OJT as reference
                                    />
                                </div>
                                <p className="mt-1 text-right">{((stat.totalHours / 486) * 100).toFixed(1)}% Completed</p>
                            </div>
                        </div>
                    ))}
                </motion.div>
            )}

            {/* DTR Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Date</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Student</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Time In</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Time Out</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Location</th>
                            </tr>
                        </thead>
                        <tbody
                            className="divide-y divide-slate-100 dark:divide-slate-700"
                            key={selectedCompany?._id || 'empty'}
                        >
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                        Loading records...
                                    </td>
                                </tr>
                            ) : dtrRecords.length > 0 ? (
                                dtrRecords.filter(record => {
                                    if (!searchQuery) return true;
                                    const fullName = `${record.user?.firstName || ''} ${record.user?.lastName || ''}`.toLowerCase();
                                    return fullName.includes(searchQuery.toLowerCase());
                                }).map((record, index) => (
                                    <motion.tr
                                        key={record._id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3, delay: 0.4 + (index * 0.05) }}
                                        className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                                    >
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} className="text-slate-400" />
                                                {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900 dark:text-white">
                                                {record.user?.firstName} {record.user?.lastName}
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                                {record.user?.program}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                            {record.timeIn ? (
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                    {new Date(record.timeIn).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}
                                                    {record.timeInLocation && <MapPin size={12} className="text-slate-400 ml-1" />}
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                            {record.timeOut ? (
                                                <div className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                                                    {new Date(record.timeOut).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' })}
                                                    {record.timeOutLocation && <MapPin size={12} className="text-slate-400 ml-1" />}
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 italic">Active</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${record.status === 'present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                record.status === 'late' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                    record.status === 'absent' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                        'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                                }`}>
                                                {record.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-xs">
                                            <div className="flex flex-col gap-1 text-xs">
                                                {record.timeInLocation && (
                                                    <div className="flex items-start gap-1">
                                                        <span className="text-green-600 dark:text-green-400 font-medium whitespace-nowrap">In:</span>
                                                        <span className="truncate" title={getLocationString(record.timeInLocation)}>{renderLocation(record.timeInLocation)}</span>
                                                    </div>
                                                )}
                                                {record.timeOutLocation && (
                                                    <div className="flex items-start gap-1">
                                                        <span className="text-orange-600 dark:text-orange-400 font-medium whitespace-nowrap">Out:</span>
                                                        <span className="truncate" title={getLocationString(record.timeOutLocation)}>{renderLocation(record.timeOutLocation)}</span>
                                                    </div>
                                                )}
                                                {!record.timeInLocation && !record.timeOutLocation && '-'}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full">
                                                <Clock size={24} className="text-slate-400" />
                                            </div>
                                            <p>No records found for this HTE.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div >
    );
};
