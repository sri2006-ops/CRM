import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, Layout, AlertCircle, Eye, EyeOff, MailCheck } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true);
        try {
            const user = await googleLogin(credentialResponse.credential);
            toast.success(`Welcome, ${user.name}!`);
            
            if (user.role === 'CEO') navigate('/ceo-dashboard');
            else if (user.role === 'SALES_MANAGER') navigate('/manager-dashboard');
            else navigate('/salesperson-dashboard');
        } catch (err) {
            console.error('Google Login Error:', err);
            toast.error(err.response?.data?.message || 'Google Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const user = await login(email, password);
            toast.success(`Welcome back, ${user.name}!`);
            
            // Redirect based on role
            if (user.role === 'CEO') navigate('/ceo-dashboard');
            else if (user.role === 'SALES_MANAGER') navigate('/manager-dashboard');
            else navigate('/salesperson-dashboard');
            
        } catch (err) {
            console.error('Login Error:', err);
            const msg = err.response?.data?.message || (err.request ? 'Server is unreachable. Please ensure the backend is running.' : 'Failed to login');
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-primary-bg flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Blobs */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-accent/10 blur-[100px] rounded-full" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary-accent/10 blur-[100px] rounded-full" />

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 mb-6">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-accent to-secondary-accent rounded-2xl flex items-center justify-center shadow-lg">
                            <Layout className="text-white w-7 h-7" />
                        </div>
                    </Link>
                    <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
                    <p className="text-gray-400">Log in to your CRM dashboard</p>
                </div>

                <div className="glass-card p-8 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary-accent transition-colors" />
                                <input 
                                    type="email"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-accent/50 focus:border-primary-accent transition-all text-sm"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Password</label>
                                <a href="#" className="text-xs font-bold text-primary-accent hover:underline">Forgot?</a>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-primary-accent transition-colors" />
                                <input 
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-primary-accent/50 focus:border-primary-accent transition-all text-sm"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-primary-accent to-secondary-accent py-4 rounded-2xl font-bold shadow-lg shadow-primary-accent/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                        
                        <div className="relative my-8">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/10"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-navy px-4 text-gray-500 font-bold tracking-widest rounded-full border border-white/5 py-1">Or continue with</span>
                            </div>
                        </div>

                        <div className="flex justify-center w-full">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => toast.error('Google Login Failed')}
                                useOneTap
                                theme="filled_blue"
                                shape="pill"
                                width="100%"
                            />
                        </div>
                        
                        <p className="text-center text-gray-400 text-sm mt-8">
                            Don't have an account? <Link to="/register" className="text-primary-accent font-bold hover:underline">Register</Link>
                        </p>
                    </form>
                    
                    <div className="mt-8 text-center text-sm text-gray-500">
                        Don't have an account? <span className="text-primary-accent font-bold">Contact Admin</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
