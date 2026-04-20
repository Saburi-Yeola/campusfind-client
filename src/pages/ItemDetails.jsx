
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Calendar, Clock, User, ShieldCheck, ArrowLeft, Send, Image as ImageIcon, CheckCircle, AlertCircle, HelpCircle, Zap, Cpu, Compass, QrCode, MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const ItemDetails = () => {
    const { type, id } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [claimData, setClaimData] = useState({ answers: '', proof_image_url: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rewardCompleting, setRewardCompleting] = useState(false);
    const [smartMatches, setSmartMatches] = useState([]);
    const { user } = useAuth();

    const handleReturnItem = async () => {
        setRewardCompleting(true);
        try {
            await axios.put(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/items/returned/${type}/${id}`);
            showNotification("Hub sync successful. Item marked as returned!");
            setItem({...item, status: 'returned'});
        } catch (err) {
            showNotification(err.response?.data?.message || "Sync failed.", "error");
        } finally {
            setRewardCompleting(false);
        }
    };
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const [itemRes, matchRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/items/${type}/${id}`),
                    axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/items/match/${type}/${id}`)
                ]);
                setItem(itemRes.data);
                setSmartMatches(matchRes.data || []);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchItem();
    }, [type, id]);

    const handleClaim = async (e) => {
        e.preventDefault();
        if (!claimData.answers) {
            return showNotification("Provide verification details to continue.", "error");
        }
        setIsSubmitting(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/claims`, {
                item_id: id,
                item_type: type,
                answers: { text: claimData.answers },
                proof_image_url: claimData.proof_image_url || 'https://via.placeholder.com/150'
            });
            showNotification("Your claim quest has begun! Hub updated.");
            navigate('/dashboard');
        } catch (err) {
            showNotification(err.response?.data?.message || "Hub sync failed. Try again.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
    if (!item) return <div className="min-h-screen bg-background flex items-center justify-center text-white">Item not found.</div>;

    const timelineSteps = [
        { label: "Reported", date: item.date_found || item.date_lost, icon: <ArrowLeft className="w-4 h-4" />, color: "bg-blue-500", completed: true },
        { label: "AI Matching", date: "System Search", icon: <Cpu className="w-4 h-4" />, color: "bg-primary", completed: true },
        { label: "Verification", date: "Pending Claim", icon: <ShieldCheck className="w-4 h-4" />, color: "bg-orange-500", completed: item.status !== 'returned' },
        { label: "Returned", date: item.status === 'returned' ? "Complete" : "Ongoing", icon: <CheckCircle className="w-4 h-4" />, color: "bg-green-500", completed: item.status === 'returned' }
    ];

    return (
        <div className="min-h-screen bg-background pb-40">
            <Navbar />
            
            <main className="max-w-7xl mx-auto px-6 pt-32 space-y-20">
                <div className="flex items-center justify-between">
                    <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-white transition-colors font-bold text-xs tracking-widest uppercase">
                        <ArrowLeft className="w-4 h-4" /> BROWSE HUB
                    </button>
                    <div className="flex gap-4">
                        <div className="px-5 py-2.5 rounded-2xl bg-white/[0.03] border border-border flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            <span className="text-[10px] font-black text-text-muted tracking-widest uppercase">Live Hub Sync</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 items-start">
                    
                    {/* Left: Identity & QR Section */}
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="lg:col-span-1 space-y-10">
                        <div className="relative rounded-[2.5rem] overflow-hidden border border-border shadow-2xl group group-hover:shadow-primary/20 transition-all duration-500">
                            <img 
                                src={item.image_url || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?ixlib=rb-1.2.1'} 
                                alt={item.title} 
                                className="w-full aspect-[4/5] object-cover transition-transform duration-1000 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90 transition-colors duration-500"></div>
                            
                            <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between">
                                <div className="space-y-4">
                                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-border text-white w-fit">
                                        <ShieldCheck className="w-6 h-6 text-primary-light" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-primary-light uppercase tracking-[0.2em]">Asset ID</p>
                                        <p className="text-xl font-black text-text-main tracking-tighter">#{item.id || "0000"}</p>
                                    </div>
                                </div>
                                <div className="p-3 rounded-2xl bg-white backdrop-blur-md border border-border shadow-2xl hover:scale-110 transition-transform cursor-pointer overflow-hidden group/qr">
                                    {item.qr_code ? (
                                        <img src={item.qr_code} alt="Item QR" className="w-16 h-16 object-contain" />
                                    ) : (
                                        <QrCode className="w-10 h-10 text-black" />
                                    )}
                                    <div className="absolute inset-0 bg-primary/95 flex flex-col items-center justify-center opacity-0 group-hover/qr:opacity-100 transition-opacity">
                                        <span className="text-[8px] font-black text-white uppercase text-center px-1">SCAN HUB</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Lost Story Timeline */}
                        <div className="glass-card p-10 space-y-8 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-green-500"></div>
                            <h4 className="text-xs font-black text-text-muted tracking-[0.2em] uppercase">Lost Story Timeline</h4>
                            <div className="space-y-8">
                                {timelineSteps.map((step, i) => (
                                    <div key={i} className="flex gap-4 relative">
                                        {i !== timelineSteps.length - 1 && (
                                            <div className={`absolute left-[11px] top-6 w-[2px] h-full ${step.completed ? step.color : 'bg-card-bg'}`}></div>
                                        )}
                                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center z-10 transition-colors ${step.completed ? step.color : 'bg-card-bg text-gray-700'}`}>
                                            {step.icon}
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-text-main">{step.label}</p>
                                            <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{step.date}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Right: Info & Modern AI Features */}
                    <div className="lg:col-span-2 space-y-16">
                        <section className="space-y-8">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary-light text-[10px] font-black tracking-widest uppercase">{item.category}</span>
                                    <div className="px-3 py-1 rounded-full bg-white/[0.05] border border-border flex items-center gap-2 text-text-muted text-[10px] font-black tracking-[0.2em] uppercase">
                                        <Clock className="w-3 h-3" /> Reported {new Date(item.date_found || item.date_lost).toLocaleDateString()}
                                    </div>
                                </div>
                                <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-text-main leading-tight">{item.title}</h1>
                                
                                <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-border text-text-muted leading-relaxed text-lg font-medium relative group hover:bg-white/[0.04] transition-all">
                                    <div className="absolute -top-3 left-8 px-4 py-1.5 rounded-xl bg-background border border-border text-[10px] font-black tracking-widest text-primary flex items-center gap-2">
                                        <Cpu className="w-3 h-3 animate-pulse" /> AI ENHANCED LOG
                                    </div>
                                    "{item.description || item.visible_description}"
                                </div>
                                
                                {item.reward_amount > 0 && (
                                    <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20 relative group overflow-hidden">
                                        <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-125 transition-transform duration-1000">
                                            <Zap className="w-40 h-40 text-amber-500 fill-current" />
                                        </div>
                                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-3">
                                                    <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-500 text-[10px] font-black tracking-widest uppercase">Premium Incentive</span>
                                                    {item.status === 'returned' && (
                                                        <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-500 text-[10px] font-black tracking-widest uppercase flex items-center gap-1.5">
                                                            <CheckCircle className="w-3 h-3" /> Settled
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-4xl font-black text-amber-500 tracking-tighter italic uppercase flex items-baseline gap-2">
                                                    ₹{item.reward_amount} <span className="text-sm font-bold text-text-muted not-italic tracking-normal">({item.reward_type})</span>
                                                </h3>
                                                <p className="text-text-muted font-medium italic">"{item.reward_description || 'Reward for recovery'}"</p>
                                            </div>

                                            {/* Action to Mark as Returned/Complete */}
                                            {user && item.status !== 'returned' && (Number(user.id) === Number(item.owner_id || item.finder_id)) && (
                                                <button 
                                                    onClick={handleReturnItem}
                                                    disabled={rewardCompleting}
                                                    className="px-10 py-5 rounded-2xl bg-amber-500 text-black font-black text-xs tracking-[0.2em] shadow-[0_0_40px_rgba(245,158,11,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                                                >
                                                    {rewardCompleting ? "SYNCING..." : (item.reward_amount > 0 ? "MARK REWARD GIVEN" : "MARK AS RETURNED")} 
                                                    <ShieldCheck className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                {/* If No Reward, but still show Mark as Returned for the reporter */}
                                {(!item.reward_amount || item.reward_amount === 0) && item.status !== 'returned' && user && (Number(user.id) === Number(item.owner_id || item.finder_id)) && (
                                    <div className="p-8 rounded-[2.5rem] bg-green-500/5 border border-green-500/10 flex items-center justify-between gap-6">
                                        <div className="space-y-1">
                                            <h4 className="text-sm font-black text-text-main uppercase italic tracking-widest">Incident Closing</h4>
                                            <p className="text-xs text-text-muted font-medium">Have you successfully recovered/returned this asset?</p>
                                        </div>
                                        <button 
                                            onClick={handleReturnItem}
                                            disabled={rewardCompleting}
                                            className="px-8 py-4 rounded-xl bg-green-500 text-white font-black text-xs tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                                        >
                                            {rewardCompleting ? "SYNCING..." : "ITEM RETURNED"} <CheckCircle className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                {/* Chat Access for Accepted Claims */}
                                {item.accepted_claim_id && (
                                    <div className="p-8 rounded-[2.5rem] bg-primary/10 border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                                        <div className="space-y-1 z-10">
                                            <h4 className="text-sm font-black text-text-main uppercase italic tracking-widest flex items-center gap-2"><MessageCircle className="w-4 h-4 text-primary" />Secure Communications</h4>
                                            <p className="text-xs text-text-muted font-medium">Coordinate the handover anonymously.</p>
                                        </div>
                                        <Link 
                                            to={`/chat/${item.accepted_claim_id}`}
                                            className="px-8 py-4 rounded-xl bg-primary text-white font-black text-xs tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2 z-10 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                                        >
                                            CHAT WITH {type === 'lost' ? 'FINDER' : 'OWNER'} 
                                        </Link>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="glass-card p-8 space-y-2 group hover:border-primary/40 transition-all border-dashed">
                                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Capture Location</p>
                                    <div className="flex items-center gap-3 font-black text-text-main text-lg lowercase tracking-tight">
                                        <MapPin className="w-6 h-6 text-primary shadow-glow p-1 rounded-lg bg-primary/10" /> {item.location_found || item.location_lost}
                                    </div>
                                </div>
                                <div className="glass-card p-8 space-y-2 group hover:border-secondary/40 transition-all border-dashed">
                                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Hub Reporter</p>
                                    <div className="flex items-center gap-3 font-black text-text-main text-lg tracking-tight">
                                        <div className="w-6 h-6 rounded-lg bg-secondary/10 flex items-center justify-center"><User className="w-3 h-3 text-secondary" /></div>
                                        Verified Hub User
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* AI Match Suggestion Engine (Option 1) */}
                        <AnimatePresence>
                            {smartMatches.length > 0 && (
                                <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                                            <Compass className="w-6 h-6 animate-spin-slow" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-text-main tracking-tight italic uppercase">AI Discovery Engine</h3>
                                            <p className="text-text-muted text-xs font-bold tracking-widest uppercase">Detecting potential matching assets in hub...</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {smartMatches.map((match, idx) => (
                                            <Link 
                                                key={match.id} 
                                                to={`/item/${type === 'lost' ? 'found' : 'lost'}/${match.id}`}
                                                className="glass-card group hover:scale-105 transition-all duration-500 relative overflow-hidden"
                                            >
                                                <div className="absolute top-4 right-4 z-20 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-primary/40 text-primary-light text-[9px] font-black tracking-widest">
                                                    {match.matchScore}% MATCH
                                                </div>
                                                <div className="h-40 relative overflow-hidden bg-card-bg">
                                                    <img src={match.image_url || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?ixlib=rb-1.2.1'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent"></div>
                                                </div>
                                                <div className="p-5 space-y-1">
                                                    <h5 className="text-xs font-black text-text-main line-clamp-1">{match.title}</h5>
                                                    <p className="text-[10px] text-text-muted font-bold uppercase">{match.location_found || match.location_lost}</p>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </motion.section>
                            )}
                        </AnimatePresence>

                        {/* Claim Section */}
                        <section className="glass-card bg-gradient-to-br from-white/[0.05] to-transparent p-10 md:p-16 space-y-12 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent"></div>
                            
                            <div className="flex items-center gap-6">
                                <div className="p-5 rounded-[2rem] bg-primary/20 text-primary border border-primary/20 shadow-glow">
                                    <Zap className="w-8 h-8 fill-current" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-3xl font-black text-text-main tracking-tighter italic uppercase">Initiate Recovery</h3>
                                    <p className="text-text-muted text-sm font-medium">Verify your ownership to secure this asset.</p>
                                </div>
                            </div>

                            <form onSubmit={handleClaim} className="space-y-10">
                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-xs font-black text-text-muted uppercase tracking-[0.2em] pl-1 hover:text-white transition-colors cursor-help">
                                        <HelpCircle className="w-4 h-4 text-primary" /> Proprietary Verification Details
                                    </label>
                                    <textarea 
                                        placeholder="Enter unique traits, serial numbers, or authentication marks..."
                                        value={claimData.answers}
                                        onChange={(e) => setClaimData({...claimData, answers: e.target.value})}
                                        className="w-full bg-card-bg border border-border rounded-[2.5rem] p-10 min-h-[220px] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/[0.08] transition-all text-sm leading-relaxed font-semibold placeholder:text-gray-700"
                                    ></textarea>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="w-full btn-primary py-6 text-sm font-black tracking-[0.3em] flex items-center justify-center gap-4 disabled:opacity-50 shadow-[0_0_80px_rgba(99,102,241,0.2)] hover:shadow-primary/40 active:scale-95 transition-all group"
                                >
                                    {isSubmitting ? "HUB PROCESSING..." : "REQUEST SECURE RETURN"} 
                                    <Send className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                                </button>
                            </form>

                            <div className="pt-10 border-t border-border flex items-start gap-4 p-4 rounded-3xl bg-orange-500/5">
                                <div className="p-2 rounded-xl bg-orange-500/10"><AlertCircle className="w-4 h-4 text-orange-500" /></div>
                                <p className="text-[10px] text-text-muted leading-relaxed font-bold uppercase tracking-widest">Security Protocol: False claims impact your global trust score permanently.</p>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ItemDetails;
