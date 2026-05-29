import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-gray-200 dark:bg-gray-800 rounded-md ${className}`} />
  );
};

export const PostSkeleton: React.FC = () => {
  return (
    <div className="bg-white/70 border border-gray-150 rounded-2xl p-6 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm mb-4">
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="w-11 h-11 rounded-full" />
        <div className="flex-grow">
          <Skeleton className="w-32 h-4 mb-2" />
          <Skeleton className="w-20 h-3" />
        </div>
      </div>
      <Skeleton className="w-full h-4 mb-2" />
      <Skeleton className="w-3/4 h-4 mb-4" />
      <Skeleton className="w-full h-48 rounded-xl" />
    </div>
  );
};

export const EventSkeleton: React.FC = () => {
  return (
    <div className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
      <Skeleton className="w-full h-48" />
      <div className="p-5">
        <Skeleton className="w-24 h-5 mb-3" />
        <Skeleton className="w-3/4 h-6 mb-2" />
        <Skeleton className="w-full h-4 mb-4" />
        <div className="flex gap-2">
          <Skeleton className="w-1/2 h-9 rounded-lg" />
          <Skeleton className="w-1/2 h-9 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export const QuerySkeleton: React.FC = () => {
  return (
    <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm mb-3">
      <div className="flex justify-between items-start mb-3">
        <Skeleton className="w-24 h-5" />
        <Skeleton className="w-16 h-4" />
      </div>
      <Skeleton className="w-3/4 h-6 mb-3" />
      <Skeleton className="w-full h-12" />
    </div>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="bg-white/70 border border-gray-150 rounded-2xl overflow-hidden dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
      <Skeleton className="w-full h-48" />
      <div className="px-6 pb-6 -mt-16 flex flex-col items-center">
        <Skeleton className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-950 mb-4" />
        <Skeleton className="w-48 h-6 mb-2" />
        <Skeleton className="w-32 h-4 mb-4" />
        <Skeleton className="w-64 h-12 mb-6" />
        <div className="flex gap-4 w-full justify-center">
          <Skeleton className="w-24 h-8 rounded-lg" />
          <Skeleton className="w-24 h-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
};
