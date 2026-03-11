import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Menu,
    X,
    UserCog,
    Building2,

    BookOpen,
    FileText,
    Megaphone,
    Archive,
    MessageSquare,
    Upload,
    CheckSquare,
    Map as MapIcon,
    Sun,
    Moon,
    Clock,
    Info
} from 'lucide-react';
import { PullToRefresh } from '../components/PullToRefresh';

export const DashboardLayout: React.FC = () => {
    const { user, logout, token } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const location = useLocation();

    // Fetch initial unread count
    useEffect(() => {
        const fetchUnreadCount = async () => {
            if (!user || !token) return;
            try {
                const response = await fetch('/api/message', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const messages = await response.json();
                if (Array.isArray(messages)) {
                    // Count messages where receiver is current user and isRead is false
                    // Note: This logic duplicates what's in Dashboard.tsx, but needed globally for sidebar
                    const count = messages.filter((msg: any) =>
                        msg.receiverModel === 'User' &&
                        msg.receiver._id === user._id &&
                        !msg.isRead
                    ).length;
                    setUnreadCount(count);
                }
            } catch (error) {
                console.error("Failed to fetch unread messages", error);
            }
        };

        fetchUnreadCount();
    }, [user, token]);




    const adminNavItems = [
        { icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/dashboard' },
        { icon: <Users size={18} />, label: 'Students', path: '/students' },
        { icon: <UserCog size={18} />, label: 'Coordinators', path: '/coordinators' },
        { icon: <Building2 size={18} />, label: 'Companies', path: '/companies' },

        { icon: <BookOpen size={18} />, label: 'Program Requirements', path: '/requirements' },
        { icon: <FileText size={18} />, label: 'Documents', path: '/documents' },
        { icon: <Megaphone size={18} />, label: 'Announcement', path: '/announcements' },
        { icon: <Archive size={18} />, label: 'Archives', path: '/archives' },
        { icon: <Info size={18} />, label: 'About Us', path: '/about' },
    ];

    const studentNavItems = [
        { icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/dashboard' },
        { icon: <MessageSquare size={18} />, label: 'Messages', path: '/messages', badge: unreadCount },
        { icon: <Upload size={18} />, label: 'Upload Documents', path: '/upload-documents' },

        { icon: <CheckSquare size={18} />, label: 'My Tasks', path: '/my-tasks' },
        { icon: <Info size={18} />, label: 'About Us', path: '/about' },
    ];

    const coordinatorNavItems = [
        { icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/dashboard' },
        { icon: <MapIcon size={18} />, label: 'Live Tracking', path: '/live-tracking' },
        { icon: <Clock size={18} />, label: 'Daily Time Record', path: '/dtr' },
        { icon: <Users size={18} />, label: 'Students', path: '/students' },
        { icon: <MessageSquare size={18} />, label: 'Messages', path: '/messages', badge: unreadCount },
        { icon: <CheckSquare size={18} />, label: 'Tasks', path: '/tasks' },
        { icon: <Building2 size={18} />, label: 'HTEs', path: '/companies' },
        { icon: <FileText size={18} />, label: 'Documents', path: '/documents' },
        { icon: <Megaphone size={18} />, label: 'Announcement', path: '/announcements' },
        { icon: <Info size={18} />, label: 'About Us', path: '/about' },
    ];

    const navItems = user?.role === 'admin' ? adminNavItems : user?.role === 'coordinator' ? coordinatorNavItems : studentNavItems;

    const NavItem: React.FC<{ item: typeof navItems[0] }> = ({ item }) => {
        const isActive = location.pathname === item.path;
        return (
            <Link
                to={item.path}
                className={`
          flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200
          ${isActive
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-medium shadow-sm'
                        : 'text-gray-600 dark:text-slate-400 hover:bg-green-50 dark:hover:bg-slate-800 hover:text-green-600 dark:hover:text-green-400'
                    }
          text-sm group relative
        `}
                onClick={() => {
                    setIsSidebarOpen(false);
                    if (item.label === 'Messages' && (item as any).badge > 0) {
                        setUnreadCount(0); // Optimistic clear
                        fetch('/api/message/read-all', {
                            method: 'PATCH',
                            headers: { 'Authorization': `Bearer ${token}` }
                        }).catch(err => console.error("Failed to mark all as read", err));
                    }
                }}
            >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {(item as any).badge > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                        {(item as any).badge}
                    </span>
                )}
            </Link>
        );
    };

    return (
        <div className="h-[100dvh] w-full bg-gradient-to-br from-green-50 via-teal-50 to-emerald-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 flex overflow-hidden transition-colors duration-200 font-sans">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white/70 dark:bg-slate-900/95 backdrop-blur-xl border-r border-white/50 dark:border-slate-800 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
            >
                <div className="h-full flex flex-col">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 dark:from-green-500 dark:to-emerald-400 bg-clip-text text-transparent">
                            {user?.role === 'coordinator' ? 'Coordinator Menu' : 'OJT Monitor'}
                        </h1>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
                        {navItems.map((item) => (
                            <NavItem key={item.path} item={item} />
                        ))}
                    </nav>

                    <div className="p-4">
                        <button
                            onClick={toggleTheme}
                            className="w-full flex items-center space-x-3 px-4 py-2 mb-2 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors font-medium"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                        </button>
                        <Link to="/profile" className="flex items-center space-x-3 px-4 py-3 mb-2 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-2xl transition-all duration-200 cursor-pointer group shadow-sm border border-transparent hover:border-white/60 dark:hover:border-slate-700">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900 dark:to-emerald-900 flex items-center justify-center text-green-600 dark:text-green-400 font-bold group-hover:from-green-200 group-hover:to-emerald-200 dark:group-hover:from-green-800 dark:group-hover:to-emerald-800 transition-colors shadow-inner">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                                ) : (
                                    user?.username?.[0]?.toUpperCase() || 'U'
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate group-hover:text-green-700 dark:group-hover:text-green-400">
                                    {user?.username}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-slate-400 truncate group-hover:text-green-600/70 dark:group-hover:text-green-400/70">
                                    {user?.email}
                                </p>
                            </div>
                        </Link>
                        <button
                            onClick={logout}
                            className="w-full flex items-center space-x-3 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-900/20 rounded-xl transition-colors font-medium"
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-hidden relative">
                <PullToRefresh
                    onRefresh={() => window.location.reload()}
                    disabled={location.pathname.includes('/messages')}
                >
                    <div className="flex flex-col h-full">
                        {/* Mobile Header */}
                        <div className="lg:hidden sticky top-0 z-30 bg-white/70 dark:bg-slate-900/90 backdrop-blur-xl border-b border-white/50 dark:border-slate-800 px-4 py-3 flex items-center justify-between shadow-sm shrink-0">
                            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                                {user?.role === 'coordinator' ? 'Coordinator Menu' : 'OJT Monitor'}
                            </h1>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
                                >
                                    {theme === 'dark' ? <Sun size={24} /> : <Moon size={24} />}
                                </button>
                                <button
                                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                    className="p-2 text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
                                >
                                    {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                                </button>
                            </div>
                        </div>

                        <div className={`mx-auto animate-fade-in w-full flex flex-col flex-1 min-h-0 ${location.pathname.includes('/messages') ? 'md:p-4 overflow-hidden' : 'p-4 md:p-6 lg:p-8'}`}>
                            <Outlet />
                        </div>
                    </div>
                </PullToRefresh>
            </main>
        </div>
    );
};
