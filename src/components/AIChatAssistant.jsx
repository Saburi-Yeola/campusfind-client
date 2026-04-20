
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, Sparkles, User, Info, Cpu } from 'lucide-react';

const AIChatAssistant = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', content: "Hello! I'm your Campus Hub Assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState('');

    const knowledgeBase = {
        "report": "To report a lost item, go to 'Report Lost' in the navbar. For found items, use 'Report Found'. Our AI will then scan for matches!",
        "claim": "To claim an item, click on the found item card and provide unique verification details or a proof image.",
        "trust": "Your trust score increases with successful returns and verified reports. High scores get faster claim approvals.",
        "qr": "Every item has a unique QR code in its details page. You can scan it to quickly identify the asset in our Hub.",
        "match": "Our AI Smart Matching uses text similarity algorithms to find matches between lost and found categories automatically."
    };

    const handleSend = () => {
        if (!input.trim()) return;
        
        const newMsg = { role: 'user', content: input };
        setMessages([...messages, newMsg]);
        
        // Simple AI logic
        setTimeout(() => {
            let reply = "I'm still learning! For specific questions about reporting or claiming, just ask me about 'report' or 'claim'.";
            const lowerInput = input.toLowerCase();
            
            for (let key in knowledgeBase) {
                if (lowerInput.includes(key)) {
                    reply = knowledgeBase[key];
                    break;
                }
            }
            
            setMessages(pcs => [...pcs, { role: 'ai', content: reply }]);
        }, 600);
        
        setInput('');
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="absolute bottom-20 right-0 w-80 md:w-96 glass-card bg-background/95 backdrop-blur-2xl shadow-[0_0_100px_rgba(99,102,241,0.2)] overflow-hidden border border-primary/20"
                    >
                        {/* Header */}
                        <div className="bg-primary/10 p-5 border-b border-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-primary/20 text-primary">
                                    <Cpu className="w-5 h-5 animate-pulse" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-white italic uppercase tracking-tighter">AI Hub Assistant</h4>
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                        <span className="text-[9px] font-black text-text-muted tracking-widest uppercase">System Online</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-text-muted hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="h-96 overflow-y-auto p-5 space-y-6 scrollbar-hide">
                            {messages.map((msg, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, x: msg.role === 'ai' ? -10 : 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                >
                                    <div className={`p-2 rounded-xl ${msg.role === 'ai' ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white'}`}>
                                        {msg.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                    </div>
                                    <div className={`p-4 rounded-[1.25rem] text-xs font-semibold leading-relaxed max-w-[80%] ${msg.role === 'ai' ? 'bg-card-bg text-gray-300 rounded-tl-none' : 'bg-primary text-white rounded-tr-none shadow-lg shadow-primary/20'}`}>
                                        {msg.content}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Input */}
                        <div className="p-5 border-t border-border">
                            <div className="relative">
                                <input 
                                    type="text" 
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask about reports, claims, trust..."
                                    className="w-full bg-card-bg border border-border rounded-2xl py-4 pl-5 pr-12 text-xs focus:outline-none focus:ring-1 focus:ring-primary/40 focus:bg-white/10 transition-all font-medium"
                                />
                                <button onClick={handleSend} className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-primary text-white hover:scale-110 active:scale-95 transition-all shadow-xl shadow-primary/30">
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`p-5 rounded-[2rem] shadow-2xl transition-all duration-500 flex items-center justify-center relative overflow-hidden group ${isOpen ? 'bg-background border border-border rotate-90' : 'bg-primary border border-primary/20 shadow-primary/30'}`}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                {isOpen ? <X className="w-7 h-7 text-white" /> : <Sparkles className="w-7 h-7 text-white" />}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-secondary rounded-full border-2 border-background animate-pulse"></span>
                )}
            </motion.button>
        </div>
    );
};

export default AIChatAssistant;
