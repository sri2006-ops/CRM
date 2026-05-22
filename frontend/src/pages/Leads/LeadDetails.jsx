import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../utils/axios';
import { 
    ArrowLeft, 
    Calendar, 
    Phone, 
    Mail, 
    Building2, 
    Clock, 
    Send,
    User,
    CheckCircle,
    XCircle,
    AlertCircle,
    FileText,
    Download,
    Eye,
    X,
    Link as LinkIcon,
    ChevronRight
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const LeadDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [note, setNote] = useState('');
    const [isDocModalOpen, setIsDocModalOpen] = useState(false);

    const fetchLead = async () => {
        try {
            const res = await axios.get(`/leads/${id}`);
            console.log('Lead fetch success:', res.data);
            setLead(res.data);
        } catch (error) {
            console.error('Full axios error:', error);
            const msg = error.response?.data?.message || error.message || 'Unknown network error';
            toast.error(`Fetch Error: ${msg}`);
            // navigate('/leads');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLead();
    }, [id]);

    const handleUpdateStatus = async (status) => {
        try {
            await axios.put(`/leads/${id}`, { status });
            toast.success(`Status updated to ${status}`);
            fetchLead();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!note.trim()) return;
        try {
            await axios.post(`/leads/${id}/notes`, { text: note });
            toast.success('Note added');
            setNote('');
            fetchLead();
        } catch (error) {
            toast.error('Failed to add note');
        }
    };

    if (loading) return (
        <DashboardLayout>
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary-accent/20 border-t-primary-accent rounded-full animate-spin" />
            </div>
        </DashboardLayout>
    );

    if (!lead) return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <p className="text-gray-400">Lead not found or error loading details.</p>
                <button 
                    onClick={() => navigate('/leads')}
                    className="px-6 py-2 bg-primary-accent rounded-xl font-bold"
                >
                    Back to Leads
                </button>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout>
            <div className="space-y-8 pb-20">
                {/* Back Button & Header */}
                <div className="flex items-center justify-between">
                    <button 
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-500 hover:text-primary-accent hover:bg-primary-accent/10 transition-all group font-medium"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Back to Leads
                    </button>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => handleUpdateStatus('CONVERTED')}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-xl text-sm font-bold border border-emerald-500/20 transition-all"
                        >
                            <CheckCircle className="w-4 h-4" /> Convert Lead
                        </button>
                        <button 
                            onClick={() => handleUpdateStatus('REJECTED')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-sm font-bold border border-red-500/20 transition-all"
                        >
                            <XCircle className="w-4 h-4" /> Reject Lead
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Info Card */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="glass-card p-8">
                            <div className="flex flex-col items-center text-center mb-8">
                                <div className="w-24 h-24 bg-gradient-to-br from-primary-accent to-secondary-accent rounded-3xl flex items-center justify-center shadow-2xl mb-4 text-3xl font-bold">
                                    {lead.customerName[0]}
                                </div>
                                <h2 className="text-2xl font-bold">{lead.customerName}</h2>
                                <p className="text-gray-400">{lead.company}</p>
                                <span className={`mt-4 px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                    lead.status === 'CONVERTED' ? 'bg-emerald-500/10 text-emerald-500' :
                                    lead.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' :
                                    'bg-primary-accent/10 text-primary-accent'
                                }`}>
                                    {lead.status}
                                </span>
                            </div>

                            <div className="space-y-4 pt-8 border-t border-white/5">
                                <div className="flex items-center gap-4 text-sm">
                                    <Mail className="w-5 h-5 text-gray-500" />
                                    <span className="text-gray-300">{lead.email}</span>
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <Phone className="w-5 h-5 text-gray-500" />
                                    <span className="text-gray-300">{lead.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <Building2 className="w-5 h-5 text-gray-500" />
                                    <span className="text-gray-300">{lead.company || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-4 text-sm">
                                    <AlertCircle className="w-5 h-5 text-gray-500" />
                                    <span className={`font-bold ${lead.priority === 'HIGH' ? 'text-red-400' : 'text-amber-400'}`}>
                                        {lead.priority} Priority
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary-accent" /> History
                            </h3>
                            <div className="space-y-4">
                                <div className="text-xs">
                                    <p className="text-gray-500 font-bold uppercase tracking-widest mb-1">Created At</p>
                                    <p className="text-gray-300">{new Date(lead.createdAt).toLocaleString()}</p>
                                </div>
                                <div className="text-xs">
                                    <p className="text-gray-500 font-bold uppercase tracking-widest mb-1">Assigned To</p>
                                    <p className="text-gray-300">{lead.assignedTo?.name || 'Unassigned'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Requirements Document Card */}
                        <div className="glass-card p-6">
                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary-accent" /> Requirements Document
                            </h3>
                            {lead.requirementsDocument ? (
                                <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between group hover:border-primary-accent/30 transition-colors">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="w-10 h-10 rounded-lg bg-primary-accent/10 flex items-center justify-center flex-shrink-0">
                                            <FileText className="w-5 h-5 text-primary-accent" />
                                        </div>
                                        <div className="truncate pr-4">
                                            <p className="text-sm font-bold truncate">{lead.requirementsDocument.fileName}</p>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider">{lead.requirementsDocument.fileType.split('/')[1] || 'Document'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => setIsDocModalOpen(true)}
                                            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-primary-accent text-gray-400 hover:text-white flex items-center justify-center flex-shrink-0 transition-all border border-white/10 hover:border-primary-accent"
                                            title="View Document"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                        <a 
                                            href={lead.requirementsDocument.fileData} 
                                            download={lead.requirementsDocument.fileName}
                                            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-primary-accent text-gray-400 hover:text-white flex items-center justify-center flex-shrink-0 transition-all border border-white/10 hover:border-primary-accent"
                                            title="Download Document"
                                        >
                                            <Download className="w-5 h-5" />
                                        </a>
                                    </div>
                                </div>
                            ) : lead.requirementdocumentlink ? (
                                <a 
                                    href={lead.requirementdocumentlink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between group hover:border-primary-accent/30 transition-colors"
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                                            <LinkIcon className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div className="truncate pr-4">
                                            <p className="text-sm font-bold text-blue-400 group-hover:text-blue-300 transition-colors truncate">External Requirements Link</p>
                                            <p className="text-xs text-gray-400 truncate">{lead.requirementdocumentlink}</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
                                </a>
                            ) : (
                                <div className="p-6 bg-white/5 rounded-xl border border-white/5 border-dashed flex flex-col items-center justify-center text-gray-500">
                                    <FileText className="w-8 h-8 mb-2 opacity-30" />
                                    <p className="text-sm font-bold">Not Uploaded</p>
                                    <p className="text-xs">No requirements attached.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Notes & Timeline */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="glass-card p-8">
                            <h3 className="text-xl font-bold mb-6">Interaction Notes</h3>
                            <form onSubmit={handleAddNote} className="relative mb-8">
                                <textarea 
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pr-16 focus:outline-none focus:border-primary-accent transition-colors min-h-[120px] resize-none"
                                    placeholder="Add a private note about this lead..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                />
                                <button 
                                    type="submit"
                                    className="absolute bottom-4 right-4 p-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl shadow-lg transition-all"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </form>

                            <div className="space-y-6">
                                {lead.notes?.length > 0 ? lead.notes.slice().reverse().map((n, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                                            <User className="w-5 h-5 text-gray-500" />
                                        </div>
                                        <div className="flex-1 bg-white/5 rounded-2xl p-4 border border-white/5">
                                            <div className="flex justify-between items-center mb-2">
                                                <p className="text-sm font-bold">{n.author?.name || 'User'}</p>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                                    {new Date(n.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <p className="text-sm text-gray-400 leading-relaxed">{n.text}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-10 opacity-30">
                                        <Send className="w-12 h-12 mx-auto mb-4" />
                                        <p>No notes yet. Start the conversation!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Document Preview Modal */}
            {isDocModalOpen && lead?.requirementsDocument && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-5xl h-[85vh] bg-navy rounded-2xl border border-white/10 flex flex-col shadow-2xl overflow-hidden relative">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary-accent/20 rounded-lg">
                                    <FileText className="w-5 h-5 text-primary-accent" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white leading-tight">{lead.requirementsDocument.fileName}</h3>
                                    <p className="text-xs text-gray-400">{lead.requirementsDocument.fileType}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setIsDocModalOpen(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 bg-[#1a1a2e] w-full h-full p-4 overflow-auto flex items-center justify-center">
                            {lead.requirementsDocument.fileType.startsWith('image/') ? (
                                <img 
                                    src={lead.requirementsDocument.fileData} 
                                    alt={lead.requirementsDocument.fileName}
                                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                                />
                            ) : (
                                <iframe 
                                    src={lead.requirementsDocument.fileData} 
                                    title={lead.requirementsDocument.fileName}
                                    className="w-full h-full bg-white rounded-lg"
                                    frameBorder="0"
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default LeadDetails;
