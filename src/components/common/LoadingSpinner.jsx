import React from 'react';

const LoadingSpinner = ({ 
  size = 'medium', 
  fullScreen = false,
  message = 'Chargement...',
  showMessage = true 
}) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-12 h-12 border-4',
    large: 'w-16 h-16 border-4'
  };

  const spinnerSize = sizeClasses[size] || sizeClasses.medium;

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-90 dark:bg-opacity-90 flex flex-col items-center justify-center z-50">
        <div className={`animate-spin rounded-full ${spinnerSize} border-blue-200 border-t-blue-600 dark:border-blue-900 dark:border-t-blue-400`}></div>
        {showMessage && (
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg font-medium">{message}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative">
        <div className={`animate-spin rounded-full ${spinnerSize} border-blue-200 border-t-blue-600 dark:border-blue-900 dark:border-t-blue-400`}></div>
        
        {/* Effet de pulsation supplémentaire */}
        <div className={`absolute inset-0 animate-ping rounded-full ${spinnerSize} border-blue-300 dark:border-blue-700 opacity-20`}></div>
        
        {/* Point central */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
        </div>
      </div>
      
      {showMessage && (
        <>
          <p className="mt-4 text-gray-700 dark:text-gray-300 font-medium">{message}</p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1 animate-pulse">
            Veuillez patienter...
          </p>
        </>
      )}
    </div>
  );
};

export const InlineSpinner = ({ size = 'small', color = 'blue' }) => {
  const sizeClasses = {
    small: 'w-4 h-4 border-2',
    medium: 'w-6 h-6 border-3',
    large: 'w-8 h-8 border-4'
  };

  const colorClasses = {
    blue: 'border-blue-200 border-t-blue-600',
    white: 'border-gray-200 border-t-white',
    gray: 'border-gray-200 border-t-gray-600',
    green: 'border-green-200 border-t-green-600',
    red: 'border-red-200 border-t-red-600'
  };

  return (
    <div className="inline-flex items-center">
      <div className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color]}`}></div>
    </div>
  );
};

export const LoadingOverlay = ({ message = 'Chargement en cours...' }) => (
  <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg">
    <div className="animate-spin rounded-full w-12 h-12 border-4 border-blue-200 border-t-blue-600 dark:border-blue-900 dark:border-t-blue-400"></div>
    <p className="mt-4 text-gray-700 dark:text-gray-300">{message}</p>
  </div>
);

export const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const CardSkeleton = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 animate-pulse">
      <div className="flex space-x-4">
        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
        </div>
      </div>
    </div>
  );

  const ListSkeleton = () => (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-pulse">
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          </div>
        </div>
      ))}
    </div>
  );

  const TableSkeleton = () => (
    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 animate-pulse">
      <div className="bg-gray-50 dark:bg-gray-900 p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
      </div>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
            </div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        ))}
      </div>
    </div>
  );

  switch (type) {
    case 'card':
      return <CardSkeleton />;
    case 'list':
      return <ListSkeleton />;
    case 'table':
      return <TableSkeleton />;
    default:
      return <CardSkeleton />;
  }
};

export default LoadingSpinner;