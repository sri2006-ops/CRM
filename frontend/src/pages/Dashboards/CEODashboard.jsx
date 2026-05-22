import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { 
    Users, 
    Target, 
    TrendingUp, 
    DollarSign, 
    ArrowUpRight, 
    ArrowDownRight,
    Activity as ActivityIcon,
    Trash2,
    User
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion } from 'framer-motion';

import Loader from '../../components/common/Loader';

const CEODashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [leads, setLeads] = useState([]);
    const [activities, setActivities] = useState([]);
    const [teamPerformance, setTeamPerformance] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [statsRes, activityRes, teamRes, leadsRes] = await Promise.all([
                axios.get('/analytics/stats'),
                axios.get('/analytics/activity'),
                axios.get('/analytics/team'),
                axios.get('/leads')
            ]);
            setStats(statsRes.data);
            setActivities(activityRes.data);
            setTeamPerformance(teamRes.data);
            setLeads(leadsRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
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

    const COLORS = ['#108AB1', '#06D7A0', '#F78C6A', '#FFD167'];

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-[60vh]">
                <Loader />
            </div>
        </DashboardLayout>
    );

    const statCards = [
        { title: 'Total Leads', value: stats?.summary?.totalLeads || 0, icon: Target, trend: '+12%', color: '#108AB1' },
        { title: 'Converted', value: stats?.summary?.convertedLeads || 0, icon: TrendingUp, trend: '+5.4%', color: '#06D7A0' },
        { title: 'Revenue (Est.)', value: `$${(stats?.summary?.totalLeads * 1200).toLocaleString()}`, icon: DollarSign, trend: '+18%', color: '#FFD167' },
        { title: 'Active Team', value: teamPerformance.length, icon: Users, trend: '0%', color: '#F04770' },
    ];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold mb-2">CEO Dashboard</h1>
                    <p className="text-gray-400">Welcome back, Super CEO. Here's what's happening today.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((card, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ y: -5, scale: 1.02 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card p-6 relative overflow-hidden group cursor-pointer transition-all duration-300"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 opacity-10 blur-2xl group-hover:opacity-20 transition-opacity" style={{ background: card.color }} />
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10 group-hover:border-primary-accent/50 transition-colors">
                                    <card.icon className="w-6 h-6" style={{ color: card.color }} />
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 ${card.trend.startsWith('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                    {card.trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                    {card.trend}
                                </span>
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">{card.title}</p>
                                <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Main Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Revenue/Growth Area Chart */}
                    <div className="lg:col-span-2 glass-card p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold">Lead Growth</h3>
                            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold focus:outline-none">
                                <option>Last 6 Months</option>
                                <option>Last Year</option>
                            </select>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats?.monthlyStats || []}>
                                    <defs>
                                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6667AB" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#6667AB" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#210635', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Area type="monotone" dataKey="count" stroke="#6667AB" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Status Distribution Pie Chart */}
                    <div className="glass-card p-8">
                        <h3 className="text-xl font-bold mb-8">Lead Distribution</h3>
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats?.statusStats || []}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="count"
                                        nameKey="_id"
                                    >
                                        {stats?.statusStats?.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            {stats?.statusStats?.map((entry, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                    <span className="text-[10px] text-gray-400 font-bold uppercase truncate">{entry._id}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Leads, Team & Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* All Leads Table */}
                    <div className="glass-card p-8 lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold">Leads Repository</h3>
                            <button onClick={() => navigate('/leads')} className="text-xs font-bold text-primary-accent hover:underline">View All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {leads.slice(0, 5).map((lead, i) => (
                                        <tr key={i} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-bold">{lead.customerName}</div>
                                                <div className="text-xs text-gray-500">{lead.company}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                                                    lead.status === 'NEW' ? 'bg-[#108AB1]/10 text-[#108AB1]' : 
                                                    lead.status === 'CONVERTED' ? 'bg-[#06D7A0]/10 text-[#06D7A0]' :
                                                    lead.status === 'IN_PROGRESS' ? 'bg-[#F78C6A]/10 text-[#F78C6A]' :
                                                    lead.status === 'REJECTED' ? 'bg-[#F04770]/10 text-[#F04770]' :
                                                    'bg-white/5 text-gray-400'
                                                }`}>
                                                    {lead.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => handleDeleteLead(lead._id)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-500 hover:text-red-500"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Team Performance Table */}
                    <div className="glass-card p-8">
                        <h3 className="text-xl font-bold mb-6">Top Performers</h3>
                        <div className="space-y-6">
                            {teamPerformance.map((person, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-primary-accent/30 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center flex-shrink-0 border border-white/20 shadow-inner">
                                            <User className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-bold">{person._id?.name || 'Unknown Salesperson'}</p>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{person._id?.role?.replace('_', ' ') || 'SALESPERSON'}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-primary-accent">{person.convertedLeads} Converted</p>
                                        <p className="text-xs text-gray-500">{person.totalLeads} Total Leads</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Activity Feed */}
                    <div className="glass-card p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold">Recent Activity</h3>
                            <button className="text-xs font-bold text-primary-accent hover:underline">View All</button>
                        </div>
                        <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                            {activities.map((activity, i) => (
                                <div key={i} className="flex gap-4 relative">
                                    {i !== activities.length - 1 && <div className="absolute left-6 top-10 bottom-[-24px] w-[2px] bg-white/5" />}
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 relative z-10">
                                        <ActivityIcon className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <div className="pt-1">
                                        <p className="text-sm">
                                            <span className="font-bold text-navy">{activity.userId?.name}</span> 
                                            <span className="text-gray-400 mx-2">{activity.details}</span>
                                        </p>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">
                                            {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default CEODashboard;
