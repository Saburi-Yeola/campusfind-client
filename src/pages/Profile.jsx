
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, Phone, ShieldCheck, Camera, Save, X, ArrowLeft, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        profile_image: user?.profile_image || ''
    });
    
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/me`);
                setFormData({
                    name: res.data.name,
                    email: res.data.email,
                    phone: res.data.phone || '',
                    profile_image: res.data.profile_image || ''
                });
                setLoading(false);
            } catch (err) {
                showNotification("Failed to load profile data", "error");
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Preview
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(file);

        // Upload
        setUploading(true);
        const data = new FormData();
        data.append('avatar', file);

        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/upload-avatar`, data);
            const imageUrl = res.data.url;
            setFormData(prev => ({ ...prev, profile_image: imageUrl }));
            updateUser({ profile_image: imageUrl });
            showNotification("Avatar updated across the campus Hub!");
        } catch (err) {
            console.error("Upload Error:", err);
            showNotification("Image upload failed. Hub storage sync error.", "error");
        } finally {
            setUploading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/update`, formData);
            updateUser({ name: formData.name, phone: formData.phone });
            showNotification("Profile database updated successfully!");
        } catch (err) {
            showNotification("Update failed. Internal network error.", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const getBadge = (score) => {
        if (score >= 600) return { icon: "🏆", label: "Campus Legend", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" };
        if (score >= 400) return { icon: "🥇", label: "Campus Hero", color: "text-gray-300", bg: "bg-gray-300/10", border: "border-gray-300/20" };
        if (score >= 200) return { icon: "🥈", label: "Guardian", color: "text-amber-600", bg: "bg-amber-600/10", border: "border-amber-600/20" };
        return { icon: "🥉", label: "Contributor", color: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/20" };
    };

    const badge = getBadge(user?.trust_score || 100);

    if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-white"><Loader2 className="animate-spin text-primary w-12 h-12" /></div>;

    return (
        <div className="min-h-screen bg-background relative overflow-hidden pb-20 transition-colors duration-300">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse-slow"></div>
            
            <Navbar />
            
            <main className="max-w-4xl mx-auto px-6 pt-32 space-y-10">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-text-main transition-colors font-bold text-xs uppercase tracking-widest">
                    <ArrowLeft className="w-4 h-4" /> Hub Dashboard
                </button>

                <div className="space-y-4">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-text-main">
                        Account Profile
                    </h1>
                    <p className="text-lg text-text-muted font-medium leading-relaxed max-w-2xl">
                        Manage your campus identity. All updates are verified by MMCOE secure protocol.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
                    {/* Sidebar / Avatar */}
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="space-y-8 col-span-1">
                        <div className="glass-card p-10 flex flex-col items-center gap-8 relative overflow-hidden group">
                           <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                           
                           <div className="relative w-36 h-36">
                               <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse group-hover:bg-primary/40 transition-all duration-500"></div>
                               <div className="relative w-full h-full rounded-full border-2 border-border p-2 overflow-hidden bg-background">
                                    <img 
                                        src={preview || formData.profile_image || `https://ui-avatars.com/api/?name=${formData.name}&background=6366f1&color=fff&bold=true&size=512`} 
                                        alt="Avatar" 
                                        className="w-full h-full rounded-full object-cover shadow-2xl transition-transform duration-700 group-hover:scale-110"
                                    />
                               </div>
                               <label className="absolute bottom-1 right-1 p-3 rounded-2xl bg-primary text-white shadow-xl cursor-pointer hover:scale-110 active:scale-95 transition-all">
                                   <Camera className="w-4 h-4" />
                                   <input type="file" hidden accept="image/*" onChange={handleImageChange} disabled={uploading} />
                               </label>
                           </div>

                           {/* HUB DIAGNOSTIC TOOL */}
                           <button 
                             type="button"
                             id="hub-diagnostic-sync"
                             onClick={async () => {
                                setUploading(true);
                                const mockData = new FormData();
                                const mockBlob = new Blob([new Uint8Array(20)], { type: 'image/png' });
                                mockData.append('avatar', mockBlob, 'diagnostic.png');
                                try {
                                    const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/upload-avatar`, mockData);
                                    const imageUrl = res.data.url;
                                    setFormData(prev => ({ ...prev, profile_image: imageUrl }));
                                    updateUser({ profile_image: imageUrl });
                                    showNotification("CRITICAL IDENTITY SYNC PASSED!", "success");
                                } catch (err) {
                                    showNotification(`DIAGNOSTIC FAILURE: ${err.response?.data?.error || err.message}`, "error");
                                } finally {
                                    setUploading(false);
                                }
                             }}
                             className="text-[10px] text-primary/50 hover:text-primary transition-colors font-bold uppercase tracking-widest mt-2 p-2 border border-dashed border-border rounded-lg animate-pulse"
                           >
                                [ RUN IDENTITY HUB DIAGNOSTIC ]
                           </button>

                           <div className="text-center space-y-1">
                               <h3 className="text-xl font-black text-text-main">{formData.name}</h3>
                               <p className="text-xs font-bold text-text-muted uppercase tracking-[0.2em]">Verified Student</p>
                           </div>

                           <div className="w-full pt-8 border-t border-border space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-xs font-bold text-text-muted">
                                        <ShieldCheck className="w-4 h-4 text-primary" /> TRUST SCORE
                                    </div>
                                    <span className="text-lg font-black text-text-main">{user?.trust_score || 100}</span>
                                </div>
                                <div className={`flex items-center justify-between p-3 rounded-xl border ${badge.bg} ${badge.border}`}>
                                    <div className="flex items-center gap-3 text-[10px] font-black text-text-muted uppercase tracking-widest">
                                        Badge Status
                                    </div>
                                    <span className={`font-bold text-sm ${badge.color}`}>{badge.icon} {badge.label}</span>
                                </div>
                           </div>
                        </div>
                    </motion.div>

                    {/* Main Form */}
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="col-span-1 md:col-span-2">
                        <form onSubmit={handleSave} className="glass-card bg-gradient-to-br from-white/[0.03] to-transparent p-10 md:p-16 space-y-12 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent"></div>

                            <div className="grid grid-cols-1 gap-10">
                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1 flex items-center gap-2">
                                        <User className="w-3 h-3 text-primary-light" /> Full Identity Name
                                    </label>
                                    <input 
                                        type="text"
                                        placeholder="Full Name"
                                        required
                                        disabled={isSaving}
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-background border border-border rounded-2xl p-5 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-semibold text-text-main"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1 flex items-center gap-2">
                                        <Mail className="w-3 h-3 text-secondary-light" /> College Email (LOCKED)
                                    </label>
                                    <input 
                                        type="email"
                                        readOnly
                                        value={formData.email}
                                        className="w-full bg-background/50 border border-border rounded-2xl p-5 text-text-muted font-semibold cursor-not-allowed"
                                    />
                                    <p className="text-[10px] text-text-muted font-medium pl-1 uppercase tracking-widest italic">Email is verified and cannot be modified.</p>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1 flex items-center gap-2">
                                        <Phone className="w-3 h-3 text-accent" /> Phone Number
                                    </label>
                                    <input 
                                        type="tel"
                                        placeholder="+91 XXXXX XXXXX"
                                        disabled={isSaving}
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        className="w-full bg-background border border-border rounded-2xl p-5 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-semibold text-text-main"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-10 border-t border-border">
                                <button 
                                    type="submit" 
                                    disabled={isSaving || uploading}
                                    className="flex-grow btn-primary py-5 text-sm font-black tracking-[0.2em] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_50px_rgba(99,102,241,0.3)]"
                                >
                                    {isSaving ? "SYNCING..." : "COMMIT CHANGES"} <Save className="w-4 h-4" />
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => navigate(-1)}
                                    className="p-5 rounded-2xl bg-card-bg border border-border text-text-muted hover:text-text-main hover:bg-background transition-all active:scale-95"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default Profile;
