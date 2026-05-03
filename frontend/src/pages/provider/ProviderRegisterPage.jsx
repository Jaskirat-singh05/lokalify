import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle, Briefcase, MapPin, DollarSign } from 'lucide-react';
import { providerAPI, categoryAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/common/Loading';

const STEPS = ['Basic Info', 'Service Details', 'Pricing'];

const ProviderRegisterPage = () => {
  const { user, loadUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    category_id: '',
    bio: '',
    experience_years: '',
    service_area: '',
    service_area_radius: 10,
    base_price: '',
    price_unit: 'per visit',
  });

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === 'provider') navigate('/provider/dashboard');
  }, [user, navigate]);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!user) { navigate('/login'); return; }
    if (!form.category_id) { toast.error('Select a service category'); return; }

    setLoading(true);
    try {
      await providerAPI.register(form);
      await loadUser();
      toast.success('🎉 Welcome to Lokalify as a provider!');
      navigate('/provider/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-brand-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Briefcase size={24} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-surface-900">Join as Service Provider</h1>
        <p className="text-surface-800/50 text-sm mt-1">Start receiving service requests from customers near you</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${i <= step ? 'text-brand-500' : 'text-surface-800/30'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                i < step ? 'bg-brand-500 border-brand-500 text-white' : i === step ? 'border-brand-500 text-brand-500' : 'border-surface-200'
              }`}>
                {i < step ? <CheckCircle size={14} /> : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-brand-500' : 'bg-surface-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="card p-6 animate-fade-in">
        {/* Step 0: Basic Info */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-surface-900 text-lg mb-4">Choose your service category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => update('category_id', cat.id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    form.category_id === cat.id ? 'border-brand-500 bg-brand-50' : 'border-surface-200 hover:border-brand-200'
                  }`}
                >
                  <div className="text-2xl mb-1">
                    {{'Electrician':'⚡','Plumber':'🔧','Maid':'🏠','Mechanic':'🔨','Salon':'✂️','Driver':'🚗','Carpenter':'🪚','AC Repair':'❄️','Painter':'🖌️','Pest Control':'🐛','Gardener':'🌿','Security Guard':'🛡️'}[cat.name] || '🔧'}
                  </div>
                  <div className="text-xs font-semibold text-surface-900">{cat.name}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-900 mb-1.5">About yourself</label>
              <textarea
                value={form.bio}
                onChange={e => update('bio', e.target.value)}
                placeholder="Tell customers about your skills and experience..."
                rows={3}
                className="input-field resize-none"
              />
            </div>
          </div>
        )}

        {/* Step 1: Service Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-bold text-surface-900 text-lg mb-4">Service Details</h2>
            <div>
              <label className="block text-sm font-medium text-surface-900 mb-1.5">Years of Experience</label>
              <input
                type="number" min={0} max={50}
                value={form.experience_years}
                onChange={e => update('experience_years', e.target.value)}
                placeholder="e.g. 5"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-900 mb-1.5">
                <span className="flex items-center gap-1"><MapPin size={14} /> Service Area</span>
              </label>
              <input
                type="text"
                value={form.service_area}
                onChange={e => update('service_area', e.target.value)}
                placeholder="e.g. Raipur, Chhattisgarh or Sector 4, New Delhi"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-900 mb-1.5">Service Radius (km)</label>
              <input
                type="number" min={1} max={100}
                value={form.service_area_radius}
                onChange={e => update('service_area_radius', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        )}

        {/* Step 2: Pricing */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-bold text-surface-900 text-lg mb-4">Set Your Pricing</h2>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-surface-900 mb-1.5">
                  <span className="flex items-center gap-1"><DollarSign size={14} /> Base Price (₹)</span>
                </label>
                <input
                  type="number" min={0}
                  value={form.base_price}
                  onChange={e => update('base_price', e.target.value)}
                  placeholder="e.g. 500"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-900 mb-1.5">Unit</label>
                <select value={form.price_unit} onChange={e => update('price_unit', e.target.value)} className="input-field">
                  <option>per visit</option>
                  <option>per hour</option>
                  <option>per day</option>
                  <option>per month</option>
                </select>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-brand-50 rounded-xl p-4 border border-brand-100">
              <h3 className="font-semibold text-brand-800 mb-2 text-sm">Your Profile Summary</h3>
              <div className="text-sm text-brand-700 space-y-1">
                <p>Category: <strong>{categories.find(c => c.id === form.category_id)?.name || '-'}</strong></p>
                <p>Experience: <strong>{form.experience_years || 0} years</strong></p>
                <p>Area: <strong>{form.service_area || 'Not set'}</strong></p>
                <p>Price: <strong>₹{form.base_price || 0} {form.price_unit}</strong></p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6 pt-4 border-t border-surface-100">
          {step > 0 && (
            <button type="button" onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1 justify-center">
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 0 && !form.category_id) { toast.error('Please select a category'); return; }
                setStep(s => s + 1);
              }}
              className="btn-primary flex-1 justify-center"
            >
              Continue
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <LoadingSpinner size="sm" /> : '🎉 Complete Registration'}
            </button>
          )}
        </div>
      </div>

      {!user && (
        <p className="text-center text-sm text-surface-800/50 mt-4">
          You'll be asked to sign in before completing registration
        </p>
      )}
    </div>
  );
};

export default ProviderRegisterPage;
