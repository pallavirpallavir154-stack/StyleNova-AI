import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store';
import { Sparkles, LogOut } from 'lucide-react';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 max-w-4xl mx-auto">
      <nav className="luxury-glass rounded-full border border-white/60 px-6 py-3 flex items-center justify-between shadow-luxury bg-white/70 backdrop-blur-md">
        
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <div className="p-2 rounded-full bg-gradient-to-tr from-luxury-purple to-pink-500 text-white shadow-pink-glow-effect">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="font-serif font-black text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-luxury-purple to-pink-500">
            StyleNova <span className="font-sans font-light text-xs italic tracking-widest uppercase">AI</span>
          </span>
        </Link>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-luxury-text">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://localhost:5000${user.profile_picture}`}
                    alt="Profile"
                    className="w-7 h-7 rounded-full border border-luxury-purple/20 object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-luxury-purple/10 text-luxury-purple flex items-center justify-center font-bold text-xs border border-luxury-purple/20">
                    {user?.username?.substring(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline text-xs font-bold">{user?.username}</span>
              </div>
              
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-luxury-text hover:text-luxury-purple font-bold text-xs px-3 py-1.5">
                Login
              </Link>
              <Link to="/register" className="bg-luxury-purple text-white px-4 py-2 rounded-full font-bold text-xs hover:opacity-95 transition-all shadow-purple-glow-effect">
                Register
              </Link>
            </div>
          )}
        </div>

      </nav>
    </div>
  );
}
