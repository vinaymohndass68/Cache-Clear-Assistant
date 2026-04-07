import React from 'react';
import { SystemStats } from '../types';

interface DashboardProps {
  stats: SystemStats;
  onScan: () => void;
  deviceName: string;
  setDeviceName: (name: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, onScan, deviceName, setDeviceName }) => {
  const percentage = Math.round((stats.usedStorage / stats.totalStorage) * 100);

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Storage Card */}
      <div className="bg-cardBg rounded-2xl p-6 shadow-lg border border-slate-700">
        <h2 className="text-xl font-semibold text-white mb-4">Device Status</h2>
        
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary bg-primary/20">
                Storage Used
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-primary">
                {percentage}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-4 mb-4 text-xs flex rounded bg-slate-700">
            <div 
              style={{ width: `${percentage}%` }} 
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-primaryDark to-primary transition-all duration-1000"
            ></div>
          </div>
          <div className="flex justify-between text-slate-400 text-sm">
            <span>{stats.usedStorage} GB Used</span>
            <span>{stats.totalStorage} GB Total</span>
          </div>
        </div>
      </div>

      {/* Junk Estimate */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-cardBg rounded-xl p-4 border border-slate-700 flex flex-col items-center justify-center">
          <span className="text-slate-400 text-xs uppercase tracking-wide">Cache Bloat</span>
          <span className="text-2xl font-bold text-yellow-400 mt-1">High</span>
        </div>
        <div className="bg-cardBg rounded-xl p-4 border border-slate-700 flex flex-col items-center justify-center">
          <span className="text-slate-400 text-xs uppercase tracking-wide">Apps Target</span>
          <span className="text-2xl font-bold text-white mt-1">~5-6</span>
        </div>
      </div>

      {/* Input Device */}
      <div className="space-y-2">
        <label htmlFor="device-model" className="block text-sm font-medium text-slate-300">
          Device Model (Required for specific steps):
        </label>
        <input
          id="device-model"
          type="text"
          value={deviceName}
          onChange={(e) => setDeviceName(e.target.value)}
          placeholder="e.g. Samsung S24, Pixel 8, iPhone 15"
          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
      </div>

      <button
        onClick={onScan}
        disabled={!deviceName.trim()}
        className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transform transition-all hover:scale-[1.02] active:scale-[0.98] ${
            !deviceName.trim() 
            ? 'bg-slate-600 text-slate-400 cursor-not-allowed' 
            : 'bg-primary text-slate-900 hover:bg-emerald-400 hover:shadow-emerald-500/20'
        }`}
      >
        {deviceName.trim() ? 'Find High-Cache Apps' : 'Enter Device to Start'}
      </button>
      
      <p className="text-xs text-center text-slate-500 mt-4">
        This tool uses AI to detect common high-cache apps for your specific device model and guides you through clearing them one by one.
      </p>
    </div>
  );
};