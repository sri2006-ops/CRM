import React, { useState, useEffect } from 'react';
import { Search, Bell, Menu, PlusCircle, Clock, CheckCircle2, UserPlus, Trash2, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../../utils/axios';
import { motion, AnimatePresence } from 'framer-motion';
import Avatar from '../common/Avatar';

const Navbar = ({ toggleMobileSidebar, openCreateModal }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showNotifications, setShowNotifications] = useState(false);
    const [activities, setActivities] = useState([]);

    const fetchActivities = async () => {
        try {
            const res = await axios.get('/analytics/activity');
            setActivities(res.data);
        } catch (error) {
            console.error('Error fetching activities:', error);
        }
    };

    useEffect(() => {
        if (showNotifications) {
            fetchActivities();
        }
    }, [showNotifications]);

    const getIcon = (action) => {
        switch (action) {
            case 'LEAD_CREATED': return <PlusCircle className="w-4 h-4 text-blue-400" />;
            case 'LEAD_ASSIGNED': return <UserPlus className="w-4 h-4 text-purple-400" />;
            case 'STATUS_UPDATED': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
            case 'LEAD_DELETED': return <Trash2 className="w-4 h-4 text-red-400" />;
            default: return <Clock className="w-4 h-4 text-gray-400" />;
        }
    };

    return (
        <header className="h-20 glass-morphism border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-20">
            <div className="flex items-center gap-4 flex-1">
                <button 
                    onClick={toggleMobileSidebar}
                    className="md:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                    <Menu className="w-6 h-6 text-gray-400" />
                </button>
                
                <div className="relative max-w-md w-full hidden md:block group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-primary-accent transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search leads, employees..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-primary-accent/50 focus:ring-1 focus:ring-primary-accent/20 transition-all text-sm"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 relative">
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`p-2.5 rounded-xl transition-all relative group ${showNotifications ? 'bg-primary-accent text-white' : 'hover:bg-white/5'}`}
                    >
                        <Bell className={`w-5 h-5 ${showNotifications ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-primary-bg" />
                    </button>

                    <AnimatePresence>
                        {showNotifications && (
                            <>
                                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 top-full mt-4 w-80 bg-[#1a0521] border border-white/10 p-4 shadow-2xl z-40 rounded-3xl backdrop-blur-xl"
                                >
                                    <div className="flex items-center justify-between mb-4 px-2">
                                        <h4 className="font-bold">Recent Activity</h4>
                                        <button className="text-[10px] uppercase font-bold text-primary-accent hover:underline">Mark all read</button>
                                    </div>
                                    <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-1">
                                        {activities.length > 0 ? activities.map((activity, i) => (
                                            <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                                                <div className="flex gap-3">
                                                    <div className="mt-1 p-1.5 bg-white/5 rounded-lg border border-white/5">
                                                        {getIcon(activity.action)}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-300 leading-relaxed">
                                                            <span className="font-bold text-white">{activity.userId?.name}</span> {activity.details}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                                                            <Clock className="w-3 h-3" /> {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="py-8 text-center text-gray-500 italic text-sm">
                                                No recent notifications
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                <div className="h-8 w-[1px] bg-white/10 mx-2" />

                <Link to="/settings" className="flex items-center gap-3 hover:bg-navy/5 p-1.5 rounded-2xl transition-all group">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold group-hover:text-primary-accent transition-colors text-navy">{user?.name}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{user?.role?.replace('_', ' ')}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center shadow-inner group-hover:scale-105 transition-all border border-white/20">
                        <User className="w-5 h-5 text-white" />
                    </div>
                </Link>
            </div>
        </header>
    );
};

export default Navbar;
