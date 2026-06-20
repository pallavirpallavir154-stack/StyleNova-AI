import React, { useState, useEffect } from 'react';
import { Sparkles, Sun, Moon, Home, ShieldCheck, Heart, ArrowRight, Bookmark, CloudRain, Clock, MessageSquare, Send, MessageCircle, GitBranch, Check, ArrowRightLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function OutfitsTab({ activeMood, setActiveMood, activeEvent, analysis }) {
  const [loading, setLoading] = useState(false);
  const [outfits, setOutfits] = useState([]);
  const [moodBoost, setMoodBoost] = useState('');
  const [weatherAdvice, setWeatherAdvice] = useState('');
  
  // Real-world Context Intelligence state
  const [temperature, setTemperature] = useState(24);
  const [humidity, setHumidity] = useState(50);
  const [timeOfDay, setTimeOfDay] = useState('Morning');
  
  // Stylist Personality Mode state
  const [stylistPersonality, setStylistPersonality] = useState('Paris Luxury'); // Paris Luxury, Korean Minimal, Bollywood Glam, Gen-Z Trend

  // Lighting Simulation State
  const [selectedLighting, setSelectedLighting] = useState('Indoor'); // Indoor, Sunlight, Night
  const [selectedOutfitForSim, setSelectedOutfitForSim] = useState(null);
  const [simDrawerOpen, setSimDrawerOpen] = useState(false);

  // Group Filter state
  const [selectedGroup, setSelectedGroup] = useState('High Confidence');
  // Track active variation per outfit: { [outfitId]: 'base' | 'casual' | 'elegant' | 'street' | 'party' | 'minimal' }
  const [activeVariations, setActiveVariations] = useState({});
  // Track expanded trees: { [outfitId]: boolean }
  const [treeExpanded, setTreeExpanded] = useState({});

  // Conversational Chat Drawer state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'bot', text: "Bonjour! I am your Paris Luxury Stylist. Ask me anything, like 'What should I wear today?'" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const moods = ['confident', 'romantic', 'soft girl', 'boss energy', 'casual chic'];
  const personalities = ['Paris Luxury', 'Korean Minimal', 'Bollywood Glam', 'Gen-Z Trend'];

  useEffect(() => {
    fetchOutfits();
  }, [activeMood, activeEvent, analysis, temperature, humidity, timeOfDay, stylistPersonality]);

  // Update initial chat greeting when personality changes
  useEffect(() => {
    let greeting = '';
    if (stylistPersonality === 'Paris Luxury') {
      greeting = "Bonjour, chéri! I am your Paris Luxury Stylist. Let's design an exquisite outfit silhouette today.";
    } else if (stylistPersonality === 'Korean Minimal') {
      greeting = "Annyeong! I am your Korean Minimal Stylist. Let's find some clean, pastel and simple aesthetic outfits.";
    } else if (stylistPersonality === 'Bollywood Glam') {
      greeting = "Namaste! I am your Bollywood Glam Stylist. Let's build a dazzling, showstopping look that shines!";
    } else {
      greeting = "Vibe check! Gen-Z Stylist in the house. Let's style a fire fit that absolutely slays.";
    }
    setChatHistory([{ sender: 'bot', text: greeting }]);
  }, [stylistPersonality]);

  const fetchOutfits = async () => {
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
          event: activeEvent || 'College',
          mood: activeMood || 'confident',
          temperature,
          humidity,
          time_of_day: timeOfDay,
          stylist_personality: stylistPersonality
        })
      });
      if (res.ok) {
        const data = await res.json();
        setOutfits(data.outfit_recommendations || []);
        setMoodBoost(data.mood_boost || '');
        setWeatherAdvice(data.weather_advice || '');
        if (data.outfit_recommendations?.length > 0 && !selectedOutfitForSim) {
          setSelectedOutfitForSim(data.outfit_recommendations[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching outfits:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatLoading(true);

    const token = localStorage.getItem('stylenova_token');
    try {
      const res = await fetch('/api/chatbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMsg,
          stylist_personality: stylistPersonality
        })
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(prev => [...prev, { sender: 'bot', text: data.response }]);
      } else {
        setChatHistory(prev => [...prev, { sender: 'bot', text: "Sorry, chéri, my style servers are busy right now. Try again shortly." }]);
      }
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { sender: 'bot', text: "Error connecting. Check connection." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Get CSS filters for lighting simulation
  const getLightingFilterClass = (light) => {
    switch (light) {
      case 'Sunlight':
        return 'brightness-[1.1] contrast-[1.05] sepia-[0.25] saturate-[1.25]';
      case 'Night':
        return 'brightness-[0.75] contrast-[0.95] saturate-[0.8] shadow-inner bg-blue-900/10 mix-blend-color-burn';
      case 'Indoor':
      default:
        return 'brightness-[1.0] contrast-[1.0]';
    }
  };

  const getItemHex = (name) => {
    const map = {
      // Tops
      "Silk Camisole Blouse": "#FFFDD0",
      "Ribbed Knit Sweater": "#E9E6FF",
      "Structured Double-Breasted Shirt": "#FFFFFF",
      "Oversized Cashmere Hoodie": "#D1D5DB",
      "Mandarin Collar Shirt": "#111827",
      "Asymmetrical Crepe Top": "#EF4444",
      "Silk Slip-Top": "#881337",
      "Linen Boxy Tee": "#D1FAE5",
      "Mock-Neck Cashmere Top": "#C19A6B",
      "Velvet Puff-Sleeve Blouse": "#046307",
      "Tailored Satin Shirt": "#F7E7CE",
      "Cropped Tweed Vest": "#808080",
      "Off-Shoulder Ribbed Top": "#3D2314",
      "Oversized Denim Shirt": "#1E40AF",
      // Bottoms
      "Wide-Leg Linen Pants": "#F5F5DC",
      "Tailored Chino Trousers": "#1E3A8A",
      "High-Waist Straight Jeans": "#93C5FD",
      "Slim Faux-Leather Trousers": "#030712",
      "A-Line Chiffon Skirt": "#FBCFE8",
      "Pleated Satin Midi Skirt": "#F7E7CE",
      "Structured Wool Culottes": "#4B5563",
      "High-Waist Linen Shorts": "#3F6212",
      "Cargo Utility Pants": "#B45309",
      "Flare Crepe Trousers": "#F9FAFB",
      // Outerwear
      "Structured Trench Coat": "#C2B280",
      "Oversized Utility Cardigan": "#E5E7EB",
      "Metallic Cropped Blazer": "#9CA3AF",
      "Slim Fit Wool Blazer": "#1E1B4B",
      "Puffer Windbreaker": "#F3F4F6",
      "Bouclé Tweed Jacket": "#FEF3C7",
      "Shearling Aviator Jacket": "#451A03",
      "Cropped Denim Jacket": "#2563EB",
      "Silk Duster Cardigan": "#A7F3D0",
      "Double-Breasted Blazer": "#92400E",
      // Shoes
      "Leather Pointed Loafers": "#78350F",
      "Canvas Retro Trainers": "#F9FAFB",
      "Lug Sole Ankle Boots": "#1F2937",
      "Strap Kitten Heels": "#E5E7EB",
      "Suede Ankle Loafers": "#FAF5FF",
      "Minimalist Leather Slides": "#F5F5DC",
      "Suede Block Heels": "#FDA4AF",
      "Chunky Platform Loafers": "#111827",
      "Shearling Slide Slippers": "#F3F4F6",
      "Metallic Strappy Sandals": "#FDE047",
      // Accessories
      "Minimal Gold Hoops": "#FBBF24",
      "Statement Link Chain": "#D1D5DB",
      "Sleek Leather Handbag": "#92400E",
      "Canvas Daily Tote": "#F3F4F6",
      "Under-arm Clutch": "#111827",
      "Pearl Drop Earrings": "#FFF1F2",
      "Silk Neck Scarf": "#DDD6FE",
      "Oversized Sunglasses": "#78350F",
      "Wool Fedora Hat": "#D97706",
      "Minimalist Wristwatch": "#FDA4AF"
    };
    return map[name] || "#CCCCCC";
  };

  const getVariationSwaps = (key) => {
    switch (key) {
      case 'casual': return '👟 Canvas Trainers + 👜 Daily Tote';
      case 'elegant': return '🧥 Trench Coat + 👞 Pointed Loafers';
      case 'street': return '👚 Cashmere Hoodie + 🥾 Ankle Boots';
      case 'party': return '👚 Silk Slip-Top + 👠 Kitten Heels + 👛 Clutch';
      case 'minimal': return '💍 Gold Hoops (Clean Silhouette)';
      default: return 'Original Silhouette';
    }
  };

  const countGroup = (groupName) => {
    return outfits.filter(outfit => {
      const score = outfit.match_score;
      if (groupName === 'High Confidence') return score >= 85;
      if (groupName === 'Safe Looks') return score >= 75 && score < 85;
      if (groupName === 'Trendy Looks') return score >= 65 && score < 75;
      if (groupName === 'Experimental Looks') return score < 65;
      return false;
    }).length;
  };

  // Emotional UI Theme helper
  const getEmotionalUIStyle = () => {
    if (activeMood === 'soft girl' || activeMood === 'romantic') {
      return {
        cardGlow: 'pink-glow-effect',
        borderAccent: 'border-pink-200',
        textAccent: 'text-pink-500',
        bgAccent: 'bg-pink-50/50',
        btnGrad: 'from-pink-400 to-luxury-purple'
      };
    } else if (activeMood === 'confident' || activeMood === 'boss energy') {
      return {
        cardGlow: 'purple-glow-effect',
        borderAccent: 'border-luxury-purple/20',
        textAccent: 'text-luxury-purple',
        bgAccent: 'bg-luxury-lavender/30',
        btnGrad: 'from-luxury-purple to-pink-500'
      };
    } else {
      return {
        cardGlow: 'shadow-luxury',
        borderAccent: 'border-slate-100',
        textAccent: 'text-slate-500',
        bgAccent: 'bg-slate-50/50',
        btnGrad: 'from-slate-600 to-slate-800'
      };
    }
  };

  const uiStyle = getEmotionalUIStyle();

  return (
    <div className="space-y-6 pb-12">
      
      {/* Luxury Stylist Personality Modes Selector */}
      <div className="bg-white rounded-3xl border border-luxury-purple/5 p-4 shadow-luxury flex flex-col gap-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Luxury Stylist Personality</span>
        <div className="grid grid-cols-4 gap-2">
          {personalities.map((p) => {
            const active = stylistPersonality === p;
            return (
              <button
                key={p}
                onClick={() => setStylistPersonality(p)}
                className={`py-2 px-1 rounded-2xl border text-center text-[10px] font-black uppercase tracking-wider transition-all duration-300 ${
                  active
                    ? 'bg-luxury-purple text-white border-luxury-purple shadow-purple-glow-effect'
                    : 'bg-slate-50 text-luxury-text border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-World Context Intelligence & Weather Dials */}
      <div className="bg-white rounded-3xl border border-luxury-purple/5 p-4 shadow-luxury space-y-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <CloudRain className="w-3.5 h-3.5 text-luxury-purple" />
          <span>Real-World Context Dials</span>
        </span>
        
        <div className="grid grid-cols-3 gap-4 items-center">
          {/* Temp */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500">Temperature: {temperature}°C</span>
            <input 
              type="range" 
              min="5" 
              max="40" 
              value={temperature} 
              onChange={(e) => setTemperature(parseInt(e.target.value))} 
              className="accent-luxury-purple w-full h-1 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Humidity */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500">Humidity: {humidity}%</span>
            <input 
              type="range" 
              min="10" 
              max="95" 
              value={humidity} 
              onChange={(e) => setHumidity(parseInt(e.target.value))} 
              className="accent-luxury-purple w-full h-1 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Time of Day */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Time of Day</span>
            </span>
            <select 
              value={timeOfDay} 
              onChange={(e) => setTimeOfDay(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-[11px] font-bold text-luxury-text focus:outline-none"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Night">Night</option>
            </select>
          </div>
        </div>

        {/* Dynamic Context Warning */}
        {weatherAdvice && (
          <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-100 text-[10px] text-orange-600 font-bold leading-normal">
            {weatherAdvice}
          </div>
        )}
      </div>

      {/* Mood Selector Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-black text-luxury-text">Outfit Calibrator</h2>
          <span className="text-[10px] bg-luxury-purple/10 text-luxury-purple px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            Occasion: {activeEvent}
          </span>
        </div>
        
        {/* Horizontal Mood Scrollbar */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {moods.map((mood) => {
            const active = activeMood === mood;
            return (
              <button
                key={mood}
                onClick={() => setActiveMood(mood)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border capitalize transition-all duration-300 ${
                  active
                    ? 'bg-luxury-purple text-white border-luxury-purple shadow-purple-glow-effect'
                    : 'bg-white text-luxury-text/70 border-luxury-purple/5 hover:border-luxury-purple/20'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>

        {/* Mood Coach Advice */}
        {moodBoost && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3.5 rounded-2xl border text-[11px] font-bold flex items-start gap-2 ${uiStyle.bgAccent} ${uiStyle.borderAccent} ${uiStyle.textAccent}`}
          >
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{moodBoost}</span>
          </motion.div>
        )}
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        
        {/* Recommendation Cards Stack */}
        <div className="space-y-5">
          {/* Confidence Grouping Tabs */}
          <div className="bg-white rounded-3xl border border-luxury-purple/5 p-2 shadow-luxury flex flex-wrap gap-1.5">
            {['High Confidence', 'Safe Looks', 'Trendy Looks', 'Experimental Looks'].map((group) => {
              const active = selectedGroup === group;
              const count = countGroup(group);
              return (
                <button
                  key={group}
                  onClick={() => setSelectedGroup(group)}
                  className={`flex-grow py-2 px-2.5 rounded-2xl border text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-luxury-purple text-white border-luxury-purple shadow-purple-glow-effect'
                      : 'bg-slate-50 text-luxury-text/75 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{group}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{selectedGroup} Recommendations</span>
            <span className="text-xs font-bold text-luxury-purple">
              {
                outfits.filter(o => {
                  const s = o.match_score;
                  if (selectedGroup === 'High Confidence') return s >= 85;
                  if (selectedGroup === 'Safe Looks') return s >= 75 && s < 85;
                  if (selectedGroup === 'Trendy Looks') return s >= 65 && s < 75;
                  return s < 65;
                }).length
              } Options
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 bg-white rounded-3xl border border-luxury-purple/5 h-80">
              <div className="w-10 h-10 border-4 border-luxury-purple/20 border-t-luxury-purple rounded-full animate-spin mb-3" />
              <p className="text-xs font-bold">Recalibrating outfit matrix...</p>
            </div>
          ) : outfits.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-luxury-purple/5 text-slate-400">
              No matching outfits found. Please update analysis or mood filters.
            </div>
          ) : (() => {
            const filteredOutfits = outfits.filter(outfit => {
              const score = outfit.match_score;
              if (selectedGroup === 'High Confidence') return score >= 85;
              if (selectedGroup === 'Safe Looks') return score >= 75 && score < 85;
              if (selectedGroup === 'Trendy Looks') return score >= 65 && score < 75;
              if (selectedGroup === 'Experimental Looks') return score < 65;
              return true;
            });

            if (filteredOutfits.length === 0) {
              return (
                <div className="p-8 text-center bg-white rounded-3xl border border-luxury-purple/5 text-slate-400 font-bold text-xs">
                  No outfits in this group match your current weather, mood and occasion parameters. Try adjusting the dials.
                </div>
              );
            }

            return filteredOutfits.map((outfit) => {
              const selectedForSim = selectedOutfitForSim?.id === outfit.id;
              
              // Resolve active variation parameters
              const activeVarKey = activeVariations[outfit.id] || 'base';
              const activeTop = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.top) || outfit.components.top;
              const activeBottom = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.bottom) || outfit.components.bottom;
              const activeOuterwear = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.outerwear) || outfit.components.outerwear;
              const activeShoes = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.shoes) || outfit.components.shoes;
              const activeAccessory = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.accessory) || outfit.components.accessory;

              const activeName = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.name) || outfit.name;
              const activeScore = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.score) || outfit.match_score;
              const activeDesc = (activeVarKey !== 'base' && outfit.variations?.[activeVarKey]?.desc) || outfit.why_it_suits;

              const activeColors = [
                getItemHex(activeTop),
                getItemHex(activeBottom),
                activeOuterwear && activeOuterwear !== 'None' ? getItemHex(activeOuterwear) : null,
                getItemHex(activeShoes),
                getItemHex(activeAccessory)
              ].filter(Boolean);

              const isTopChanged = activeVarKey !== 'base' && !!outfit.variations?.[activeVarKey]?.top;
              const isBottomChanged = activeVarKey !== 'base' && !!outfit.variations?.[activeVarKey]?.bottom;
              const isOuterwearChanged = activeVarKey !== 'base' && !!outfit.variations?.[activeVarKey]?.outerwear;
              const isShoesChanged = activeVarKey !== 'base' && !!outfit.variations?.[activeVarKey]?.shoes;
              const isAccessoryChanged = activeVarKey !== 'base' && !!outfit.variations?.[activeVarKey]?.accessory;

              return (
                <motion.div
                  key={outfit.id}
                  layoutId={`outfit-card-${outfit.id}`}
                  className={`bg-white rounded-3xl border p-4 flex flex-col gap-4 shadow-luxury hover:shadow-xl transition-all duration-300 ${
                    selectedForSim ? 'ring-2 ring-luxury-purple' : 'border-luxury-purple/5'
                  } ${uiStyle.cardGlow}`}
                >
                  <div className="flex gap-4">
                    {/* Outfit thumbnail */}
                    <div className="relative w-24 h-32 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
                      <img 
                        src={outfit.image_url} 
                        alt={activeName} 
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-full text-[9px] font-black text-luxury-purple shadow-sm">
                        {activeScore}% MATCH
                      </span>
                    </div>

                    {/* Details content */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-1">
                          <h3 className="font-serif font-black text-sm text-luxury-text leading-snug">{activeName}</h3>
                          <span className="text-[10px] font-bold text-green-500 whitespace-nowrap bg-green-500/10 px-2 py-0.5 rounded-full">
                            +{outfit.confidence_boost}% BOOST
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                          {activeDesc}
                        </p>
                      </div>

                      {/* Color Strip */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex gap-1">
                          {activeColors.map((color, i) => (
                            <span 
                              key={i} 
                              style={{ backgroundColor: color }} 
                              className="w-4 h-4 rounded-full border border-slate-200 block"
                              title={color}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Harmony Palette</span>
                      </div>
                    </div>
                  </div>

                  {/* Explicit Item Components Grid */}
                  <div className="bg-slate-50/70 rounded-2xl p-3 border border-slate-100/50 space-y-1.5 text-[11px] text-slate-600">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">👚 Top</span>
                      <span className={`font-bold transition-colors ${isTopChanged ? 'text-luxury-purple bg-luxury-lavender/40 px-1.5 py-0.5 rounded' : 'text-luxury-text'}`}>
                        {activeTop}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">👖 Bottom</span>
                      <span className={`font-bold transition-colors ${isBottomChanged ? 'text-luxury-purple bg-luxury-lavender/40 px-1.5 py-0.5 rounded' : 'text-luxury-text'}`}>
                        {activeBottom}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">🧥 Layer</span>
                      <span className={`font-bold transition-colors ${isOuterwearChanged ? 'text-luxury-purple bg-luxury-lavender/40 px-1.5 py-0.5 rounded' : 'text-luxury-text'}`}>
                        {activeOuterwear || 'None'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">👟 Shoes</span>
                      <span className={`font-bold transition-colors ${isShoesChanged ? 'text-luxury-purple bg-luxury-lavender/40 px-1.5 py-0.5 rounded' : 'text-luxury-text'}`}>
                        {activeShoes}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-400">👜 Accessory</span>
                      <span className={`font-bold transition-colors ${isAccessoryChanged ? 'text-luxury-purple bg-luxury-lavender/40 px-1.5 py-0.5 rounded' : 'text-luxury-text'}`}>
                        {activeAccessory}
                      </span>
                    </div>
                  </div>

                  {/* Collapsible Outfit Expansion Tree Trigger */}
                  <button
                    onClick={() => setTreeExpanded(prev => ({ ...prev, [outfit.id]: !prev[outfit.id] }))}
                    className="w-full py-2 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/55 text-slate-500 font-bold text-[9px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                  >
                    <GitBranch className={`w-3.5 h-3.5 ${treeExpanded[outfit.id] ? 'rotate-180 text-luxury-purple' : ''} transition-transform`} />
                    <span>{treeExpanded[outfit.id] ? 'Collapse Variation Tree' : 'Explore Style Branches'}</span>
                  </button>

                  {/* Branching Tree Drawer */}
                  {treeExpanded[outfit.id] && (
                    <div className="border-t border-slate-100/80 pt-3 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Style Variation Tree</span>
                        <span className="text-[9px] font-bold text-luxury-purple bg-luxury-lavender/40 px-2 py-0.5 rounded-full">
                          Select a node to transform outfit
                        </span>
                      </div>
                      
                      {/* Vertical branching timeline tree */}
                      <div className="relative pl-6 space-y-2.5 border-l border-dashed border-luxury-purple/20 ml-2 py-1">
                        {/* Base Node */}
                        {(() => {
                          const active = activeVarKey === 'base';
                          return (
                            <div className="relative cursor-pointer group" onClick={() => setActiveVariations(prev => ({ ...prev, [outfit.id]: 'base' }))}>
                              {/* Connection dot */}
                              <span className={`absolute -left-[31px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 transition-all ${
                                active ? 'bg-luxury-purple border-luxury-purple scale-125 ring-4 ring-luxury-purple/20' : 'bg-white border-slate-300'
                              }`} />
                              
                              <div className={`p-2 rounded-2xl border transition-all ${
                                active ? 'bg-luxury-lavender/30 border-luxury-purple/30 text-luxury-purple shadow-sm' : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                              }`}>
                                <div className="flex justify-between items-center text-[10px] font-extrabold uppercase">
                                  <span>👗 Original Base</span>
                                  <span className={active ? 'text-luxury-purple' : 'text-slate-400'}>
                                    {outfit.match_score}% Match
                                  </span>
                                </div>
                                <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">Original balanced silhouette combination</p>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Style Variation Nodes */}
                        {['casual', 'elegant', 'street', 'party', 'minimal'].map((varKey) => {
                          const variant = outfit.variations?.[varKey];
                          if (!variant) return null;
                          const active = activeVarKey === varKey;
                          const diff = variant.score - outfit.match_score;
                          const diffText = diff >= 0 ? `+${diff}%` : `${diff}%`;
                          const emoji = varKey === 'casual' ? '👟' : varKey === 'elegant' ? '🧥' : varKey === 'street' ? '🥾' : varKey === 'party' ? '💄' : '✨';
                          
                          return (
                            <div 
                              key={varKey}
                              onClick={() => setActiveVariations(prev => ({ ...prev, [outfit.id]: varKey }))}
                              className="relative cursor-pointer group"
                            >
                              {/* Connection dot */}
                              <span className={`absolute -left-[31px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 transition-all ${
                                active ? 'bg-luxury-purple border-luxury-purple scale-125 ring-4 ring-luxury-purple/20' : 'bg-white border-slate-300 group-hover:border-slate-400'
                              }`} />
                              
                              <div className={`p-2 rounded-2xl border transition-all ${
                                active ? 'bg-luxury-lavender/30 border-luxury-purple/30 text-luxury-purple shadow-sm' : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                              }`}>
                                <div className="flex justify-between items-center text-[10px] font-extrabold uppercase">
                                  <span className="flex items-center gap-1">
                                    <span>{emoji}</span>
                                    <span>{varKey} Mode</span>
                                  </span>
                                  <span className={`font-black ${diff >= 0 ? 'text-green-500' : 'text-orange-500'}`}>
                                    {variant.score}% Match ({diffText})
                                  </span>
                                </div>
                                <span className="text-[8px] font-bold text-slate-400 block mt-0.5">
                                  {getVariationSwaps(varKey)}
                                </span>
                                <p className="text-[9px] text-slate-400 mt-1 leading-normal italic">
                                  "{variant.desc}"
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2.5 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => {
                        setSelectedOutfitForSim(outfit);
                        setSimDrawerOpen(true);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-luxury-lavender/50 text-luxury-purple font-extrabold text-[11px] hover:bg-luxury-purple hover:text-white transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Simulate Lighting</span>
                    </button>
                    <button
                      onClick={() => alert("Outfit configuration saved in Mirror Memory!")}
                      className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-luxury-purple transition-all"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            });
          })()}
        </div>

        {/* Side Lighting Simulation Panel */}
        <div className="hidden md:block sticky top-28 bg-white rounded-4xl border border-luxury-purple/5 p-5 shadow-luxury">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-luxury-text uppercase tracking-wider flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-luxury-purple" />
              <span>Lighting Simulation Engine</span>
            </span>
            <span className="text-[10px] font-bold text-slate-400">SIDE-BY-SIDE MATCH</span>
          </div>

          {selectedOutfitForSim ? (
            <div className="mt-4 space-y-4">
              
              {/* Simulation display screen */}
              <div className="relative h-80 rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 flex justify-center items-center">
                <div className="absolute inset-0 w-full h-full">
                  <img 
                    src={selectedOutfitForSim.image_url} 
                    alt="Simulation Screen" 
                    className={`w-full h-full object-cover transition-all duration-500 ${getLightingFilterClass(selectedLighting)}`}
                  />
                  {selectedLighting === 'Sunlight' && (
                    <div className="absolute inset-0 bg-yellow-500/10 mix-blend-overlay pointer-events-none" />
                  )}
                  {selectedLighting === 'Night' && (
                    <div className="absolute inset-0 bg-indigo-950/20 mix-blend-multiply pointer-events-none" />
                  )}
                </div>

                {/* Subtitle indicators */}
                <div className="absolute bottom-4 left-4 right-4 z-20 flex justify-between items-center">
                  <div className="bg-black/75 backdrop-blur-md text-white rounded-full px-3 py-1.5 text-[10px] font-bold flex items-center gap-1.5">
                    {selectedLighting === 'Indoor' && <Home className="w-3 h-3 text-green-400" />}
                    {selectedLighting === 'Sunlight' && <Sun className="w-3 h-3 text-yellow-400" />}
                    {selectedLighting === 'Night' && <Moon className="w-3 h-3 text-blue-400" />}
                    <span>{selectedLighting} Calibration</span>
                  </div>
                  <span className="bg-white/95 backdrop-blur-sm text-luxury-text px-2 py-1 rounded-full text-[9px] font-black">
                    HARMONY: {selectedLighting === 'Indoor' ? '92%' : selectedLighting === 'Sunlight' ? '88%' : '90%'}
                  </span>
                </div>
              </div>

              {/* Simulation Selectors */}
              <div className="flex gap-2">
                {['Indoor', 'Sunlight', 'Night'].map((light) => {
                  const active = selectedLighting === light;
                  return (
                    <button
                      key={light}
                      onClick={() => setSelectedLighting(light)}
                      className={`flex-1 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 ${
                        active
                          ? 'bg-luxury-purple text-white border-luxury-purple shadow-purple-glow-effect'
                          : 'bg-slate-50 text-luxury-text/70 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {light === 'Indoor' && <Home className="w-3.5 h-3.5" />}
                      {light === 'Sunlight' && <Sun className="w-3.5 h-3.5" />}
                      {light === 'Night' && <Moon className="w-3.5 h-3.5" />}
                      <span>{light}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Variation Info in Simulator */}
              {(() => {
                const simVarKey = activeVariations[selectedOutfitForSim.id] || 'base';
                let simName = selectedOutfitForSim.name;
                let simScore = selectedOutfitForSim.match_score;
                let simDesc = selectedOutfitForSim.why_it_suits;
                if (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]) {
                  const v = selectedOutfitForSim.variations[simVarKey];
                  simName = v.name;
                  simScore = v.score;
                  simDesc = v.desc;
                }
                
                // Get components for preview
                const activeTop = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.top) || selectedOutfitForSim.components.top;
                const activeBottom = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.bottom) || selectedOutfitForSim.components.bottom;
                const activeOuterwear = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.outerwear) || selectedOutfitForSim.components.outerwear;
                const activeShoes = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.shoes) || selectedOutfitForSim.components.shoes;
                const activeAccessory = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.accessory) || selectedOutfitForSim.components.accessory;

                return (
                  <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-3xl space-y-2 mt-3">
                    <div className="flex justify-between items-center border-b border-slate-200/55 pb-1.5">
                      <span className="text-[10px] font-black uppercase text-luxury-purple tracking-wide flex items-center gap-1">
                        <GitBranch className="w-3 h-3" />
                        <span>{simVarKey === 'base' ? 'Original Fit' : `${simVarKey} Silhouette`}</span>
                      </span>
                      <span className="text-[10px] font-black text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full">
                        {simScore}% Match
                      </span>
                    </div>
                    <h4 className="font-serif font-black text-xs text-luxury-text leading-tight">{simName}</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">"{simDesc}"</p>
                    <div className="text-[9px] font-bold text-slate-400 mt-1 flex flex-col gap-0.5 pt-1 border-t border-slate-200/30">
                      <div>Top: <span className="text-slate-600">{activeTop}</span></div>
                      <div>Bottom: <span className="text-slate-600">{activeBottom}</span></div>
                      {activeOuterwear && activeOuterwear !== 'None' && <div>Layer: <span className="text-slate-600">{activeOuterwear}</span></div>}
                      <div>Shoes: <span className="text-slate-600">{activeShoes}</span></div>
                      <div>Accessory: <span className="text-slate-600">{activeAccessory}</span></div>
                    </div>
                  </div>
                );
              })()}

            </div>
          ) : (
            <div className="py-20 text-center text-xs text-slate-400 font-bold">
              Choose an outfit to open simulator.
            </div>
          )}
        </div>

      </div>

      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-24 right-6 z-50 p-4 rounded-full bg-gradient-to-tr from-luxury-purple to-pink-500 text-white shadow-purple-glow-effect hover:scale-105 transition-all flex items-center gap-2 pointer-events-auto"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="text-xs font-black uppercase tracking-wider hidden sm:inline">Stylist Chat</span>
      </button>

      {/* Conversational Stylist Chat Drawer */}
      <AnimatePresence>
        {chatOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-luxury-purple/10 text-luxury-purple flex items-center justify-center font-bold text-xs border border-luxury-purple/20">
                    💅
                  </div>
                  <div>
                    <h3 className="font-serif font-black text-sm text-luxury-text">{stylistPersonality} Stylist</h3>
                    <span className="text-[9px] font-bold text-green-500 uppercase tracking-widest block">Active Coach</span>
                  </div>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 px-3 py-1 bg-slate-100 rounded-full"
                >
                  Close
                </button>
              </div>

              {/* Message History */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-luxury-bg/30">
                {chatHistory.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`p-3.5 rounded-2xl max-w-[80%] text-xs leading-relaxed ${
                        msg.sender === 'user' 
                          ? 'bg-luxury-purple text-white rounded-tr-none' 
                          : 'bg-white text-luxury-text rounded-tl-none border border-slate-200'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="p-3 bg-white text-slate-400 rounded-2xl rounded-tl-none border border-slate-200 flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75" />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150" />
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  placeholder="Ask me: What should I wear today?..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-luxury-text focus:outline-none"
                  disabled={chatLoading}
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatMessage.trim()}
                  className="p-3 rounded-2xl bg-luxury-purple text-white shadow-purple-glow-effect hover:opacity-90 flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Simulation Drawer for Mobile */}
      <AnimatePresence>
        {simDrawerOpen && selectedOutfitForSim && (
          <div className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-sm flex items-end">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white rounded-t-4xl w-full border-t border-slate-200 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-luxury-purple" />
                  <span className="text-xs font-extrabold text-luxury-text uppercase tracking-wider">Lighting Engine</span>
                </div>
                <button
                  onClick={() => setSimDrawerOpen(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 px-3 py-1 bg-slate-100 rounded-full"
                >
                  Close
                </button>
              </div>

              <div className="relative h-64 rounded-3xl overflow-hidden bg-slate-900 border border-slate-200">
                <img 
                  src={selectedOutfitForSim.image_url} 
                  alt="Sim" 
                  className={`w-full h-full object-cover transition-all duration-500 ${getLightingFilterClass(selectedLighting)}`}
                />
                <div className="absolute bottom-4 left-4 z-20 bg-black/70 backdrop-blur-md text-white rounded-full px-3 py-1 text-[9px] font-bold">
                  {selectedLighting} Calibrated
                </div>
              </div>

              <div className="flex gap-2">
                {['Indoor', 'Sunlight', 'Night'].map((light) => {
                  const active = selectedLighting === light;
                  return (
                    <button
                      key={light}
                      onClick={() => setSelectedLighting(light)}
                      className={`flex-grow py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        active ? 'bg-luxury-purple text-white border-luxury-purple' : 'bg-slate-50 text-luxury-text/70'
                      }`}
                    >
                      <span>{light}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Variation Info in Mobile Simulator */}
              {(() => {
                const simVarKey = activeVariations[selectedOutfitForSim.id] || 'base';
                let simName = selectedOutfitForSim.name;
                let simScore = selectedOutfitForSim.match_score;
                let simDesc = selectedOutfitForSim.why_it_suits;
                if (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]) {
                  const v = selectedOutfitForSim.variations[simVarKey];
                  simName = v.name;
                  simScore = v.score;
                  simDesc = v.desc;
                }
                
                const activeTop = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.top) || selectedOutfitForSim.components.top;
                const activeBottom = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.bottom) || selectedOutfitForSim.components.bottom;
                const activeOuterwear = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.outerwear) || selectedOutfitForSim.components.outerwear;
                const activeShoes = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.shoes) || selectedOutfitForSim.components.shoes;
                const activeAccessory = (simVarKey !== 'base' && selectedOutfitForSim.variations?.[simVarKey]?.accessory) || selectedOutfitForSim.components.accessory;

                return (
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-1.5 mt-2">
                    <div className="flex justify-between items-center border-b border-slate-200/50 pb-1">
                      <span className="text-[9px] font-black uppercase text-luxury-purple tracking-wide flex items-center gap-1">
                        <GitBranch className="w-2.5 h-2.5" />
                        <span>{simVarKey === 'base' ? 'Original Fit' : `${simVarKey} Mode`}</span>
                      </span>
                      <span className="text-[9px] font-black text-slate-500 bg-slate-200/50 px-1.5 py-0.5 rounded-full">
                        {simScore}% Match
                      </span>
                    </div>
                    <h4 className="font-serif font-black text-[11px] text-luxury-text leading-tight">{simName}</h4>
                    <p className="text-[9px] text-slate-500 leading-relaxed font-medium">"{simDesc}"</p>
                    <div className="text-[9px] font-bold text-slate-400 mt-1 flex flex-col gap-0.5 pt-1 border-t border-slate-200/30">
                      <div>Top: <span className="text-slate-600">{activeTop}</span></div>
                      <div>Bottom: <span className="text-slate-600">{activeBottom}</span></div>
                      {activeOuterwear && activeOuterwear !== 'None' && <div>Layer: <span className="text-slate-600">{activeOuterwear}</span></div>}
                      <div>Shoes: <span className="text-slate-600">{activeShoes}</span></div>
                      <div>Accessory: <span className="text-slate-600">{activeAccessory}</span></div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
