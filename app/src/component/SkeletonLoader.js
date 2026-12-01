import React from 'react';

export default function SkeletonLoader({ label = 'Synchronizing Ethereum state...' }) {
  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 w-32 skeleton-shimmer rounded" />
          <div className="h-7 w-64 skeleton-shimmer rounded-lg" />
        </div>
        <span className="text-xs text-[#9A9B94] font-medium">{label}</span>
      </div>

      {/* Banner Skeleton */}
      <div className="obs-card p-6 h-32 flex items-center justify-between">
        <div className="space-y-2.5 w-2/3">
          <div className="h-4 w-28 skeleton-shimmer rounded" />
          <div className="h-6 w-3/4 skeleton-shimmer rounded" />
          <div className="h-3 w-1/2 skeleton-shimmer rounded" />
        </div>
        <div className="h-9 w-32 skeleton-shimmer rounded-lg" />
      </div>

      {/* Asymmetric 2-Column Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 obs-window p-6 space-y-4">
          <div className="h-9 w-full skeleton-shimmer rounded-lg" />
          <div className="h-24 w-full skeleton-shimmer rounded-xl" />
          <div className="h-10 w-full skeleton-shimmer rounded-lg" />
        </div>
        <div className="lg:col-span-5 obs-card p-6 space-y-5">
          <div className="h-14 skeleton-shimmer rounded-lg" />
          <div className="h-14 skeleton-shimmer rounded-lg" />
          <div className="h-14 skeleton-shimmer rounded-lg" />
        </div>
      </div>
    </div>
  );
}
