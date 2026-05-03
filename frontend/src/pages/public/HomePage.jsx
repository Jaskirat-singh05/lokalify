import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Star, Shield, Zap, ChevronRight, MapPin, Users, Briefcase } from 'lucide-react';
import { categoryAPI } from '../../utils/api';
import { CATEGORY_ICONS } from '../../utils/helpers';

const STATS = [
  { icon: Users, label: 'Verified Providers', value: '5,000+' },
  { icon: Briefcase, label: 'Services Completed', value: '50,000+' },
  { icon: Star, label: 'Avg. Rating', value: '4.8/5' },
  { icon: MapPin, label: 'Cities Covered', value: '25+' },
];

const FEATURES = [
  { icon: Shield, title: 'Verified Providers', desc: 'All service providers go through document verification and background checks.' },
  { icon: Star, title: 'Rated & Reviewed', desc: 'Real reviews from real customers help you choose the best provider.' },
  { icon: Zap, title: 'Instant Contact', desc: 'Call or WhatsApp providers directly — no middlemen, no delays.' },
];

const HomePage = () => {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    categoryAPI.getAll()
      .then(r => {
        setCategories(r.data.categories?.slice(0, 12) || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch categories:', err);
        setLoading(false);
      });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/services?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 text-white overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-brand-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-500/20 text-brand-300 text-sm rounded-full mb-6 border border-brand-500/30">
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
              Trusted by 50,000+ customers
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6 tracking-tight">
              Find Trusted<br />
              <span className="text-brand-400">Local Services</span><br />
              Near You
            </h1>
            <p className="text-lg text-white/60 mb-8 leading-relaxed">
              Electricians, plumbers, maids, mechanics, salon workers and more — verified, rated, ready to help.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex gap-2 max-w-lg">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search electrician, plumber..."
                  className="w-full pl-11 pr-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                />
              </div>
              <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-white px-6 py-3.5 rounded-xl font-semibold transition-colors whitespace-nowrap">
                Search
              </button>
            </form>

            <p className="text-sm text-white/30 mt-3">
              Popular: <Link to="/services?category=Electrician" className="text-white/50 hover:text-white transition-colors">Electrician</Link>,{' '}
              <Link to="/services?category=Plumber" className="text-white/50 hover:text-white">Plumber</Link>,{' '}
              <Link to="/services?category=Maid" className="text-white/50 hover:text-white">Maid</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ icon: Icon, label, value }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-bold text-surface-900">{value}</div>
                <div className="text-sm text-surface-800/50 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-surface-900">Browse by Service</h2>
            <p className="text-surface-800/50 text-sm mt-1">Choose from {categories.length}+ service categories</p>
          </div>
          <Link to="/services" className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-600 font-medium transition-colors">
            View all <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/services?category=${cat.name}`}
              className="card p-4 text-center hover:shadow-md hover:border-brand-200 hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="text-3xl mb-2">{CATEGORY_ICONS[cat.name] || '🔧'}</div>
              <p className="text-xs font-semibold text-surface-900 group-hover:text-brand-500 transition-colors leading-tight">{cat.name}</p>
              {cat.provider_count > 0 && (
                <p className="text-xs text-surface-800/40 mt-0.5">{cat.provider_count} providers</p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface-50 border-y border-surface-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-surface-900">Why Choose Lokalify?</h2>
            <p className="text-surface-800/50 mt-2">We make finding local services safe and easy</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6 text-center">
                <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} className="text-brand-500" />
                </div>
                <h3 className="font-bold text-surface-900 mb-2">{title}</h3>
                <p className="text-sm text-surface-800/60 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Join as Provider */}
      <section className="bg-brand-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl font-bold mb-3">Are You a Service Provider?</h2>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">Join thousands of professionals who grow their business with Lokalify. Register for free and start receiving bookings.</p>
          <Link to="/provider/register" className="inline-flex items-center gap-2 bg-white text-brand-500 font-bold px-8 py-3.5 rounded-xl hover:bg-brand-50 transition-colors">
            Register as Provider <ChevronRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
