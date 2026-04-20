
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import BrowseFoundItems from './pages/BrowseFoundItems';
import BrowseLostItems from './pages/BrowseLostItems';
import ItemDetails from './pages/ItemDetails';
import ReportFound from './pages/ReportFound';
import ReportLost from './pages/ReportLost';
import Profile from './pages/Profile';
import ChatRoom from './pages/ChatRoom';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';
import AIChatAssistant from './components/AIChatAssistant';

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" />;
  
  return children;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen transition-colors duration-300">
            <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* SaaS Portal Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/found-items" element={<ProtectedRoute><BrowseFoundItems /></ProtectedRoute>} />
            <Route path="/lost-items" element={<ProtectedRoute><BrowseLostItems /></ProtectedRoute>} />
            <Route path="/report-found" element={<ProtectedRoute><ReportFound /></ProtectedRoute>} />
            <Route path="/report-lost" element={<ProtectedRoute><ReportLost /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            
            <Route path="/item/:type/:id" element={<ProtectedRoute><ItemDetails /></ProtectedRoute>} />
            <Route path="/chat/:claimId" element={<ProtectedRoute><ChatRoom /></ProtectedRoute>} />
            
            {/* Legacy redirects for smoothness */}
            <Route path="/browse-found" element={<Navigate to="/found-items" replace />} />
            <Route path="/browse-lost" element={<Navigate to="/lost-items" replace />} />
            
            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <AIChatAssistant />
        </div>
        </NotificationProvider>
      </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
