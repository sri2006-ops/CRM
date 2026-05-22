import React, { useState, useEffect } from 'react';
import axios from '../../utils/axios';
import { useNavigate } from 'react-router-dom';
import { 
    Search, 
    Filter, 
    Plus, 
    Target, 
    ChevronRight,
    Building2,
    Mail,
    Trash2,
    FileText,
    Upload,
    UploadCloud,
    Link as LinkIcon
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const LeadList = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const importFileInputRef = React.useRef(null);
    const [newLead, setNewLead] = useState({
        customerName: '',
        company: '',
        email: '',
        phone: '',
        priority: 'MEDIUM',
        status: 'NEW',
        requirementsDocument: null,
        assignedTo: user?.role === 'SALESPERSON' ? user._id : '',
        deadline: ''
    });
    const [salespersons, setSalespersons] = useState([]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Document must be smaller than 5MB');
            return;
        }

        try {
            const base64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsDataURL(file);
            });

            setNewLead({
                ...newLead,
                requirementsDocument: {
                    fileName: file.name,
                    fileType: file.type,
                    fileData: base64
                }
            });
        } catch (error) {
            toast.error('Failed to process document');
        }
    };

    const fetchLeads = async () => {
        try {
            const leadsRes = await axios.get('/leads');
            setLeads(leadsRes.data);

            try {
                const usersRes = await axios.get('/auth/users');
                setSalespersons(usersRes.data.filter(u => u.role === 'SALESPERSON'));
            } catch (authErr) {
                // Ignore 403 errors for Salespersons who can't fetch users
            }
        } catch (error) {
            console.error('Error fetching leads:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

    const handleCreateLead = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...newLead };
            if (!payload.assignedTo) delete payload.assignedTo;
            if (!payload.deadline) delete payload.deadline;
            
            await axios.post('/leads', payload);
            toast.success('Lead created successfully');
            setShowCreateModal(false);
            fetchLeads();
            setNewLead({
                customerName: '',
                company: '',
                email: '',
                phone: '',
                priority: 'MEDIUM',
                status: 'NEW',
                requirementsDocument: null,
                assignedTo: user?.role === 'SALESPERSON' ? user._id : '',
                deadline: ''
            });
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to create lead';
            toast.error(msg);
        }
    };

    const handleDeleteLead = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this lead?')) {
            try {
                await axios.post(`/leads/${id}/delete`);
                toast.success('Lead deleted successfully');
                fetchLeads();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete lead');
            }
        }
    };

    const handleImportLeads = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        const toastId = toast.loading('Uploading and processing CSV...');
        try {
            const res = await axios.post('/leads/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(res.data.message, { id: toastId });
            e.target.value = ''; // Reset input
            
            // Periodically refresh to show newly inserted leads
            let refreshCount = 0;
            const refreshInterval = setInterval(async () => {
                fetchLeads();
                refreshCount++;
                if (refreshCount >= 3) clearInterval(refreshInterval); // Refresh 3 times over 6 seconds
            }, 2000);
            
        } catch (error) {
            console.error('Import error:', error);
            toast.error(error.response?.data?.message || 'Failed to import leads', { id: toastId });
            e.target.value = '';
        }
    };

    const filteredLeads = leads.filter(l => {
        const searchLower = searchTerm.toLowerCase();
        const deadlineStr = l.deadline ? new Date(l.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase() : '';
        return (
            l.customerName?.toLowerCase().includes(searchLower) || 
            l.company?.toLowerCase().includes(searchLower) ||
            l.email?.toLowerCase().includes(searchLower) ||
            l.assignedTo?.name?.toLowerCase().includes(searchLower) ||
            l.status?.toLowerCase().includes(searchLower) ||
            l.priority?.toLowerCase().includes(searchLower) ||
            deadlineStr.includes(searchLower)
        );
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
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Leads Repository</h1>
                        <p className="text-gray-400">All your business opportunities in one place.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {user?.role !== 'SALESPERSON' && (
                            <>
                                <input 
                                    type="file" 
                                    accept=".csv, .xlsx, .xls" 
                                    className="hidden" 
                                    ref={importFileInputRef}
                                    onChange={handleImportLeads}
                                />
                                <button 
                                    onClick={() => importFileInputRef.current?.click()}
                                    className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl font-bold shadow-sm transition-all"
                                >
                                    <UploadCloud className="w-5 h-5" /> Import Leads
                                </button>
                            </>
                        )}
                        {user?.role !== 'SALESPERSON' && (
                            <button 
                                onClick={() => setShowCreateModal(true)}
                                className="flex items-center gap-2 px-6 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg shadow-primary-accent/20 transition-all"
                            >
                                <Plus className="w-5 h-5" /> New Lead
                            </button>
                        )}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input 
                                type="text" 
                                placeholder="Search leads..."
                                className="bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-accent/50 w-full md:w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Grid View */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {filteredLeads.map((lead, i) => (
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
                                    <button 
                                        onClick={(e) => handleDeleteLead(e, lead._id)}
                                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-500 hover:text-red-500 relative z-10"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="mb-6">
                                <h4 className="text-lg font-bold group-hover:text-primary-accent transition-colors">{lead.customerName}</h4>
                                <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                                    <Building2 className="w-3.5 h-3.5" />
                                    {lead.company}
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
                    ))}
                </div>

                {/* Create Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card w-full max-w-xl p-8"
                        >
                            <h2 className="text-2xl font-bold mb-6">Create New Lead</h2>
                            <form onSubmit={handleCreateLead} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Customer Name</label>
                                        <input 
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            value={newLead.customerName}
                                            onChange={(e) => setNewLead({...newLead, customerName: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Company</label>
                                        <input 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            value={newLead.company}
                                            onChange={(e) => setNewLead({...newLead, company: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                                        <input 
                                            type="email"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            value={newLead.email}
                                            onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Phone</label>
                                        <input 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                            value={newLead.phone}
                                            onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Priority</label>
                                    <select 
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-accent"
                                        value={newLead.priority}
                                        onChange={(e) => setNewLead({...newLead, priority: e.target.value})}
                                    >
                                        <option value="LOW" className="bg-primary-bg text-white">Low</option>
                                        <option value="MEDIUM" className="bg-primary-bg text-white">Medium</option>
                                        <option value="HIGH" className="bg-primary-bg text-white">High</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Assign To (Optional)</label>
                                        <select 
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-accent disabled:opacity-50"
                                            value={newLead.assignedTo}
                                            onChange={(e) => setNewLead({...newLead, assignedTo: e.target.value})}
                                            disabled={user?.role === 'SALESPERSON'}
                                        >
                                            {user?.role === 'SALESPERSON' ? (
                                                <option value={user._id} className="bg-primary-bg text-white">{user.name}</option>
                                            ) : (
                                                <>
                                                    <option value="" className="bg-primary-bg text-white">Unassigned</option>
                                                    {salespersons.map(s => (
                                                        <option key={s._id} value={s._id} className="bg-primary-bg text-white">{s.name}</option>
                                                    ))}
                                                </>
                                            )}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Deadline (Optional)</label>
                                        <input 
                                            type="date"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-accent"
                                            value={newLead.deadline}
                                            onChange={(e) => setNewLead({...newLead, deadline: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Requirements Link (Optional)</label>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input 
                                            type="url"
                                            placeholder="https://docs.google.com/..."
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-accent text-white placeholder-gray-600"
                                            value={newLead.requirementdocumentlink || ''}
                                            onChange={(e) => setNewLead({...newLead, requirementdocumentlink: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Requirements Document (Optional)</label>
                                    <div className="flex items-center gap-4">
                                        <input 
                                            type="file"
                                            id="create-lead-file"
                                            className="hidden"
                                            accept=".pdf,.doc,.docx,.txt,image/*"
                                            onChange={handleFileChange}
                                        />
                                        <label 
                                            htmlFor="create-lead-file"
                                            className="flex-1 flex items-center justify-center gap-2 py-3 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-primary-accent hover:bg-primary-accent/5 transition-all text-sm font-bold text-gray-400 hover:text-white"
                                        >
                                            <Upload className="w-4 h-4" /> 
                                            {newLead.requirementsDocument ? 'Change File' : 'Upload File'}
                                        </label>
                                        {newLead.requirementsDocument && (
                                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                                                <FileText className="w-4 h-4 text-primary-accent" />
                                                <span className="text-xs truncate max-w-[150px]">{newLead.requirementsDocument.fileName}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        className="flex-1 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg"
                                    >
                                        Create Lead
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default LeadList;
