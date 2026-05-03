export const formatPrice = (price, unit = '') => {
  if (!price) return 'Contact for price';
  return `₹${parseInt(price).toLocaleString('en-IN')}${unit ? ` ${unit}` : ''}`;
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatPhone = (phone) => {
  if (!phone) return '';
  return phone.replace(/(\+91)?(\d{5})(\d{5})/, '+91 $2 $3');
};

export const getWhatsAppLink = (phone, name) => {
  const clean = phone?.replace(/\D/g, '');
  const msg = encodeURIComponent(`Hi ${name || ''}, I found you on Lokalify and would like to book your services.`);
  return `https://wa.me/${clean}?text=${msg}`;
};

export const getCallLink = (phone) => `tel:${phone}`;

export const VERIFICATION_BADGES = {
  1: { label: 'Registered', color: 'badge-registered', icon: '✓' },
  2: { label: 'ID Verified', color: 'badge-verified', icon: '🛡' },
  3: { label: 'Top Rated', color: 'badge-top-rated', icon: '⭐' },
};

export const AVAILABILITY_COLORS = {
  available: 'bg-green-500',
  busy: 'bg-yellow-500',
  offline: 'bg-gray-400',
};

export const BOOKING_STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export const CATEGORY_ICONS = {
  Electrician: '⚡',
  Plumber: '🔧',
  Maid: '🏠',
  Mechanic: '🔨',
  Salon: '✂️',
  Driver: '🚗',
  Carpenter: '🪚',
  'AC Repair': '❄️',
  Painter: '🖌️',
  'Pest Control': '🐛',
  Gardener: '🌿',
  'Security Guard': '🛡️',
};

export const truncate = (str, n) => str?.length > n ? str.slice(0, n) + '...' : str;
