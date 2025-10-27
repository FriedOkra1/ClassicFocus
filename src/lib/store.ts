import { create } from 'zustand';
import { Preferences, SessionLog, Streak, TimerState, WeeklySummary } from '../types';
import { Storage, STORAGE_KEYS } from './localStorage';

// Default values
const DEFAULT_PREFERENCES: Preferences = {
  workDuration: 1500,        // 25 minutes
  shortBreakDuration: 300,   // 5 minutes
  longBreakDuration: 900,    // 15 minutes
  autoStart: true,
  autoSwitch: true,
  soundEnabled: true,
  soundType: 'beep',
  fontSize: 'large',
};

const DEFAULT_STREAK: Streak = {
  current: 0,
  max: 0,
  lastDate: '',
};

const EMPTY_LOGS: SessionLog[] = [];

function getInitialTimerState(prefs: Preferences): TimerState {
  return {
    remainingSeconds: prefs.workDuration,
    timerType: 'focus',
    isRunning: false,
    sessionsCompletedToday: 0,
    sessionsInCycle: 1,
  };
}

// Helper functions
function getTodayDateString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

function getYesterdayDateString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

function getDurationForType(type: string, prefs: Preferences): number {
  switch (type) {
    case 'focus':
      return prefs.workDuration;
    case 'shortBreak':
      return prefs.shortBreakDuration;
    case 'longBreak':
      return prefs.longBreakDuration;
    default:
      return prefs.workDuration;
  }
}

function determineNextType(currentState: TimerState): 'focus' | 'shortBreak' | 'longBreak' {
  const { timerType, sessionsInCycle } = currentState;
  
  if (timerType === 'focus') {
    return sessionsInCycle === 4 ? 'longBreak' : 'shortBreak';
  } else {
    return 'focus';
  }
}

// Timer interval reference
let intervalRef: ReturnType<typeof setInterval> | null = null;

interface TimerStore {
  // State
  timerState: TimerState;
  preferences: Preferences;
  logs: SessionLog[];
  streak: Streak;
  
  // UI State
  showSettings: boolean;
  showLogs: boolean;
  showAbout: boolean;
  
  // PiP State
  autoOpenPiP: boolean;
  
  // Actions - Timer
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  resetSession: () => void;
  resetEntireCycle: () => void;
  tickTimer: () => void;
  
  // Actions - Preferences
  updatePreferences: (prefs: Partial<Preferences>) => void;
  
  // Actions - Logging
  logSession: () => void;
  getWeeklySummary: () => WeeklySummary;
  
  // Actions - Streak
  updateStreak: () => void;
  
  // Actions - UI
  setShowSettings: (show: boolean) => void;
  setShowLogs: (show: boolean) => void;
  setShowAbout: (show: boolean) => void;
  
  // Actions - PiP
  setAutoOpenPiP: (autoOpen: boolean) => void;
  
  // Getters
  getFontSize: () => 'small' | 'medium' | 'large';
  
  // Load/Save
  loadFromStorage: () => void;
  saveToStorage: () => void;
}

