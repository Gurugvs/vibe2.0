import React from 'react';

export const CardSkeleton = () => (
  <div className="rounded-2xl liquid-glass overflow-hidden animate-pulse">
    <div className="aspect-[2/3] w-full bg-white/5" />
    <div className="p-4 space-y-2.5">
      <div className="h-4 w-3/4 bg-white/10 rounded-md" />
      <div className="h-3 w-1/2 bg-white/5 rounded-md" />
      <div className="flex justify-between items-center pt-2">
        <div className="h-3 w-1/4 bg-white/5 rounded-md" />
        <div className="h-3 w-1/4 bg-white/10 rounded-md" />
      </div>
    </div>
  </div>
);

export const BannerSkeleton = () => (
  <div className="w-full h-[65vh] rounded-3xl liquid-glass overflow-hidden animate-pulse relative">
    <div className="absolute inset-0 bg-white/5" />
    <div className="absolute bottom-12 left-12 space-y-4 max-w-lg">
      <div className="h-6 w-1/3 bg-white/15 rounded-md" />
      <div className="h-10 w-full bg-white/10 rounded-lg" />
      <div className="h-4 w-5/6 bg-white/5 rounded-md" />
      <div className="flex gap-3 pt-2">
        <div className="h-10 w-28 bg-white/20 rounded-xl" />
        <div className="h-10 w-28 bg-white/10 rounded-xl" />
      </div>
    </div>
  </div>
);

export default CardSkeleton;
