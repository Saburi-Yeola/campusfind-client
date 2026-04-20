
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Calendar, Clock, ArrowRight, Eye, Grid3X3, List, Layers, ShieldCheck, Zap, User, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../context/NotificationContext';
import { Link } from 'react-router-dom';
import AIHeatmap from '../components/AIHeatmap';

const Dashboard = () => {
    const { user } = useAuth();
    const { showNotification } = useNotification();
    const [lostItems, setLostItems] = useState([]);
    const [foundItems, setFoundItems] = useState([]);
    const [myClaims, setMyClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('lost');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [lost, found, claimsRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/items/lost`),
                    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/items/found`),
                    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/claims/my-claims`)
                ]);
                setLostItems(lost.data.filter(item => Number(item.owner_id) === Number(user.id)) || []);
                setFoundItems(found.data.filter(item => Number(item.finder_id) === Number(user.id)) || []);
                setMyClaims(claimsRes.data || []);
                setLoading(false);
            } catch (err) {
                console.error(err);
                showNotification("Failed to load dashboard data. Hub sync lost.", "error");
                setLoading(false);
            }
        };
        fetchData();
    }, [user.id]);

    const stats = [
        { label: "My Lost Items", value: lostItems.length, icon: <AlertCircle className="text-secondary" />, color: "bg-secondary/10 border-secondary/20" },
        { label: "My Found Submissions", value: foundItems.length, icon: <ShieldCheck className="text-primary" />, color: "bg-primary/10 border-primary/20" },
        { label: "Trust Score", value: user?.trust_score || 0, icon: <ShieldCheck className="text-accent" />, color: "bg-accent/10 border-accent/20" }
    ];

    return (
        <div className="min-h-screen bg-background pt-32 pb-20 px-6">
            <div className="max-w-7xl mx-auto space-y-12">
                
                {/* Dashboard Header */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-2">
                        <h1 className="text-4xl font-extrabold tracking-tight text-text-main">Student Dashboard</h1>
                        <p className="text-text-muted font-medium">Welcome back, <span className="text-primary-light">{user.name}</span>. Manage your campus activities.</p>
                    </motion.div>
                    
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <div className="flex gap-4">
                            <Link to="/report-lost" className="btn-outline flex items-center gap-2 text-sm">
                                 Report Lost Item
                            </Link>
                            <Link to="/report-found" className="btn-primary flex items-center gap-2 text-sm shadow-xl shadow-primary/20">
                                <Zap className="w-4 h-4 fill-current" /> Report Found
                            </Link>
                        </div>
                    </div>
                </header>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {stats.map((s, i) => (
                        <motion.div 
                           key={i} 
                           initial={{ opacity: 0, y: 20 }} 
                           animate={{ opacity: 1, y: 0 }} 
                           transition={{ delay: i * 0.1 }}
                           className={`glass-card p-8 flex items-center gap-6 ${s.color}`}
                        >
                            <div className="p-4 rounded-2xl bg-card-bg border border-border">{s.icon}</div>
                            <div>
                                <p className="text-sm font-bold text-text-muted uppercase tracking-widest mb-1">{s.label}</p>
                                <h4 className="text-3xl font-extrabold text-text-main">{s.value}</h4>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* AI Insights Section */}
                <AIHeatmap />

                {/* Main Content Sections */}
                <section className="space-y-10">
                    <div className="flex border-b border-border pb-2">
                        <div className="flex gap-10 overflow-x-auto">
                            {[ 
                                { id: 'lost', label: 'My Lost Items', count: lostItems.length }, 
                                { id: 'found', label: 'My Found Items', count: foundItems.length },
                                { id: 'claims', label: 'My Claims', count: myClaims.length }
                            ].map(tab => (
                                <button 
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`relative pb-3 text-sm font-bold transition-all duration-300 min-w-max ${activeTab === tab.id ? 'text-primary' : 'text-text-muted hover:text-text-main'}`}
                                >
                                    {tab.label} ({tab.count})
                                    {activeTab === tab.id && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-[2px] bg-primary"></motion.div>}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[1, 2, 3].map(i => <div key={i} className="h-96 glass-card animate-pulse"></div>)}
                        </div>
                    ) : (
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                            >
                                {activeTab !== 'claims' && (activeTab === 'lost' ? lostItems : foundItems).length === 0 ? (
                                    <div className="col-span-full py-20 text-center glass-card border-dashed">
                                        <Layers className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                                        <p className="text-text-muted">No items found in this category.</p>
                                        <Link to={activeTab === 'lost' ? '/report-lost' : '/report-found'} className="text-primary text-sm font-bold mt-4 inline-block">Start by reporting one →</Link>
                                    </div>
                                ) : activeTab === 'claims' && myClaims.length === 0 ? (
                                    <div className="col-span-full py-20 text-center glass-card border-dashed">
                                        <Layers className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                                        <p className="text-text-muted">You haven't made any claims yet.</p>
                                        <Link to="/found-items" className="text-primary text-sm font-bold mt-4 inline-block">Browse Items →</Link>
                                    </div>
                                ) : activeTab === 'claims' ? (
                                    myClaims.map((claim) => (
                                        <div key={claim.id} className="glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500 flex flex-col p-6 space-y-6">
                                            <div className="flex items-center gap-4 border-b border-border pb-4">
                                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-card-bg">
                                                    <img src={claim.item_image || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?ixlib=rb-1.2.1'} alt="Item" className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-text-main line-clamp-1">{claim.item_title}</h3>
                                                    <span className="text-[10px] uppercase font-bold text-text-muted tracking-widest">{claim.item_type} Item</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${claim.status === 'accepted' ? 'bg-green-500/20 text-green-400' : claim.status === 'rejected' ? 'bg-red-500/20 text-red-500' : 'bg-orange-500/20 text-orange-400'}`}>
                                                    {claim.status}
                                                </span>
                                            </div>
                                            {claim.status === 'accepted' && (
                                                <Link to={`/chat/${claim.id}`} className="mt-4 px-6 py-4 rounded-xl bg-primary text-text-main font-black text-xs tracking-widest flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                                                    💬 CHAT WITH {claim.item_type === 'lost' ? 'OWNER' : 'FINDER'}
                                                </Link>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    (Array.isArray(activeTab === 'lost' ? lostItems : foundItems) ? (activeTab === 'lost' ? lostItems : foundItems) : []).map((item, idx) => (
                                        <div 
                                            key={item.id} 
                                            className="glass-card overflow-hidden group hover:scale-[1.02] transition-all duration-500 flex flex-col"
                                        >
                                            <div className="h-64 relative overflow-hidden">
                                                <img 
                                                    src={item.image_url || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?ixlib=rb-1.2.1'} 
                                                    alt={item.title} 
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60"></div>
                                                
                                                {/* Hover Overlay */}
                                                <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                                                   <Link to={`/item/${item.item_type || activeTab}/${item.id}`} className="px-8 py-3 rounded-xl bg-white text-primary font-bold text-sm shadow-2xl hover:scale-105 transition-transform">
                                                        CLAIM NOW
                                                   </Link>
                                                </div>

                                                <div className="absolute top-4 left-4 flex gap-2">
                                                    <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-primary border border-primary/20">
                                                        {item.category}
                                                    </span>
                                                    <span className={`px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest border ${item.status === 'returned' ? 'text-green-400 border-green-400/20' : 'text-accent border-accent/20'}`}>
                                                        {item.status}
                                                    </span>
                                                    {item.reward_amount > 0 && (
                                                        <span className="px-3 py-1 rounded-full bg-amber-500 text-[10px] font-black uppercase tracking-widest text-black border border-amber-400/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                                                            💰 ₹{item.reward_amount}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="p-8 space-y-6 flex-grow flex flex-col">
                                                <div className="space-y-2">
                                                    <h3 className="text-xl font-bold line-clamp-1">{item.title}</h3>
                                                    <p className="text-text-muted text-sm leading-relaxed line-clamp-2">{item.description || item.visible_description}</p>
                                                </div>
                                                
                                                <div className="mt-auto pt-6 border-t border-border space-y-4">
                                                    <div className="flex items-center gap-3 text-xs text-text-muted">
                                                        <MapPin className="w-4 h-4 text-primary" /> {item.location_lost || item.location_found}
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2 text-xs text-text-muted font-medium">
                                                            <Calendar className="w-4 h-4" /> {new Date(item.date_lost || item.date_found).toLocaleDateString()}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-xs text-secondary-light font-bold">
                                                            <Clock className="w-4 h-4" /> RECENT
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </motion.div>
                        </AnimatePresence>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
