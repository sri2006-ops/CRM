import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import { Target, ChevronRight, Building2, ArrowLeft, Mail, Phone } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion } from 'framer-motion';

const EmployeeLeads = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [usersRes, leadsRes] = await Promise.all([
                    axios.get('/auth/users'),
                    axios.get('/leads')
                ]);
                const emp = usersRes.data.find(u => u._id === id);
                setEmployee(emp);
                setLeads(leadsRes.data.filter(l => l.assignedTo?._id === id));
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary-accent/20 border-t-primary-accent rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    if (!employee) return (
        <DashboardLayout>
            <div className="text-center py-20 text-gray-400">Employee not found</div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button 
                        onClick={() => navigate('/team')}
                        className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{employee.name}'s Pipeline</h1>
                        <div className="flex items-center gap-4 text-gray-400 text-sm">
                            <span className="flex items-center gap-2"><Mail className="w-4 h-4" /> {employee.email}</span>
                            {employee.phone && <span className="flex items-center gap-2"><Phone className="w-4 h-4" /> {employee.phone}</span>}
                            <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-primary-accent/10 text-primary-accent">
                                {leads.length} Leads
                            </span>
                        </div>
                    </div>
                </div>

                {/* Grid View */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {leads.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-gray-400 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                            <Target className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold text-lg mb-1">No Leads Assigned</p>
                            <p className="text-sm">This employee currently has no leads in their pipeline.</p>
                        </div>
                    ) : (
                        leads.map((lead, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => navigate(`/leads/${lead._id}`)}
                                className="glass-card p-6 cursor-pointer hover:border-primary-accent/50 transition-all group"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 rounded-xl bg-primary-accent/10 text-primary-accent">
                                        <Target className="w-6 h-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                            lead.status === 'CONVERTED' ? 'bg-emerald-500/10 text-emerald-500' :
                                            lead.status === 'REJECTED' ? 'bg-red-500/10 text-red-400' :
                                            'bg-white/10 text-gray-400'
                                        }`}>
                                            {lead.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h4 className="text-lg font-bold group-hover:text-primary-accent transition-colors">{lead.customerName}</h4>
                                    <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                                        <Building2 className="w-3.5 h-3.5" />
                                        {lead.company || 'No Company'}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Priority</span>
                                        <span className={lead.priority === 'HIGH' ? 'text-red-400' : lead.priority === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-400'}>
                                            {lead.priority}
                                        </span>
                                    </div>
                                    <div className="w-full bg-white/5 rounded-full h-1">
                                        <div 
                                            className={`h-full rounded-full ${
                                                lead.priority === 'HIGH' ? 'bg-red-400 w-full' : 
                                                lead.priority === 'MEDIUM' ? 'bg-amber-400 w-2/3' : 'bg-emerald-400 w-1/3'
                                            }`}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                            <Mail className="w-3.5 h-3.5 text-gray-500" />
                                        </div>
                                        <span className="text-[10px] text-gray-400 truncate max-w-[120px]">{lead.email}</span>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-primary-accent group-hover:translate-x-1 transition-all" />
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default EmployeeLeads;
