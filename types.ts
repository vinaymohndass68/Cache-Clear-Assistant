export interface SystemStats {
  usedStorage: number;
  totalStorage: number;
  cacheEstimate: number;
}

export interface AppCleaningItem {
  id: string;
  name: string;
  size: string;
  steps: string[];
  packageName?: string; // For Android intent links
  category: 'social' | 'video' | 'browser' | 'music' | 'game' | 'other';
}

export interface CleaningSessionData {
  device: string;
  apps: AppCleaningItem[];
  note: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  APP_SELECTION = 'APP_SELECTION', // User selects valid apps here
  CLEANING_WIZARD = 'CLEANING_WIZARD',   // The one-by-one mode
  COMPLETED = 'COMPLETED'
}