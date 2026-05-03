import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Phone, MessageCircle, MapPin, Clock, Shield, Heart, ArrowLeft, Calendar, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { providerAPI, bookingAPI, reviewAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate, getWhatsAppLink, getCallLink, VERIFICATION_BADGES, AVAILABILITY_COLORS, CATEGORY_ICONS } from '../../utils/helpers';
import StarRating from '../../components/common/StarRating';
import { ProfileSkeleton } from '../../components/common/Loading';

const ProviderProfilePage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [bookingModal, setBookingModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);
  const [booking, setBooking] = useState({ service_id: '', address: '', booking_date: '', notes: '' });
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await providerAPI.getById(id);
        setProvider(data.provider);
        setServices(data.services || []);
        setReviews(data.reviews || []);
      } catch {
        toast.error('Provider not found');
        navigate('/services');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleFavorite = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await providerAPI.toggleFavorite(id);
      setFavorited(data.favorited);
      toast.success(data.favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch { toast.error('Failed'); }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await bookingAPI.create({ provider_id: id, ...booking });
      toast.success('Booking request sent!');
      setBookingModal(false);
      setBooking({ service_id: '', address: '', booking_date: '', notes: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      const { data } = await reviewAPI.create({ provider_id: id, ...review });
      setReviews(prev => [{ ...data.review, user_name: user.name }, ...prev]);
      toast.success('Review submitted!');
      setReviewModal(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><ProfileSkeleton /></div>;
  if (!provider) return null;

  const badge = VERIFICATION_BADGES[provider.verification_level] || VERIFICATION_BADGES[1];
  const availColor = AVAILABILITY_COLORS[provider.availability_status];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-surface-800/60 hover:text-surface-900 mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to results
      </button>

      {/* Hero card */}
      <div className="card p-6 mb-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="relative flex-shrink-0">
            {provider.avatar_url ? (
              <img src={`${process.env.REACT_APP_API_URL?.replace('/api','')}${provider.avatar_url}`}
                alt={provider.name} className="w-24 h-24 rounded-2xl object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-4xl">
                {CATEGORY_ICONS[provider.category_name] || '👤'}
              </div>
            )}
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${availColor} rounded-full border-2 border-white`} />
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h1 className="text-2xl font-bold text-surface-900">{provider.name}</h1>
                <p className="text-brand-500 font-medium">{provider.category_name}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={badge.color}>{badge.icon} {badge.label}</span>
                <button onClick={handleFavorite} className={`p-2 rounded-xl border transition-all ${favorited ? 'bg-red-50 border-red-200 text-red-500' : 'border-surface-200 text-surface-800/40 hover:text-red-400'}`}>
                  <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-surface-800/60">
              <div className="flex items-center gap-1">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <strong className="text-surface-900">{parseFloat(provider.avg_rating || 0).toFixed(1)}</strong>
                <span>({provider.total_reviews || 0} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={13} />
                <span>{provider.experience_years || 0} years experience</span>
              </div>
              {provider.service_area && (
                <div className="flex items-center gap-1">
                  <MapPin size={13} /><span>{provider.service_area}</span>
                </div>
              )}
              <div className={`flex items-center gap-1.5 capitalize ${
                provider.availability_status === 'available' ? 'text-green-600' : provider.availability_status === 'busy' ? 'text-yellow-600' : 'text-gray-400'
              }`}>
                <span className={`w-2 h-2 rounded-full ${availColor}`} />
                {provider.availability_status}
              </div>
            </div>

            {provider.base_price && (
              <div className="mt-3">
                <span className="text-xl font-bold text-surface-900">{formatPrice(provider.base_price, provider.price_unit)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-surface-100">
          <button onClick={() => user ? setBookingModal(true) : navigate('/login')} className="btn-primary flex-1 sm:flex-none justify-center">
            <Calendar size={16} /> Book Now
          </button>
          <a href={getCallLink(provider.phone)} className="btn-secondary flex items-center gap-2 flex-1 sm:flex-none justify-center">
            <Phone size={16} /> Call
          </a>
          <a href={getWhatsAppLink(provider.phone, provider.name)} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 px-5 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors flex-1 sm:flex-none justify-center text-sm">
            <MessageCircle size={16} /> WhatsApp
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-100 rounded-xl mb-6">
        {['about', 'services', 'reviews'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-800/60 hover:text-surface-900'
            }`}
          >{tab}</button>
        ))}
      </div>

      {/* About */}
      {activeTab === 'about' && (
        <div className="card p-6 space-y-4 animate-fade-in">
          {provider.bio && <p className="text-surface-800/70 leading-relaxed">{provider.bio}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Clock, label: 'Experience', value: `${provider.experience_years || 0} years` },
              { icon: MapPin, label: 'Service Area', value: provider.service_area || 'Not specified' },
              { icon: Star, label: 'Rating', value: `${parseFloat(provider.avg_rating || 0).toFixed(1)} / 5.0` },
              { icon: CheckCircle, label: 'Bookings', value: `${provider.total_bookings || 0} completed` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
                  <Icon size={16} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-xs text-surface-800/50">{label}</p>
                  <p className="text-sm font-semibold text-surface-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Services */}
      {activeTab === 'services' && (
        <div className="space-y-3 animate-fade-in">
          {services.length === 0 ? (
            <div className="card p-8 text-center text-surface-800/50">No services listed yet.</div>
          ) : services.map(svc => (
            <div key={svc.id} className="card p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-surface-900">{svc.service_name}</p>
                {svc.description && <p className="text-sm text-surface-800/50 mt-0.5">{svc.description}</p>}
                {svc.duration_minutes && <p className="text-xs text-surface-800/40 mt-0.5">~{svc.duration_minutes} min</p>}
              </div>
              <div className="text-right">
                <p className="font-bold text-surface-900">{formatPrice(svc.price)}</p>
                <p className="text-xs text-surface-800/40">{svc.price_unit}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reviews */}
      {activeTab === 'reviews' && (
        <div className="animate-fade-in">
          <div className="flex justify-end mb-4">
            <button onClick={() => user ? setReviewModal(true) : navigate('/login')} className="btn-outline text-sm py-2">
              Write a Review
            </button>
          </div>
          {reviews.length === 0 ? (
            <div className="card p-8 text-center text-surface-800/50">No reviews yet. Be the first!</div>
          ) : (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 text-sm font-bold">
                        {r.user_name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-surface-900 text-sm">{r.user_name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <StarRating rating={r.rating} readonly size={14} />
                      <span className="text-xs text-surface-800/40 ml-1">{formatDate(r.created_at)}</span>
                    </div>
                  </div>
                  {r.comment && <p className="text-sm text-surface-800/70 leading-relaxed">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {bookingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <h3 className="text-lg font-bold mb-4">Book {provider.name}</h3>
            <form onSubmit={handleBooking} className="space-y-3">
              {services.length > 0 && (
                <select value={booking.service_id} onChange={e => setBooking(p => ({...p, service_id: e.target.value}))} className="input-field">
                  <option value="">Select a service (optional)</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.service_name} — {formatPrice(s.price)}</option>)}
                </select>
              )}
              <input type="text" value={booking.address} onChange={e => setBooking(p => ({...p, address: e.target.value}))}
                placeholder="Your address" className="input-field" />
              <input type="datetime-local" value={booking.booking_date} onChange={e => setBooking(p => ({...p, booking_date: e.target.value}))}
                className="input-field" />
              <textarea value={booking.notes} onChange={e => setBooking(p => ({...p, notes: e.target.value}))}
                placeholder="Any special notes..." rows={2} className="input-field resize-none" />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setBookingModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <h3 className="text-lg font-bold mb-4">Rate {provider.name}</h3>
            <form onSubmit={handleReview} className="space-y-4">
              <div className="flex justify-center">
                <StarRating rating={review.rating} onRate={r => setReview(p => ({...p, rating: r}))} size={32} />
              </div>
              <textarea value={review.comment} onChange={e => setReview(p => ({...p, comment: e.target.value}))}
                placeholder="Share your experience..." rows={3} className="input-field resize-none" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setReviewModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderProfilePage;
