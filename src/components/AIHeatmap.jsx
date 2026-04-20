import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Flame, 
    ShieldAlert, 
    Filter, 
    Calendar, 
    Tag, 
    Activity,
    Info,
    ChevronDown,
    Zap,
    Navigation,
    Maximize2
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

// Fix for default Leaflet marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import { useTheme } from '../context/ThemeContext';

const AIHeatmap = () => {
    const { isDarkMode } = useTheme();
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const clusterGroup = useRef(null);
    const heatLayer = useRef(null);
    
    const [hotspots, setHotspots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('all'); 
    const [timeRange, setTimeRange] = useState('30'); 
    const [showFilters, setShowFilters] = useState(false);

    const center = [18.490395, 73.809272];

    const fetchAnalytics = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/hotspots`, {
                params: { days: timeRange, type: filterType }
            });
            setHotspots(res.data || []);
        } catch (err) {
            console.error("Hub Analytics Sync Failed:", err);
            // Fallback for demo
            setHotspots([
                { name: "Library", lat: 18.4908, lng: 73.8095, intensity: 12.5, totalItems: 14, recentItems: 5, topCategory: 'Books', isHighRisk: true },
                { name: "Canteen", lat: 18.4902, lng: 73.8089, intensity: 8.2, totalItems: 10, recentItems: 3, topCategory: 'Wallets', isHighRisk: false },
                { name: "Parking Area", lat: 18.4899, lng: 73.8100, intensity: 6.0, totalItems: 8, recentItems: 2, topCategory: 'Keys', isHighRisk: false },
                { name: "Admin Block", lat: 18.4906, lng: 73.8090, intensity: 9.5, totalItems: 11, recentItems: 4, topCategory: 'ID Cards', isHighRisk: false }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange, filterType]);

    useEffect(() => {
        if (!loading && mapRef.current && !mapInstance.current) {
            try {
                // Initialize Map
                mapInstance.current = L.map(mapRef.current, {
                    center: center,
                    zoom: 17,
                    maxZoom: 19,
                    zoomControl: false,
                    scrollWheelZoom: false,
                    attributionControl: false
                });

                // Initialize Cluster Group
                clusterGroup.current = L.markerClusterGroup({
                    chunkedLoading: true,
                    maxClusterRadius: 40,
                    iconCreateFunction: (cluster) => {
                        return L.divIcon({
                            html: `<div class="w-10 h-10 rounded-full bg-indigo-500/20 backdrop-blur-md border-2 border-indigo-500 text-indigo-500 flex items-center justify-center font-black text-xs shadow-[0_0_20px_rgba(99,102,241,0.4)]">${cluster.getChildCount()}</div>`,
                            className: 'custom-marker-cluster',
                            iconSize: L.point(40, 40)
                        });
                    }
                }).addTo(mapInstance.current);

                L.control.zoom({ position: 'bottomright' }).addTo(mapInstance.current);
                mapRef.current.classList.add('grayscale-map');
            } catch (error) {
                console.error("Leaflet Map Initialization Failed:", error);
            }
        }

        // Update Map Layers and Tiles
        if (mapInstance.current && !loading) {
            // Remove old tiles
            mapInstance.current.eachLayer(layer => {
                if (layer instanceof L.TileLayer) mapInstance.current.removeLayer(layer);
            });

            // Add Theme-Aware Tiles
            const tileUrl = isDarkMode 
                ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

            L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(mapInstance.current);

            if (hotspots.length > 0) {
                // Remove old heatmap
                if (heatLayer.current) mapInstance.current.removeLayer(heatLayer.current);
                
                // Generate Heatmap Data
                const heatData = hotspots.map(h => [h.lat, h.lng, parseFloat(h.intensity) * 5]);
                heatLayer.current = L.heatLayer(heatData, {
                    radius: 25,
                    blur: 15,
                    maxZoom: 17,
                    gradient: isDarkMode 
                        ? { 0.2: '#3b82f6', 0.5: '#f97316', 0.8: '#ef4444' }
                        : { 0.2: '#4f46e5', 0.5: '#fb923c', 0.8: '#e11d48' }
                }).addTo(mapInstance.current);

                // Update Clusters
                clusterGroup.current.clearLayers();
            
                const DefaultIcon = L.icon({
                    iconUrl: markerIcon,
                    iconRetinaUrl: markerIconRetina,
                    shadowUrl: markerShadow,
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                    shadowSize: [41, 41]
                });

                hotspots.forEach(h => {
                    const marker = L.marker([h.lat, h.lng], { icon: DefaultIcon })
                        .bindPopup(`
                            <div class="p-4 min-w-[200px] bg-white rounded-3xl space-y-3 shadow-xl">
                                <div class="flex items-center justify-between gap-4">
                                    <h4 class="text-xs font-black text-gray-800 uppercase tracking-tight">${h.name}</h4>
                                    ${h.isHighRisk ? `<span class="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-[8px] font-black uppercase">⚠️ Risk</span>` : ''}
                                </div>
                                <div class="grid grid-cols-2 gap-2 border-b border-gray-100 pb-2">
                                    <div>
                                        <p class="text-[7px] text-text-muted font-bold uppercase mb-1">AI Score</p>
                                        <p class="text-lg font-black text-indigo-600">${h.intensity}</p>
                                    </div>
                                    <div class="text-right">
                                        <p class="text-[7px] text-text-muted font-bold uppercase mb-1">Reports</p>
                                        <p class="text-lg font-black text-gray-800">${h.totalItems}</p>
                                    </div>
                                </div>
                                <div class="flex items-center justify-between text-[8px] font-black uppercase">
                                    <span class="text-text-muted">Class:</span>
                                    <span class="text-gray-800">${h.topCategory}</span>
                                </div>
                            </div>
                        `, { 
                            className: 'modern-popup',
                            closeButton: false,
                            offset: [0, -20]
                        });
                    clusterGroup.current.addLayer(marker);
                });
            }
        }
    }, [loading, hotspots, isDarkMode]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-500 shadow-lg shadow-indigo-500/10">
                            <Navigation className="w-6 h-6 animate-pulse" />
                        </div>
                        <h3 className="text-2xl font-black text-text-main italic uppercase tracking-tighter">Geo-Spatial Discovery Engine</h3>
                    </div>
                    <p className="text-text-muted text-[10px] font-black uppercase tracking-[0.4em] mt-1 pl-1">MMCOE Hub Analytics v4.0.0</p>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border transition-all duration-300 font-bold text-xs ${showFilters ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-card-bg border-border text-text-muted hover:bg-white/10'}`}
                    >
                        <Filter className="w-4 h-4" /> Filter Spatial Data
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {showFilters && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-border pb-6 overflow-hidden"
                    >
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-muted uppercase ml-2 tracking-widest">Incident Category</label>
                            <select 
                                value={filterType}
                                className="w-full bg-card-bg border border-border rounded-2xl px-4 py-3 text-text-main text-sm outline-none focus:border-indigo-500 transition-all font-bold"
                            >
                                <option value="all">All Incidents</option>
                                <option value="lost">Lost Priority Hub</option>
                                <option value="found">Found Discovery Hub</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-text-muted uppercase ml-2 tracking-widest">Temporal Range</label>
                            <select 
                                value={timeRange}
                                className="w-full bg-card-bg border border-border rounded-2xl px-4 py-3 text-text-main text-sm outline-none focus:border-indigo-500 transition-all font-bold"
                            >
                                <option value="7">Last 7 Cycles (Urgent)</option>
                                <option value="30">Last 30 Cycles (Standard)</option>
                                <option value="90">Full Term History</option>
                            </select>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="relative h-[550px] rounded-[2.5rem] border border-border overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)]">
                <div ref={mapRef} className="w-full h-full"></div>
                
                <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-3">
                    <div className="bg-black/80 backdrop-blur-xl border border-border rounded-2xl p-4 flex items-center gap-4 shadow-2xl">
                        <div className="p-3 rounded-xl bg-orange-500 shadow-lg shadow-orange-500/20 text-white">
                            <Flame className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                            <p className="text-xs font-black text-white italic uppercase leading-none tracking-tight">Active Heatspots</p>
                            <p className="text-[8px] text-text-muted uppercase tracking-widest mt-1.5 font-bold">Risk Weighting: AI Evaluated</p>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-10 left-6 z-[1000] p-4 rounded-3xl bg-black/60 backdrop-blur-md border border-border space-y-4 shadow-2xl max-w-[180px]">
                    <div className="flex items-center gap-2 pb-2 border-b border-border">
                        <Zap className="w-3 h-3 text-indigo-400" />
                        <span className="text-[8px] font-black text-white uppercase tracking-widest italic">Hub Legend</span>
                    </div>
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                            <span className="text-[8px] font-black text-text-muted uppercase tracking-tighter italic">High &gt; 10</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
                            <span className="text-[8px] font-black text-text-muted uppercase tracking-tighter italic">Mid 5-10</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                            <span className="text-[8px] font-black text-text-muted uppercase tracking-tighter italic">Low &lt; 5</span>
                        </div>
                    </div>
                </div>

                {loading && (
                    <div className="absolute inset-0 z-[1001] flex items-center justify-center bg-black/60 backdrop-blur-md">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.4em] animate-pulse">Syncing Hub Spatial Engine...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {hotspots.slice(0, 4).map((h, i) => (
                    <motion.div 
                        key={i}
                        whileHover={{ y: -5, scale: 1.02 }}
                        className="p-5 relative glass-card group overflow-hidden border-border hover:border-indigo-500/30 transition-all duration-500"
                    >
                        <div className="flex items-center justify-between pointer-events-none mb-3">
                            <div className={`p-1.5 rounded-lg ${h.isHighRisk ? 'bg-red-500/10 text-red-500' : 'bg-card-bg text-gray-600'}`}>
                                <ShieldAlert className="w-4 h-4" />
                            </div>
                            <Activity className="w-4 h-4 text-white/5 group-hover:text-indigo-500/50 transition-colors" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest line-clamp-1">{h.name}</p>
                            <div className="flex items-baseline gap-1 mt-1">
                                <h4 className="text-3xl font-black text-text-main italic">{h.intensity}</h4>
                                <span className="text-[10px] font-bold text-indigo-400 uppercase italic">score</span>
                            </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
                    </motion.div>
                ))}
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .grayscale-map .leaflet-tile-container {
                    filter: grayscale(100%) invert(100%) contrast(0.8) brightness(0.8);
                    transition: filter 1s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .grayscale-map:hover .leaflet-tile-container {
                    filter: grayscale(0%) invert(0%) contrast(1) brightness(1);
                }
                .custom-marker-cluster div {
                    transition: all 0.3s ease;
                }
                .custom-marker-cluster:hover div {
                    transform: scale(1.2);
                    background: rgba(99, 102, 241, 0.4);
                }
                .modern-popup .leaflet-popup-content-wrapper { 
                    background: white !important; 
                    border-radius: 2rem !important; 
                    padding: 0 !important;
                    box-shadow: 0 10px 40px -5px rgba(0,0,0,0.3) !important;
                }
                .modern-popup .leaflet-popup-tip { display: none; }
                .leaflet-marker-icon {
                    filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
                }
            ` }} />
        </div>
    );
};

export default AIHeatmap;
