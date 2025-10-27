export interface Preferences {
  workDuration: number;          // in seconds (default: 1500 = 25 min)
  shortBreakDuration: number;    // in seconds (default: 300 = 5 min)
  longBreakDuration: number;     // in seconds (default: 900 = 15 min)
  autoStart: boolean;            // auto-start next session
  autoSwitch: boolean;           // auto-switch to break
  soundEnabled: boolean;         // play sound alerts
  soundType: 'beep' | 'chime' | 'off';
  fontSize: 'small' | 'medium' | 'large';
}

export interface SessionLog {
  date: string;                  // "YYYY-MM-DD" format
  sessions: number;              // completed pomodoros
  focusMinutes: number;          // total focus time in minutes
}

export interface Streak {
  current: number;               // current consecutive days
  max: number;                   // best streak ever achieved
  lastDate: string;              // "YYYY-MM-DD" format
}

export interface TimerState {
  remainingSeconds: number;      // seconds left in current timer
  timerType: 'focus' | 'shortBreak' | 'longBreak';
  isRunning: boolean;            // timer active
  sessionsCompletedToday: number;
  sessionsInCycle: number;       // 1-4 for pomodoro cycle
}

export interface WeeklySummary {
  totalSessions: number;
  totalMinutes: number;
  dailyData: SessionLog[];
  streak: Streak;
}
