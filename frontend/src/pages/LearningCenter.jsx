import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, Eye, Sparkles, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LearningCenter() {
  const { user } = useSelector((state) => state.auth);
  
  // Custom states
  const [readinessScore, setReadinessScore] = useState(65);
  const [baselineScore, setBaselineScore] = useState(70);
  const [goalScore, setGoalScore] = useState(90);

  // static logs
  const brandingTips = [
    { title: "LinkedIn Portrait Lighting", desc: "Always face the main light source. Sit 3 feet away from a window. Avoid harsh overhead ceiling lights." },
    { title: "Dress Code", desc: "Wear a solid dark-colored blazer or shirt (navy, charcoal, black). Avoid busy patterns that cause camera moiré." },
    { title: "LinkedIn Headline", desc: "Write: 'Field of Study Student at University | AI Skincare Specialist' or 'Aspiring Software Engineer'." }
  ];

  const tutorials = [
    { title: "Understanding Tone vs Undertone", category: "Skincare", mins: 4, desc: "A detailed breakdown of Cool, Warm, and Neutral undertone markers using skin pigments." },
    { title: "Placement Interview Styling Blueprint", category: "Career Grooming", mins: 6, desc: "The step-by-step checklist of professional dressing, ironed shirts, and accessories coordination." },
    { title: "Proper Layering Sequence for Products", category: "Beauty", mins: 5, desc: "Order layers: Cleanser -> Toner -> Treatment Serum -> Cream -> SPF." }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Beauty & Fashion Learning Center</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Acquire certifications, view appearance webinars, and design branding roadmaps.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Tutorials List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-luxury-purple" />
              Lectures & Certification Modules
            </h2>

            <div className="space-y-4">
              {tutorials.map((tut, idx) => (
                <div key={idx} className="p-5 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 hover:border-luxury-pink/40 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-luxury-pink uppercase tracking-wider">{tut.category}</span>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{tut.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tut.desc}</p>
                  </div>
                  <button className="px-4 py-1.5 bg-luxury-purple text-white text-xs font-semibold rounded-xl whitespace-nowrap hover:opacity-95 shadow-neon">
                    Read Module ({tut.mins}m)
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Unique Feature 11: Beauty Twin System */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-luxury-pink animate-float" />
              Beauty Twin Roadmap (Baseline vs Goal Target)
            </h2>
            <p className="text-xs text-slate-500 mb-6">Compare baseline characteristics against target goals and map out a growth schedule.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              
              {/* Score comparisons */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Baseline Skin Score</span>
                    <span>{baselineScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-white/5 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-400 h-full rounded-full" style={{ width: `${baselineScore}%` }}></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-luxury-pink">Goal Target Skin Score</span>
                    <span className="text-luxury-pink">{goalScore}/100</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-white/5 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-luxury-purple to-luxury-pink h-full rounded-full" style={{ width: `${goalScore}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Roadmap Timeline */}
              <div className="space-y-4 pl-4 border-l border-luxury-purple/20">
                <div className="relative">
                  <div className="absolute left-[-21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-400"></div>
                  <span className="block text-xs font-bold text-slate-500">Phase 1: Baseline Logging (Days 1-7)</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">Determine skin type, upload closet inventory, configure water tracking.</span>
                </div>
                <div className="relative">
                  <div className="absolute left-[-21px] top-1 w-2.5 h-2.5 rounded-full bg-luxury-purple"></div>
                  <span className="block text-xs font-bold text-luxury-purple">Phase 2: Habit Consistency (Days 8-30)</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">Log hydration dials daily, maintain 8 hours of sleep, update styling choices.</span>
                </div>
                <div className="relative">
                  <div className="absolute left-[-21px] top-1 w-2.5 h-2.5 rounded-full bg-luxury-pink animate-ping"></div>
                  <span className="block text-xs font-bold text-luxury-pink">Phase 3: Radiant Glow (Days 31-90)</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">Achieve healthy glow score & complete career/event grooming guides.</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Unique Feature 7: Personal Branding Assistant */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark space-y-6">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-luxury-purple" />
              Personal Branding Coach
            </h2>
            
            {/* Career Readiness score card */}
            <div className="p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 text-center">
              <span className="text-3xl font-extrabold text-luxury-purple">{readinessScore}%</span>
              <span className="block text-[9px] uppercase font-bold text-slate-400 mt-1">Career Readiness Score</span>
            </div>

            <div className="space-y-4">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">LinkedIn Photo Suggestions</span>
              
              <div className="space-y-3">
                {brandingTips.map((tip, idx) => (
                  <div key={idx} className="space-y-1">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-luxury-pink" />
                      {tip.title}
                    </span>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal pl-5">
                      {tip.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-luxury-pink/5 p-4 rounded-xl border border-luxury-pink/15 text-[10px] leading-normal text-slate-500">
              ⚡ <strong>Branding Advice:</strong> Share your certificates and progress logs directly to LinkedIn. Visual consistency is highly valued by modern technical recruiters!
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
