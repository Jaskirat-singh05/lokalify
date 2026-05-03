import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} border-2 border-surface-200 border-t-brand-500 rounded-full animate-spin ${className}`} />
  );
};

export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-64">
    <LoadingSpinner size="lg" />
  </div>
);

export const ProviderCardSkeleton = () => (
  <div className="card p-5 space-y-4">
    <div className="flex gap-3">
      <div className="skeleton w-14 h-14 rounded-2xl" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
    <div className="skeleton h-3 w-full rounded" />
    <div className="flex gap-2">
      <div className="skeleton h-9 flex-1 rounded-xl" />
      <div className="skeleton h-9 w-9 rounded-xl" />
      <div className="skeleton h-9 w-9 rounded-xl" />
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="card p-6">
      <div className="flex gap-4">
        <div className="skeleton w-24 h-24 rounded-2xl" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-6 w-48 rounded" />
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-4 w-40 rounded" />
        </div>
      </div>
    </div>
  </div>
);

export default LoadingSpinner;
