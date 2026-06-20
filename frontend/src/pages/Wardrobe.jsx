import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Shirt, Camera, Trash2, Heart, Plus, Sparkles, AlertCircle } from 'lucide-react';

export default function Wardrobe() {
  const { token } = useSelector((state) => state.auth);
  
  const [items, setItems] = useState([]);
  const [combinations, setCombinations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Upload states
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadPreview, setUploadPreview] = useState(null);
  const [category, setCategory] = useState('Tops');
  const [subcategory, setSubcategory] = useState('');
  const [color, setColor] = useState('Black');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Outfit rating states
  const [rateFile, setRateFile] = useState(null);
  const [ratePreview, setRatePreview] = useState(null);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [rateResult, setRateResult] = useState(null);

  const categories = ['Tops', 'Bottoms', 'Outerwear', 'Footwear', 'Accessories', 'Dresses'];

  useEffect(() => {
    fetchItems();
    fetchCombinations();
  }, [token, selectedCategory]);

  const fetchItems = async () => {
    try {
      let url = '/api/wardrobe/items';
      if (selectedCategory) url += `?category=${selectedCategory}`;
      
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.ok ? await res.json() : [];
        setItems(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCombinations = async () => {
    try {
      const res = await fetch('/api/wardrobe/mix-match', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCombinations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadFile(file);
      setUploadPreview(URL.createObjectURL(file));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Select a photo first");
      return;
    }
    
    setUploading(true);
    setUploadError('');
    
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
      
      if (!res.ok) throw new Error("Upload failed");
      
      setUploadFile(null);
      setUploadPreview(null);
      setSubcategory('');
      
      fetchItems();
      fetchCombinations();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (itemId) => {
    try {
      const res = await fetch(`/api/wardrobe/delete/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchItems();
        fetchCombinations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFavoriteToggle = async (itemId) => {
    try {
      const res = await fetch(`/api/wardrobe/favorite/${itemId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchItems();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRateFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRateFile(file);
      setRatePreview(URL.createObjectURL(file));
    }
  };

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    if (!rateFile) return;
    
    setRatingLoading(true);
    setRateResult(null);
    
    const formData = new FormData();
    formData.append('image', rateFile);
    
    try {
      const res = await fetch('/api/wardrobe/rate-outfit', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setRateResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRatingLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Virtual Wardrobe</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload and catalog clothing, test color combinations, and rate styles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Wardrobe Items Catalog */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Categories select row */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                !selectedCategory 
                  ? 'bg-luxury-purple text-white shadow-neon-purple' 
                  : 'bg-white/5 border border-luxury-purple/10 text-slate-500 hover:border-luxury-purple/30'
              }`}
            >
              All Items
            </button>
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-luxury-purple text-white shadow-neon-purple' 
                    : 'bg-white/5 border border-luxury-purple/10 text-slate-500 hover:border-luxury-purple/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((item) => (
              <div key={item.id} className="relative group rounded-2xl overflow-hidden border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark h-56">
                <img 
                  src={item.image_path.startsWith('http') ? item.image_path : `http://localhost:5000${item.image_path}`} 
                  alt={item.subcategory} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleFavoriteToggle(item.id)}
                      className={`p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white ${item.is_favorite ? 'text-red-500 fill-red-500' : ''}`}
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500/25 text-white hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-300 font-bold uppercase">{item.color}</span>
                    <span className="block text-xs text-white font-bold">{item.subcategory || item.category}</span>
                    <span className="inline-block mt-1 text-[10px] bg-luxury-pink/80 text-white px-2 py-0.5 rounded-full font-bold">
                      Style: {item.style_score}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            
            {items.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-400">
                <Shirt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>No clothing items in this category.</p>
                <p className="text-xs">Add items using the upload form on the right.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upload Form & AI Rating panel */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Upload Form */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-luxury-purple" />
              Add Clothing
            </h2>
            
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="border border-dashed border-luxury-purple/20 rounded-xl relative h-36 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all bg-white/5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                {uploadPreview ? (
                  <img src={uploadPreview} alt="Upload preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <span className="text-xs font-semibold text-slate-500">Pick Item Photo</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat} className="dark:bg-luxury-dark">{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Item Description (e.g. Linen Tee)</label>
                <input
                  type="text"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="Loose sweatshirt"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Main Color</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Lavender, Charcoal"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {uploadError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] rounded-xl flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !uploadFile}
                className="w-full py-2.5 rounded-xl bg-luxury-purple text-white text-xs font-bold hover:opacity-95 shadow-neon"
              >
                {uploading ? "Analyzing & Cataloging..." : "Add to Closet"}
              </button>
            </form>
          </div>

          {/* AI Outfit Rater */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-luxury-pink animate-float" />
              AI Outfit Rater
            </h2>

            <form onSubmit={handleRateSubmit} className="space-y-4">
              <div className="border border-dashed border-luxury-purple/20 rounded-xl relative h-36 flex flex-col items-center justify-center cursor-pointer overflow-hidden bg-white/5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleRateFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                {ratePreview ? (
                  <img src={ratePreview} alt="Rate preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <span className="text-xs font-semibold text-slate-500">Pick Full Outfit Portrait</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={ratingLoading || !rateFile}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-luxury-purple to-luxury-pink text-white text-xs font-bold hover:opacity-95 shadow-neon"
              >
                {ratingLoading ? "Stylists Evaluating..." : "Compute Style Score"}
              </button>
            </form>

            {rateResult && (
              <div className="mt-4 p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase">Style Score</span>
                  <span className="text-lg font-extrabold text-luxury-pink">{rateResult.style_score}/100</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  "{rateResult.feedback}"
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* AI Mix-Match Combination Carousel */}
      <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
        <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-luxury-purple animate-float" />
          AI Mix-and-Match Recommendations
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {combinations.map((combo, idx) => (
            <div key={idx} className="p-4 bg-luxury-purple/5 rounded-3xl border border-luxury-purple/10 flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="flex gap-2">
                {/* Top Image */}
                <div className="w-20 h-24 rounded-xl overflow-hidden border border-luxury-purple/10 relative">
                  <img src={combo.top?.image_path?.startsWith('http') ? combo.top.image_path : `http://localhost:5000${combo.top?.image_path}`} alt="Top" className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 text-center text-[8px] bg-black/60 text-white truncate py-0.5">Top</span>
                </div>
                {/* Bottom Image */}
                <div className="w-20 h-24 rounded-xl overflow-hidden border border-luxury-purple/10 relative">
                  <img src={combo.bottom?.image_path?.startsWith('http') ? combo.bottom.image_path : `http://localhost:5000${combo.bottom?.image_path}`} alt="Bottom" className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 text-center text-[8px] bg-black/60 text-white truncate py-0.5">Bottom</span>
                </div>
                {/* Shoes */}
                {combo.footwear && (
                  <div className="w-20 h-24 rounded-xl overflow-hidden border border-luxury-purple/10 relative">
                    <img src={combo.footwear.image_path?.startsWith('http') ? combo.footwear.image_path : `http://localhost:5000${combo.footwear.image_path}`} alt="Footwear" className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 inset-x-0 text-center text-[8px] bg-black/60 text-white truncate py-0.5">Shoes</span>
                  </div>
                )}
              </div>

              <div className="flex-grow space-y-2 max-w-xs text-center md:text-left">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-luxury-purple">Outfit Combo #{idx+1}</span>
                  <span className="text-sm font-extrabold text-luxury-pink">Match: {combo.style_score}%</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                  {combo.match_desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
