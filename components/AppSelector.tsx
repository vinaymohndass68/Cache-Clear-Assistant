import React, { useState } from 'react';
import { AppCleaningItem } from '../types';

interface AppSelectorProps {
  detectedApps: AppCleaningItem[];
  onConfirmSelection: (selectedApps: AppCleaningItem[]) => void;
  onBack: () => void;
}

export const AppSelector: React.FC<AppSelectorProps> = ({ detectedApps, onConfirmSelection, onBack }) => {
  // Start with empty selection so we don't assume what the user has
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [customAppName, setCustomAppName] = useState('');
  const [localApps, setLocalApps] = useState<AppCleaningItem[]>(detectedApps);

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

  const toggleApp = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleAddCustomApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAppName.trim()) return;

    const newApp: AppCleaningItem = {
      id: `custom-${Date.now()}`,
      name: customAppName.trim(),
      category: 'other',
      size: 'Unknown',
      steps: ['Open Settings', 'Go to Apps', `Find ${customAppName.trim()}`, 'Storage & Cache', 'Clear Cache'],
      packageName: undefined
    };

    setLocalApps(prev => [newApp, ...prev]);
    setSelectedIds(prev => new Set(prev).add(newApp.id));
    setCustomAppName('');
  };

  const handleStart = () => {
    const selectedApps = localApps.filter(app => selectedIds.has(app.id));
    onConfirmSelection(selectedApps);
  };

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in-up flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-cardBg rounded-2xl shadow-xl border border-slate-700 flex flex-col h-full overflow-hidden">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-700 bg-slate-800/50">
            <h2 className="text-xl font-bold text-white mb-1">Check Installed Apps</h2>
            <p className="text-slate-400 text-sm">
                Web apps cannot scan your device directly. Please <strong className="text-white">tap the apps you actually have</strong> from this list of common cache-heavy apps.
            </p>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {localApps.map((app) => {
                const isSelected = selectedIds.has(app.id);
                return (
                    <div 
                        key={app.id} 
                        onClick={() => toggleApp(app.id)}
                        className={`
                            flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all duration-200
                            ${isSelected 
                                ? 'bg-primary/10 border-primary/50 shadow-[0_0_10px_rgba(16,185,129,0.1)]' 
                                : 'bg-slate-800/30 border-slate-700 hover:bg-slate-800'
                            }
                        `}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`
                                h-10 w-10 rounded-lg flex items-center justify-center text-xl transition-colors
                                ${isSelected ? 'bg-primary/20' : 'bg-slate-700'}
                            `}>
                                {getIcon(app.category)}
                            </div>
                            <div>
                                <h3 className={`font-medium ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                                    {app.name}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {isSelected ? 'Ready to clean' : `Est. ${app.size}`}
                                </p>
                            </div>
                        </div>
                        <div className={`
                            w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                            ${isSelected 
                                ? 'bg-primary border-primary text-slate-900' 
                                : 'border-slate-600'
                            }
                        `}>
                            {isSelected && (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-700 bg-slate-800">
             {/* Add Custom App Input */}
            <form onSubmit={handleAddCustomApp} className="flex gap-2 mb-4">
                <input 
                    type="text" 
                    value={customAppName}
                    onChange={(e) => setCustomAppName(e.target.value)}
                    placeholder="Search/Add other app..."
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                />
                <button 
                    type="submit"
                    disabled={!customAppName.trim()}
                    className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                    Add
                </button>
            </form>

            <div className="flex gap-3">
                <button
                    onClick={onBack}
                    className="px-6 py-3 rounded-xl text-slate-400 hover:text-white transition-colors font-medium"
                >
                    Cancel
                </button>
                <button
                    onClick={handleStart}
                    disabled={selectedIds.size === 0}
                    className={`
                        flex-1 py-3 rounded-xl font-bold text-lg shadow-lg transition-all
                        ${selectedIds.size > 0 
                            ? 'bg-primary text-slate-900 hover:bg-emerald-400' 
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        }
                    `}
                >
                    Clean {selectedIds.size} Apps
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};