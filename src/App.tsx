import { useEffect } from 'react';
import { useTimerStore } from './lib/store';
import { MacMenuBar } from './components/ui/MacMenuBar';
import { PomodoroTimer } from './components/timer/PomodoroTimer';
import { SettingsPanel } from './components/settings/SettingsPanel';
import { SessionLogViewer } from './components/logs/SessionLogViewer';
import { AboutWindow } from './components/common/AboutWindow';
import { PiPManager } from './lib/pictureInPicture';
import './globals.css';

export default function App() {
  const { loadFromStorage, saveToStorage, preferences, timerState, autoOpenPiP } = useTimerStore();

  // Load data on mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Save data periodically
  useEffect(() => {
    const saveInterval = setInterval(() => {
      saveToStorage();
    }, 30000); // Every 30 seconds

    return () => clearInterval(saveInterval);
  }, [saveToStorage]);

  // Apply font size
  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', preferences.fontSize);
    document.body.style.backgroundColor = '#ffffff';
  }, [preferences.fontSize]);

  // Auto-open PiP when tab is hidden and timer is running
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && autoOpenPiP && timerState.isRunning && !PiPManager.getIsPiPOpen()) {
        PiPManager.openPiPWindow();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoOpenPiP, timerState.isRunning]);

  const bgColor = '#ffffff';
  
  return (
    <div className="min-h-screen" style={{ backgroundColor: bgColor }}>
      <MacMenuBar />
      
      <div className="flex-1 flex items-center justify-center p-8" style={{ backgroundColor: bgColor }}>
        <PomodoroTimer />
      </div>
      
      <SettingsPanel />
      <SessionLogViewer />
      <AboutWindow />
    </div>
  );
}
