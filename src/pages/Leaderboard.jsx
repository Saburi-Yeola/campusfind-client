
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, User } from 'lucide-react';

const Leaderboard = () => {
    const [topUsers, setTopUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/users/leaderboard`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {}
                });
                setTopUsers(Array.isArray(res.data) ? res.data : []);
                setLoading(false);
            } catch (err) {
                console.error("Leaderboard fetch error:", err);
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getBadge = (score) => {
        if (score >= 600) return { icon: "🏆", label: "Campus Legend", color: "text-amber-400" };
        if (score >= 400) return { icon: "🥇", label: "Campus Hero", color: "text-gray-300" };
        if (score >= 200) return { icon: "🥈", label: "Guardian", color: "text-amber-600" };
        return { icon: "🥉", label: "Contributor", color: "text-orange-400" };
    };

    return (
        <div className="min-h-screen bg-background pt-32 pb-20 px-6">
            <div className="max-w-4xl mx-auto space-y-12">
                <header className="text-center space-y-4">
                    <motion.div 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }} 
                        className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20"
                    >
                        <Trophy className="w-10 h-10 text-primary" />
                    </motion.div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-text-main">Campus Leaderboard</h1>
                    <p className="text-text-muted font-medium">Top contributors helping the MMCOE community.</p>
                </header>

                <div className="space-y-4">
                    {loading ? (
                        [1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-24 glass-card animate-pulse"></div>
                        ))
                    ) : topUsers.length === 0 ? (
                        <div className="text-center py-20 glass-card border-dashed">
                            <p className="text-text-muted font-bold">No data available yet.</p>
                        </div>
                    ) : (
                        topUsers.map((user, index) => {
                            const badge = getBadge(user.trust_score);
                            return (
                                <motion.div 
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={`glass-card p-6 flex items-center justify-between group hover:scale-[1.01] transition-all duration-300 ${index === 0 ? 'border-primary/40 bg-primary/5' : ''}`}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl ${
                                            index === 0 ? 'bg-amber-400 text-black' : 
                                            index === 1 ? 'bg-gray-300 text-black' : 
                                            index === 2 ? 'bg-amber-600 text-white' : 
                                            'bg-card-bg text-text-muted'
                                        }`}>
                                            {index + 1}
                                        </div>
                                        <div className="w-16 h-16 rounded-2xl bg-card-bg overflow-hidden border border-border">
                                            {user.profile_image ? (
                                                <img src={user.profile_image} alt={user.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/10">
                                                    <User className="w-8 h-8 text-primary" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold flex items-center gap-2">
                                                {user.name}
                                                {index === 0 && <Star className="w-4 h-4 fill-amber-400 text-amber-400" />}
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-xs font-bold ${badge.color}`}>{badge.icon} {badge.label}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs uppercase font-black text-text-muted tracking-widest mb-1">Trust Score</p>
                                        <h4 className="text-2xl font-black text-primary">{user.trust_score}</h4>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
