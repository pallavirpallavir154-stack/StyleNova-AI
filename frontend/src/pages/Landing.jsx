import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldCheck, Heart, Shirt } from 'lucide-react';

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-luxury-bg pt-16 flex flex-col justify-between luxury-gradient-bg">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-luxury-purple/10 rounded-full filter blur-[120px] animate-luxury-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-luxury-pink/15 rounded-full filter blur-[120px] animate-luxury-float"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full flex-grow flex items-center">
        <motion.div 
          className="text-center max-w-4xl mx-auto space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-luxury-purple/10 border border-luxury-purple/20 text-luxury-purple mb-2">
            <Sparkles className="w-4 h-4 animate-luxury-float" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest">Next-Gen Beauty-Tech Platform</span>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-8xl font-serif font-black tracking-tight leading-none text-luxury-text">
            Style Smarter. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-luxury-purple via-pink-500 to-luxury-pink italic">
              Glow Brighter.
            </span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-sm md:text-md text-slate-500 max-w-xl mx-auto leading-relaxed">
            Unleash your true radiance. StyleNova AI combines OpenCV-based skin health diagnostics, virtual wardrobes, custom event coordinators, and daily glow-up trackers inside a high-fashion, light glassmorphic interface.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4 pt-4">
            <Link 
              to="/register" 
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-luxury-purple to-luxury-pink text-white font-bold text-xs uppercase tracking-widest hover:opacity-95 transform hover:-translate-y-0.5 transition-all shadow-pink-glow-effect flex items-center gap-2"
            >
              Start Glow Up <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              to="/login" 
              className="px-8 py-3.5 rounded-full bg-white border border-luxury-purple/10 text-luxury-text font-bold text-xs uppercase tracking-widest hover:bg-luxury-lavender/30 transition-all shadow-sm"
            >
              Dashboard Sign In
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Feature Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10 w-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { title: "AI Skin Analyzer", desc: "Local computer vision reports acne, hydration balances, and matching undertones.", icon: Sparkles },
            { title: "Virtual Wardrobe", desc: "Assemble clothes combinations, calculate Style Scores, and mix-and-match.", icon: Shirt },
            { title: "Grooming Coach", desc: "Custom checklists for interviews, college styling, and social wedding events.", icon: ShieldCheck },
            { title: "Wellness Tracker", desc: "Hydration tracking loggers and sleep metrics score organic health indices.", icon: Heart }
          ].map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div 
                key={index}
                className="p-6 rounded-3xl luxury-glass border border-white/60 hover:border-luxury-pink/40 transition-all cursor-default"
                whileHover={{ y: -4 }}
              >
                <div className="p-3 bg-luxury-purple/10 rounded-2xl text-luxury-purple w-fit mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-black text-md text-luxury-text mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 border-t border-luxury-purple/5 relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          &copy; {new Date().getFullYear()} StyleNova AI. Premium Beauty-Tech Experience. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
