import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess } from '../store';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Sparkles, AlertCircle } from 'lucide-react';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      dispatch(loginSuccess({ token: data.token, user: data.user }));
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-luxury-bg pt-16 flex items-center justify-center luxury-gradient-bg">
      {/* Background Blurs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-luxury-purple/10 rounded-full filter blur-[100px] animate-luxury-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-luxury-pink/10 rounded-full filter blur-[100px] animate-luxury-float"></div>

      <motion.div
        className="w-full max-w-md p-8 rounded-4xl relative z-10 luxury-glass border border-white/60 shadow-luxury"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <div className="inline-flex p-3.5 bg-luxury-purple/10 rounded-full text-luxury-purple mb-4 animate-luxury-float">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-3xl font-serif font-black tracking-tight text-luxury-text">Create Account</h2>
          <p className="text-xs text-slate-500 mt-2">Start your AI personalized glow-up planner</p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-2xl flex items-center gap-2 mb-6">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-3 bg-white border border-luxury-purple/15 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-luxury-pink/60 transition-all text-xs"
                placeholder="bellaglows"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-3 bg-white border border-luxury-purple/15 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-luxury-pink/60 transition-all text-xs"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-12 pr-4 py-3 bg-white border border-luxury-purple/15 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-luxury-pink/60 transition-all text-xs"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-luxury-purple to-luxury-pink text-white font-bold hover:opacity-95 transition-all shadow-pink-glow-effect flex justify-center items-center gap-2 text-xs uppercase tracking-widest"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-luxury-purple hover:underline font-bold">
              Login Here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
