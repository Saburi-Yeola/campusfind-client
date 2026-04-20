
import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, X, ShieldCheck } from 'lucide-react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notification, setNotification] = useState(null);

    const showNotification = useCallback((message, type = 'success') => {
        setNotification({ id: Date.now(), message, type });
        setTimeout(() => setNotification(null), 4000);
    }, []);

    const closeNotification = () => setNotification(null);

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}
            <AnimatePresence>
                {notification && (
                    <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-6">
                        <motion.div
                            initial={{ opacity: 0, y: -50, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            className={`
                                relative overflow-hidden glass-card p-5 flex items-center gap-4 shadow-[0_20px_60px_rgba(0,0,0,0.4)] border-border
                                ${notification.type === 'error' ? 'border-red-500/20 bg-red-950/20' : 'border-primary/20 bg-primary/10'}
                            `}
                        >
                            <div className="absolute top-0 left-0 w-full h-0.5 overflow-hidden">
                                <motion.div 
                                    initial={{ width: "100%" }}
                                    animate={{ width: "0%" }}
                                    transition={{ duration: 4, ease: "linear" }}
                                    className={`h-full ${notification.type === 'error' ? 'bg-red-500' : 'bg-primary'}`}
                                />
                            </div>

                            <div className={`p-2.5 rounded-xl ${notification.type === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-primary/20 text-primary-light'}`}>
                                {notification.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                            </div>

                            <div className="flex-grow">
                                <p className="text-white text-sm font-bold tracking-tight">{notification.message}</p>
                            </div>

                            <button 
                                onClick={closeNotification}
                                className="p-1 px-2 mb-3 rounded-lg hover:bg-card-bg text-text-muted hover:text-white transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
