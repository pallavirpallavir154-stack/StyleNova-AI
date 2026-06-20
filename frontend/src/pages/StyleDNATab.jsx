import React, { useState, useEffect } from 'react';
import { Sparkles, Dna, TrendingUp, AlertTriangle, Check, BookOpen, Layers, Share2, Clipboard, Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StyleDNATab({ analysis }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    gap_detector: {},
    mirror_memory: {},
    style_evolution: {
      palette_shift: [],
      style_maturity: 80,
      evolution_description: '',
      history_evolution: []
    },
    style_insights: {
      best_colors: [],
      avoid_colors: [],
      fabrics: [],
      jewelry: '',
      makeup_tones: []
    },
    skin_tone: 'Medium',
    undertone: 'Warm'
  });

  // Share card modal state
  const [shareCardOpen, setShareCardOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchStyleDNA();
  }, [analysis]);

  const fetchStyleDNA = async () => {
    setLoading(true);
    const token = localStorage.getItem('stylenova_token');
    try {
      const res = await fetch('/api/styling/style-dna-insights', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyDNA = () => {
    const dnaText = `✨ My Style DNA on StyleNova AI ✨\n` +
      `DNA: ${analysis?.recommendations?.style_dna_desc || 'Soft Elegant Minimalist with Warm Undertone Bias'}\n` +
      `Skin Tone: ${data.skin_tone} Complexion\n` +
      `Undertone: ${data.undertone} Bias\n` +
      `Best Jewelry: ${data.style_insights?.jewelry}\n` +
      `Best Fabrics: ${data.style_insights?.fabrics?.join(', ')}\n` +
      `Calibrated via StyleNova AI Fashion Intelligence System 💅`;
    
    navigator.clipboard.writeText(dnaText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* DNA Profile Summary */}
      <div className="bg-gradient-to-tr from-luxury-purple to-pink-500 rounded-4xl p-6 text-white shadow-purple-glow-effect flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        
        {/* Animated DNA background element */}
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center justify-center scale-150 pointer-events-none">
          <Dna className="w-96 h-96 animate-pulse" />
        </div>

        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
          <Dna className="w-8 h-8 text-white" />
        </div>

        <div className="flex-1 text-center md:text-left z-10 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[10px] font-black tracking-widest text-white/85 uppercase">Personal Style Profile</span>
            <button
              onClick={() => setShareCardOpen(true)}
              className="w-fit px-4 py-1.5 rounded-full bg-white/20 hover:bg-white text-white hover:text-luxury-purple text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 border border-white/10"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share DNA Card</span>
            </button>
          </div>
          <h2 className="font-serif text-2xl font-black mt-1">
            {analysis?.recommendations?.style_dna_desc || "Soft Elegant Minimalist with Warm Undertone Bias"}
          </h2>
          <p className="text-[11px] text-white/85 max-w-lg leading-relaxed">
            Your biological profile combined with your selected fashion preferences yields a structured, highly sophisticated style signature.
          </p>
        </div>
      </div>

      {/* Grid: Metrics Grid & Style Evolution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Style DNA Metrics Panel */}
        <div className="md:col-span-1 bg-white rounded-3xl border border-luxury-purple/5 p-5 shadow-luxury space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Style DNA Metrics</h3>
          
          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Skin Complexion</span>
              <span className="text-sm font-bold text-luxury-text block mt-0.5">{data.skin_tone} Category</span>
            </div>
            
            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Skin Undertone</span>
              <span className="text-sm font-bold text-luxury-text block mt-0.5">{data.undertone} Bias</span>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Contrast Ratio</span>
              <span className="text-sm font-bold text-luxury-text block mt-0.5">{analysis?.recommendations?.contrast_level || "Medium Contrast"}</span>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Bone Structure Mapping</span>
              <span className="text-sm font-bold text-luxury-text block mt-0.5">{analysis?.recommendations?.face_structure || "Oval Structure"}</span>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Style Personality</span>
              <span className="text-sm font-bold text-luxury-text block mt-0.5">{analysis?.recommendations?.style_personality || "Elegant Minimalist"}</span>
            </div>
          </div>
        </div>

        {/* Style Evolution Tracker */}
        <div className="md:col-span-2 bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-luxury-purple" />
                <span>Style Evolution Tracker</span>
              </span>
              <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                Maturity Index: {data.style_evolution?.style_maturity}%
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {data.style_evolution?.evolution_description || "Evolving from Soft Neutral -> Elegant Warm Palette with soft lavender highlights."}
            </p>
          </div>

          {/* SVG Custom Graph representing palette shifts */}
          <div className="relative h-32 my-4 w-full flex items-end">
            <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C5CFF" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#7C5CFF" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              <line x1="0" y1="20" x2="300" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="50" x2="300" y2="50" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="80" x2="300" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              
              <path 
                d="M 10 90 Q 75 70 150 40 T 290 20 L 290 100 L 10 100 Z" 
                fill="url(#chartGrad)" 
              />
              
              <path 
                d="M 10 90 Q 75 70 150 40 T 290 20" 
                fill="none" 
                stroke="#7C5CFF" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
              />
              
              <circle cx="10" cy="90" r="4.5" fill="#7C5CFF" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="150" cy="40" r="4.5" fill="#7C5CFF" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="290" cy="20" r="4.5" fill="#7C5CFF" stroke="#ffffff" strokeWidth="1.5" />
            </svg>
            
            <div className="absolute inset-x-0 bottom-0 flex justify-between px-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">
              {data.style_evolution?.history_evolution?.map((stage, idx) => (
                <span key={idx}>{stage}</span>
              )) || (
                <>
                  <span>Soft Neutral</span>
                  <span>Soft Lavender Bias</span>
                  <span>Elegant Palette</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-200/50 text-[10px] text-slate-400">
            Evolution index updates automatically based on seasonal outfit history logged in Digital Mirror Memory.
          </div>
        </div>

      </div>

      {/* Style Insights Panel */}
      <div className="bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury space-y-5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-3">Style Insights Panel</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Colors recommendations (Best vs Avoid) */}
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Recommended Colors</span>
              <div className="flex gap-2">
                {data.style_insights?.best_colors?.map((col, idx) => (
                  <span 
                    key={idx} 
                    style={{ backgroundColor: col }} 
                    className="w-10 h-10 rounded-full border border-slate-200 block shadow-sm cursor-pointer hover:scale-105 transition-all"
                    title={col}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>Colors to Avoid</span>
              </span>
              <div className="flex gap-2">
                {data.style_insights?.avoid_colors?.map((col, idx) => (
                  <span 
                    key={idx} 
                    style={{ backgroundColor: col }} 
                    className="w-10 h-10 rounded-full border border-slate-200 block shadow-sm opacity-60 hover:opacity-100 transition-all"
                    title={col}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Fabrics + Jewelry + Makeup Tones */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50/60 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-luxury-purple uppercase tracking-wider block">Recommended Fabrics</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {data.style_insights?.fabrics?.map((fab, idx) => (
                  <span key={idx} className="bg-white px-2 py-0.5 rounded-full text-[10px] font-bold text-luxury-text border border-slate-200">
                    {fab}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-50/60 rounded-2xl border border-slate-100 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-luxury-purple uppercase tracking-wider block">Jewelry Compatibility</span>
                <span className="text-xs font-bold text-luxury-text block mt-1.5">{data.style_insights?.jewelry}</span>
              </div>
              <span className="text-[9px] text-green-500 font-bold block mt-2">✓ Enhances undertone harmony</span>
            </div>

            <div className="col-span-2 p-3.5 bg-slate-50/60 rounded-2xl border border-slate-100">
              <span className="text-[10px] font-bold text-luxury-purple uppercase tracking-wider block mb-2">Makeup Palette Calibration</span>
              <div className="flex flex-wrap gap-2">
                {data.style_insights?.makeup_tones?.map((tone, idx) => (
                  <span key={idx} className="bg-white/80 px-2.5 py-1 rounded-xl text-[10px] font-bold text-luxury-text border border-slate-200">
                    {tone}
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Spotify Wrapped styled DNA share card modal */}
      <AnimatePresence>
        {shareCardOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm rounded-4xl bg-gradient-to-tr from-luxury-purple via-violet-900 to-pink-600 text-white p-6 shadow-2xl flex flex-col justify-between h-[500px]"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShareCardOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Wrapped Header */}
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-pink-300">StyleNova AI // 2026 Wrapped</span>
                <h3 className="font-serif font-black text-2xl tracking-tight leading-none text-white">MY STYLE DNA</h3>
              </div>

              {/* Central DNA Statement */}
              <div className="my-auto space-y-4">
                <div className="w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center m-auto animate-bounce">
                  <Dna className="w-6 h-6" />
                </div>
                
                <h4 className="text-center font-serif font-black text-xl px-2 leading-snug">
                  "{analysis?.recommendations?.style_dna_desc || "Soft Elegant Minimalist with Warm Undertone Bias"}"
                </h4>

                {/* Core statistics checklist */}
                <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto text-center">
                  <div className="p-2.5 bg-white/10 rounded-2xl">
                    <span className="block text-[8px] font-bold text-pink-300 uppercase">Complexion</span>
                    <span className="text-[11px] font-black">{data.skin_tone} Tone</span>
                  </div>
                  <div className="p-2.5 bg-white/10 rounded-2xl">
                    <span className="block text-[8px] font-bold text-pink-300 uppercase">Undertone</span>
                    <span className="text-[11px] font-black">{data.undertone} Bias</span>
                  </div>
                  <div className="p-2.5 bg-white/10 rounded-2xl">
                    <span className="block text-[8px] font-bold text-pink-300 uppercase">Jewelry</span>
                    <span className="text-[11px] font-black">{data.style_insights?.jewelry}</span>
                  </div>
                  <div className="p-2.5 bg-white/10 rounded-2xl">
                    <span className="block text-[8px] font-bold text-pink-300 uppercase">Maturity</span>
                    <span className="text-[11px] font-black">{data.style_evolution?.style_maturity}%</span>
                  </div>
                </div>
                
                {/* Swatch dots */}
                <div className="flex gap-2 justify-center pt-2">
                  {data.style_insights?.best_colors?.map((col, idx) => (
                    <span key={idx} style={{ backgroundColor: col }} className="w-5 h-5 rounded-full border border-white/20 block" />
                  ))}
                </div>
              </div>

              {/* Bottom copy / download buttons */}
              <div className="space-y-2 pt-4 border-t border-white/10">
                <button
                  onClick={handleCopyDNA}
                  className="w-full py-3 rounded-2xl bg-white text-luxury-purple hover:bg-slate-100 font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <Clipboard className="w-4 h-4" />
                  <span>{copied ? "Copied to Clipboard!" : "Copy Share Link"}</span>
                </button>
                <span className="block text-center text-[8px] text-white/50">StyleNova AI - Personal Fashion Intelligence</span>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
