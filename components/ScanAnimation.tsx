import React, { useEffect, useState } from 'react';

export const ScanAnimation: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6">
      <div className="relative w-48 h-48">
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
        {/* Spinning Ring */}
        <div 
          className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"
        ></div>
        
        {/* Inner Content */}
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-4xl font-bold text-white">{progress}%</span>
          <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">Analyzing</span>
        </div>
      </div>
      <div className="text-slate-300 animate-pulse">
        Scanning installed applications...
      </div>
    </div>
  );
};