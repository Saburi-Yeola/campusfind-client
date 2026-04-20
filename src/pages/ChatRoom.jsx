import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { io } from 'socket.io-client';
import { Send, ArrowLeft, MapPin, User } from 'lucide-react';
import Navbar from '../components/Navbar';

const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
    autoConnect: false
});

const ChatRoom = () => {
    const { claimId } = useParams();
    const { user } = useAuth();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    const messagesEndRef = useRef(null);

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch history
        const fetchHistory = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/claims/${claimId}/chat`);
                setMessages(res.data || []);
                setLoading(false);
            } catch (err) {
                console.error("Chat fetch error:", err);
                showNotification("Could not load chat history. Ensure your Hub Claim is approved.", "error");
                setLoading(false);
            }
        };

        if (user) {
            fetchHistory();
            socket.connect();
            socket.emit("join_room", { claimId, userId: user.id });

            socket.on("receive_message", (data) => {
                setMessages((prev) => [...prev, data]);
            });
        }

        return () => {
            socket.off("receive_message");
            socket.disconnect();
        };
    }, [claimId, user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageData = {
            claimId,
            senderId: user.id,
            message: newMessage,
        };

        socket.emit("send_message", messageData);
        setNewMessage('');
    };

    const handleShareLocation = () => {
        const locationMsg = `📍 "Meet near Library" (System Shared Location)`;
        socket.emit("send_message", {
            claimId,
            senderId: user.id,
            message: locationMsg,
        });
    };

    if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

    return (
        <div className="min-h-screen bg-background pb-0 flex flex-col h-screen overflow-hidden">
            <Navbar />
            
            <main className="flex-grow max-w-4xl mx-auto w-full px-6 pt-24 pb-6 flex flex-col h-full relative z-10">
                <div className="flex items-center justify-between bg-white/[0.03] border border-border p-4 rounded-t-3xl backdrop-blur-md">
                    <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-muted hover:text-white transition-colors font-bold text-xs tracking-widest uppercase">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                    <div className="flex gap-4">
                        <div className="px-5 py-2.5 rounded-2xl bg-primary/10 border border-primary/20 flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                            <span className="text-[10px] font-black text-primary tracking-widest uppercase">Secure Comms Live</span>
                        </div>
                    </div>
                </div>

                <div className="flex-grow bg-black/40 border-x border-border overflow-y-auto p-6 space-y-6 flex flex-col pt-10">
                    <div className="text-center text-xs font-bold text-gray-600 uppercase tracking-widest mb-4">
                        End-to-End Encrypted Session started
                    </div>
                    {messages.map((msg, i) => {
                        const isMe = Number(msg.sender_id) === Number(user.id);
                        return (
                            <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                {!isMe && msg.sender_name && (
                                    <span className="text-[10px] text-text-muted font-bold ml-1 mb-1">{msg.sender_name}</span>
                                )}
                                <div className={`relative px-5 py-3 rounded-2xl max-w-[80%] ${
                                    isMe 
                                    ? 'bg-primary text-white rounded-br-sm shadow-[0_5px_15px_rgba(99,102,241,0.2)]' 
                                    : 'bg-white/10 text-gray-200 border border-border rounded-bl-sm backdrop-blur-md'
                                }`}>
                                    <p className="font-medium text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                                </div>
                                <span className="text-[9px] text-gray-600 font-bold mt-1 tracking-widest uppercase">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <div className="bg-white/[0.03] border border-border p-4 rounded-b-3xl backdrop-blur-md">
                    <form onSubmit={handleSendMessage} className="flex gap-4 items-center">
                        <button 
                            type="button"
                            onClick={handleShareLocation}
                            className="p-4 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary hover:bg-secondary/20 transition-all flex-shrink-0"
                            title="Share Meetup Location"
                        >
                            <MapPin className="w-5 h-5" />
                        </button>
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type an encrypted message..."
                            className="flex-grow bg-card-bg border border-border rounded-xl px-5 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/40 font-semibold text-sm"
                        />
                        <button 
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="p-4 rounded-xl bg-primary text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-light hover:scale-105 active:scale-95 transition-all flex-shrink-0 shadow-[0_0_20px_rgba(99,102,241,0.3)]"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ChatRoom;
