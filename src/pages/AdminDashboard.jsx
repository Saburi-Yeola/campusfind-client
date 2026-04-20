
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BarChart3, Users, AlertCircle, ShieldCheck, CheckCircle2, 
    TrendingUp, ArrowUpRight, Activity, Trash2, Clock, 
    Search, UserPlus, UserMinus, ShieldAlert
} from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [items, setItems] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [allClaims, setAllClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [itemsLoading, setItemsLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(true);
    const [claimsLoading, setClaimsLoading] = useState(true);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [activeTab, setActiveTab] = useState('stats');
    const [searchTerm, setSearchTerm] = useState('');
    const { showNotification } = useNotification();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/stats`);
                setStats(res.data);
                setLoading(false);
            } catch (err) {
                showNotification("Failed to load admin stats.", "error");
                setLoading(false);
            }
        };

        const fetchItems = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/items`);
                setItems(res.data);
                setItemsLoading(false);
            } catch (err) {
                setItemsLoading(false);
            }
        };

        const fetchUsers = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/users`);
                setAllUsers(res.data);
                setUsersLoading(false);
            } catch (err) {
                setUsersLoading(false);
            }
        };

        const fetchClaims = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/claims`);
                setAllClaims(res.data);
                setClaimsLoading(false);
            } catch (err) {
                setClaimsLoading(false);
            }
        };

        fetchStats();
        fetchItems();
        fetchUsers();
        fetchClaims();
    }, []);

    const handleDeleteItem = async (type, id) => {
        if (!window.confirm("Are you sure you want to permanently delete this report?")) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/items/${type}/${id}`);
            showNotification("Item removed from campus database.", "success");
            setItems(items.filter(item => !(item.id === id && item.type === type)));
        } catch (err) {
            showNotification("Deletion failed.", "error");
        }
    };

    const handleUpdateTrust = async (userId, amount) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/users/${userId}/trust`, { amount });
            showNotification(`Trust Score ${amount > 0 ? 'increased' : 'decreased'}!`, "success");
            setAllUsers(allUsers.map(u => u.id === userId ? { ...u, trust_score: u.trust_score + amount } : u));
        } catch (err) {
            showNotification("Update failed.", "error");
        }
    };

    const handleBanUser = async (userId) => {
        if (!window.confirm("CRITICAL: Suspend this user's identity from the hub?")) return;
        try {
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/users/${userId}/ban`);
            showNotification("User account suspended.", "success");
            setAllUsers(allUsers.map(u => u.id === userId ? { ...u, role: 'banned' } : u));
        } catch (err) {
            showNotification("Suspension failed.", "error");
        }
    };

    const handleUpdateClaim = async (claimId, status) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/claims/${claimId}`, { status });
            showNotification(`Claim ${status} successfully.`, "success");
            setAllClaims(allClaims.map(c => c.id === claimId ? { ...c, status } : c));
        } catch (err) {
            showNotification("Failed to update claim.", "error");
        }
    };

    const filteredUsers = allUsers.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const cards = [
        { label: "Total Users", value: stats?.totalUsers || 0, icon: <Users className="text-blue-500" />, trend: "+12%", color: "border-blue-500/20" },
        { label: "Lost Items", value: stats?.totalLost || 0, icon: <AlertCircle className="text-secondary" />, trend: "+5%", color: "border-secondary/20" },
        { label: "Found Items", value: stats?.totalFound || 0, icon: <ShieldCheck className="text-primary" />, trend: "+8%", color: "border-primary/20" },
        { label: "Resolved Cases", value: stats?.totalResolved || 0, icon: <CheckCircle2 className="text-green-500" />, trend: "92%", color: "border-green-500/20" }
    ];

    return (
        <div className="min-h-screen bg-background pt-32 pb-20 px-6 transition-all duration-500">
            <div className="max-w-7xl mx-auto space-y-12">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 w-fit">
                            <Activity className="w-3 h-3 text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Admin Control Center</span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-text-main">Global Analytics Hub</h1>
                        <p className="text-text-muted font-medium">MMCOE CampusFind Command & Control</p>
                    </div>
                    
                    <div className="flex bg-card-bg border border-border p-1 rounded-2xl">
                        {[
                            { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-4 h-4" /> },
                            { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
                            { id: 'items', label: 'Moderation', icon: <ShieldAlert className="w-4 h-4" /> },
                            { id: 'claims', label: 'Claims', icon: <CheckCircle2 className="w-4 h-4" /> }
                        ].map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-primary text-text-main shadow-lg shadow-primary/20' : 'text-text-muted hover:text-text-main'}`}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    {activeTab === 'stats' && (
                        <motion.div 
                            key="stats"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-12"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                {loading ? [1,2,3,4].map(i => <div key={i} className="h-40 glass-card animate-pulse"></div>) : cards.map((card, idx) => (
                                    <div key={idx} className={`glass-card p-8 flex flex-col justify-between group hover:scale-[1.05] transition-all duration-500 border-l-4 ${card.color}`}>
                                        <div className="flex justify-between items-start">
                                            <div className="p-3 rounded-xl bg-primary/5 border border-border group-hover:bg-primary/10 transition-colors">{card.icon}</div>
                                            <span className="flex items-center text-[10px] font-black text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">{card.trend} <ArrowUpRight className="w-3 h-3" /></span>
                                        </div>
                                        <div className="mt-6 font-jakarta">
                                            <p className="text-xs font-black text-text-muted uppercase tracking-widest mb-1">{card.label}</p>
                                            <h2 className="text-4xl font-black text-text-main">{card.value}</h2>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 glass-card p-10 space-y-8">
                                    <h3 className="text-xl font-bold flex items-center gap-3 text-text-main"><TrendingUp className="w-6 h-6 text-primary" /> Reach & Resolution</h3>
                                    <div className="space-y-10">
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-bold text-text-main">
                                                <span>Global Resolution Rate</span>
                                                <span className="text-text-muted">{stats ? Math.round((stats.totalResolved / (stats.totalLost + stats.totalFound || 1)) * 100) : 0}%</span>
                                            </div>
                                            <div className="h-4 bg-background rounded-full overflow-hidden border border-border">
                                                <motion.div 
                                                    initial={{ width: 0 }} 
                                                    animate={{ width: `${stats ? Math.min(((stats.totalResolved / (stats.totalLost + stats.totalFound || 1)) * 100), 100) : 0}%` }} 
                                                    className="h-full bg-gradient-to-r from-secondary to-pink-500"
                                                ></motion.div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm font-bold text-text-main">
                                                <span>Active User Engagement</span>
                                                <span className="text-text-muted">{stats ? Math.round((stats.totalUsers / 10) * 5) % 100 : 0}%</span>
                                            </div>
                                            <div className="h-4 bg-background rounded-full overflow-hidden border border-border">
                                                <motion.div 
                                                    initial={{ width: 0 }} 
                                                    animate={{ width: '74%' }} 
                                                    className="h-full bg-gradient-to-r from-primary to-blue-500"
                                                ></motion.div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="glass-card p-10 flex flex-col items-center justify-center text-center space-y-6">
                                    <div className="w-24 h-24 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                                        <CheckCircle2 className="w-12 h-12 text-green-500" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black text-text-main">Trust Index</h3>
                                        <p className="text-text-muted text-sm font-medium">Average platform reliability score.</p>
                                    </div>
                                    <h2 className="text-6xl font-black text-green-500">
                                        {stats ? (95 + (stats.totalResolved * 0.5)).toFixed(1) : "98.4"}%
                                    </h2>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'users' && (
                        <motion.div 
                            key="users"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                            className="glass-card p-10 space-y-8"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <h3 className="text-2xl font-black text-text-main flex items-center gap-3"><Users className="w-6 h-6 text-primary" /> Campus Citizens</h3>
                                <div className="relative w-full md:w-96">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                    <input 
                                        type="text" 
                                        placeholder="Search by name or email..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary/50 text-text-main font-medium outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] border-b border-border">
                                        <tr>
                                            <th className="pb-4">User Details</th>
                                            <th className="pb-4">Role</th>
                                            <th className="pb-4">Contact</th>
                                            <th className="pb-4">Trust Score</th>
                                            <th className="pb-4 text-right">Moderation Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {usersLoading ? [1,2,3].map(i => <tr key={i} className="animate-pulse h-20 bg-primary/5"></tr>) : filteredUsers.map((user) => (
                                            <tr key={user.id} className="group hover:bg-primary/5 transition-colors">
                                                <td className="py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">{user.name.charAt(0)}</div>
                                                        <div>
                                                            <p className="text-sm font-black text-text-main">{user.name}</p>
                                                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-6">
                                                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${user.role === 'admin' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="py-6">
                                                    <span className="text-xs font-bold text-text-muted">{user.phone || 'N/A'}</span>
                                                </td>
                                                <td className="py-6">
                                                    <span className="text-lg font-black text-text-main">{user.trust_score}</span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button onClick={() => handleUpdateTrust(user.id, 10)} className="p-2 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-text-main transition-all font-bold" title="Grant Trust Reward">+10</button>
                                                        <button onClick={() => handleUpdateTrust(user.id, -20)} className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-text-main transition-all font-bold" title="Deduct Trust Score">-20</button>
                                                        <button onClick={() => handleBanUser(user.id)} className={`p-2 rounded-lg transition-all ${user.role === 'banned' ? 'bg-gray-500 text-text-main cursor-not-allowed' : 'bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-text-main'}`} disabled={user.role === 'banned'} title="Suspend User Account">
                                                            <ShieldAlert className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'items' && (
                        <motion.div 
                            key="items"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                            className="glass-card p-10 space-y-8"
                        >
                            <h3 className="text-2xl font-black text-text-main flex items-center gap-3"><ShieldAlert className="w-6 h-6 text-secondary" /> Report Moderation</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] border-b border-border">
                                        <tr>
                                            <th className="pb-4">Type</th>
                                            <th className="pb-4">Item Details</th>
                                            <th className="pb-4">Status</th>
                                            <th className="pb-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {itemsLoading ? [1,2,3].map(i => <tr key={i} className="animate-pulse h-20 bg-primary/5"></tr>) : items.map((item) => (
                                            <tr key={`${item.type}-${item.id}`} className="group hover:bg-red-500/5 transition-colors">
                                                <td className="py-6">
                                                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${item.type === 'lost' ? 'text-secondary bg-secondary/10' : 'text-primary bg-primary/10'}`}>{item.type}</span>
                                                </td>
                                                <td className="py-6">
                                                    <p className="text-sm font-black text-text-main">{item.item_name}</p>
                                                    <p className="text-[10px] text-text-muted max-w-md truncate">{item.description}</p>
                                                </td>
                                                <td className="py-6">
                                                    <span className="text-xs font-bold text-text-main uppercase">{item.status}</span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <button onClick={() => handleDeleteItem(item.type, item.id)} className="p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-text-main transition-all shadow-lg shadow-red-500/10" title="Delete suspicious report"><Trash2 className="w-4 h-4" /></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'claims' && (
                        <motion.div 
                            key="claims"
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                            className="glass-card p-10 space-y-8"
                        >
                            <h3 className="text-2xl font-black text-text-main flex items-center gap-3"><CheckCircle2 className="w-6 h-6 text-primary" /> Global Claims Review</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] border-b border-border">
                                        <tr>
                                            <th className="pb-4">Claimer</th>
                                            <th className="pb-4">Item</th>
                                            <th className="pb-4">Status</th>
                                            <th className="pb-4 text-right">Verification Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {claimsLoading ? [1,2,3].map(i => <tr key={i} className="animate-pulse h-20 bg-primary/5"></tr>) : allClaims.map((claim) => (
                                            <tr key={claim.id} className="group hover:bg-primary/5 transition-colors">
                                                <td className="py-6">
                                                    <p className="text-sm font-black text-text-main">{claim.claimer_name}</p>
                                                    <p className="text-[10px] text-text-muted uppercase">{new Date(claim.created_at).toLocaleDateString()}</p>
                                                </td>
                                                <td className="py-6">
                                                    <p className="text-sm font-black text-text-main">{claim.item_title}</p>
                                                    <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${claim.item_type === 'found' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'}`}>{claim.item_type}</span>
                                                </td>
                                                <td className="py-6">
                                                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${claim.status === 'accepted' ? 'bg-green-500/10 text-green-500' : claim.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                                        {claim.status}
                                                    </span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    {claim.status === 'pending' && (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button onClick={() => setSelectedClaim(claim)} className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-[10px] font-black uppercase hover:bg-primary hover:text-white transition-all">Verify Proof</button>
                                                            <button onClick={() => handleUpdateClaim(claim.id, 'accepted')} className="px-4 py-2 rounded-xl bg-green-500 text-text-main text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-green-500/20">Approve</button>
                                                            <button onClick={() => handleUpdateClaim(claim.id, 'rejected')} className="px-4 py-2 rounded-xl bg-red-500 text-text-main text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-red-500/20">Reject</button>
                                                        </div>
                                                    )}
                                                    {claim.status !== 'pending' && (
                                                        <span className="text-[10px] font-black text-text-muted uppercase tracking-widest italic flex items-center justify-end gap-2">
                                                            Decision Finalized <CheckCircle2 className="w-3 h-3" />
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Proof Verification Modal */}
                <AnimatePresence>
                    {selectedClaim && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
                            <motion.div 
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setSelectedClaim(null)}
                                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                            />
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative w-full max-w-2xl bg-card-bg border border-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                            >
                                <div className="p-8 border-b border-border flex justify-between items-center">
                                    <div>
                                        <h3 className="text-2xl font-black text-text-main">Claim Verification</h3>
                                        <p className="text-text-muted text-sm uppercase tracking-widest font-bold">Item: {selectedClaim.item_title}</p>
                                    </div>
                                    <button onClick={() => setSelectedClaim(null)} className="p-2 hover:bg-primary/10 rounded-full transition-colors">
                                        <ShieldAlert className="w-6 h-6 text-text-muted" />
                                    </button>
                                </div>
                                <div className="p-8 overflow-y-auto space-y-8">
                                    <div className="space-y-4">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4" /> Verification Answers
                                        </h4>
                                        <div className="grid gap-4">
                                            {Object.entries(selectedClaim.answers || {}).map(([q, a], i) => (
                                                <div key={i} className="p-4 rounded-2xl bg-background border border-border">
                                                    <p className="text-[10px] font-black text-text-muted uppercase mb-1">Question {i+1}</p>
                                                    <p className="text-sm font-bold text-text-main">{a}</p>
                                                </div>
                                            ))}
                                            {(!selectedClaim.answers || Object.keys(selectedClaim.answers).length === 0) && (
                                                <p className="text-text-muted italic">No text answers provided.</p>
                                            )}
                                        </div>
                                    </div>

                                    {selectedClaim.proof_image_url && (
                                        <div className="space-y-4">
                                            <h4 className="text-xs font-black uppercase tracking-widest text-primary">Uploaded Proof Image</h4>
                                            <div className="rounded-2xl overflow-hidden border border-border bg-background">
                                                <img 
                                                    src={selectedClaim.proof_image_url} 
                                                    alt="Claim Proof" 
                                                    className="w-full h-auto object-cover"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="p-8 bg-background border-t border-border flex gap-4">
                                    <button 
                                        onClick={() => { handleUpdateClaim(selectedClaim.id, 'accepted'); setSelectedClaim(null); }}
                                        className="flex-1 py-4 rounded-2xl bg-green-500 text-text-main font-black uppercase tracking-widest shadow-lg shadow-green-500/20 hover:scale-[1.02] transition-all"
                                    > Approve Claim </button>
                                    <button 
                                        onClick={() => { handleUpdateClaim(selectedClaim.id, 'rejected'); setSelectedClaim(null); }}
                                        className="flex-1 py-4 rounded-2xl bg-red-500 text-text-main font-black uppercase tracking-widest shadow-lg shadow-red-500/20 hover:scale-[1.02] transition-all"
                                    > Reject Claim </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </div>
        </div>
    );
};

export default AdminDashboard;
