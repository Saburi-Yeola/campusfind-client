
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useNotification } from '../context/NotificationContext';
import { ArrowLeft, Send, MapPin, Calendar, Type, Zap, ShieldCheck, ImagePlus, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';

const ReportLost = () => {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Electronics',
        location: '',
        date: new Date().toISOString().split('T')[0],
        reward_amount: 0,
        reward_type: 'cash',
        reward_description: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [status, setStatus] = useState('idle');

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('submitting');
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('category', formData.category);
            data.append('location_lost', formData.location);
            data.append('date_lost', formData.date);
            data.append('reward_amount', formData.reward_amount);
            data.append('reward_type', formData.reward_type);
            data.append('reward_description', formData.reward_description);
            
            if (imageFile) {
                data.append('image', imageFile);
            }
            
            await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/items/lost`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            setStatus('success');
            showNotification(`Reward-locked lost report published!`);
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            console.error('Report Lost error:', err);
            showNotification(err.response?.data?.message || "Internal network error. Please try again.", "error");
            setStatus('idle');
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden pb-20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-secondary/5 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>

            <Navbar />
            
            <main className="max-w-4xl mx-auto px-6 pt-32 space-y-10">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-white transition-colors font-bold text-xs uppercase tracking-widest">
                    <ArrowLeft className="w-4 h-4" /> Go Back
                </button>

                <div className="space-y-4">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white">
                        Lost an Asset?
                    </h1>
                    <p className="text-lg text-text-muted font-medium leading-relaxed max-w-2xl">
                        Our smart matching engine will notify you when a potential match is found.
                    </p>
                </div>

                <AnimatePresence mode="wait">
                    {status === 'success' ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-20 flex flex-col items-center justify-center text-center gap-8 border-secondary/20 bg-secondary/5"
                        >
                            <div className="w-24 h-24 rounded-full bg-secondary/10 flex items-center justify-center border-2 border-secondary/30">
                                <Zap className="w-12 h-12 text-secondary" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-3xl font-black text-white">HUB UPDATED!</h2>
                                <p className="text-text-muted font-bold tracking-widest text-xs uppercase">Redirecting to Dashboard...</p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.form 
                            key="form"
                            exit={{ opacity: 0, y: -20 }}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            onSubmit={handleSubmit} 
                            className="glass-card relative overflow-hidden bg-gradient-to-br from-white/[0.03] to-transparent p-10 md:p-16 space-y-12"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary via-primary to-accent"></div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4 col-span-full md:col-span-1">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Item Name</label>
                                    <input 
                                        type="text"
                                        placeholder="..."
                                        required
                                        disabled={status === 'submitting'}
                                        value={formData.title}
                                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all font-semibold"
                                    />
                                </div>
                                <div className="space-y-4 col-span-full md:col-span-1">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Category</label>
                                    <select 
                                        disabled={status === 'submitting'}
                                        value={formData.category}
                                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all text-sm font-bold uppercase"
                                    >
                                        <option className="bg-background" value="Electronics">Electronics</option>
                                        <option className="bg-background" value="Personal">Personal Items</option>
                                        <option className="bg-background" value="Documents">Documents</option>
                                        <option className="bg-background" value="Accessories">Accessories</option>
                                        <option className="bg-background" value="Other">Other Assets</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Expected Location</label>
                                    <input 
                                        type="text"
                                        placeholder="..."
                                        required
                                        disabled={status === 'submitting'}
                                        value={formData.location}
                                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all font-semibold"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Approximate Date</label>
                                    <input 
                                        type="date"
                                        required
                                        disabled={status === 'submitting'}
                                        value={formData.date}
                                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all text-sm font-bold uppercase"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1 flex items-center gap-2">
                                     Detailed Description
                                </label>
                                <textarea 
                                    placeholder="..."
                                    required
                                    disabled={status === 'submitting'}
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    className="w-full bg-card-bg border border-border rounded-2xl p-6 min-h-[140px] focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all text-sm"
                                ></textarea>
                            </div>

                            <div className="space-y-6">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Visual Evidence (Item Photo)</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="relative group">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="h-48 rounded-3xl border-2 border-dashed border-border bg-card-bg flex flex-col items-center justify-center gap-4 group-hover:border-secondary/40 group-hover:bg-secondary/5 transition-all">
                                            <div className="p-4 rounded-2xl bg-card-bg text-text-muted group-hover:text-secondary group-hover:scale-110 transition-all">
                                                <ImagePlus className="w-8 h-8" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-bold text-white">Click to Upload</p>
                                                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mt-1">PNG, JPG up to 10MB</p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <AnimatePresence>
                                        {imagePreview && (
                                            <motion.div 
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="relative h-48 rounded-3xl overflow-hidden border border-border"
                                            >
                                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                <button 
                                                    type="button"
                                                    onClick={() => { setImageFile(null); setImagePreview(null); }}
                                                    className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-red-500 transition-all"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Reward Section */}
                            <div className="p-8 rounded-[2rem] bg-amber-500/5 border border-amber-500/10 space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                                        <Zap className="w-5 h-5 fill-current" />
                                    </div>
                                    <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">💰 Reward (Optional)</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4">
                                        <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Reward Amount (₹)</label>
                                        <input 
                                            type="number"
                                            placeholder="e.g. 500"
                                            value={formData.reward_amount}
                                            onChange={(e) => setFormData({...formData, reward_amount: e.target.value})}
                                            className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all font-semibold text-amber-500"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Reward Type</label>
                                        <select 
                                            value={formData.reward_type}
                                            onChange={(e) => setFormData({...formData, reward_type: e.target.value})}
                                            className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all text-sm font-bold uppercase"
                                        >
                                            <option className="bg-background" value="cash">Cash Reward</option>
                                            <option className="bg-background" value="gift">Gift Voucher</option>
                                            <option className="bg-background" value="other">Other Token</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Incentive Details</label>
                                    <input 
                                        type="text"
                                        placeholder="Treat at canteen, cash, etc..."
                                        value={formData.reward_description}
                                        onChange={(e) => setFormData({...formData, reward_description: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all font-medium text-sm"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={status === 'submitting'}
                                className="w-full btn-secondary py-5 text-sm font-black tracking-[0.2em] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_50px_rgba(236,72,153,0.3)]"
                            >
                                {status === 'submitting' ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        LOCKED IN...
                                    </>
                                ) : (
                                    <>PUBLISH LOST REPORT <Send className="w-4 h-4" /></>
                                )}
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default ReportLost;
