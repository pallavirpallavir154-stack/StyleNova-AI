import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Sparkles, Camera, ShieldCheck, Heart, AlertCircle, ShoppingBag } from 'lucide-react';

export default function SkinAnalysis() {
  const { token } = useSelector((state) => state.auth);
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLatestAnalysis();
    fetchRecommendations();
  }, [token]);

  const fetchLatestAnalysis = async () => {
    try {
      const res = await fetch('/api/skin/latest', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
      
      const histRes = await fetch('/api/skin/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (histRes.ok) {
        const histData = await histRes.json();
        setHistory(histData);
      }
    } catch (err) {
      console.error("Latest skin analysis fetch error:", err);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await fetch('/api/styling/recommendations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please pick an image file first");
      return;
    }
    
    setError('');
    setAnalyzing(true);
    
    const formData = new FormData();
    formData.append('image', selectedFile);
    
    try {
      const res = await fetch('/api/skin/analyze', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      
      setResults(data.analysis);
      setSelectedFile(null);
      setPreviewUrl(null);
      
      // Refresh history & products recommendations
      fetchLatestAnalysis();
      fetchRecommendations();
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Skin & Tone Analysis</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload a portrait to identify complexion factors, shade compatibility, and color palettes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload panel */}
        <div className="lg:col-span-1 p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
          <h2 className="font-bold text-lg mb-4">Start Analysis</h2>
          
          <form onSubmit={handleUploadSubmit} className="space-y-6">
            <div className="border-2 border-dashed border-luxury-purple/20 hover:border-luxury-pink/60 rounded-2xl relative h-64 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all bg-white/5">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer z-20"
              />
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4">
                  <Camera className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Upload Portrait Photo</span>
                  <span className="block text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</span>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={analyzing || !selectedFile}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-luxury-purple to-luxury-pink text-white font-bold hover:opacity-95 transition-all shadow-neon flex justify-center items-center gap-2"
            >
              {analyzing ? (
                <>
                  <Sparkles className="w-5 h-5 animate-spin" />
                  <span>Computing Metrics...</span>
                </>
              ) : (
                <span>Analyze Skin Health</span>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {results ? (
            <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark space-y-6">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-luxury-purple/10">
                <div>
                  <h2 className="font-extrabold text-xl">Skin Health Report</h2>
                  <span className="text-xs text-slate-400">Captured on {new Date(results.created_at).toLocaleDateString()}</span>
                </div>
                <div className="text-center md:text-right">
                  <span className="block text-3xl font-extrabold text-luxury-pink">{results.skin_health_score}/100</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Health Score</span>
                </div>
              </div>

              {/* Blemish parameters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Acne Severity", val: results.acne_severity, color: "text-red-500" },
                  { label: "Pimples Count", val: results.pimples_count, color: "text-red-500" },
                  { label: "Dark Circles", val: results.dark_circle_severity, color: "text-luxury-purple" },
                  { label: "Texture", val: results.texture_grade, color: "text-green-500" }
                ].map((item, idx) => (
                  <div key={idx} className="bg-luxury-purple/5 p-4 rounded-2xl border border-luxury-purple/10 text-center">
                    <span className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">{item.label}</span>
                    <span className={`text-md font-bold ${item.color}`}>{item.val}</span>
                  </div>
                ))}
              </div>

              {/* Oily/Dry index slider */}
              <div className="space-y-4">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">Hydration Balance Index</span>
                <div className="relative pt-1">
                  <div className="flex mb-2 items-center justify-between text-xs font-semibold">
                    <span className="text-blue-500">Dry ({results.dry_index}%)</span>
                    <span className="text-orange-500">Oily ({results.oily_index}%)</span>
                  </div>
                  <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-slate-200 dark:bg-white/5">
                    <div style={{ width: `${results.dry_index}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"></div>
                    <div style={{ width: `${results.oily_index}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-orange-400"></div>
                  </div>
                </div>
              </div>

              {/* Skin Tone & undertone compatibility */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-luxury-purple/10">
                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Complexion Shade</h3>
                  <div className="flex gap-4">
                    <div className="bg-luxury-purple/5 px-4 py-3 rounded-2xl border border-luxury-purple/10 flex-1">
                      <span className="block text-[10px] text-slate-400 uppercase">Detected Skin Tone</span>
                      <span className="text-md font-bold">{results.skin_tone}</span>
                    </div>
                    <div className="bg-luxury-purple/5 px-4 py-3 rounded-2xl border border-luxury-purple/10 flex-1">
                      <span className="block text-[10px] text-slate-400 uppercase">Undertone Harmony</span>
                      <span className="text-md font-bold text-luxury-pink">{results.undertone}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Color Compatibility Analysis</h3>
                  <div className="space-y-2 text-xs">
                    <div>
                      <strong className="text-luxury-purple">Outfit Matches:</strong> {results.color_palette?.outfit_colors?.join(', ')}
                    </div>
                    <div>
                      <strong className="text-luxury-pink">Makeup Colors:</strong> {results.color_palette?.makeup_colors?.join(', ')}
                    </div>
                    <div>
                      <strong className="text-luxury-purple">Jewelry Recommendation:</strong> {results.color_palette?.jewelry_colors?.join(', ')}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 border border-luxury-purple/10 dark:border-white/5 rounded-3xl glass-panel-light dark:glass-panel-dark">
              <Camera className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="font-medium">No skin analyses logged yet.</p>
              <p className="text-xs mt-1">Upload a photo to initialize skin metrics.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Products */}
      {recommendations && (
        <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
          <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-luxury-purple" />
            AI Skincare & Makeup Product Suggestions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {recommendations.products?.map((prod) => (
              <div key={prod.id} className="p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 hover:border-luxury-pink/50 transition-all flex flex-col justify-between">
                <div>
                  <img src={prod.image_url} alt={prod.name} className="w-full h-32 object-cover rounded-xl mb-3" />
                  <span className="text-[10px] font-bold text-luxury-purple uppercase">{prod.brand}</span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{prod.name}</h3>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-luxury-pink/10 text-luxury-pink text-[10px] font-semibold mt-1">
                    {prod.subcategory}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm font-extrabold">${prod.price}</span>
                  <a href={prod.purchase_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-luxury-purple hover:underline">
                    Shop Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
