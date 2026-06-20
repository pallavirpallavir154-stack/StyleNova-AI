import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SkinAnalysis from './pages/SkinAnalysis';
import SkincarePlanner from './pages/SkincarePlanner';
import Wardrobe from './pages/Wardrobe';
import StylistChat from './pages/StylistChat';
import Wellness from './pages/Wellness';
import Community from './pages/Community';
import Challenges from './pages/Challenges';
import LearningCenter from './pages/LearningCenter';
import Admin from './pages/Admin';

// Route guards
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-luxury-bg text-luxury-text transition-colors duration-300 luxury-gradient-bg">
        <Navbar />
        
        <div className="flex flex-1 pt-24 pb-20 md:pb-8">
          <Sidebar />
          
          <main className="flex-grow w-full max-w-4xl mx-auto px-4 sm:px-6">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Dashboard Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/skin-analysis" element={<Navigate to="/dashboard" replace />} />
              <Route path="/skincare-planner" element={<Navigate to="/dashboard" replace />} />
              <Route path="/wardrobe" element={<Navigate to="/dashboard" replace />} />
              <Route path="/stylist-chat" element={<Navigate to="/dashboard" replace />} />
              <Route path="/wellness" element={<Navigate to="/dashboard" replace />} />
              <Route path="/community" element={<Navigate to="/dashboard" replace />} />
              <Route path="/challenges" element={<Navigate to="/dashboard" replace />} />
              <Route path="/learning-center" element={<Navigate to="/dashboard" replace />} />
              <Route path="/admin" element={<Navigate to="/dashboard" replace />} />

              {/* Redirect any other path */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
