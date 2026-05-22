import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { 
    Phone, 
    Mail, 
    Calendar, 
    CheckCircle, 
    Clock, 
    ChevronRight,
    MessageSquare,
    AlertCircle,
    Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const SalespersonDashboard = () => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const res = await axios.get('/leads');
            setLeads(res.data);
        } catch (error) {
            console.error('Error fetching leads:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteLead = async (id) => {
        if (window.confirm('Are you sure you want to delete this lead?')) {
            try {
                await axios.post(`/leads/${id}/delete`);
                toast.success('Lead deleted successfully');
                fetchData();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete lead');
            }
        }
    };

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary-accent/20 border-t-primary-accent rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    const stats = [
        { label: 'My Leads', value: leads.length, icon: Phone, color: 'text-blue-400' },
        { label: 'Converted', value: leads.filter(l => l.status === 'CONVERTED').length, icon: CheckCircle, color: 'text-emerald-400' },
        { label: 'Follow-ups', value: '3 Today', icon: Calendar, color: 'text-amber-400' },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-8 pb-10">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">Sales Dashboard</h1>
                    <p className="text-gray-400">Focus on your assigned leads and turn them into conversions.</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {stats.map((stat, i) => (
                        <div key={i} className="glass-card p-6 flex items-center justify-between">
                            <div className="flex items-center gap-5">
                                <div className={`p-4 rounded-2xl bg-white/5 border border-white/5 ${stat.color}`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{stat.label}</p>
                                    <p className="text-2xl font-bold">{stat.value}</p>
                                </div>
                            </div>
                            <div className="h-12 w-12 rounded-full border border-white/5 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-gray-500">+12%</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Active Leads List */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold">Priority Leads</h3>
                        <button 
                            onClick={() => navigate('/leads')}
                            className="text-sm font-bold text-primary-accent hover:underline"
                        >
                            View All Leads
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {leads.length > 0 ? leads.map((lead, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card p-6 hover:border-primary-accent/30 transition-all group"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-primary-accent/20 to-secondary-accent/20 rounded-xl flex items-center justify-center border border-white/10 group-hover:scale-105 transition-transform">
                                            <span className="text-lg font-bold text-white">{lead.customerName[0]}</span>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{lead.customerName}</h4>
                                            <p className="text-sm text-gray-400">{lead.company}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                                        lead.priority === 'HIGH' ? 'bg-red-500/10 text-red-400' :
                                        lead.priority === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400' :
                                        'bg-emerald-500/10 text-emerald-400'
                                    }`}>
                                        {lead.priority} Priority
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <Phone className="w-4 h-4 text-primary-accent" />
                                        {lead.phone}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <Clock className="w-4 h-4 text-primary-accent" />
                                        Created {new Date(lead.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className={`flex items-center gap-2 text-sm mb-6 ${lead.deadline && new Date(lead.deadline) < new Date() ? 'text-red-400 font-bold' : 'text-gray-400'}`}>
                                    <Clock className={`w-4 h-4 ${lead.deadline && new Date(lead.deadline) < new Date() ? 'text-red-400' : 'text-primary-accent'}`} />
                                    {lead.deadline ? `Deadline: ${new Date(lead.deadline).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}` : 'No deadline set'}
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                    <div className="flex items-center gap-1.5">
                                        <div className={`w-2 h-2 rounded-full ${
                                            lead.status === 'CONVERTED' ? 'bg-emerald-500' :
                                            lead.status === 'REJECTED' ? 'bg-red-500' : 'bg-primary-accent animate-pulse'
                                        }`} />
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{lead.status}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => handleDeleteLead(lead._id)}
                                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-500 hover:text-red-500"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => navigate(`/leads/${lead._id}`)}
                                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all group/btn"
                                        >
                                            Open Details <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="md:col-span-2 py-20 text-center glass-card">
                                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                                <h3 className="text-lg font-bold mb-1">No Leads Assigned</h3>
                                <p className="text-gray-500 text-sm">Waiting for the manager to assign new opportunities.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SalespersonDashboard;