export const useTimerStore = create<TimerStore>((set, get) => ({
  // Initial state
  timerState: getInitialTimerState(DEFAULT_PREFERENCES),
  preferences: DEFAULT_PREFERENCES,
  logs: EMPTY_LOGS,
  streak: DEFAULT_STREAK,
  showSettings: false,
  showLogs: false,
  showAbout: false,
  autoOpenPiP: true,
  
  // Timer actions
  startTimer: () => {
    const state = get();
    set({ timerState: { ...state.timerState, isRunning: true } });
    
    // Clear any existing interval
    if (intervalRef) {
      clearInterval(intervalRef);
    }
    
    // Start new interval
    intervalRef = setInterval(() => {
      get().tickTimer();
    }, 1000);
  },
  
  pauseTimer: () => {
    const state = get();
    set({ timerState: { ...state.timerState, isRunning: false } });
    
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRef = null;
    }
  },
  
  resetTimer: () => {
    const state = get();
    const newState = {
      ...state.timerState,
      remainingSeconds: getDurationForType(state.timerState.timerType, state.preferences),
      isRunning: false,
    };
    
    set({ timerState: newState });
    
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRef = null;
    }
  },
  
  resetSession: () => {
    const state = get();
    const newState = {
      ...state.timerState,
      remainingSeconds: getDurationForType(state.timerState.timerType, state.preferences),
      isRunning: false,
    };
    
    set({ timerState: newState });
    
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRef = null;
    }
  },
  
  resetEntireCycle: () => {
    const state = get();
    const newState = {
      remainingSeconds: state.preferences.workDuration,
      timerType: 'focus' as const,
      isRunning: false,
      sessionsCompletedToday: state.timerState.sessionsCompletedToday,
      sessionsInCycle: 1,
    };
    
    set({ timerState: newState });
    
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRef = null;
    }
  },
  
  tickTimer: () => {
    const state = get();
    const { remainingSeconds, timerType } = state.timerState;
    
    if (remainingSeconds <= 1) {
      // Timer completed
      if (intervalRef) {
        clearInterval(intervalRef);
        intervalRef = null;
      }
      
      // Play sound if enabled
      if (state.preferences.soundEnabled && state.preferences.soundType !== 'off') {
        // Create a simple beep using Web Audio API
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (state.preferences.soundType === 'beep') {
          oscillator.frequency.value = 440;
          oscillator.type = 'sine';
        } else {
          oscillator.frequency.value = 523;
          oscillator.type = 'triangle';
        }
        
        gainNode.gain.value = 0.3;
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.2);
      }
      
      // Log session if focus completed
      if (timerType === 'focus') {
        get().logSession();
        get().updateStreak();
      }
      
      // Auto-switch if enabled
      if (state.preferences.autoSwitch) {
        const nextType = determineNextType(state.timerState);
        const nextDuration = getDurationForType(nextType, state.preferences);
        const nextSessionsInCycle = nextType === 'focus' 
          ? (state.timerState.sessionsInCycle === 4 ? 1 : state.timerState.sessionsInCycle + 1)
          : state.timerState.sessionsInCycle;
        
        set({
          timerState: {
            ...state.timerState,
            timerType: nextType,
            remainingSeconds: nextDuration,
            isRunning: state.preferences.autoStart,
            sessionsInCycle: nextSessionsInCycle,
          },
        });
        
        if (state.preferences.autoStart) {
          get().startTimer();
        }
      } else {
        set({ timerState: { ...state.timerState, isRunning: false } });
      }
    } else {
      // Continue counting
      set({
        timerState: {
          ...state.timerState,
          remainingSeconds: remainingSeconds - 1,
        },
      });
    }
  },
  
  // Preferences
  updatePreferences: (prefs: Partial<Preferences>) => {
    set(state => ({
      preferences: { ...state.preferences, ...prefs },
    }));
  },
  
  // Logging
  logSession: () => {
    const today = getTodayDateString();
    const state = get();
    let todayLog = state.logs.find(log => log.date === today);
    
    if (!todayLog) {
      todayLog = { date: today, sessions: 0, focusMinutes: 0 };
      state.logs.push(todayLog);
    }
    
    todayLog.sessions += 1;
    todayLog.focusMinutes += state.preferences.workDuration / 60;
    
    set({
      logs: [...state.logs],
      timerState: {
        ...state.timerState,
        sessionsCompletedToday: todayLog.sessions,
      },
    });
  },
  
  getWeeklySummary: () => {
    const state = get();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoString = sevenDaysAgo.toISOString().split('T')[0];
    
    const recentLogs = state.logs.filter(log => log.date >= sevenDaysAgoString);
    
    const totalSessions = recentLogs.reduce((sum, log) => sum + log.sessions, 0);
    const totalMinutes = recentLogs.reduce((sum, log) => sum + log.focusMinutes, 0);
    
    return {
      totalSessions,
      totalMinutes,
      dailyData: recentLogs,
      streak: state.streak,
    };
  },
  
  // Streak
  updateStreak: () => {
    const today = getTodayDateString();
    const state = get();
    const todayLog = state.logs.find(log => log.date === today);
    
    if (!todayLog || todayLog.sessions === 0) {
      return;
    }
    
    const yesterday = getYesterdayDateString();
    
    if (state.streak.lastDate === today) {
      return;
    }
    
    if (state.streak.lastDate === yesterday) {
      const newCurrent = state.streak.current + 1;
      const newMax = Math.max(newCurrent, state.streak.max);
      
      set({
        streak: {
          current: newCurrent,
          max: newMax,
          lastDate: today,
        },
      });
    } else {
      const newMax = Math.max(state.streak.current, state.streak.max);
      
      set({
        streak: {
          current: 1,
          max: newMax,
          lastDate: today,
        },
      });
    }
  },
  
  // UI actions
  setShowSettings: (show: boolean) => set({ showSettings: show }),
  setShowLogs: (show: boolean) => set({ showLogs: show }),
  setShowAbout: (show: boolean) => set({ showAbout: show }),
  
  // PiP actions
  setAutoOpenPiP: (autoOpen: boolean) => set({ autoOpenPiP: autoOpen }),
  
  // Getters
  getFontSize: () => get().preferences.fontSize,
  
  // Load/Save
  loadFromStorage: () => {
    const preferences = Storage.load(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    const logs = Storage.load(STORAGE_KEYS.LOGS, EMPTY_LOGS);
    const streak = Storage.load(STORAGE_KEYS.STREAK, DEFAULT_STREAK);
    const timerState = Storage.load(STORAGE_KEYS.TIMER_STATE, null);
    const autoOpenPiP = Storage.load(STORAGE_KEYS.AUTO_OPEN_PIP, true);
    
    set({
      preferences,
      logs,
      streak,
      timerState: timerState || getInitialTimerState(preferences),
      autoOpenPiP,
    });
  },
  
  saveToStorage: () => {
    const state = get();
    Storage.save(STORAGE_KEYS.PREFERENCES, state.preferences);
    Storage.save(STORAGE_KEYS.LOGS, state.logs);
    Storage.save(STORAGE_KEYS.STREAK, state.streak);
    Storage.save(STORAGE_KEYS.TIMER_STATE, state.timerState);
    Storage.save(STORAGE_KEYS.AUTO_OPEN_PIP, state.autoOpenPiP);
  },
}));
