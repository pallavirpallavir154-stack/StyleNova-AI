import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Camera, Sparkles, Calendar, Dna, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Import Tabs
import AnalyzeTab from './AnalyzeTab';
import OutfitsTab from './OutfitsTab';
import EventsTab from './EventsTab';
import StyleDNATab from './StyleDNATab';
import ProfileTab from './ProfileTab';

export default function Dashboard() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState('analyze'); // 'analyze', 'outfits', 'events', 'style-dna', 'profile'
  const [activeMood, setActiveMood] = useState('confident');
  const [activeEvent, setActiveEvent] = useState('College');
  const [latestAnalysis, setLatestAnalysis] = useState(null);

  useEffect(() => {
    fetchLatestAnalysis();
  }, [token]);

  const fetchLatestAnalysis = async () => {
    try {
      const res = await fetch('/api/skin/latest', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLatestAnalysis(data);
      }
    } catch (err) {
      console.error("Latest analysis fetch error:", err);
    }
  };

  const handleAnalysisComplete = (newAnalysis) => {
    setLatestAnalysis(newAnalysis);
    // Smoothly redirect to outfits tab after analyzing
    setTimeout(() => {
      setActiveTab('outfits');
    }, 2500);
  };

  // Nav configuration
  const tabsConfig = [
    { id: 'analyze', label: 'Analyze', icon: Camera },
    { id: 'outfits', label: 'Outfits', icon: Sparkles },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'style-dna', label: 'Style DNA', icon: Dna },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <div className="relative min-h-[calc(100vh-10rem)] flex flex-col justify-between">
      
      {/* Active Tab Viewport */}
      <div className="flex-1 w-full max-w-4xl mx-auto px-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="w-full"
          >
            {activeTab === 'analyze' && (
              <AnalyzeTab 
                onAnalysisComplete={handleAnalysisComplete}
                activeMood={activeMood}
                setActiveMood={setActiveMood}
                activeEvent={activeEvent}
                setActiveEvent={setActiveEvent}
              />
            )}
            {activeTab === 'outfits' && (
              <OutfitsTab 
                activeMood={activeMood}
                setActiveMood={setActiveMood}
                activeEvent={activeEvent}
                analysis={latestAnalysis}
              />
            )}
            {activeTab === 'events' && (
              <EventsTab 
                activeEvent={activeEvent}
                setActiveEvent={setActiveEvent}
                activeMood={activeMood}
              />
            )}
            {activeTab === 'style-dna' && (
              <StyleDNATab 
                analysis={latestAnalysis}
              />
            )}
            {activeTab === 'profile' && (
              <ProfileTab 
                analysis={latestAnalysis}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Bottom Navigation Bar */}
      <div className="fixed bottom-6 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none">
        <div className="luxury-glass rounded-full border border-white/50 px-6 py-3 flex items-center gap-6 md:gap-10 shadow-luxury bg-white/70 backdrop-blur-md pointer-events-auto">
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center gap-1 group transition-all ${
                  active ? 'text-luxury-purple' : 'text-slate-400 hover:text-luxury-purple/70'
                }`}
              >
                {/* Active Indicator Glow Circle */}
                {active && (
                  <motion.span 
                    layoutId="active-nav-glow"
                    className="absolute -top-1 w-8 h-8 bg-luxury-purple/10 rounded-full blur-sm -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                
                <Icon className="w-5.5 h-5.5" />
                <span className="text-[9px] font-black uppercase tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
