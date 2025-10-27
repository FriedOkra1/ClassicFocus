// Storage keys
export const STORAGE_KEYS = {
  PREFERENCES: 'classicfocus_preferences',
  LOGS: 'classicfocus_logs',
  STREAK: 'classicfocus_streak',
  TIMER_STATE: 'classicfocus_timerState',
  AUTO_OPEN_PIP: 'classicfocus_autoOpenPiP',
} as const;

export const Storage = {
  // Save data
  save: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  },
  
  // Load data
  load: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      return defaultValue;
    }
  },
  
  // Remove data
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  },
  
  // Clear all ClassicFocus data
  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
};
