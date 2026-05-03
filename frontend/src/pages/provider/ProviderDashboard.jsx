import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Star, TrendingUp, Calendar, Edit, Plus, Trash2, Upload, ToggleLeft, ToggleRight } from 'lucide-react';
import { providerAPI, serviceAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatPrice, BOOKING_STATUS_COLORS, VERIFICATION_BADGES, AVAILABILITY_COLORS } from '../../utils/helpers';
import { PageLoader } from '../../components/common/Loading';
import StarRating from '../../components/common/StarRating';

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [newService, setNewService] = useState({ service_name: '', price: '', price_unit: 'per visit', description: '' });
  const [showAddService, setShowAddService] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const { data: d } = await providerAPI.getMyProfile();
      setData(d);
      setEditForm({
        bio: d.provider.bio || '',
        experience_years: d.provider.experience_years || 0,
        service_area: d.provider.service_area || '',
        base_price: d.provider.base_price || '',
        price_unit: d.provider.price_unit || 'per visit',
        availability_status: d.provider.availability_status || 'available',
      });
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleToggleAvailability = async () => {
    const next = data.provider.availability_status === 'available' ? 'busy' : 'available';
    try {
      await providerAPI.update({ ...editForm, availability_status: next });
      setData(prev => ({ ...prev, provider: { ...prev.provider, availability_status: next } }));
      setEditForm(p => ({ ...p, availability_status: next }));
      toast.success(`Now ${next}`);
    } catch { toast.error('Failed to update'); }
  };

  const handleSaveProfile = async () => {
    try {
      await providerAPI.update(editForm);
      await load();
      setEditMode(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to save'); }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const { data: d } = await serviceAPI.create(newService);
      setData(prev => ({ ...prev, services: [...prev.services, d.service] }));
      setNewService({ service_name: '', price: '', price_unit: 'per visit', description: '' });
      setShowAddService(false);
      toast.success('Service added!');
    } catch { toast.error('Failed to add service'); }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Remove this service?')) return;
    try {
      await serviceAPI.delete(id);
      setData(prev => ({ ...prev, services: prev.services.filter(s => s.id !== id) }));
      toast.success('Service removed');
    } catch { toast.error('Failed'); }
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await providerAPI.uploadDocument(file);
      toast.success('Document uploaded! Pending admin review.');
      await load();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const { bookingAPI } = await import('../../utils/api');
      await bookingAPI.updateStatus(bookingId, status);
      setData(prev => ({
        ...prev,
        bookings: prev.bookings.map(b => b.id === bookingId ? { ...b, status } : b),
      }));
      toast.success(`Booking ${status}`);
    } catch { toast.error('Failed'); }
  };

  if (loading) return <PageLoader />;
  if (!data) return null;

  const { provider, services, bookings } = data;
  const badge = VERIFICATION_BADGES[provider.verification_level] || VERIFICATION_BADGES[1];
  const pendingBookings = bookings.filter(b => b.status === 'pending');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Provider Dashboard</h1>
          <p className="text-surface-800/50 text-sm mt-0.5">Manage your services and bookings</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={badge.color}>{badge.icon} {badge.label}</span>
          <button onClick={handleToggleAvailability} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            provider.availability_status === 'available'
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-yellow-50 text-yellow-700 border-yellow-200'
          }`}>
            {provider.availability_status === 'available' ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
            {provider.availability_status === 'available' ? 'Available' : 'Busy'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Star, label: 'Avg Rating', value: parseFloat(provider.avg_rating || 0).toFixed(1), sub: `${provider.total_reviews || 0} reviews` },
          { icon: Calendar, label: 'Total Bookings', value: provider.total_bookings || 0 },
          { icon: TrendingUp, label: 'Pending', value: pendingBookings.length },
          { icon: Edit, label: 'Services', value: services.length },
        ].map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="card p-4">
            <Icon size={18} className="text-brand-500 mb-2" />
            <div className="text-2xl font-bold text-surface-900">{value}</div>
            <div className="text-xs text-surface-800/50">{label}</div>
            {sub && <div className="text-xs text-surface-800/30">{sub}</div>}
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-xl mb-6 overflow-x-auto">
        {['overview', 'bookings', 'services', 'profile', 'verification'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-shrink-0 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-800/60'
            }`}>{t}
            {t === 'bookings' && pendingBookings.length > 0 && (
              <span className="ml-1.5 w-4 h-4 bg-brand-500 text-white text-xs rounded-full inline-flex items-center justify-center">
                {pendingBookings.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-4 animate-fade-in">
          <div className="card p-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center text-3xl font-bold text-brand-600">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-surface-900">{provider.name}</h3>
                <p className="text-brand-500 text-sm">{provider.category_name}</p>
                <div className="flex items-center gap-1 mt-1">
                  <StarRating rating={Math.round(provider.avg_rating || 0)} readonly size={14} />
                  <span className="text-xs text-surface-800/50">({provider.avg_rating || '0.0'})</span>
                </div>
              </div>
            </div>
            {provider.bio && <p className="text-sm text-surface-800/60 mt-3 leading-relaxed">{provider.bio}</p>}
          </div>
          {pendingBookings.length > 0 && (
            <div className="card p-4 border-l-4 border-l-amber-400">
              <p className="font-semibold text-surface-900 text-sm mb-2">🔔 {pendingBookings.length} pending booking{pendingBookings.length > 1 ? 's' : ''}</p>
              {pendingBookings.slice(0, 3).map(b => (
                <div key={b.id} className="flex items-center justify-between py-2 border-b border-surface-100 last:border-0">
                  <div>
                    <span className="text-sm font-medium text-surface-900">{b.user_name}</span>
                    {b.booking_date && <span className="text-xs text-surface-800/40 ml-2">{formatDate(b.booking_date)}</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleBookingStatus(b.id, 'confirmed')} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-lg font-medium">Accept</button>
                    <button onClick={() => handleBookingStatus(b.id, 'cancelled')} className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-lg font-medium">Decline</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="space-y-3 animate-fade-in">
          {bookings.length === 0 ? (
            <div className="card p-12 text-center text-surface-800/50">No bookings yet</div>
          ) : bookings.map(b => (
            <div key={b.id} className="card p-4">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-semibold text-surface-900">{b.user_name}</p>
                  <p className="text-xs text-surface-800/50">{b.user_phone}</p>
                  {b.service_name && <p className="text-sm text-brand-500 mt-0.5">{b.service_name}</p>}
                  {b.address && <p className="text-xs text-surface-800/40 mt-0.5">📍 {b.address}</p>}
                  {b.booking_date && <p className="text-xs text-surface-800/40">📅 {formatDate(b.booking_date)}</p>}
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${BOOKING_STATUS_COLORS[b.status] || ''}`}>
                  {b.status?.replace('_', ' ')}
                </span>
              </div>
              {b.status === 'pending' && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-surface-100">
                  <button onClick={() => handleBookingStatus(b.id, 'confirmed')} className="flex-1 text-sm bg-green-500 text-white py-1.5 rounded-lg font-medium hover:bg-green-600">Accept</button>
                  <button onClick={() => handleBookingStatus(b.id, 'in_progress')} className="flex-1 text-sm bg-blue-500 text-white py-1.5 rounded-lg font-medium hover:bg-blue-600">Start</button>
                  <button onClick={() => handleBookingStatus(b.id, 'completed')} className="flex-1 text-sm bg-brand-500 text-white py-1.5 rounded-lg font-medium hover:bg-brand-600">Complete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Services Tab */}
      {tab === 'services' && (
        <div className="animate-fade-in">
          <div className="flex justify-end mb-4">
            <button onClick={() => setShowAddService(!showAddService)} className="btn-primary text-sm py-2">
              <Plus size={15} /> Add Service
            </button>
          </div>

          {showAddService && (
            <form onSubmit={handleAddService} className="card p-4 mb-4">
              <h3 className="font-semibold mb-3">New Service</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input value={newService.service_name} onChange={e => setNewService(p => ({...p, service_name: e.target.value}))} placeholder="Service name" required className="input-field" />
                <div className="flex gap-2">
                  <input type="number" value={newService.price} onChange={e => setNewService(p => ({...p, price: e.target.value}))} placeholder="Price ₹" className="input-field flex-1" />
                  <select value={newService.price_unit} onChange={e => setNewService(p => ({...p, price_unit: e.target.value}))} className="input-field w-auto">
                    <option>per visit</option><option>per hour</option><option>per day</option>
                  </select>
                </div>
                <input value={newService.description} onChange={e => setNewService(p => ({...p, description: e.target.value}))} placeholder="Description (optional)" className="input-field sm:col-span-2" />
              </div>
              <div className="flex gap-2 mt-3">
                <button type="button" onClick={() => setShowAddService(false)} className="btn-secondary flex-1 justify-center text-sm py-2">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center text-sm py-2">Add</button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {services.length === 0 ? (
              <div className="card p-8 text-center text-surface-800/50">No services added yet</div>
            ) : services.map(s => (
              <div key={s.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-surface-900">{s.service_name}</p>
                  {s.description && <p className="text-xs text-surface-800/50">{s.description}</p>}
                  <p className="text-sm text-brand-500 font-medium mt-0.5">{formatPrice(s.price, s.price_unit)}</p>
                </div>
                <button onClick={() => handleDeleteService(s.id)} className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="card p-6 animate-fade-in">
          {!editMode ? (
            <>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-surface-900">Profile Info</h3>
                <button onClick={() => setEditMode(true)} className="btn-outline text-sm py-2"><Edit size={14} /> Edit</button>
              </div>
              <dl className="space-y-3 text-sm">
                {[
                  ['Bio', provider.bio || 'Not set'],
                  ['Experience', `${provider.experience_years || 0} years`],
                  ['Service Area', provider.service_area || 'Not set'],
                  ['Base Price', formatPrice(provider.base_price, provider.price_unit)],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-4">
                    <dt className="font-medium text-surface-800/60 w-28 flex-shrink-0">{k}</dt>
                    <dd className="text-surface-900">{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <h3 className="font-bold text-surface-900 mb-4">Edit Profile</h3>
              <div className="space-y-3">
                <textarea value={editForm.bio} onChange={e => setEditForm(p => ({...p, bio: e.target.value}))} placeholder="Bio" rows={3} className="input-field resize-none" />
                <input type="number" value={editForm.experience_years} onChange={e => setEditForm(p => ({...p, experience_years: e.target.value}))} placeholder="Years of experience" className="input-field" />
                <input value={editForm.service_area} onChange={e => setEditForm(p => ({...p, service_area: e.target.value}))} placeholder="Service area" className="input-field" />
                <div className="flex gap-2">
                  <input type="number" value={editForm.base_price} onChange={e => setEditForm(p => ({...p, base_price: e.target.value}))} placeholder="Base price ₹" className="input-field flex-1" />
                  <select value={editForm.price_unit} onChange={e => setEditForm(p => ({...p, price_unit: e.target.value}))} className="input-field w-auto">
                    <option>per visit</option><option>per hour</option><option>per day</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setEditMode(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button onClick={handleSaveProfile} className="btn-primary flex-1 justify-center">Save Changes</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Verification Tab */}
      {tab === 'verification' && (
        <div className="card p-6 animate-fade-in">
          <h3 className="font-bold text-surface-900 mb-4">Identity Verification</h3>
          <div className="space-y-4">
            {[
              { level: 1, label: 'Registered Provider', desc: 'Basic registration — already done!', done: true },
              { level: 2, label: 'Identity Verified', desc: 'Upload your Aadhaar/PAN/Driving License', done: provider.id_verified },
              { level: 3, label: 'Top Rated', desc: 'Avg. 4.5+ stars with 10+ reviews', done: provider.verification_level === 3 },
            ].map(({ level, label, desc, done }) => (
              <div key={level} className={`p-4 rounded-xl border-2 ${done ? 'border-green-200 bg-green-50' : 'border-surface-200'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${done ? 'bg-green-500 text-white' : 'bg-surface-200 text-surface-800/40'}`}>
                    {done ? '✓' : level}
                  </div>
                  <div>
                    <p className="font-semibold text-surface-900 text-sm">{label}</p>
                    <p className="text-xs text-surface-800/50">{desc}</p>
                  </div>
                </div>
              </div>
            ))}

            {!provider.id_verified && (
              <div className="mt-4 pt-4 border-t border-surface-100">
                <p className="text-sm font-medium text-surface-900 mb-2">Upload ID Document</p>
                <p className="text-xs text-surface-800/50 mb-3">
                  Status: <span className={`font-medium ${provider.id_verification_status === 'approved' ? 'text-green-600' : provider.id_verification_status === 'rejected' ? 'text-red-500' : 'text-amber-600'}`}>
                    {provider.id_verification_status || 'Not submitted'}
                  </span>
                </p>
                <label className={`flex items-center gap-2 cursor-pointer btn-outline text-sm py-2 w-fit ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Document'}
                  <input type="file" accept="image/*,.pdf" onChange={handleDocumentUpload} className="hidden" />
                </label>
                <p className="text-xs text-surface-800/40 mt-2">Accepted: JPEG, PNG, PDF. Max 5MB</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;
