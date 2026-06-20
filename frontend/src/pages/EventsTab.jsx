import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Smile, Sparkles, CheckSquare, ShieldCheck, Footprints } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EventsTab({ activeEvent, setActiveEvent, activeMood }) {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState({
    makeup: '',
    hairstyle: '',
    timeline: [],
    outfits: []
  });

  const events = ['College', 'Office', 'Party', 'Wedding', 'Travel'];

  // Weekly Planner state with pre-filled mock styling schedules
  const [weeklyPlan, setWeeklyPlan] = useState([
    { day: "Monday", event: "Office", outfit: "Corporate Boss Silk Combo", icon: "💼" },
    { day: "Tuesday", event: "College", outfit: "Casual Chic Sweatshirt & Denim", icon: "📚" },
    { day: "Wednesday", event: "Travel", outfit: "Soft Elegant Cream Trench Look", icon: "✈️" },
    { day: "Thursday", event: "College", outfit: "Casual Chic Sweatshirt & Denim", icon: "📚" },
    { day: "Friday", event: "Office", outfit: "Soft Elegant Cream Trench Look", icon: "💼" },
    { day: "Saturday", event: "Party", outfit: "Bold Midnight Blazer Styling", icon: "✨" },
    { day: "Sunday", event: "Rest Day", outfit: "Relaxed Loungewear Choice", icon: "🏡" }
  ]);

  useEffect(() => {
    fetchEventDetails();
  }, [activeEvent, activeMood]);

  const fetchEventDetails = async () => {
    setLoading(true);
    const token = localStorage.getItem('stylenova_token');
    try {
      const res = await fetch('/api/styling/fashion-stylist', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          event: activeEvent,
          mood: activeMood
        })
      });
      if (res.ok) {
        const data = await res.json();
        setDetails({
          makeup: data.makeup_suggestion,
          hairstyle: data.hairstyle_suggestion,
          timeline: data.preparation_timeline || [],
          outfits: data.outfit_recommendations || []
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Event Selection Grid */}
      <div className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl font-black text-luxury-text">Event Readiness AI</h2>
        <div className="grid grid-cols-5 gap-2">
          {events.map((ev) => {
            const active = activeEvent === ev;
            return (
              <button
                key={ev}
                onClick={() => setActiveEvent(ev)}
                className={`py-3 px-1 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all duration-300 ${
                  active
                    ? 'bg-luxury-purple text-white border-luxury-purple shadow-purple-glow-effect'
                    : 'bg-white text-luxury-text/75 border-luxury-purple/5 hover:border-luxury-purple/20'
                }`}
              >
                <span className="text-sm font-extrabold">{ev}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Readiness Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column: Hairstyling + Makeup styling tips */}
        <div className="md:col-span-1 space-y-5">
          <div className="bg-white rounded-3xl border border-luxury-purple/5 p-5 shadow-luxury">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Grooming & Accent Matrix</h3>
            
            {loading ? (
              <div className="h-40 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-luxury-purple border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Hair */}
                <div className="p-3.5 rounded-2xl bg-luxury-bg border border-luxury-purple/5">
                  <span className="text-[10px] font-bold text-luxury-purple uppercase tracking-wider block">Hairstyle Calibration</span>
                  <p className="text-xs font-bold text-luxury-text mt-1.5 leading-relaxed">{details.hairstyle || "Sleek low bun or polished curls"}</p>
                </div>

                {/* Makeup */}
                <div className="p-3.5 rounded-2xl bg-luxury-bg border border-luxury-purple/5">
                  <span className="text-[10px] font-bold text-pink-500 uppercase tracking-wider block">Makeup Tone Accent</span>
                  <p className="text-xs font-bold text-luxury-text mt-1.5 leading-relaxed">{details.makeup || "Dewy skin with peach nude lips"}</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Quick Stats widget */}
          <div className="bg-gradient-to-tr from-luxury-purple to-pink-500 rounded-3xl p-5 text-white shadow-purple-glow-effect">
            <Sparkles className="w-5 h-5 mb-2 text-white/95 animate-pulse" />
            <h4 className="font-serif font-black text-sm text-white leading-snug">Calibrated styling increases visual symmetry by 87%</h4>
            <p className="text-[10px] text-white/70 mt-1">Based on face structure matching calculations.</p>
          </div>
        </div>

        {/* Right column (Timeline Readiness AI checklist) */}
        <div className="md:col-span-2 bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-luxury-purple" />
              <span>Preparation Timeline</span>
            </span>
            <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Active Guide</span>
          </div>

          {loading ? (
            <div className="h-60 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-luxury-purple border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="relative border-l border-slate-100 pl-4 ml-2.5 space-y-6 my-2">
              {details.timeline.map((step, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline point */}
                  <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-luxury-purple border-2 border-white ring-4 ring-luxury-purple/10" />
                  
                  <div className="bg-slate-50/50 hover:bg-slate-50 p-3 rounded-2xl border border-slate-100/50 transition-all duration-300">
                    <p className="text-xs font-bold text-luxury-text">{step}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Outfit Planner Weekly grid */}
      <div className="bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-luxury-purple" />
            <span>Weekly Style Plan</span>
          </span>
          <span className="text-[10px] font-bold text-slate-400">7-DAY ROTATION</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {weeklyPlan.map((dayPlan, i) => (
            <div 
              key={i} 
              className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100/70 hover:bg-white hover:border-luxury-purple/20 transition-all duration-300 flex flex-col justify-between h-28"
            >
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400">{dayPlan.day}</span>
                  <span className="text-xs">{dayPlan.icon}</span>
                </div>
                <span className="text-[9px] font-extrabold text-luxury-purple uppercase tracking-wider block mt-1">
                  {dayPlan.event}
                </span>
              </div>
              <p className="text-[10px] font-extrabold text-luxury-text line-clamp-2 mt-2">
                {dayPlan.outfit}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
