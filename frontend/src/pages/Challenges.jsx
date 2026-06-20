import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Trophy, Flame, ShieldAlert, Sparkles, CheckCircle } from 'lucide-react';

export default function Challenges() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [challenges, setChallenges] = useState([]);
  const [badges, setBadges] = useState([]);
  const [streak, setStreak] = useState(3);
  
  // Mock leaderboard
  const leaderboard = [
    { username: "BellaGlows", score: 450, streak: 7, rank: 1 },
    { username: "SophiaStyle", score: 380, streak: 5, rank: 2 },
    { username: "JohnDoe99", score: 290, streak: 4, rank: 3 },
    { username: "EmmaConfidence", score: 240, streak: 3, rank: 4 }
  ];

  useEffect(() => {
    fetchChallenges();
    fetchBadges();
  }, [token]);

  const fetchChallenges = async () => {
    // Standard mock list for demonstration
    setChallenges([
      { id: 1, title: "Daily Hydration Hero", description: "Log 2.5L water intake today.", points: 50, completed: true },
      { id: 2, title: "Night Skincare Routine", description: "Complete all night layering steps.", points: 40, completed: false },
      { id: 3, title: "Wardrobe Style Rating", description: "Rate an outfit using the AI Outfit Evaluator.", points: 65, completed: false },
      { id: 4, title: "LinkedIn Appearance Check", description: "Update professional details using the branding guide.", points: 80, completed: true }
    ]);
  };

  const fetchBadges = async () => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        // Fetch badges list
        // Fallback standard badges
        setBadges([
          { name: "StyleNova Pioneer", desc: "Joined the platform and initiated the Glow-Up plan." },
          { name: "Hydration Hero", desc: "Logged 2500ml water for 3 consecutive days." },
          { name: "Style Master", desc: "Scored over 85 on an outfit rating analysis." }
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteChallenge = (id) => {
    setChallenges(prev => prev.map(c => {
      if (c.id === id) {
        if (!c.completed) setStreak(prevStr => prevStr + 1);
        return { ...c, completed: !c.completed };
      }
      return c;
    }));
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Challenges & Gamification</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Complete daily tasks to raise streaks, earn points, and unlock achievements.</p>
        </div>
        
        {/* Streak counter */}
        <div className="flex items-center gap-2 bg-gradient-to-r from-luxury-purple/10 to-luxury-pink/15 px-4 py-2 rounded-2xl border border-luxury-purple/10">
          <Flame className="w-6 h-6 text-luxury-pink animate-float" />
          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Active Streak</span>
            <span className="block text-sm font-extrabold text-luxury-pink">{streak} Days</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Challenges checklist */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-luxury-purple" />
              Active Daily Tasks
            </h2>

            <div className="space-y-3">
              {challenges.map((c) => (
                <div 
                  key={c.id} 
                  onClick={() => handleCompleteChallenge(c.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center gap-4 ${
                    c.completed 
                      ? 'bg-luxury-purple/5 border-luxury-purple/20 text-slate-400 dark:text-slate-500 line-through' 
                      : 'bg-white/5 dark:bg-black/10 border-luxury-purple/10 hover:border-luxury-pink/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle className={`w-5 h-5 ${c.completed ? 'text-luxury-purple' : 'text-slate-300'}`} />
                    <div>
                      <span className="block text-sm font-bold">{c.title}</span>
                      <span className="block text-xs text-slate-500 mt-1">{c.description}</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-luxury-purple">+{c.points} Pts</span>
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-luxury-pink" />
              Unlocked Badges
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {badges.map((badge, idx) => (
                <div key={idx} className="p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 text-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-luxury-purple to-luxury-pink text-white flex items-center justify-center mx-auto mb-3 shadow-neon">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm">{badge.name}</h3>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Leaderboard panel */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6">Streak Leaderboard</h2>
            
            <div className="space-y-4">
              {leaderboard.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-2xl hover:bg-luxury-purple/5">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-sm text-slate-400">#{item.rank}</span>
                    <div>
                      <span className="font-bold text-sm block">{item.username}</span>
                      <span className="text-[10px] text-slate-400">🔥 {item.streak} day streak</span>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-luxury-purple">{item.score} Pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
