import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Heart, Activity, Droplet, Moon, Eye, ShieldCheck } from 'lucide-react';

export default function Wellness() {
  const { token } = useSelector((state) => state.auth);
  
  const [history, setHistory] = useState([]);
  const [water, setWater] = useState(2000);
  const [sleep, setSleep] = useState(8.0);
  const [stress, setStress] = useState(4);
  const [score, setScore] = useState(75);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/analytics/wellness/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        if (data.length > 0) {
          setWater(data[0].water_intake_ml);
          setSleep(data[0].sleep_hours);
          setStress(data[0].stress_level);
          setScore(data[0].wellness_score);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLog = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/analytics/wellness/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          water_intake_ml: water,
          sleep_hours: sleep,
          stress_level: stress
        })
      });
      if (res.ok) {
        const data = await res.json();
        setScore(data.log.wellness_score);
        fetchHistory();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Wellness Intelligence Hub</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Monitor sleep rhythms, log hydration inputs, and calculate daily health variables.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Wellness Score Card & Inputs */}
        <div className="lg:col-span-1 p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark flex flex-col justify-between">
          <div className="space-y-6">
            <div className="text-center pb-4 border-b border-luxury-purple/10">
              <span className="block text-4xl font-extrabold text-luxury-pink mb-1">{score}%</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Calculated Wellness Score</span>
            </div>

            {/* Inputs */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="flex items-center gap-1"><Droplet className="w-4 h-4 text-blue-500" /> Hydration</span>
                <span>{water} ml</span>
              </div>
              <input
                type="range"
                min="0"
                max="5000"
                step="250"
                value={water}
                onChange={(e) => setWater(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="flex items-center gap-1"><Moon className="w-4 h-4 text-luxury-purple" /> Sleep</span>
                <span>{sleep} hrs</span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="0.5"
                value={sleep}
                onChange={(e) => setSleep(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="flex items-center gap-1"><Activity className="w-4 h-4 text-red-500" /> Stress Level</span>
                <span>Level {stress}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={stress}
                onChange={(e) => setStress(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-white/5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <button
            onClick={handleLog}
            disabled={loading}
            className="w-full mt-6 py-3 rounded-2xl bg-gradient-to-r from-luxury-purple to-luxury-pink text-white font-bold hover:opacity-95 transition-all shadow-neon text-xs uppercase tracking-wider"
          >
            {loading ? "Syncing..." : "Update Daily Log"}
          </button>
        </div>

        {/* History Log Grid */}
        <div className="lg:col-span-2 p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
          <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-luxury-purple animate-float" />
            Wellness Logs Archive
          </h2>

          <div className="space-y-3 overflow-y-auto max-h-[360px] pr-2">
            {history.map((log, idx) => (
              <div key={idx} className="p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 flex justify-between items-center text-sm">
                <div>
                  <span className="font-bold block">{new Date(log.log_date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    💧 {log.water_intake_ml}ml | 😴 {log.sleep_hours}hrs | 🧘 Stress: {log.stress_level}/10
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold block text-luxury-pink">{log.wellness_score}%</span>
                  <span className="text-[9px] uppercase text-slate-400 font-bold">score</span>
                </div>
              </div>
            ))}

            {history.length === 0 && (
              <div className="py-12 text-center text-slate-400">
                No logs recorded yet. Use the dial on the left to add baseline parameters.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
