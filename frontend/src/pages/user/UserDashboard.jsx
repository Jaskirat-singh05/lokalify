import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Heart, User, Clock, Star, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingAPI, userAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, BOOKING_STATUS_COLORS, CATEGORY_ICONS } from '../../utils/helpers';
import { PageLoader } from '../../components/common/Loading';

const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('bookings');

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, fRes] = await Promise.all([bookingAPI.getMy(), userAPI.getFavorites()]);
        setBookings(bRes.data.bookings || []);
        setFavorites(fRes.data.favorites || []);
      } catch { toast.error('Failed to load'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await bookingAPI.updateStatus(id, 'cancelled');
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch { toast.error('Failed to cancel'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center text-brand-600 text-2xl font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Welcome, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-surface-800/50 text-sm">{user?.phone}</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { icon: Calendar, label: 'Total Bookings', value: bookings.length },
          { icon: Clock, label: 'Pending', value: bookings.filter(b => b.status === 'pending').length },
          { icon: Heart, label: 'Favorites', value: favorites.length },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4 text-center">
            <Icon size={20} className="text-brand-500 mx-auto mb-1" />
            <div className="text-xl font-bold text-surface-900">{value}</div>
            <div className="text-xs text-surface-800/50">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-xl mb-6">
        {['bookings', 'favorites'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-800/60'
            }`}>{t}</button>
        ))}
      </div>

      {/* Bookings */}
      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <div className="card p-12 text-center">
              <Calendar size={40} className="text-surface-200 mx-auto mb-3" />
              <p className="font-semibold text-surface-900">No bookings yet</p>
              <p className="text-sm text-surface-800/50 mb-4">Browse services and make your first booking</p>
              <Link to="/services" className="btn-primary text-sm py-2">Browse Services</Link>
            </div>
          ) : bookings.map(b => (
            <div key={b.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-xl">
                    {CATEGORY_ICONS[b.category_name] || '🔧'}
                  </div>
                  <div>
                    <p className="font-semibold text-surface-900">{b.provider_name}</p>
                    <p className="text-sm text-surface-800/50">{b.service_name || b.category_name}</p>
                    {b.booking_date && <p className="text-xs text-surface-800/40 mt-0.5">{formatDate(b.booking_date)}</p>}
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${BOOKING_STATUS_COLORS[b.status] || ''}`}>
                  {b.status?.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-surface-100">
                <a href={`tel:${b.provider_phone}`} className="flex items-center gap-1.5 text-xs text-surface-800/60 hover:text-brand-500 transition-colors">
                  <Phone size={12} /> {b.provider_phone}
                </a>
                {b.status === 'pending' && (
                  <button onClick={() => handleCancel(b.id)} className="ml-auto text-xs text-red-500 hover:text-red-600 font-medium">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Favorites */}
      {tab === 'favorites' && (
        <div className="grid sm:grid-cols-2 gap-3">
          {favorites.length === 0 ? (
            <div className="col-span-2 card p-12 text-center">
              <Heart size={40} className="text-surface-200 mx-auto mb-3" />
              <p className="font-semibold text-surface-900">No favorites yet</p>
              <p className="text-sm text-surface-800/50 mb-4">Save providers you like for quick access</p>
              <Link to="/services" className="btn-primary text-sm py-2">Browse Services</Link>
            </div>
          ) : favorites.map(f => (
            <Link key={f.id} to={`/provider/${f.id}`} className="card p-4 hover:shadow-md transition-all flex items-center gap-3">
              <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-2xl">
                {CATEGORY_ICONS[f.category_name] || '👤'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-surface-900 truncate">{f.name}</p>
                <p className="text-xs text-brand-500">{f.category_name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Star size={11} className="text-amber-400 fill-amber-400" />
                  <span className="text-xs text-surface-800/60">{parseFloat(f.avg_rating || 0).toFixed(1)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
