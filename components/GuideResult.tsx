import React, { useState } from 'react';
import { CleaningSessionData, AppCleaningItem } from '../types';

interface GuideResultProps {
  data: CleaningSessionData;
  onComplete: () => void;
  onBack: () => void;
}

export const GuideResult: React.FC<GuideResultProps> = ({ data, onComplete, onBack }) => {
  const [mode, setMode] = useState<'LIST' | 'WIZARD'>('LIST');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Helper to get icon based on category
  const getIcon = (category: string) => {
    switch (category) {
      case 'social': return '💬';
      case 'video': return '▶️';
      case 'browser': return '🌐';
      case 'music': return '🎵';
      case 'game': return '🎮';
      default: return '📱';
    }
  };

  const handleStartWizard = () => {
    setMode('WIZARD');
    setCurrentIndex(0);
  };

  const handleNext = () => {
    if (currentIndex < data.apps.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const isAndroid = data.device.toLowerCase().includes('android') || data.device.toLowerCase().includes('samsung') || data.device.toLowerCase().includes('pixel');

  // --- VIEW 1: LIST OVERVIEW ---
  if (mode === 'LIST') {
    return (
      <div className="w-full max-w-md mx-auto animate-fade-in-up space-y-6">
        <div className="bg-cardBg rounded-2xl shadow-xl overflow-hidden border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Scan Complete</h2>
              <p className="text-slate-400 text-sm">Found {data.apps.length} high-cache apps on your {data.device}</p>
            </div>
            <div className="h-10 w-10 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {data.apps.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getIcon(app.category)}</span>
                  <div>
                    <h3 className="font-medium text-slate-200">{app.name}</h3>
                    <p className="text-xs text-slate-500">Est. {app.size}</p>
                  </div>
                </div>
                <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
              </div>
            ))}
          </div>

          <button
            onClick={handleStartWizard}
            className="w-full py-4 bg-primary text-slate-900 font-bold rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-900/20"
          >
            Clean One by One
          </button>
          
          <button 
            onClick={onBack}
            className="w-full mt-3 py-2 text-slate-400 text-sm hover:text-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW 2: WIZARD (ONE BY ONE) ---
  const currentApp = data.apps[currentIndex];
  const progress = ((currentIndex) / data.apps.length) * 100;

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in-up">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-400 mb-2 uppercase tracking-wide">
            <span>App {currentIndex + 1} of {data.apps.length}</span>
            <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
                className="h-full bg-primary transition-all duration-500 ease-out"
                style={{ width: `${((currentIndex + 1) / data.apps.length) * 100}%` }}
            ></div>
        </div>
      </div>

      {/* App Card */}
      <div className="bg-cardBg rounded-2xl shadow-2xl border border-slate-700 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-500"></div>
        
        <div className="p-6 pb-4 flex flex-col items-center border-b border-slate-700/50 bg-slate-800/30">
            <div className="h-20 w-20 bg-slate-700 rounded-2xl flex items-center justify-center text-5xl mb-4 shadow-inner">
                {getIcon(currentApp.category)}
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">{currentApp.name}</h2>
            <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                    High Usage
                </span>
                <span className="text-slate-400 text-sm">~{currentApp.size} Cache</span>
            </div>
        </div>

        <div className="p-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">How to Clear:</h3>
            <div className="space-y-4">
                {currentApp.steps.map((step, idx) => (
                    <div key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 h-6 w-6 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold border border-slate-600">
                            {idx + 1}
                        </div>
                        <p className="text-slate-200 text-sm leading-relaxed pt-0.5">{step}</p>
                    </div>
                ))}
            </div>

            {/* Android Deep Link Button (Best Effort) */}
            {isAndroid && currentApp.packageName && (
                 <a 
                    href={`intent:package:${currentApp.packageName}#Intent;scheme=package;end;`}
                    className="mt-6 block w-full py-3 bg-slate-700 hover:bg-slate-600 text-center rounded-lg text-white font-medium transition-colors border border-slate-600"
                 >
                    Try Opening Settings ↗
                 </a>
            )}
        </div>

        <div className="p-4 bg-slate-900/50 border-t border-slate-800 flex gap-3">
            <button
                onClick={() => setMode('LIST')}
                className="px-4 py-3 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
                List
            </button>
            <button
                onClick={handleNext}
                className="flex-1 py-3 bg-primary text-slate-900 font-bold rounded-lg hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2"
            >
                {currentIndex === data.apps.length - 1 ? 'Finish' : 'Next App'}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
            </button>
        </div>
      </div>
      
      <p className="text-center text-xs text-slate-500 mt-6">
         Tap 'Try Opening Settings' if available, otherwise manually follow the steps above.
      </p>
    </div>
  );
};