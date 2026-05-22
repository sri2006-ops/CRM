import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Shield, Bell, Globe, Camera, Save, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from '../utils/axios';

const Settings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const fileInputRef = useRef(null);

    // Preference toggles
    const [toggles, setToggles] = useState({
        compactTable: false,
        autoRefresh: true,
        leadValueEstimates: true,
        animateCharts: true,
    });

    const flipToggle = (key) => setToggles(prev => ({ ...prev, [key]: !prev[key] }));

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'preferences', label: 'Preferences', icon: Globe },
    ];

    // ─── Photo Upload ────────────────────────────────────────────────────────────
    const handlePhotoClick = () => fileInputRef.current?.click();

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image file.');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image must be smaller than 2MB.');
            return;
        }

        setUploadingPhoto(true);
        try {
            // Wrap FileReader in a Promise so await works correctly
            const base64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsDataURL(file);
            });

            setPreviewImage(base64);

            await axios.put('/auth/profile/image', { profileImage: base64 });

            // Keep localStorage in sync so Navbar reflects the change immediately
            const stored = JSON.parse(localStorage.getItem('user') || '{}');
            stored.profileImage = base64;
            localStorage.setItem('user', JSON.stringify(stored));

            toast.success('Profile photo updated! ✅');
        } catch (err) {
            console.error('Upload error:', err);
            toast.error(err.response?.data?.message || 'Failed to upload photo.');
        } finally {
            setUploadingPhoto(false);
            // Reset input so the same file can be re-selected if needed
            e.target.value = '';
        }
    };

    // ─── Save Profile ────────────────────────────────────────────────────────────
    const handleSaveProfile = async () => {
        if (!name.trim()) {
            toast.error('Name cannot be empty.');
            return;
        }
        setSavingProfile(true);
        try {
            await axios.put('/auth/profile', { name: name.trim(), phone: phone.trim() });

            // Update localStorage
            const stored = JSON.parse(localStorage.getItem('user') || '{}');
            stored.name = name.trim();
            stored.phone = phone.trim();
            localStorage.setItem('user', JSON.stringify(stored));

            toast.success('Profile saved successfully! ✅');
        } catch (err) {
            console.error('Save profile error:', err);
            toast.error(err.response?.data?.message || 'Failed to save profile.');
        } finally {
            setSavingProfile(false);
        }
    };

    const currentPhoto = previewImage || user?.profileImage;
    const hasPhoto = currentPhoto &&
        !currentPhoto.includes('flaticon') &&
        !currentPhoto.includes('cdn-icons-png');

    return (
        <DashboardLayout>
            <div className="space-y-8 max-w-4xl">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Account Settings</h1>
                    <p className="text-gray-400">Manage your profile, security, and notification preferences.</p>
                </div>

                {/* Tabs */}
                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 w-fit">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-primary-accent text-white shadow-lg' : 'text-gray-400 hover:text-navy'}`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="glass-card p-8">
                    {/* ── Profile Tab ── */}
                    {activeTab === 'profile' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                            {/* Avatar */}
                            <div className="flex items-center gap-8">
                                <div className="relative">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white/10 shadow-xl relative group">
                                        {hasPhoto ? (
                                            <img src={currentPhoto} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center">
                                                <User className="w-12 h-12 text-white" />
                                            </div>
                                        )}
                                        {/* Hover overlay */}
                                        <div
                                            onClick={handlePhotoClick}
                                            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                        >
                                            <Camera className="w-6 h-6 text-white" />
                                        </div>
                                    </div>
                                    {/* Camera button */}
                                    <button
                                        onClick={handlePhotoClick}
                                        disabled={uploadingPhoto}
                                        className="absolute -bottom-2 -right-2 p-2 bg-primary-accent rounded-xl shadow-lg border-4 border-primary-bg hover:scale-110 active:scale-95 transition-transform disabled:opacity-70"
                                    >
                                        {uploadingPhoto
                                            ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                                            : <Camera className="w-4 h-4 text-white" />
                                        }
                                    </button>
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold">{user?.name}</h4>
                                    <p className="text-sm text-primary-accent font-bold uppercase tracking-widest">{user?.role?.replace('_', ' ')}</p>
                                    <p className="text-xs text-gray-500 mt-2">Click the camera icon to upload a new photo</p>
                                    <p className="text-[10px] text-gray-400">JPG, PNG, GIF — max 2MB</p>
                                </div>
                            </div>

                            {/* Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        defaultValue={user?.email}
                                        disabled
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none transition-colors opacity-50 cursor-not-allowed text-navy"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Phone Number</label>
                                    <input
                                        type="text"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+1 (555) 000-0000"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ── Security Tab ── */}
                    {activeTab === 'security' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                            <h4 className="text-lg font-bold">Change Password</h4>
                            <div className="space-y-6 max-w-md">
                                {['Current Password', 'New Password', 'Confirm New Password'].map((label) => (
                                    <div key={label} className="space-y-2">
                                        <label className="text-xs font-bold uppercase text-gray-500 ml-1">{label}</label>
                                        <input type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors" />
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* ── Notifications Tab ── */}
                    {activeTab === 'notifications' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                            {[
                                { title: 'Email Notifications', desc: 'Receive updates about your leads via email.' },
                                { title: 'Real-time Alerts', desc: 'Get instant desktop notifications for lead assignments.' },
                                { title: 'Marketing Updates', desc: 'Stay informed about new CRM features and tips.' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <div>
                                        <p className="font-bold">{item.title}</p>
                                        <p className="text-xs text-gray-400">{item.desc}</p>
                                    </div>
                                    <div className="w-12 h-6 bg-primary-accent rounded-full relative cursor-pointer">
                                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    )}

                    {/* ── Preferences Tab ── */}
                    {activeTab === 'preferences' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                            <div>
                                <h4 className="text-lg font-bold mb-1">Display & Regional</h4>
                                <p className="text-xs text-gray-400">Customize how the CRM looks and formats data for you.</p>
                            </div>

                            {/* Selects Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Language</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy appearance-none cursor-pointer">
                                        <option value="en">🇺🇸 English (US)</option>
                                        <option value="en-gb">🇬🇧 English (UK)</option>
                                        <option value="fr">🇫🇷 French</option>
                                        <option value="de">🇩🇪 German</option>
                                        <option value="es">🇪🇸 Spanish</option>
                                        <option value="in">🇮🇳 Hindi</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Timezone</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy appearance-none cursor-pointer">
                                        <option>UTC+05:30 — India Standard Time</option>
                                        <option>UTC+00:00 — Greenwich Mean Time</option>
                                        <option>UTC-05:00 — Eastern Time (US)</option>
                                        <option>UTC-08:00 — Pacific Time (US)</option>
                                        <option>UTC+01:00 — Central European Time</option>
                                        <option>UTC+08:00 — China Standard Time</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Date Format</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy appearance-none cursor-pointer">
                                        <option>DD / MM / YYYY</option>
                                        <option>MM / DD / YYYY</option>
                                        <option>YYYY-MM-DD</option>
                                        <option>MMM DD, YYYY</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-gray-500 ml-1">Currency</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-primary-accent transition-colors text-navy appearance-none cursor-pointer">
                                        <option>$ — US Dollar (USD)</option>
                                        <option>€ — Euro (EUR)</option>
                                        <option>£ — British Pound (GBP)</option>
                                        <option>₹ — Indian Rupee (INR)</option>
                                        <option>¥ — Japanese Yen (JPY)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Toggle Preferences */}
                            <div>
                                <h4 className="text-base font-bold mb-4">Dashboard Behavior</h4>
                                <div className="space-y-3">
                                    {[
                                        { key: 'compactTable',        label: 'Compact Table View',        desc: 'Show more leads per page with reduced row height.' },
                                        { key: 'autoRefresh',         label: 'Auto-refresh Dashboard',    desc: 'Automatically refresh stats every 5 minutes.' },
                                        { key: 'leadValueEstimates',  label: 'Show Lead Value Estimates', desc: 'Display estimated revenue on lead cards.' },
                                        { key: 'animateCharts',       label: 'Animate Dashboard Charts',  desc: 'Enable smooth chart entry animations on load.' },
                                    ].map((item) => {
                                        const isOn = toggles[item.key];
                                        return (
                                            <div
                                                key={item.key}
                                                className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-primary-accent/20 transition-colors cursor-pointer"
                                                onClick={() => flipToggle(item.key)}
                                            >
                                                <div>
                                                    <p className="font-bold text-sm">{item.label}</p>
                                                    <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                                                </div>
                                                {/* Toggle pill */}
                                                <div
                                                    className={`w-12 h-6 rounded-full relative transition-colors duration-300 flex-shrink-0 ${
                                                        isOn ? 'bg-primary-accent' : 'bg-gray-300'
                                                    }`}
                                                >
                                                    <div
                                                        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${
                                                            isOn ? 'left-7' : 'left-1'
                                                        }`}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    <div className="mt-12 pt-8 border-t border-white/5 flex justify-end">
                        <button
                            onClick={handleSaveProfile}
                            disabled={savingProfile}
                            className="flex items-center gap-2 px-8 py-3 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-xl font-bold shadow-lg shadow-primary-accent/20 transition-all disabled:opacity-70 active:scale-95"
                        >
                            {savingProfile
                                ? <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
                                : <><Save className="w-5 h-5" /> Save Changes</>
                            }
                        </button>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Settings;
