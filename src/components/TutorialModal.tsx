import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight, ChevronLeft, Check, MapPin, Moon, Sun, Shield, LayoutDashboard, Users, FileText, Globe, Activity } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface TutorialModalProps {
    isOpen: boolean;
    onClose: () => void;
    userRole: string;
    userId: string;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose, userRole, userId }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [dontShowAgain, setDontShowAgain] = useState(false);
    const [demoDarkMode, setDemoDarkMode] = useState(false);
    const { theme } = useTheme();

    // Reset demo dark mode when slide changes
    useEffect(() => {
        setDemoDarkMode(false);
    }, [currentSlide]);

    const getRoleContent = (role: string) => {
        const content = {
            student: [
                {
                    title: "Location-Based Attendance",
                    description: "Time in and out with precise geolocation accuracy. Your attendance is automatically verified against your company's safe zone.",
                    icon: <MapPin size={48} className="text-emerald-600 dark:text-emerald-400" />,
                    bg: "bg-emerald-50 dark:bg-emerald-900/10"
                },
                {
                    title: "Task & Document Management",
                    description: "Submit requirements, track your progress, and manage daily reports in one streamlined dashboard.",
                    icon: <FileText size={48} className="text-blue-600 dark:text-blue-400" />,
                    bg: "bg-blue-50 dark:bg-blue-900/10"
                }
            ],
            coordinator: [
                {
                    title: "Live Geomap Monitoring",
                    description: "Monitor your students in real-time using our advanced geomap system powered by Leaflet. Ensure accurate on-site presence.",
                    icon: <Globe size={48} className="text-indigo-600 dark:text-indigo-400" />,
                    bg: "bg-indigo-50 dark:bg-indigo-900/10"
                },
                {
                    title: "Student Management",
                    description: "Efficiently manage student assignments, validate daily time records (DTR), and oversee internship progress.",
                    icon: <Users size={48} className="text-violet-600 dark:text-violet-400" />,
                    bg: "bg-violet-50 dark:bg-violet-900/10"
                }
            ],
            admin: [
                {
                    title: "System Overview",
                    description: "Complete control over users, companies, and program requirements. Monitor enrollment status and system-wide activities.",
                    icon: <LayoutDashboard size={48} className="text-slate-600 dark:text-slate-400" />,
                    bg: "bg-slate-50 dark:bg-slate-900/10"
                },
                {
                    title: "Data Integrity",
                    description: "Access system-wide documents, audit logs, and ensure the security and validity of all institutional data.",
                    icon: <Shield size={48} className="text-orange-600 dark:text-orange-400" />,
                    bg: "bg-orange-50 dark:bg-orange-900/10"
                }
            ]
        };
        return content[role as keyof typeof content] || content.student;
    };

    const roleSpecificSlides = getRoleContent(userRole);

    const slides = [
        {
            title: "Welcome to OJT Monitor",
            description: "A professional platform designed to streamline your internship experience with precision and ease.",
            icon: <Activity size={48} className="text-green-600 dark:text-green-400" />,
            bg: "bg-green-50 dark:bg-green-900/10"
        },
        ...roleSpecificSlides,
        {
            title: "Visual Comfort",
            description: "Experience our adaptive interface. Toggle seamless dark mode for comfortable viewing in any environment.",
            icon: demoDarkMode ? <Moon size={48} className="text-indigo-400" /> : <Sun size={48} className="text-amber-500" />,
            bg: "transition-colors duration-700", // Dynamic bg handled in render
            isDarkModeSlide: true
        }
    ];

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(curr => curr + 1);
        } else {
            handleFinish();
        }
    };

    const handlePrev = () => {
        if (currentSlide > 0) {
            setCurrentSlide(curr => curr - 1);
        }
    };

    const handleFinish = () => {
        if (dontShowAgain) {
            localStorage.setItem(`ojt_tutorial_seen_${userId}`, 'true');
        }
        onClose();
    };

    const slide = slides[currentSlide];

    // Auto-toggle dark mode on the specific slide - only in light mode
    useEffect(() => {
        let interval: any;
        if ((slide as any).isDarkModeSlide && theme === 'light') {
            interval = setInterval(() => {
                setDemoDarkMode(prev => !prev);
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [slide, theme]);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in font-sans">
            <div className={`
                relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-scale-in border transition-colors duration-700
                ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'bg-slate-900 border-slate-700' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}
            `}>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className={`absolute top-4 right-4 p-2 rounded-full transition-colors z-20 ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light'
                        ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                        : 'text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                >
                    <X size={20} />
                </button>

                {/* Hero / Icon Section */}
                <div className={`
                    w-full aspect-[2/1] flex items-center justify-center relative transition-colors duration-700
                    ${(slide as any).isDarkModeSlide
                        ? (demoDarkMode ? 'bg-slate-800' : 'bg-amber-50')
                        : slide.bg
                    }
                `}>
                    <div className="relative z-10 p-6 rounded-2xl bg-white/50 dark:bg-black/20 backdrop-blur-md shadow-sm transition-transform duration-500 hover:scale-105">
                        {slide.icon}
                    </div>
                    {/* Minimalist Decoration */}
                    <div className={`absolute inset-0 opacity-30 ${(slide as any).isDarkModeSlide && demoDarkMode ? 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/50 to-transparent' : 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-200/50 to-transparent'}`} />
                </div>

                {/* Content Section */}
                <div className="flex-1 px-8 py-8 text-center">
                    <h2 className={`text-2xl font-bold mb-3 transition-colors duration-700 ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'text-white' : 'text-slate-800 dark:text-white'
                        }`}>
                        {slide.title}
                    </h2>
                    <p className={`text-sm leading-relaxed max-w-sm mx-auto transition-colors duration-700 ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
                        }`}>
                        {slide.description}
                    </p>
                </div>

                {/* Footer Controls */}
                <div className={`px-8 pb-8 pt-2 flex flex-col gap-6 transition-colors duration-700 ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'bg-slate-900' : 'bg-white dark:bg-slate-900'
                    }`}>
                    {/* Progress Dots */}
                    <div className="flex justify-center gap-2">
                        {slides.map((_, idx) => (
                            <div
                                key={idx}
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentSlide
                                    ? ((slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'w-6 bg-indigo-500' : 'w-6 bg-slate-800 dark:bg-indigo-500')
                                    : ((slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'w-1.5 bg-slate-700' : 'w-1.5 bg-slate-200 dark:bg-slate-700')
                                    }`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <button
                            onClick={handlePrev}
                            disabled={currentSlide === 0}
                            className={`p-2 rounded-lg transition-colors ${currentSlide === 0
                                ? 'opacity-0 cursor-default'
                                : ((slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-400 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800')
                                }`}
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <button
                            onClick={handleNext}
                            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light'
                                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
                                : 'bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white shadow-slate-200 dark:shadow-indigo-500/20'
                                }`}
                        >
                            {currentSlide === slides.length - 1 ? 'Get Started' : 'Continue'}
                            {currentSlide === slides.length - 1 ? <Check size={16} /> : <ChevronRight size={16} />}
                        </button>
                    </div>

                    {/* Don't Show Again */}
                    {currentSlide === slides.length - 1 && (
                        <div className="flex items-center justify-center gap-2 animate-fade-in">
                            <input
                                type="checkbox"
                                id="dontShow"
                                checked={dontShowAgain}
                                onChange={(e) => setDontShowAgain(e.target.checked)}
                                className={`w-3.5 h-3.5 rounded border-gray-300 focus:ring-offset-0 focus:ring-1 transition-colors ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light'
                                    ? 'bg-slate-800 border-slate-600 text-indigo-500 focus:ring-indigo-500'
                                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-indigo-500 border-gray-300 dark:border-slate-600 focus:ring-slate-900 dark:focus:ring-indigo-500'
                                    }`}
                            />
                            <label
                                htmlFor="dontShow"
                                className={`text-xs select-none cursor-pointer font-medium ${(slide as any).isDarkModeSlide && demoDarkMode && theme === 'light' ? 'text-slate-500' : 'text-slate-400 dark:text-slate-500'
                                    }`}
                            >
                                Don't show this again
                            </label>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};
