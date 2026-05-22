import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Layout, Users, BarChart3, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'CEO') navigate('/ceo-dashboard');
            else if (user.role === 'SALES_MANAGER') navigate('/manager-dashboard');
            else navigate('/salesperson-dashboard');
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-primary-bg overflow-hidden relative">
            {/* Background Decorative Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-accent opacity-20 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary-accent opacity-20 blur-[120px] rounded-full" />

            {/* Navbar */}
            <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-accent to-secondary-accent rounded-xl flex items-center justify-center shadow-lg">
                        <Layout className="text-white w-6 h-6" />
                    </div>
                    <span className="text-2xl font-bold tracking-tight">CRM<span className="text-primary-accent">Pro</span></span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
                    <a href="#features" className="hover:text-white transition-colors">Features</a>
                    <a href="#about" className="hover:text-white transition-colors">About</a>
                    <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="px-5 py-2 text-sm font-semibold hover:text-white transition-colors">
                        Login
                    </Link>
                    <Link to="/register" className="px-6 py-2.5 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-full font-semibold transition-all shadow-lg shadow-primary-accent/20">
                        Sign Up
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 pt-20 pb-32 px-8 max-w-7xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="px-4 py-1.5 rounded-full bg-primary-accent/10 border border-primary-accent/20 text-primary-accent text-xs font-bold uppercase tracking-widest mb-6 inline-block">
                        The Future of Lead Management
                    </span>
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-8 leading-[1.1] gradient-text">
                        Manage Leads Smarter, <br /> Faster, Better.
                    </h1>
                    <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        The all-in-one CRM solution for modern sales teams. Track, assign, and convert leads with a premium interface designed for speed.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-primary-accent hover:bg-primary-accent/80 text-white rounded-2xl font-bold shadow-xl shadow-primary-accent/20 transition-all flex items-center justify-center gap-2 group">
                            Create Account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link to="/login" className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl font-bold transition-all flex items-center justify-center">
                            Sign In
                        </Link>
                    </div>
                </motion.div>

                {/* Dashboard Mockup */}
                <motion.div
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-24 relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-bg via-transparent to-transparent z-10" />
                    <div className="glass-card p-4 max-w-5xl mx-auto overflow-hidden shadow-2xl">
                        <div className="flex gap-2 mb-4 px-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/50" />
                        </div>
                        <div className="bg-primary-bg/50 rounded-lg h-[400px] flex items-center justify-center border border-white/5 relative overflow-hidden">
                            <div className="flex flex-col items-center gap-4 opacity-40">
                                <BarChart3 className="w-16 h-16 text-primary-accent animate-pulse" />
                                <span className="font-mono text-sm tracking-widest">REAL-TIME ANALYTICS ENGINE</span>
                            </div>
                            {/* Floating cards for flair */}
                            <motion.div 
                                animate={{ y: [0, -10, 0] }} 
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute top-10 right-10 p-4 glass-card border-primary-accent/30 w-48 text-left"
                            >
                                <div className="text-[10px] text-gray-400 mb-1 uppercase font-bold">Total Revenue</div>
                                <div className="text-xl font-bold text-primary-accent">$128,430</div>
                                <div className="text-[8px] text-green-400">+12% from last month</div>
                            </motion.div>
                            <motion.div 
                                animate={{ y: [0, 10, 0] }} 
                                transition={{ duration: 5, repeat: Infinity }}
                                className="absolute bottom-10 left-10 p-4 glass-card border-secondary-accent/30 w-56 text-left"
                            >
                                <div className="text-[10px] text-gray-400 mb-2 uppercase font-bold">Recent Leads</div>
                                <div className="space-y-2">
                                    <div className="h-2 w-full bg-white/10 rounded-full" />
                                    <div className="h-2 w-2/3 bg-white/10 rounded-full" />
                                    <div className="h-2 w-3/4 bg-white/10 rounded-full" />
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section id="features" className="relative z-10 py-32 px-8 max-w-7xl mx-auto">
                <div className="text-center mb-20">
                    <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
                    <p className="text-gray-400">Everything you need to scale your sales process.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { icon: ShieldCheck, title: "RBAC Security", desc: "Granular control for CEOs, Managers, and Salespeople." },
                        { icon: Zap, title: "Instant Assignment", desc: "Automated and manual lead distribution in seconds." },
                        { icon: Users, title: "Team Analytics", desc: "Deep insights into individual and team performance." }
                    ].map((feature, i) => (
                        <div key={i} className="glass-card p-8 hover:border-primary-accent/50 transition-colors group">
                            <div className="w-12 h-12 bg-primary-accent/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <feature.icon className="text-primary-accent w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-gray-400 leading-relaxed text-sm">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="relative z-10 py-12 px-8 border-t border-white/5 text-center text-gray-500 text-sm">
                &copy; 2026 CRMPro SaaS. All rights reserved.
            </footer>
        </div>
    );
};

export default Landing;
