import React from 'react';

export const JobSkeleton: React.FC = () => {
  return (
    <div className="glassmorphism rounded-2xl p-5 flex flex-col justify-between h-full relative overflow-hidden animate-pulse">
      <div>
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="h-4 w-24 bg-slate-800 rounded"></div>
          <div className="h-4.5 w-14 bg-slate-800/80 rounded-full"></div>
        </div>
        
        {/* Title */}
        <div className="h-5.5 w-11/12 bg-slate-800 rounded mb-2.5"></div>
        <div className="h-5.5 w-8/12 bg-slate-800 rounded mb-4"></div>
        
        {/* Subtitle location */}
        <div className="flex gap-3 mb-5">
          <div className="h-3.5 w-20 bg-slate-800 rounded"></div>
          <div className="h-3.5 w-16 bg-slate-800 rounded"></div>
        </div>
        
        {/* Description snippet */}
        <div className="space-y-2.5 mb-6">
          <div className="h-3 w-full bg-slate-800 rounded"></div>
          <div className="h-3 w-11/12 bg-slate-800 rounded"></div>
          <div className="h-3 w-4/5 bg-slate-800 rounded"></div>
        </div>
      </div>

      <div>
        {/* Badges */}
        <div className="flex gap-1.5 mb-5">
          <div className="h-5 w-12 bg-slate-800 rounded"></div>
          <div className="h-5 w-14 bg-slate-800 rounded"></div>
          <div className="h-5 w-10 bg-slate-800 rounded"></div>
        </div>
        
        {/* Button */}
        <div className="h-9 w-full bg-slate-800 rounded-xl"></div>
      </div>
    </div>
  );
};
