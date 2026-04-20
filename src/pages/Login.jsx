
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Lock, ShieldCheck, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      showNotification("Welcome back to the portal!");
      navigate('/dashboard');
    } catch (err) {
      showNotification(err.response?.data?.message || "Invalid credentials. Please verify your email.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center p-6">
      
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/15 rounded-full blur-[100px] -z-10"></div>

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-xl glass-card overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent"></div>
        <div className="p-10 md:p-16 space-y-10">
          
          <div className="text-center space-y-4">
             <div className="p-4 rounded-2xl bg-secondary/10 border border-secondary/20 w-fit mx-auto mb-6 shadow-glow">
                <Zap className="w-8 h-8 text-secondary fill-current shadow-glow" />
             </div>
             <h1 className="text-4xl font-extrabold tracking-tight text-white">Campus Login</h1>
             <p className="text-text-muted font-medium tracking-tight">Access your items, claims and hub activity.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-10">
             <div className="space-y-6">
                <div className="relative group">
                   <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-primary transition-colors" />
                   <input 
                      type="email" 
                      placeholder="College Email (@mmcoe.edu.in)" 
                      required 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-card-bg border border-border rounded-2xl pl-12 pr-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/[0.08] transition-all text-sm font-semibold placeholder:text-gray-700" 
                    />
                </div>
                <div className="relative group">
                   <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-primary transition-colors" />
                   <input 
                      type="password" 
                      placeholder="Your Password" 
                      required 
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full bg-card-bg border border-border rounded-2xl pl-12 pr-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/[0.08] transition-all text-sm font-semibold placeholder:text-gray-700" 
                    />
                </div>
             </div>

             <button 
                type="submit" 
                disabled={loading}
                className="w-full btn-primary py-5 text-sm font-black tracking-[0.2em] flex items-center justify-center gap-3 shadow-[0_0_50px_rgba(99,102,241,0.3)]"
             >
               {loading ? "AUTHENTICATING..." : "SIGN IN HUB"} <ArrowRight className="w-4 h-4" />
             </button>
          </form>

          <p className="text-center text-sm font-bold text-text-muted">
             New here? <Link to="/signup" className="text-primary hover:text-white transition-colors">Join MMCOE Hub</Link>
          </p>

        </div>
      </motion.div>
    </div>
  );
};

export default Login;
