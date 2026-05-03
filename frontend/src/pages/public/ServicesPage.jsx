import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { providerAPI, categoryAPI } from '../../utils/api';
import ProviderCard from '../../components/provider/ProviderCard';
import { ProviderCardSkeleton } from '../../components/common/Loading';
import { CATEGORY_ICONS } from '../../utils/helpers';

const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    min_rating: searchParams.get('min_rating') || '',
    max_price: searchParams.get('max_price') || '',
    availability: searchParams.get('availability') || '',
    sort: searchParams.get('sort') || 'rating',
    page: parseInt(searchParams.get('page') || '1'),
  });

  useEffect(() => { categoryAPI.getAll().then(r => setCategories(r.data.categories || [])).catch(() => {}); }, []);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const { data } = await providerAPI.getAll(params);
      setProviders(data.providers || []);
      setPagination(data.pagination || {});
    } catch (err) {
      setProviders([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProviders(); }, [fetchProviders]);

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', min_rating: '', max_price: '', availability: '', sort: 'rating', page: 1 });
    setSearchParams({});
  };

  const hasActiveFilters = filters.category || filters.min_rating || filters.max_price || filters.availability;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Find Service Providers</h1>
        <p className="text-surface-800/50 text-sm mt-1">
          {pagination.total !== undefined ? `${pagination.total} providers found` : 'Browse all providers'}
        </p>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-800/40" />
          <input
            value={filters.search}
            onChange={e => updateFilter('search', e.target.value)}
            placeholder="Search by name or service..."
            className="input-field pl-10 py-2.5"
          />
        </div>
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all ${
            hasActiveFilters ? 'bg-brand-50 border-brand-200 text-brand-600' : 'bg-white border-surface-200 text-surface-800 hover:bg-surface-50'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {hasActiveFilters && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
        </button>
        <select
          value={filters.sort}
          onChange={e => updateFilter('sort', e.target.value)}
          className="input-field py-2.5 w-auto pr-8"
        >
          <option value="rating">Top Rated</option>
          <option value="price">Lowest Price</option>
          <option value="experience">Most Experienced</option>
          <option value="bookings">Most Booked</option>
        </select>
      </div>

      {/* Expanded Filters */}
      {filtersOpen && (
        <div className="card p-4 mb-4 animate-slide-up">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-surface-800/60 mb-1.5">Min Rating</label>
              <select value={filters.min_rating} onChange={e => updateFilter('min_rating', e.target.value)} className="input-field py-2">
                <option value="">Any</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-800/60 mb-1.5">Max Price (₹)</label>
              <select value={filters.max_price} onChange={e => updateFilter('max_price', e.target.value)} className="input-field py-2">
                <option value="">Any</option>
                <option value="200">Under ₹200</option>
                <option value="500">Under ₹500</option>
                <option value="1000">Under ₹1,000</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-800/60 mb-1.5">Availability</label>
              <select value={filters.availability} onChange={e => updateFilter('availability', e.target.value)} className="input-field py-2">
                <option value="">Any</option>
                <option value="available">Available Now</option>
                <option value="busy">Busy</option>
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium py-2">
                <X size={14} /> Clear all
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category chips */}
      <div className="flex gap-2 flex-wrap mb-6 overflow-x-auto pb-1">
        <button
          onClick={() => updateFilter('category', '')}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
            !filters.category ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-surface-800 border-surface-200 hover:border-brand-300'
          }`}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => updateFilter('category', filters.category === cat.name ? '' : cat.name)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
              filters.category === cat.name ? 'bg-brand-500 text-white border-brand-500' : 'bg-white text-surface-800 border-surface-200 hover:border-brand-300'
            }`}
          >
            <span>{CATEGORY_ICONS[cat.name]}</span>{cat.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <ProviderCardSkeleton key={i} />)}
        </div>
      ) : providers.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-bold text-surface-900 mb-2">No providers found</h3>
          <p className="text-surface-800/50 text-sm">Try adjusting your filters or search terms</p>
          <button onClick={clearFilters} className="btn-outline mt-4 text-sm py-2">Clear filters</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            disabled={pagination.page <= 1}
            onClick={() => updateFilter('page', pagination.page - 1)}
            className="p-2 rounded-lg border border-surface-200 hover:bg-surface-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: Math.min(pagination.pages, 5) }).map((_, i) => {
            const p = i + 1;
            return (
              <button key={p} onClick={() => updateFilter('page', p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  pagination.page === p ? 'bg-brand-500 text-white' : 'border border-surface-200 hover:bg-surface-50'
                }`}
              >{p}</button>
            );
          })}
          <button
            disabled={pagination.page >= pagination.pages}
            onClick={() => updateFilter('page', pagination.page + 1)}
            className="p-2 rounded-lg border border-surface-200 hover:bg-surface-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ServicesPage;
