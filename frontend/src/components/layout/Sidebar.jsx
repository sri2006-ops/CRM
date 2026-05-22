import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
    LayoutDashboard, 
    Users, 
    Target, 
    Calendar, 
    BarChart3, 
    Settings, 
    LogOut,
    ChevronRight,
    Briefcase,
    User
} from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
    const { user, logout } = useAuth();

    const getDashboardPath = () => {
        if (user?.role === 'SALES_MANAGER') return '/manager-dashboard';
        if (user?.role === 'CEO') return '/ceo-dashboard';
        return '/salesperson-dashboard';
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: getDashboardPath() },
        { icon: Target, label: 'Leads', path: '/leads' },
        { icon: Calendar, label: 'Follow-ups', path: '/followups' },
        ...(user?.role !== 'SALESPERSON' ? [
            { icon: Users, label: 'Team', path: '/team' },
            { icon: BarChart3, label: 'Reports', path: '/reports' }
        ] : []),
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="w-64 min-h-screen glass-morphism border-r border-white/5 flex flex-col sticky top-0">
            <div className="p-8 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-accent to-secondary-accent rounded-xl flex items-center justify-center shadow-lg shadow-primary-accent/20">
                    <Briefcase className="text-white w-6 h-6" />
                </div>
                <span className="text-xl font-bold tracking-tight">CRM<span className="text-primary-accent">Pro</span></span>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {menuItems.map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 group
                            ${isActive 
                                ? 'bg-primary-accent/10 border border-primary-accent/20 text-primary-accent shadow-lg pointer-events-none' 
                                : 'text-gray-500 hover:text-navy hover:bg-navy/5 border border-transparent'}
                        `}
                    >
                        {({ isActive }) => (
                            <>
                                <div className="flex items-center gap-3 transform group-hover:translate-x-1 transition-transform duration-300">
                                    <item.icon className={`w-5 h-5 transition-colors duration-300 ${isActive ? 'text-primary-accent' : ''}`} />
                                    <span className={`text-sm transition-all duration-300 ${isActive ? 'font-bold' : 'font-medium'}`}>
                                        {item.label}
                                    </span>
                                </div>
                                <ChevronRight className={`w-4 h-4 transition-opacity ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 mt-auto">
                <div className="p-4 glass-card bg-white/5 border-white/5 mb-4">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center flex-shrink-0 border border-white/20 shadow-inner">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold truncate">{user?.name}</p>
                            <p className="text-[10px] text-primary-accent font-bold uppercase tracking-wider">{user?.role?.replace('_', ' ')}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-all border border-red-500/10"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
