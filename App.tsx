import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { ScanAnimation } from './components/ScanAnimation';
import { GuideResult } from './components/GuideResult';
import { AppSelector } from './components/AppSelector';
import { generateCleaningGuide } from './services/geminiService';
import { AppState, SystemStats, CleaningSessionData, AppCleaningItem } from './types';

// Mock stats for the visualization
const INITIAL_STATS: SystemStats = {
  usedStorage: 112,
  totalStorage: 128,
  cacheEstimate: 3.4
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [deviceName, setDeviceName] = useState<string>('');
  const [sessionData, setSessionData] = useState<CleaningSessionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Try to guess a device name for convenience, or leave empty
  useEffect(() => {
    const userAgent = navigator.userAgent;
    if (userAgent.match(/Android/i)) {
      // Basic detection
      if (userAgent.includes("Samsung")) setDeviceName("Samsung Galaxy");
      else if (userAgent.includes("Pixel")) setDeviceName("Google Pixel");
      else setDeviceName("Android Phone");
    } else if (userAgent.match(/iPhone|iPad|iPod/i)) {
      setDeviceName("iPhone");
    }
  }, []);

  const handleScan = async () => {
    if (!deviceName) return;
    
    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      // 1. Start the visual scan (minimum 3 seconds for effect)
      const minScanTime = new Promise(resolve => setTimeout(resolve, 3000));
      
      // 2. Fetch the guide from Gemini in parallel
      const apiCall = generateCleaningGuide(deviceName);

      // Wait for both
      const [_, resultJson] = await Promise.all([minScanTime, apiCall]);

      if (resultJson) {
        let cleanJson = resultJson;
        // Strip markdown code blocks if present
        if (cleanJson.startsWith('```json')) {
            cleanJson = cleanJson.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanJson.startsWith('```')) {
            cleanJson = cleanJson.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        try {
            const parsedData = JSON.parse(cleanJson);
            setSessionData(parsedData);
            // Move to selection screen instead of direct results
            setAppState(AppState.APP_SELECTION);
        } catch (e) {
            console.error("Failed to parse Gemini response", e);
            setError("AI Response invalid. Please try again.");
            setAppState(AppState.IDLE);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to AI service. Please check your internet connection.");
      setAppState(AppState.IDLE);
    }
  };

  const handleSelectionConfirmed = (selectedApps: AppCleaningItem[]) => {
    if (sessionData) {
      setSessionData({
        ...sessionData,
        apps: selectedApps
      });
      setAppState(AppState.CLEANING_WIZARD);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setSessionData(null);
  };

  const handleComplete = () => {
    setAppState(AppState.COMPLETED);
  };

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col font-sans">
      {/* Header */}
      <header className="py-6 px-6 border-b border-slate-800 bg-darkBg/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primaryDark to-primary flex items-center justify-center shadow-lg shadow-emerald-900/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Cache Cleaner</h1>
            <p className="text-xs text-slate-400">Deep Clean Assistant</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 flex items-center justify-center">
        {appState === AppState.IDLE && (
          <Dashboard 
            stats={INITIAL_STATS} 
            onScan={handleScan} 
            deviceName={deviceName}
            setDeviceName={setDeviceName}
          />
        )}

        {appState === AppState.ANALYZING && (
          <ScanAnimation />
        )}

        {appState === AppState.APP_SELECTION && sessionData && (
          <AppSelector
            detectedApps={sessionData.apps}
            onConfirmSelection={handleSelectionConfirmed}
            onBack={handleReset}
          />
        )}

        {appState === AppState.CLEANING_WIZARD && sessionData && (
          <GuideResult 
            data={sessionData} 
            onComplete={handleComplete} 
            onBack={handleReset}
          />
        )}

        {appState === AppState.COMPLETED && (
             <div className="text-center animate-fade-in-up">
                <div className="h-24 w-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">All Clean!</h2>
                <p className="text-slate-400 mb-8 max-w-xs mx-auto">You've successfully reviewed the apps consuming the most storage.</p>
                <button 
                    onClick={handleReset}
                    className="px-8 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-medium transition-colors"
                >
                    Back to Dashboard
                </button>
             </div>
        )}

        {error && (
            <div className="fixed bottom-6 left-6 right-6 bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg text-sm text-center">
                {error}
            </div>
        )}
      </main>
    </div>
  );
};

export default App;