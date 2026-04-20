
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, User, LogOut, Search, PlusCircle, LayoutDashboard, Globe, ShieldCheck, Trophy, Sun, Moon, BarChart3 } from 'lucide-react';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) setScrolled(true);
            else setScrolled(false);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (user) {
            axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/notifications`)
                .then(res => {
                    if (Array.isArray(res.data)) {
                        setNotifications(res.data.filter(n => !n.read_status));
                    }
                })
                .catch(err => console.error('Notifications Sync error:', err));

        }
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 py-4 px-6 md:px-12 flex items-center justify-between border-b ${scrolled ? 'bg-background/80 backdrop-blur-xl border-border py-3 shadow-2xl' : 'bg-transparent border-transparent'}`}>
            <NavLink to="/" className="text-2xl font-bold flex items-center gap-3 group">
                <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary group-hover:text-text-main transition-all duration-300">
                    <Search className="w-6 h-6 text-primary group-hover:text-text-main" />
                </div>
                <span className="text-gradient">CampusFind</span>
            </NavLink>

            <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-text-muted">
                <NavLink to="/dashboard" className={({ isActive }) => `flex items-center gap-2 hover:text-text-main transition-colors capitalize ${isActive ? "text-text-main" : ""}`}>
                   <LayoutDashboard className="w-4 h-4 opacity-70" /> Dashboard
                </NavLink>
                <NavLink to="/leaderboard" className={({ isActive }) => `flex items-center gap-2 hover:text-text-main transition-colors capitalize ${isActive ? "text-text-main" : ""}`}>
                   <Trophy className="w-4 h-4 opacity-70" /> Leaderboard
                </NavLink>
                {user?.role === 'admin' && (
                    <NavLink to="/admin" className={({ isActive }) => `flex items-center gap-2 hover:text-text-main transition-colors capitalize ${isActive ? "text-text-main" : ""}`}>
                       <BarChart3 className="w-4 h-4 opacity-70" /> Admin
                    </NavLink>
                )}
                <NavLink to="/lost-items" className={({ isActive }) => `flex items-center gap-2 hover:text-text-main transition-colors capitalize ${isActive ? "text-text-main" : ""}`}>
                   <Search className="w-4 h-4 opacity-70" /> Lost
                </NavLink>
                <NavLink to="/found-items" className={({ isActive }) => `flex items-center gap-2 hover:text-text-main transition-colors capitalize ${isActive ? "text-text-main" : ""}`}>
                   <Globe className="w-4 h-4 opacity-70" /> Found
                </NavLink>
            </div>

            <div className="flex items-center gap-4">
                {/* Theme Toggle */}
                <button 
                    onClick={toggleTheme}
                    className="p-2.5 rounded-xl bg-card-bg border border-border hover:border-primary/30 text-text-muted hover:text-primary transition-all"
                    title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                {user ? (
                    <>
                        <div className="relative">
                            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2.5 text-text-muted hover:text-text-main hover:bg-card-bg rounded-xl transition-all border border-transparent hover:border-border group">
                                <Bell className="w-5 h-5 group-hover:animate-pulse" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-secondary rounded-full border-2 border-background animate-pulse"></span>
                                )}
                            </button>
                            {showNotifications && (
                                <div className="absolute right-0 mt-4 w-80 glass-card p-5 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                                    <div className="flex items-center justify-between mb-4 border-b border-border pb-3">
                                        <h4 className="text-sm font-bold">Notifications</h4>
                                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-[10px] text-primary">{notifications.length} New</span>
                                    </div>
                                    <div className="max-h-60 overflow-y-auto space-y-3">
                                        {notifications.length === 0 ? (
                                            <p className="text-xs text-text-muted text-center py-8">All caught up!</p>
                                        ) : (
                                            notifications.map(n => (
                                                <div key={n.id} className="text-xs p-3 rounded-lg bg-card-bg border border-border hover:border-border transition-colors">
                                                    {n.message}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-4 pl-4 border-l border-border group cursor-pointer relative">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold text-text-main mb-0.5">{user.name}</p>
                                <div className="flex items-center gap-1.5 justify-end">
                                    <div className="px-1.5 py-0.5 rounded bg-primary/10 text-[9px] font-bold text-primary border border-primary/20">TRUST {user.trust_score}</div>
                                </div>
                            </div>
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary p-[1px] group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                                <div className="w-full h-full rounded-[15px] bg-background flex items-center justify-center text-text-main font-bold text-sm tracking-widest uppercase overflow-hidden">
                                    {user?.name ? user.name.substring(0, 2) : '??'}
                                </div>
                            </div>
                            <div className="absolute right-0 top-14 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 w-52 glass-card p-2 shadow-2xl translate-y-2 group-hover:translate-y-0">
                                <button onClick={() => navigate('/profile')} className="flex items-center gap-3 w-full p-3 text-sm text-text-muted hover:bg-card-bg hover:text-text-main rounded-xl transition-all">
                                    <User className="w-4 h-4" /> Account Profile
                                </button>
                                <button onClick={handleLogout} className="flex items-center gap-3 w-full p-3 text-sm text-red-400 hover:bg-red-400/5 rounded-xl border-t border-border mt-1 transition-all">
                                    <LogOut className="w-4 h-4" /> Sign Out
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-5">
                        <Link to="/login" className="text-sm font-semibold hover:text-text-main text-text-muted transition-all">Sign In</Link>
                        <Link to="/signup" className="btn-primary py-2.5 px-6 text-sm">Join Hub</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
