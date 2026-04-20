
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Calendar, ArrowRight, Eye, Grid3X3, List, Filter, Share2, Heart, ShieldCheck, Zap, Trash2, X, Check, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const BrowseFoundItems = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showNotification } = useNotification();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('All');
    const [location, setLocation] = useState('All');
    const [showFilters, setShowFilters] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchItems = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/items/found`);
            setItems(res.data || []);
            setLoading(false);
        } catch (err) {
            console.error('Fetch Found Items error:', err);
            showNotification("Unable to load found items feed.", "error");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleDelete = async () => {
        if (!deletingId) return;
        setIsDeleting(true);
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/items/found/${deletingId}`);
            setItems(prev => prev.filter(item => item.id !== deletingId));
            showNotification("Found report removed from the campus grid.", "success");
            setDeletingId(null);
        } catch (err) {
            showNotification("Secure delete failed. Hub sync error.", "error");
        } finally {
            setIsDeleting(false);
        }
    };

    const categories = ['All', 'Electronics', 'Personal', 'Documents', 'Accessories', 'Wealth'];
    const locations = ['All', 'Library', 'Main Square', 'CS Lab', 'Cafeteria', 'Auditorium'];

    const filteredItems = items.filter(item => 
        (item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
         item.visible_description.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (category === 'All' || item.category === category) &&
        (location === 'All' || item.location_found.includes(location))
    );

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            
            {/* Background Grain/Shine */}
            <div className="fixed inset-0 pointer-events-none -z-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vw] bg-primary/10 rounded-full blur-[150px] -z-10"></div>

            <Navbar />
            
            <main className="max-w-7xl mx-auto px-6 pt-32 pb-20">
                {/* Header & Search */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-10">
                    <div className="space-y-4">
                        <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary-light text-[10px] font-bold tracking-[0.2em] uppercase">Global Feed</span>
                        <h1 className="text-5xl font-extrabold tracking-tight text-text-main">Found Items <span className="text-gray-600 font-normal">({filteredItems.length})</span></h1>
                        <p className="text-text-muted font-medium max-w-xl">Browse items found across MMCOE campus. Be responsible when claiming - trust is everything.</p>
                    </div>

                    <div className="flex gap-4">
                        <div className="relative group w-full md:w-80">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within:text-primary transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search by name, location..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-card-bg border border-border rounded-2xl pl-12 pr-6 py-4 w-full focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/[0.08] transition-all font-semibold text-sm placeholder:text-gray-600"
                            />
                        </div>
                        <button 
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-6 py-4 rounded-2xl border font-bold text-sm transition-all ${showFilters ? 'bg-primary border-primary text-white' : 'bg-card-bg border-border text-text-muted hover:text-white hover:bg-white/10'}`}
                        >
                            <Filter className="w-4 h-4" /> Filters
                        </button>
                    </div>
                </div>

                {/* Filter Panels */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden mb-12 border border-border rounded-3xl bg-white/[0.02] backdrop-blur-sm shadow-xl"
                        >
                            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-4">
                                    <p className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Target Category</p>
                                    <div className="flex flex-wrap gap-3">
                                        {categories.map(c => (
                                            <button 
                                                key={c}
                                                onClick={() => setCategory(c)}
                                                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${category === c ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30' : 'bg-card-bg border-border text-text-muted hover:border-white/20 hover:text-white'}`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <p className="text-xs font-bold text-text-muted uppercase tracking-widest pl-1">Found Location</p>
                                    <div className="flex flex-wrap gap-3">
                                        {locations.map(l => (
                                            <button 
                                                key={l}
                                                onClick={() => setLocation(l)}
                                                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${location === l ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30' : 'bg-card-bg border-border text-text-muted hover:border-white/20 hover:text-white'}`}
                                            >
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Results Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="glass-card h-96 animate-pulse p-8 flex flex-col justify-end gap-4">
                                <div className="w-2/3 h-6 bg-white/10 rounded-full"></div>
                                <div className="w-1/2 h-4 bg-card-bg rounded-full"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filteredItems.length === 0 ? (
                           <div className="col-span-full py-40 glass-card text-center border-dashed border-2 flex flex-col items-center gap-6">
                               <Zap className="w-16 h-16 text-gray-800" />
                               <p className="text-xl font-bold text-text-muted">No matching items in your campus area.</p>
                           </div>
                        ) : (
                            filteredItems.map((item, idx) => (
                                <motion.div 
                                    key={item.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="glass-card overflow-hidden group hover:bg-white/[0.05] hover:border-primary/30 transition-all duration-500 flex flex-col shadow-xl"
                                >
                                    <div className="h-60 relative overflow-hidden bg-card-bg">
                                        <img 
                                            src={item.image_url || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?ixlib=rb-1.2.1'} 
                                            alt={item.title} 
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                                        />
                                        
                                        {/* Hover Claim Now Overlay */}
                                        <div className="absolute inset-0 bg-primary/30 backdrop-blur-[3px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 z-10">
                                            <Link to={`/item/found/${item.id}`} className="px-8 py-3.5 rounded-2xl bg-white text-primary font-black text-xs tracking-[0.2em] shadow-[0_0_40px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-all">
                                                CLAIM NOW
                                            </Link>
                                        </div>

                                        <div className="absolute top-4 right-4 z-20">
                                             {/* Delete Action (Only for Finder) */}
                                             {user && (user.id === item.finder_id || user.role === 'admin') && (
                                                 <button 
                                                     onClick={(e) => { e.preventDefault(); setDeletingId(item.id); }}
                                                     className="p-3 rounded-2xl bg-black/60 backdrop-blur-md text-red-500 hover:bg-red-500 hover:text-white border border-border shadow-xl transition-all active:scale-95 group/del"
                                                 >
                                                     <Trash2 className="w-4 h-4" />
                                                 </button>
                                             )}
                                         </div>

                                         {/* Status Tag */}
                                         <div className="absolute top-4 left-4 z-20">
                                            <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold tracking-widest text-white border border-border">
                                                {item.category}
                                            </span>
                                         </div>
                                    </div>
                                    
                                    <div className="p-7 space-y-6 flex-grow flex flex-col">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-bold text-text-main group-hover:text-primary-light transition-colors line-clamp-1">{item.title}</h3>
                                                <Heart className="w-4 h-4 text-gray-700 hover:text-secondary hover:fill-current cursor-pointer transition-all" />
                                            </div>
                                            <p className="text-text-muted text-sm leading-relaxed line-clamp-2">{item.visible_description}</p>
                                        </div>
                                        
                                        <div className="mt-auto space-y-4 pt-6 border-t border-border">
                                            <div className="flex items-center gap-3 text-xs text-text-muted font-medium">
                                                <div className="p-1.5 rounded-lg bg-card-bg"><MapPin className="w-3 h-3 text-primary" /></div>
                                                {item.location_found}
                                            </div>
                                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-gray-600">
                                                <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {new Date(item.date_found).toLocaleDateString()}</div>
                                                <ShieldCheck className="w-4 h-4 opacity-30" />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                )}
            </main>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {deletingId && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeletingId(null)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-md glass-card p-10 space-y-8 overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
                            <div className="flex flex-col items-center text-center gap-6">
                                <div className="p-4 rounded-3xl bg-red-500/10 text-red-500 animate-pulse">
                                    <Trash2 className="w-10 h-10" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black text-text-main">Remove Found Report?</h3>
                                    <p className="text-text-muted font-medium">This will permanently delete this record from the campus feed. Others will no longer be able to claim it.</p>
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button onClick={() => setDeletingId(null)} className="flex-1 px-6 py-4 rounded-2xl bg-card-bg border border-border text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">Cancel</button>
                                <button 
                                    onClick={handleDelete} 
                                    disabled={isDeleting}
                                    className="flex-1 px-6 py-4 rounded-2xl bg-red-500 text-white font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Delete</>}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BrowseFoundItems;
