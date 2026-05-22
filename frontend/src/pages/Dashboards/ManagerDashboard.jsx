import React, { useState, useEffect, useRef } from 'react';
import axios from '../../utils/axios';
import { 
    Inbox, 
    UserPlus, 
    Clock, 
    MoreVertical, 
    Search, 
    Filter,
    Plus,
    Trash2,
    User,
    UploadCloud,
    Link2,
    X
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState([]);
    const [salespersons, setSalespersons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [filterPriority, setFilterPriority] = useState('ALL');
    const [showFilterDropdown, setShowFilterDropdown] = useState(false);
    const [editingLeadId, setEditingLeadId] = useState(null);
    const [editingDeadlineId, setEditingDeadlineId] = useState(null);
    const importFileInputRef = useRef(null);
    const [openDropdownId, setOpenDropdownId] = useState(null);
    const [uploadingLeadId, setUploadingLeadId] = useState(null);
    const fileInputRef = useRef(null);
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
    const [linkModalLeadId, setLinkModalLeadId] = useState(null);
    const [requirementsLinkInput, setRequirementsLinkInput] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leadsRes, usersRes] = await Promise.all([
                    axios.get('/leads'),
                    axios.get('/auth/users')
                ]);
                setLeads(leadsRes.data);
                // Filter only salespersons for assignment from all registered users
                setSalespersons(usersRes.data.filter(u => u.role === 'SALESPERSON'));
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleAssign = async (leadId, salespersonId) => {
        try {
            await axios.put(`/leads/${leadId}/assign`, { assignedTo: salespersonId });
            toast.success('Lead assigned successfully');
            // Refresh leads
            const res = await axios.get('/leads');
            setLeads(res.data);
        } catch (error) {
            toast.error('Failed to assign lead');
        }
    };

    const handleDeadline = async (leadId, deadline) => {
        try {
            await axios.put(`/leads/${leadId}`, { deadline });
            toast.success('Deadline updated successfully');
            const res = await axios.get('/leads');
            setLeads(res.data);
        } catch (error) {
            toast.error('Failed to update deadline');
        }
    };

    const handleAddLink = (leadId) => {
        const lead = leads.find(l => l._id === leadId);
        setLinkModalLeadId(leadId);
        setRequirementsLinkInput(lead?.requirementdocumentlink || '');
        setIsLinkModalOpen(true);
    };

    const handleSaveLink = async () => {
        if (!requirementsLinkInput || requirementsLinkInput.trim() === '') {
            toast.error('Please enter a valid link');
            return;
        }

        try {
            const toastId = toast.loading('Saving link...');
            await axios.put(`/leads/${linkModalLeadId}`, { requirementdocumentlink: requirementsLinkInput.trim() });
            const res = await axios.get('/leads');
            setLeads(res.data);
            toast.success('Link added successfully!', { id: toastId });
            setIsLinkModalOpen(false);
            setLinkModalLeadId(null);
            setRequirementsLinkInput('');
        } catch (error) {
            console.error(error);
            toast.error('Failed to save link');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !uploadingLeadId) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Document must be smaller than 5MB');
            return;
        }

        try {
            const toastId = toast.loading('Uploading document...');
            const base64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsDataURL(file);
            });

            await axios.put(`/leads/${uploadingLeadId}`, {
                requirementsDocument: {
                    fileName: file.name,
                    fileType: file.type,
                    fileData: base64
                }
            });

            const res = await axios.get('/leads');
            setLeads(res.data);
            
            toast.success('Document uploaded successfully!', { id: toastId });
        } catch (error) {
            console.error(error);
            toast.error('Failed to upload document');
        } finally {
            setUploadingLeadId(null);
            e.target.value = '';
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
                const freshLeads = await axios.get('/leads');
                setLeads(freshLeads.data);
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
        const matchesSearch = (
            l.customerName?.toLowerCase().includes(searchLower) || 
            l.company?.toLowerCase().includes(searchLower) ||
            l.email?.toLowerCase().includes(searchLower) ||
            l.assignedTo?.name?.toLowerCase().includes(searchLower) ||
            l.status?.toLowerCase().includes(searchLower) ||
            l.priority?.toLowerCase().includes(searchLower) ||
            deadlineStr.includes(searchLower)
        );
        
        const matchesStatus = filterStatus === 'ALL' || l.status === filterStatus;
        const matchesPriority = filterPriority === 'ALL' || l.priority === filterPriority;
        
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const handleDeleteLead = async (id) => {
        if (window.confirm('Are you sure you want to delete this lead?')) {
            try {
                await axios.post(`/leads/${id}/delete`);
                toast.success('Lead deleted');
                const freshLeads = await axios.get('/leads');
                setLeads(freshLeads.data);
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

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Manager Dashboard</h1>
                        <p className="text-gray-400">Manage incoming leads and track your team's distribution.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <input 
                            type="file" 
                            accept=".csv, .xlsx, .xls" 
                            className="hidden" 
                            ref={importFileInputRef}
                            onChange={handleImportLeads}
                        />
                        <button 
                            onClick={() => importFileInputRef.current?.click()}
                            className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl font-bold transition-all"
                        >
                            <UploadCloud className="w-5 h-5" /> Import Leads
                        </button>
                        <button 
                            onClick={() => navigate('/leads')}
                            className="flex items-center gap-2 px-6 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg shadow-primary-accent/20 transition-all"
                        >
                            <Plus className="w-5 h-5" /> Create New Lead
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'Unassigned Leads', value: leads.filter(l => !l.assignedTo).length, icon: Inbox, color: 'text-blue-400' },
                        { label: 'Avg. Assign Time', value: '14 mins', icon: Clock, color: 'text-amber-400' },
                        { label: 'Team Capacity', value: '82%', icon: UserPlus, color: 'text-emerald-400' },
                    ].map((stat, i) => (
                        <div key={i} className="glass-card p-6 flex items-center gap-5">
                            <div className={`p-4 rounded-2xl bg-white/5 border border-white/5 ${stat.color}`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{stat.label}</p>
                                <p className="text-2xl font-bold">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="glass-card overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <h3 className="text-lg font-bold">Incoming Leads</h3>
                            <span className="px-2.5 py-1 rounded-lg bg-primary-accent/10 text-primary-accent text-xs font-bold">{filteredLeads.length} Total</span>
                        </div>
                        <div className="flex items-center gap-3 relative">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input 
                                    type="text" 
                                    placeholder="Search..."
                                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary-accent/50 w-full sm:w-64"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="relative">
                                <button 
                                    onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                                    className={`p-2 border rounded-xl transition-all ${showFilterDropdown || filterStatus !== 'ALL' || filterPriority !== 'ALL' ? 'bg-white text-gray-900 border-white shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}`}
                                >
                                    <Filter className="w-5 h-5" />
                                </button>
                                <AnimatePresence>
                                    {showFilterDropdown && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 top-12 w-64 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-5 z-50 text-gray-800 border border-gray-100"
                                        >
                                            <div className="mb-5">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Status Filter</label>
                                                <select 
                                                    value={filterStatus}
                                                    onChange={(e) => setFilterStatus(e.target.value)}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent"
                                                >
                                                    <option value="ALL">All Statuses</option>
                                                    <option value="NEW">New</option>
                                                    <option value="CONTACTED">Contacted</option>
                                                    <option value="INTERESTED">Interested</option>
                                                    <option value="MEETING_SCHEDULED">Meeting Scheduled</option>
                                                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                                                    <option value="FOLLOW_UP">Follow Up</option>
                                                    <option value="CONVERTED">Converted</option>
                                                    <option value="REJECTED">Rejected</option>
                                                </select>
                                            </div>
                                            <div className="mb-2">
                                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Priority Filter</label>
                                                <select 
                                                    value={filterPriority}
                                                    onChange={(e) => setFilterPriority(e.target.value)}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent"
                                                >
                                                    <option value="ALL">All Priorities</option>
                                                    <option value="HIGH">High</option>
                                                    <option value="MEDIUM">Medium</option>
                                                    <option value="LOW">Low</option>
                                                </select>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Company</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Priority</th>
                                    <th className="px-6 py-4">Assigned To</th>
                                    <th className="px-6 py-4">Deadline</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredLeads.map((lead, i) => (
                                    <tr key={i} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="font-bold">{lead.customerName}</div>
                                            <div className="text-xs text-gray-500">{lead.email}</div>
                                        </td>
                                        <td className="px-6 py-5 text-sm text-gray-400">{lead.company}</td>
                                        <td className="px-6 py-5">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                                                lead.status === 'NEW' ? 'bg-[#108AB1]/10 text-[#108AB1]' :
                                                lead.status === 'INTERESTED' ? 'bg-[#F78C6A]/10 text-[#F78C6A]' :
                                                lead.status === 'CONVERTED' ? 'bg-[#06D7A0]/10 text-[#06D7A0]' :
                                                'bg-white/5 text-gray-400'
                                            }`}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`flex items-center gap-1.5 text-xs font-medium ${
                                                lead.priority === 'HIGH' ? 'text-[#F04770]' :
                                                lead.priority === 'MEDIUM' ? 'text-[#F78C6A]' : 'text-[#06D7A0]'
                                            }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${
                                                    lead.priority === 'HIGH' ? 'bg-[#F04770]' :
                                                    lead.priority === 'MEDIUM' ? 'bg-[#F78C6A]' : 'bg-[#06D7A0]'
                                                }`} />
                                                {lead.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            {lead.assignedTo && editingLeadId !== lead._id ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center flex-shrink-0">
                                                        <User className="w-3 h-3 text-white" />
                                                    </div>
                                                    <span className="text-sm font-medium">{lead.assignedTo.name}</span>
                                                </div>
                                            ) : (
                                                <select 
                                                    value={lead.assignedTo?._id || ''}
                                                    onChange={(e) => {
                                                        handleAssign(lead._id, e.target.value);
                                                    }}
                                                    className="bg-primary-accent/10 border border-primary-accent/30 text-primary-accent text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none cursor-pointer hover:bg-primary-accent/20 transition-colors w-full"
                                                >
                                                    <option value="" className="bg-primary-bg text-white">Choose Salesperson</option>
                                                    {salespersons.map(s => (
                                                        <option key={s._id} value={s._id} className="bg-primary-bg text-white">{s.name}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            {lead.assignedTo && editingLeadId !== lead._id ? (
                                                <span className={`text-xs font-bold ${lead.deadline && new Date(lead.deadline) < new Date() ? 'text-red-400' : 'text-gray-400'}`}>
                                                    {lead.deadline ? new Date(lead.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No deadline'}
                                                </span>
                                            ) : (
                                                <input 
                                                    type="date"
                                                    value={lead.deadline ? new Date(lead.deadline).toISOString().split('T')[0] : ''}
                                                    onChange={(e) => handleDeadline(lead._id, e.target.value)}
                                                    className="bg-primary-accent/10 border border-primary-accent/30 text-primary-accent text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none cursor-pointer hover:bg-primary-accent/20 transition-colors w-full"
                                                />
                                            )}
                                        </td>
                                        <td className="px-6 py-5 text-right flex items-center justify-end gap-2 relative">
                                            <div className="relative">
                                                <button 
                                                    onClick={() => setOpenDropdownId(openDropdownId === lead._id ? null : lead._id)}
                                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-500 hover:text-white"
                                                >
                                                    <MoreVertical className="w-5 h-5" />
                                                </button>
                                                {openDropdownId === lead._id && (
                                                    <AnimatePresence>
                                                        <motion.div 
                                                            initial={{ opacity: 0, scale: 0.95 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            exit={{ opacity: 0, scale: 0.95 }}
                                                            className="absolute right-0 top-10 w-56 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-2xl py-2 z-50 text-left border border-gray-100 overflow-hidden"
                                                        >
                                                            <button 
                                                                onClick={() => navigate(`/leads/${lead._id}`)}
                                                                className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                                                            >
                                                                View Details
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    setEditingLeadId(editingLeadId === lead._id ? null : lead._id);
                                                                    setOpenDropdownId(null);
                                                                }}
                                                                className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                                                            >
                                                                {editingLeadId === lead._id ? 'Done Editing' : 'Edit Salesperson & Deadline'}
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    setOpenDropdownId(null);
                                                                    handleAddLink(lead._id);
                                                                }}
                                                                className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                                                            >
                                                                Add Requirements Link
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    setUploadingLeadId(lead._id);
                                                                    setOpenDropdownId(null);
                                                                    fileInputRef.current?.click();
                                                                }}
                                                                className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                                                            >
                                                                Upload Requirements Doc
                                                            </button>
                                                        </motion.div>
                                                    </AnimatePresence>
                                                )}
                                            </div>
                                            <button 
                                                onClick={() => handleDeleteLead(lead._id)}
                                                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-gray-500 hover:text-red-500"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {filteredLeads.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-20 text-center text-gray-500">
                                            <Inbox className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                            <p className="font-medium text-lg mb-1">No leads found</p>
                                            <p className="text-sm">Try adjusting your search or filters</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Hidden file input */}
                    <input 
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.txt,image/*"
                        onChange={handleFileUpload}
                    />

                </div>
            </div>

            {/* Custom Overlay Modal for Adding Requirements Link */}
            <AnimatePresence>
                {isLinkModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                setIsLinkModalOpen(false);
                                setLinkModalLeadId(null);
                                setRequirementsLinkInput('');
                            }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        
                        {/* Modal Dialog */}
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ type: 'spring', duration: 0.4 }}
                            className="relative w-full max-w-lg glass-card p-8 border border-white/10 rounded-3xl bg-primary-bg/95 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.6)] z-10"
                        >
                            {/* Close Button */}
                            <button 
                                onClick={() => {
                                    setIsLinkModalOpen(false);
                                    setLinkModalLeadId(null);
                                    setRequirementsLinkInput('');
                                }}
                                className="absolute right-6 top-6 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            {/* Header */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3.5 rounded-2xl bg-primary-accent/10 border border-primary-accent/20 text-primary-accent">
                                    <Link2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Add Requirements Link</h3>
                                    <p className="text-sm text-gray-400 mt-1">Provide a shared folder or document link for this lead.</p>
                                </div>
                            </div>

                            {/* Form */}
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-2">
                                        Requirements Document URL
                                    </label>
                                    <input 
                                        type="url"
                                        placeholder="e.g. https://drive.google.com/drive/folders/..."
                                        value={requirementsLinkInput}
                                        onChange={(e) => setRequirementsLinkInput(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-base text-white focus:outline-none focus:border-primary-accent/50 focus:ring-2 focus:ring-primary-accent/20 transition-all placeholder:text-gray-600"
                                        autoFocus
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <button 
                                        onClick={() => {
                                            setIsLinkModalOpen(false);
                                            setLinkModalLeadId(null);
                                            setRequirementsLinkInput('');
                                        }}
                                        className="px-6 py-3 border border-white/10 hover:bg-white/5 text-gray-300 rounded-2xl font-bold transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleSaveLink}
                                        className="px-6 py-3 bg-primary-accent hover:bg-primary-accent/90 text-white rounded-2xl font-bold shadow-lg shadow-primary-accent/20 transition-all flex items-center gap-2"
                                    >
                                        Save Link
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default ManagerDashboard;
