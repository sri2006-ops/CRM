import React, { useState } from 'react';
import axios from '../../utils/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateLeadModal = ({ isOpen, onClose, onSuccess }) => {
    const [newLead, setNewLead] = useState({
        customerName: '',
        company: '',
        email: '',
        phone: '',
        priority: 'MEDIUM',
        status: 'NEW'
    });
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('/leads', newLead);
            setNewLead({
                customerName: '',
                company: '',
                email: '',
                phone: '',
                priority: 'MEDIUM',
                status: 'NEW'
            });
            onClose(); // Close immediately
            if (onSuccess) onSuccess();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create lead');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-[#1a0521] border border-white/10 w-full max-w-xl p-8 rounded-3xl shadow-2xl relative z-10"
                    >
                        <button 
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-xl transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>

                        <h2 className="text-2xl font-bold mb-6">Create New Lead</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Customer Name</label>
                                    <input 
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                        placeholder="John Doe"
                                        value={newLead.customerName}
                                        onChange={(e) => setNewLead({...newLead, customerName: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Company</label>
                                    <input 
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                        placeholder="Acme Inc."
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
                                        placeholder="john@example.com"
                                        value={newLead.email}
                                        onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Phone</label>
                                    <input 
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                        placeholder="+1 (555) 000-0000"
                                        value={newLead.phone}
                                        onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Priority</label>
                                <select 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-accent"
                                    value={newLead.priority}
                                    onChange={(e) => setNewLead({...newLead, priority: e.target.value})}
                                >
                                    <option value="LOW" className="bg-[#1a0521]">Low</option>
                                    <option value="MEDIUM" className="bg-[#1a0521]">Medium</option>
                                    <option value="HIGH" className="bg-[#1a0521]">High</option>
                                </select>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button 
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-4 bg-gradient-to-r from-primary-accent to-purple-600 hover:from-primary-accent/90 hover:to-purple-500 text-white rounded-2xl font-bold shadow-[0_10px_20px_-10px_rgba(168,85,247,0.5),inset_0_1px_1px_rgba(255,255,255,0.2)] hover:shadow-[0_15px_25px_-5px_rgba(168,85,247,0.6)] transition-all active:scale-95 flex items-center justify-center gap-2 border-t border-white/10"
                                >
                                    {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : (
                                        <>
                                            <PlusCircle className="w-5 h-5" />
                                            Create Lead
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CreateLeadModal;
