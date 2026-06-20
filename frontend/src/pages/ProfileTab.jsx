import React, { useState, useEffect } from 'react';
import { Shirt, Trash, Heart, PlusCircle, AlertCircle, Sparkles, Trophy, Calendar, Eye, BookmarkCheck, ThumbsUp, ThumbsDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfileTab({ analysis }) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [gaps, setGaps] = useState({
    missing_items: [],
    color_gaps: [],
    gap_suggestion: ''
  });
  
  // Smart Wardrobe Optimization state
  const [wardrobeOpt, setWardrobeOpt] = useState({
    items_needed: 7,
    combos_unlocked: 54,
    upgrade_suggestion: ''
  });

  const [mirrorMemory, setMirrorMemory] = useState({
    outfit_streak_days: 3,
    past_days_bold_outfit: 5,
    mirror_memory_tip: '',
    pattern_alert: '',
    history: []
  });

  // Learned preferences log (Style Memory Engine)
  const [likedOutfits, setLikedOutfits] = useState([
    { name: "Cream Trench Look", liked: true, date: "2026-06-19" },
    { name: "Corporate Boss Silk Combo", liked: true, date: "2026-06-18" },
    { name: "Bold Midnight Blazer Styling", liked: false, date: "2026-06-15" }
  ]);

  // Uploader state
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadPreview, setUploadPreview] = useState(null);
  const [category, setCategory] = useState('Tops');
  const [subcategory, setSubcategory] = useState('');
  const [color, setColor] = useState('Cream');
  const [uploading, setUploading] = useState(false);

  const categories = ['Tops', 'Bottoms', 'Outerwear', 'Footwear', 'Accessories'];

  useEffect(() => {
    fetchWardrobeData();
  }, [analysis]);

  const fetchWardrobeData = async () => {
    setLoading(true);
    const token = localStorage.getItem('stylenova_token');
    try {
      const resItems = await fetch('/api/wardrobe/items', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resItems.ok) {
        const dataItems = await resItems.json();
        setItems(dataItems);
      }

      const resInsights = await fetch('/api/styling/style-dna-insights', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resInsights.ok) {
        const json = await resInsights.json();
        setGaps(json.gap_detector || {});
        setMirrorMemory(json.mirror_memory || {});
        setWardrobeOpt(json.wardrobe_optimization || {});
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePreference = (idx) => {
    setLikedOutfits(prev => prev.map((item, i) => {
      if (i === idx) {
        return { ...item, liked: !item.liked };
      }
      return item;
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadFile(file);
      setUploadPreview(URL.createObjectURL(file));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    const token = localStorage.getItem('stylenova_token');
    const formData = new FormData();
    formData.append('image', uploadFile);
    formData.append('category', category);
    formData.append('subcategory', subcategory);
    formData.append('color', color);

    try {
      const res = await fetch('/api/wardrobe/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setUploadFile(null);
        setUploadPreview(null);
        setSubcategory('');
        setUploadDrawerOpen(false);
        fetchWardrobeData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!confirm("Are you sure you want to delete this wardrobe item?")) return;
    const token = localStorage.getItem('stylenova_token');
    try {
      const res = await fetch(`/api/wardrobe/delete/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchWardrobeData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Pattern Repeat Alert Banner */}
      {mirrorMemory.pattern_alert && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs font-bold flex items-start gap-2.5 shadow-sm"
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <span className="block font-black uppercase text-[10px] tracking-wider">Style Refinement Alert</span>
            <p className="mt-1 leading-relaxed">{mirrorMemory.pattern_alert}</p>
          </div>
        </motion.div>
      )}

      {/* Top section: Streak & Mirror Memory Tip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Mirror memory tip */}
        <div className="md:col-span-2 bg-white rounded-3xl border border-luxury-purple/5 p-5 shadow-luxury flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Digital Mirror Coach</span>
              <h3 className="font-serif font-black text-sm text-luxury-text mt-1">Smart Wardrobe Insights</h3>
            </div>
            <span className="bg-luxury-purple/10 text-luxury-purple px-2 py-0.5 rounded-full text-[9px] font-bold">
              AI Analysis
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-3 leading-relaxed">
            {mirrorMemory.mirror_memory_tip || "You haven't worn a bold outfit in 5 days. Try styling the 'Bold Midnight Blazer' today!"}
          </p>

          <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100/50 text-[10px] text-slate-400 mt-4">
            Digital mirror tracking uses your daily outfit schedule to analyze styling versatility.
          </div>
        </div>

        {/* Streak Counter card */}
        <div className="bg-gradient-to-tr from-luxury-purple to-pink-500 rounded-3xl p-5 text-white shadow-purple-glow-effect flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">Mirror Streak</span>
            <Trophy className="w-5 h-5 text-white/90" />
          </div>
          <div>
            <span className="block text-4xl font-serif font-black">{mirrorMemory.outfit_streak_days || 3} Days</span>
            <span className="text-[10px] text-white/70 block mt-1">Consistent outfit scheduling streak</span>
          </div>
        </div>

      </div>

      {/* Smart Wardrobe Optimization Engine */}
      <div className="bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-luxury-purple" />
            <span>Smart Wardrobe Optimization</span>
          </span>
          <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">Calibrated</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50/60 rounded-3xl border border-slate-100/50 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Pack Items Needed</span>
            <span className="text-3xl font-serif font-black text-luxury-purple mt-2">{wardrobeOpt.items_needed || 7} Items</span>
            <span className="text-[9px] text-slate-400 block mt-1">Minimal upgrade pieces</span>
          </div>

          <div className="p-4 bg-slate-50/60 rounded-3xl border border-slate-100/50 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Combinations Unlocked</span>
            <span className="text-3xl font-serif font-black text-green-500 mt-2">+{wardrobeOpt.combos_unlocked || 54} looks</span>
            <span className="text-[9px] text-slate-400 block mt-1">New matching possibilities</span>
          </div>

          <div className="p-4 bg-luxury-lavender/35 rounded-3xl border border-luxury-purple/10 flex flex-col justify-center">
            <span className="text-[9px] font-bold uppercase text-luxury-purple tracking-widest">AI Recommendation</span>
            <p className="text-xs font-extrabold text-luxury-text leading-snug mt-1.5">
              {wardrobeOpt.upgrade_suggestion || "Add 7 key items (chinos, linen shirts, hoops) to maximize combinations."}
            </p>
          </div>
        </div>
      </div>

      {/* Style Memory Learning Engine - Preference list */}
      <div className="bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury space-y-4">
        <span className="text-xs font-bold text-luxury-text uppercase tracking-wider block border-b border-slate-100 pb-3">
          Style Memory Engine (Preference Log)
        </span>
        
        <div className="space-y-2">
          {likedOutfits.map((pref, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{pref.date}</span>
                <p className="text-xs font-bold text-luxury-text mt-0.5">{pref.name}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleTogglePreference(idx)}
                  className={`p-2 rounded-xl border transition-all ${
                    pref.liked 
                      ? 'bg-green-500/15 border-green-500/25 text-green-600' 
                      : 'bg-slate-100 border-slate-200 text-slate-400 hover:text-green-600'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleTogglePreference(idx)}
                  className={`p-2 rounded-xl border transition-all ${
                    !pref.liked 
                      ? 'bg-red-500/15 border-red-500/25 text-red-600' 
                      : 'bg-slate-100 border-slate-200 text-slate-400 hover:text-red-600'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Virtual Wardrobe Section */}
      <div className="bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury space-y-4">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
            <Shirt className="w-4 h-4 text-luxury-purple" />
            <span>Virtual Wardrobe</span>
          </span>

          <button
            onClick={() => setUploadDrawerOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-luxury-purple text-white text-[11px] font-extrabold flex items-center gap-1 hover:opacity-90 transition-all shadow-purple-glow-effect"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Upload Item</span>
          </button>
        </div>

        {/* Wardrobe grid items */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-luxury-purple border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs font-bold">
            No wardrobe items uploaded yet. Upload a selfie/item image to get started.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {items.map((item) => (
              <div 
                key={item.id} 
                className="bg-slate-50/50 rounded-2xl overflow-hidden border border-slate-100/50 hover:shadow-md transition-all duration-300 relative group"
              >
                <div className="h-36 bg-slate-100 w-full overflow-hidden relative">
                  <img 
                    src={item.image_path.startsWith('http') ? item.image_path : `http://localhost:5000${item.image_path}`} 
                    alt="Clothing item" 
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-[9px] font-black text-luxury-purple">
                    SCORE: {item.style_score}
                  </span>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500/90 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete item"
                  >
                    <Trash className="w-3 h-3" />
                  </button>
                </div>

                <div className="p-2.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">{item.category}</span>
                  <p className="text-xs font-bold text-luxury-text mt-0.5 line-clamp-1">
                    {item.color} {item.subcategory || 'Item'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Item Drawer Overlay */}
      <AnimatePresence>
        {uploadDrawerOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-4xl border border-slate-200 p-6 w-full max-w-md shadow-2xl relative"
            >
              <h3 className="font-serif font-black text-lg text-luxury-text mb-4">Add Wardrobe Item</h3>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                
                <div className="border-2 border-dashed border-luxury-purple/20 hover:border-luxury-purple/50 rounded-2xl relative h-48 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all bg-slate-50">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-20"
                    required
                  />
                  {uploadPreview ? (
                    <img src={uploadPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4 text-slate-400">
                      <Shirt className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                      <span className="block text-xs font-semibold text-slate-600">Select Clothing Image</span>
                      <span className="block text-[10px] text-slate-400 mt-1">PNG, JPG up to 5MB</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs text-luxury-text focus:outline-none"
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Color</label>
                    <input
                      type="text"
                      placeholder="e.g. Cream, Beige"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs text-luxury-text focus:outline-none"
                      required
                    />
                  </div>

                  <div className="col-span-2 flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Subcategory (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Trench Coat, Slim Jeans"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-luxury-text focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadDrawerOpen(false);
                      setUploadFile(null);
                      setUploadPreview(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-luxury-text hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading || !uploadFile}
                    className="flex-1 py-2.5 rounded-xl bg-luxury-purple text-white text-xs font-bold hover:opacity-90 flex justify-center items-center gap-1.5 shadow-purple-glow-effect"
                  >
                    {uploading ? "Analyzing..." : "Confirm Upload"}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
