import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Calendar, Droplet, Moon, Heart, Sparkles, CheckSquare, Plus, Activity } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function SkincarePlanner() {
  const { token } = useSelector((state) => state.auth);
  
  const [routines, setRoutines] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Wellness states
  const [water, setWater] = useState(1500);
  const [sleep, setSleep] = useState(7.5);
  const [stress, setStress] = useState(5);
  const [wellnessScore, setWellnessScore] = useState(70);
  const [logHistory, setLogHistory] = useState([]);

  // Custom step input
  const [newStepName, setNewStepName] = useState('');
  const [newStepCategory, setNewStepCategory] = useState('Cleanser');
  const [newStepTime, setNewStepTime] = useState('morning');
  const [newStepInstructions, setNewStepInstructions] = useState('');

  useEffect(() => {
    fetchPlanner();
    fetchWellnessHistory();
  }, [token]);

  const fetchPlanner = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/styling/skincare-planner', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRoutines(data.routines || []);
        setCompletedIds(data.completed_routine_ids || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWellnessHistory = async () => {
    try {
      const res = await fetch('/api/analytics/wellness/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLogHistory(data);
        if (data.length > 0) {
          // Set inputs to today's values if present
          const todayLog = data[0];
          setWater(todayLog.water_intake_ml || 1500);
          setSleep(todayLog.sleep_hours || 7.5);
          setStress(todayLog.stress_level || 5);
          setWellnessScore(todayLog.wellness_score || 70);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoutineCheck = async (routineId) => {
    const isCompleted = completedIds.includes(routineId);
    const updatedIds = isCompleted 
      ? completedIds.filter(id => id !== routineId)
      : [...completedIds, routineId];
    
    setCompletedIds(updatedIds);
    
    try {
      await fetch('/api/styling/skincare-planner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ routine_id: routineId, is_completed: !isCompleted })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddStepSubmit = async (e) => {
    e.preventDefault();
    if (!newStepName) return;
    
    try {
      const res = await fetch('/api/styling/skincare-planner', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          time_of_day: newStepTime,
          step_name: newStepName,
          product_category: newStepCategory,
          instructions: newStepInstructions
        })
      });
      
      if (res.ok) {
        setNewStepName('');
        setNewStepInstructions('');
        fetchPlanner();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleWellnessSubmit = async () => {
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
        setWellnessScore(data.log.wellness_score);
        fetchWellnessHistory();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Quick helper for water increment
  const handleWaterIncrement = (amount) => {
    const updatedWater = Math.min(6000, Math.max(0, water + amount));
    setWater(updatedWater);
    // Auto-save hydration changes
    saveWaterLog(updatedWater);
  };

  const saveWaterLog = async (waterAmount) => {
    try {
      const res = await fetch('/api/analytics/wellness/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          water_intake_ml: waterAmount,
          sleep_hours: sleep,
          stress_level: stress
        })
      });
      if(res.ok) {
        const data = await res.json();
        setWellnessScore(data.log.wellness_score);
        // Refresh history to keep chart updated
        const histRes = await fetch('/api/analytics/wellness/history', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (histRes.ok) setLogHistory(await histRes.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Chart configs
  const chartData = {
    labels: [...logHistory].reverse().map(log => new Date(log.log_date).toLocaleDateString(undefined, { weekday: 'short' })),
    datasets: [
      {
        label: 'Wellness Score',
        data: [...logHistory].reverse().map(log => log.wellness_score),
        borderColor: '#d946ef',
        backgroundColor: 'rgba(217, 70, 239, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Sleep Hours',
        data: [...logHistory].reverse().map(log => log.sleep_hours * 10), // Scale up by 10 for presentation on same axis
        borderColor: '#7d52a8',
        backgroundColor: 'transparent',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: '#94a3b8' } }
    },
    scales: {
      y: { grid: { color: 'rgba(125, 82, 168, 0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] text-luxury-purple">
        <Activity className="w-8 h-8 animate-spin mr-2" />
        <span className="font-bold">Syncing skincare schedule...</span>
      </div>
    );
  }

  const morningSteps = routines.filter(r => r.time_of_day === 'morning');
  const nightSteps = routines.filter(r => r.time_of_day === 'night');

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Smart Skincare & Wellness Planner</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Schedule morning/night routines, track hydration dials, and review consistency indexes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Morning & Night routines checklists */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Morning Routine */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-luxury-purple animate-float" />
              Morning Routine Checklist
            </h2>
            <div className="space-y-3">
              {morningSteps.map((step) => (
                <div 
                  key={step.id}
                  onClick={() => handleRoutineCheck(step.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    completedIds.includes(step.id) 
                      ? 'bg-luxury-purple/5 border-luxury-purple/20 text-slate-400 dark:text-slate-500 line-through' 
                      : 'bg-white/5 dark:bg-black/10 border-luxury-purple/10 hover:border-luxury-pink/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={completedIds.includes(step.id)}
                    onChange={() => {}}
                    className="rounded border-slate-300 text-luxury-purple focus:ring-luxury-purple mt-0.5"
                  />
                  <div>
                    <span className="block text-sm font-bold">{step.step_name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{step.instructions}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Night Routine */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
              <Moon className="w-5 h-5 text-luxury-pink" />
              Night Routine Checklist
            </h2>
            <div className="space-y-3">
              {nightSteps.map((step) => (
                <div 
                  key={step.id}
                  onClick={() => handleRoutineCheck(step.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                    completedIds.includes(step.id) 
                      ? 'bg-luxury-pink/5 border-luxury-pink/20 text-slate-400 dark:text-slate-500 line-through' 
                      : 'bg-white/5 dark:bg-black/10 border-luxury-purple/10 hover:border-luxury-pink/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={completedIds.includes(step.id)}
                    onChange={() => {}}
                    className="rounded border-slate-300 text-luxury-purple focus:ring-luxury-purple mt-0.5"
                  />
                  <div>
                    <span className="block text-sm font-bold">{step.step_name}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">{step.instructions}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add custom routine step */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-luxury-purple" /> Add Custom Routine Step
            </h2>
            <form onSubmit={handleAddStepSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Time of Day</label>
                <select
                  value={newStepTime}
                  onChange={(e) => setNewStepTime(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                >
                  <option value="morning" className="dark:bg-luxury-dark">Morning Routine</option>
                  <option value="night" className="dark:bg-luxury-dark">Night Routine</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Category</label>
                <input
                  type="text"
                  value={newStepCategory}
                  onChange={(e) => setNewStepCategory(e.target.value)}
                  placeholder="Exfoliant, Spot Treatment"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Step Name</label>
                <input
                  type="text"
                  value={newStepName}
                  onChange={(e) => setNewStepName(e.target.value)}
                  placeholder="Apply Tea Tree Spot Gel"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Instructions</label>
                <textarea
                  value={newStepInstructions}
                  onChange={(e) => setNewStepInstructions(e.target.value)}
                  placeholder="Apply 1 drop directly on blemishes after serum."
                  rows="2"
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="md:col-span-2 py-2.5 rounded-xl bg-luxury-purple text-white text-xs font-bold hover:opacity-95 shadow-neon"
              >
                Add Custom Step
              </button>
            </form>
          </div>

        </div>

        {/* Wellness logs sidebar */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Hydration tracker */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark text-center">
            <h2 className="font-bold text-lg mb-2 flex justify-center items-center gap-2">
              <Droplet className="w-5 h-5 text-blue-500" /> Water Intake Tracker
            </h2>
            <p className="text-xs text-slate-500 mb-6">Target: 2500 ml daily</p>
            
            {/* Water dial */}
            <div className="text-3xl font-extrabold text-blue-500 mb-6">{water} ml</div>
            
            <div className="flex justify-center gap-3">
              <button 
                onClick={() => handleWaterIncrement(250)}
                className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 text-blue-500 font-bold rounded-xl text-xs hover:bg-blue-500 hover:text-white transition-all shadow-neon"
              >
                + 250 ml
              </button>
              <button 
                onClick={() => handleWaterIncrement(500)}
                className="px-4 py-2 bg-blue-500/20 border border-blue-500/30 text-blue-500 font-bold rounded-xl text-xs hover:bg-blue-500 hover:text-white transition-all shadow-neon"
              >
                + 500 ml
              </button>
              <button 
                onClick={() => handleWaterIncrement(-250)}
                className="px-3 py-2 bg-slate-200 dark:bg-white/5 text-slate-500 font-bold rounded-xl text-xs"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Sleep & Stress logs */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark space-y-5">
            <h2 className="font-bold text-lg mb-2 flex items-center gap-2">
              <Heart className="w-5 h-5 text-luxury-pink animate-float" /> Wellness Metrics
            </h2>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span>Sleep duration</span>
                <span>{sleep} Hours</span>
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
                <span>Stress index</span>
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

            <div className="pt-2 flex justify-between items-center">
              <div>
                <span className="block text-2xl font-extrabold text-luxury-pink">{wellnessScore}%</span>
                <span className="text-[9px] uppercase font-bold text-slate-400">calculated wellness</span>
              </div>
              <button
                onClick={handleWellnessSubmit}
                className="px-4 py-2 bg-luxury-purple text-white text-xs font-bold rounded-xl hover:opacity-95 shadow-neon"
              >
                Log Metrics
              </button>
            </div>
          </div>

          {/* Chart History */}
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark h-64">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-4">Wellness Tracking Index</h3>
            <div className="h-44 relative">
              {logHistory.length > 1 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Log wellness metrics for multiple days to generate trends.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
