import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, MapPin, LogOut, User, LayoutDashboard, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">L</div>
            <span className="font-bold text-xl text-surface-900 tracking-tight">Lokalify</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/services" className={`text-sm font-medium transition-colors ${isActive('/services') ? 'text-brand-500' : 'text-surface-800 hover:text-brand-500'}`}>
              Browse Services
            </Link>
            {!user && (
              <Link to="/provider/register" className={`text-sm font-medium transition-colors ${isActive('/provider/register') ? 'text-brand-500' : 'text-surface-800 hover:text-brand-500'}`}>
                Join as Provider
              </Link>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-surface-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 font-semibold text-sm">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-surface-900 max-w-24 truncate">{user.name}</span>
                </button>

                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lg border border-surface-200 py-2 animate-scale-in">
                    <div className="px-4 py-2 border-b border-surface-100 mb-1">
                      <p className="text-xs text-surface-800/60">Signed in as</p>
                      <p className="text-sm font-semibold text-surface-900 truncate">{user.name}</p>
                    </div>

                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={() => setDropOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-surface-900 hover:bg-surface-50 transition-colors">
                        <Shield size={15} /> Admin Panel
                      </Link>
                    )}
                    {user.role === 'provider' && (
                      <Link to="/provider/dashboard" onClick={() => setDropOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-surface-900 hover:bg-surface-50 transition-colors">
                        <LayoutDashboard size={15} /> Provider Dashboard
                      </Link>
                    )}
                    <Link to="/dashboard" onClick={() => setDropOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-surface-900 hover:bg-surface-50 transition-colors">
                      <User size={15} /> My Dashboard
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors mt-1 border-t border-surface-100">
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-5">
                Sign In
              </Link>
            )}

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-surface-100">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-surface-200 py-3 space-y-1 animate-slide-up">
            <Link to="/services" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-surface-900 rounded-lg hover:bg-surface-100">
              Browse Services
            </Link>
            {!user && (
              <Link to="/provider/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-surface-900 rounded-lg hover:bg-surface-100">
                Join as Provider
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
