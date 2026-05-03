import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Phone, MessageCircle, Clock } from 'lucide-react';
import { formatPrice, getWhatsAppLink, getCallLink, VERIFICATION_BADGES, AVAILABILITY_COLORS, CATEGORY_ICONS } from '../../utils/helpers';

const ProviderCard = ({ provider }) => {
  const badge = VERIFICATION_BADGES[provider.verification_level] || VERIFICATION_BADGES[1];
  const availColor = AVAILABILITY_COLORS[provider.availability_status] || 'bg-gray-400';

  return (
    <div className="card hover:shadow-md transition-all duration-200 overflow-hidden group animate-fade-in">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="relative flex-shrink-0">
            {provider.avatar_url ? (
              <img src={`${process.env.REACT_APP_API_URL?.replace('/api','')}${provider.avatar_url}`}
                alt={provider.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-surface-100" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-2xl">
                {CATEGORY_ICONS[provider.category_name] || '👤'}
              </div>
            )}
            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 ${availColor} rounded-full border-2 border-white`} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-surface-900 truncate group-hover:text-brand-500 transition-colors">{provider.name}</h3>
              <span className={badge.color}>{badge.icon} {badge.label}</span>
            </div>
            <p className="text-sm text-brand-500 font-medium">{provider.category_name}</p>
            {provider.location_address && (
              <div className="flex items-center gap-1 text-xs text-surface-800/50 mt-0.5">
                <MapPin size={11} /><span className="truncate">{provider.location_address || provider.service_area}</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-surface-100">
          <div className="flex items-center gap-1">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="text-sm font-semibold text-surface-900">{parseFloat(provider.avg_rating || 0).toFixed(1)}</span>
            <span className="text-xs text-surface-800/40">({provider.total_reviews || 0})</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-surface-800/60">
            <Clock size={12} />
            <span>{provider.experience_years || 0} yrs exp</span>
          </div>
          <div className="ml-auto text-sm font-bold text-surface-900">
            {formatPrice(provider.base_price, provider.price_unit)}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link to={`/provider/${provider.id}`} className="flex-1 btn-primary text-sm py-2 px-3 justify-center">
            View Profile
          </Link>
          <a href={getCallLink(provider.phone)} className="p-2 rounded-xl bg-surface-100 hover:bg-surface-200 transition-colors text-surface-800">
            <Phone size={16} />
          </a>
          <a href={getWhatsAppLink(provider.phone, provider.name)} target="_blank" rel="noreferrer"
            className="p-2 rounded-xl bg-green-50 hover:bg-green-100 transition-colors text-green-600">
            <MessageCircle size={16} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ProviderCard;
