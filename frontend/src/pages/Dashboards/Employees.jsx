import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { 
    UserPlus, 
    Search, 
    Shield, 
    ShieldAlert, 
    Mail, 
    Phone,
    MoreVertical,
    UserX,
    UserCheck,
    User
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Building2, ChevronRight } from 'lucide-react';

const Employees = () => {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [leads, setLeads] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: 'password123',
        role: 'SALESPERSON',
        phone: ''
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const [usersRes, leadsRes] = await Promise.all([
                axios.get('/auth/users'),
                axios.get('/leads')
            ]);
            setEmployees(usersRes.data);
            setLeads(leadsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/auth/register', formData);
            toast.success('Employee registered successfully');
            setShowAddModal(false);
            fetchEmployees();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add employee');
        }
    };

    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggleStatus = async (id) => {
        try {
            const res = await axios.put(`/auth/users/${id}/status`);
            toast.success(res.data.message);
            fetchEmployees();
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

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
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Team Management</h1>
                        <p className="text-gray-400">Manage your organization's hierarchy and access.</p>
                    </div>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg transition-all"
                    >
                        <UserPlus className="w-5 h-5" /> Add Employee
                    </button>
                </div>

                {/* Toolbar */}
                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="text" 
                            placeholder="Search by name or email..."
                            className="w-full bg-transparent border-none focus:ring-0 text-sm pl-12"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Employee List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {filteredEmployees.map((emp, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => navigate(`/team/${emp._id}`)}
                            className="glass-card p-6 group relative cursor-pointer hover:border-primary-accent/50 transition-colors"
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center flex-shrink-0 border border-white/20 shadow-inner">
                                    <User className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">{emp.name}</h4>
                                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                                        emp.role === 'CEO' ? 'bg-amber-500/10 text-amber-500' :
                                        emp.role === 'SALES_MANAGER' ? 'bg-purple-500/10 text-purple-400' :
                                        'bg-blue-500/10 text-blue-400'
                                    }`}>
                                        {emp.role?.replace('_', ' ')}
                                    </span>
                                </div>
                                <button className="ml-auto p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreVertical className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex items-center gap-3 text-sm text-gray-400">
                                    <Mail className="w-4 h-4 text-primary-accent" />
                                    {emp.email}
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-400">
                                    <Phone className="w-4 h-4 text-primary-accent" />
                                    {emp.phone || 'No phone set'}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                    {emp.status === 'ACTIVE' ? (
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 uppercase">
                                            <Shield className="w-3 h-3" /> Active
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-red-500 uppercase">
                                            <ShieldAlert className="w-3 h-3" /> Blocked
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    {emp.role !== 'CEO' && (
                                        <button 
                                            onClick={() => handleToggleStatus(emp._id)}
                                            className={`p-2 rounded-lg transition-colors ${
                                                emp.status === 'ACTIVE' ? 'hover:bg-red-500/10 text-gray-500 hover:text-red-500' : 'hover:bg-emerald-500/10 text-gray-500 hover:text-emerald-500'
                                            }`}
                                        >
                                            {emp.status === 'ACTIVE' ? <UserX className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Add Employee Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card w-full max-w-lg p-8"
                        >
                            <h2 className="text-2xl font-bold mb-6">Add New Employee</h2>
                            <form onSubmit={handleAddEmployee} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                                        <input 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            placeholder="John Doe"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Role</label>
                                        <select 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            value={formData.role}
                                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                                        >
                                            <option value="SALESPERSON" className="bg-primary-bg">Salesperson</option>
                                            <option value="SALES_MANAGER" className="bg-primary-bg">Sales Manager</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Email Address</label>
                                    <input 
                                        type="email"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                        placeholder="john@company.com"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Phone Number</label>
                                    <input 
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                        placeholder="+1 234 567 890"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        className="flex-1 px-6 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg transition-all"
                                    >
                                        Register
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
                {/* Removed Leads Modal since it was converted to a page */}

            </div>
        </DashboardLayout>
    );
};

export default Employees;
