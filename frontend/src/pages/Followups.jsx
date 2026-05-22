import React, { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { Calendar, Clock, User, Phone, CheckCircle, AlertCircle, Search, Filter } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Followups = () => {
    const navigate = useNavigate();
    const [followups, setFollowups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

    const fetchFollowups = async () => {
        try {
            const res = await axios.get('/leads');
            const sorted = res.data
                .filter(l => l.nextFollowup)
                .sort((a, b) => new Date(a.nextFollowup) - new Date(b.nextFollowup));
            setFollowups(sorted);
        } catch (error) {
            console.error('Error fetching followups:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFollowups();
    }, []);

    const handleAction = async (id, status) => {
        try {
            await axios.put(`/leads/${id}`, { status });
            toast.success('Task updated');
            fetchFollowups();
        } catch (error) {
            toast.error('Failed to update task');
        }
    };

    const filteredFollowups = followups.filter(f => {
        if (filter === 'ALL') return true;
        const date = new Date(f.nextFollowup);
        const today = new Date();
        if (filter === 'TODAY') return date.toDateString() === today.toDateString();
        if (filter === 'OVERDUE') return date < today && date.toDateString() !== today.toDateString();
        return true;
    });

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary-accent/20 border-t-primary-accent rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Follow-ups</h1>
                        <p className="text-gray-400">Manage your scheduled interactions and never miss a lead.</p>
                    </div>
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        {['ALL', 'TODAY', 'OVERDUE'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-primary-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        {filteredFollowups.length > 0 ? filteredFollowups.map((lead, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 group hover:border-primary-accent/30"
                            >
                                <div className="flex items-center gap-4 w-full md:w-auto">
                                    <div className="w-14 h-14 bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/10 group-hover:border-primary-accent/50 transition-colors">
                                        <span className="text-xs font-bold text-gray-500 uppercase">{new Date(lead.nextFollowup).toLocaleString('en-US', { month: 'short' })}</span>
                                        <span className="text-xl font-bold text-primary-accent">{new Date(lead.nextFollowup).getDate()}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg">{lead.customerName}</h4>
                                        <div className="flex items-center gap-3 text-sm text-gray-500">
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(lead.nextFollowup).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {lead.phone}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                                    <button 
                                        onClick={() => handleAction(lead._id, 'CONVERTED')}
                                        className="flex-1 md:flex-none px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold border border-emerald-500/10 transition-all flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" /> Completed
                                    </button>
                                    <button 
                                        onClick={() => navigate(`/leads/${lead._id}`)}
                                        className="flex-1 md:flex-none px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/10 transition-all"
                                    >
                                        Reschedule
                                    </button>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="py-20 text-center glass-card border-dashed">
                                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p className="text-gray-400">No follow-ups scheduled for this criteria.</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5 text-amber-400" />
                                Priority Alerts
                            </h3>
                            <div className="space-y-4">
                                {followups.filter(f => f.priority === 'HIGH').slice(0, 3).map((f, i) => (
                                    <div key={i} className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl">
                                        <p className="text-sm font-bold mb-1">{f.customerName}</p>
                                        <p className="text-xs text-red-400 font-medium">High Priority • Today</p>
                                    </div>
                                ))}
                                {followups.filter(f => f.priority === 'HIGH').length === 0 && (
                                    <p className="text-sm text-gray-500 italic text-center">No high priority alerts.</p>
                                )}
                            </div>
                        </div>

                        <div className="glass-card p-6 bg-gradient-to-br from-primary-accent/10 to-transparent">
                            <h3 className="text-lg font-bold mb-2">Weekly Summary</h3>
                            <p className="text-sm text-gray-400 mb-6">You have 12 meetings scheduled for this week.</p>
                            <div className="space-y-3">
                                {[
                                    { day: 'Mon', count: 4 },
                                    { day: 'Tue', count: 2 },
                                    { day: 'Wed', count: 5 },
                                    { day: 'Thu', count: 1 },
                                ].map((d, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className="text-xs font-bold w-8">{d.day}</span>
                                        <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full bg-primary-accent" style={{ width: `${(d.count / 5) * 100}%` }} />
                                        </div>
                                        <span className="text-xs text-gray-500">{d.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Followups;
