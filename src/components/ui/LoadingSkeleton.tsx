import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full space-y-3 p-4">
      <div className="h-9 bg-slate-200/60 rounded-lg animate-pulse w-full mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center">
          <div className="h-10 bg-slate-100 rounded-md animate-pulse flex-1" />
          <div className="h-10 bg-slate-100 rounded-md animate-pulse w-28" />
          <div className="h-10 bg-slate-100 rounded-md animate-pulse w-24" />
          <div className="h-10 bg-slate-100 rounded-md animate-pulse w-20" />
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-3.5 bg-slate-200 rounded-sm w-24 animate-pulse" />
            <div className="w-8 h-8 rounded-lg bg-slate-100 animate-pulse" />
          </div>
          <div className="h-7 bg-slate-200 rounded-sm w-32 animate-pulse" />
          <div className="h-3 bg-slate-100 rounded-sm w-20 animate-pulse" />
        </div>
      ))}
    </div>
  );
};

export const DetailSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div className="space-y-2">
          <div className="h-6 bg-slate-200 rounded-md w-48 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded-md w-32 animate-pulse" />
        </div>
        <div className="h-8 bg-slate-100 rounded-md w-28 animate-pulse" />
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-20 bg-slate-100 rounded-lg animate-pulse" />
      </div>
      <div className="space-y-3">
        <div className="h-4 bg-slate-200 rounded-md w-full animate-pulse" />
        <div className="h-4 bg-slate-200 rounded-md w-5/6 animate-pulse" />
        <div className="h-4 bg-slate-200 rounded-md w-4/6 animate-pulse" />
      </div>
    </div>
  );
};
