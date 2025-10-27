
import { useState } from 'react';
import { useTimerStore } from '../../lib/store';
import { ClassicButton } from '../ui/ClassicButton';
import { ResetDialog } from '../common/ResetDialog';
import { PiPManager } from '../../lib/pictureInPicture';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getTimerTypeLabel(type: string): string {
  switch (type) {
    case 'focus':
      return 'FOCUS SESSION';
    case 'shortBreak':
      return 'SHORT BREAK';
    case 'longBreak':
      return 'LONG BREAK';
    default:
      return '';
  }
}

export function PomodoroTimer() {
  const [showResetDialog, setShowResetDialog] = useState(false);
  
  const {
    timerState,
    startTimer,
    pauseTimer,
    resetSession,
    resetEntireCycle,
    setShowSettings,
    setShowLogs,
  } = useTimerStore();

  const handlePopOut = () => {
    PiPManager.openPiPWindow();
  };

  return (
    <div className="mac-window" style={{ width: '500px', maxWidth: '90vw' }}>
      {/* Title bar */}
      <div className="mac-titlebar">
        <div className="mac-titlebar-pattern opacity-30" />
        <div className="flex items-center gap-3 relative z-10 justify-center">
          <div className="flex items-center gap-2">
            <span className="text-xl">ClassicFocus</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Timer type badge */}
        <div className="text-center mb-4">
          <div className="timer-badge inline-block">
            {getTimerTypeLabel(timerState.timerType)}
          </div>
        </div>

        {/* Timer display */}
        <div className="text-center mb-4">
          <div className="timer-display">
            {formatTime(timerState.remainingSeconds)}
          </div>
        </div>

        {/* Session indicator */}
        <div className="text-center mb-6">
          <div>Session {timerState.sessionsInCycle} of 4</div>
        </div>

        {/* Controls */}
        <div className="flex gap-4 justify-center mb-6">
          {timerState.isRunning ? (
            <ClassicButton onClick={pauseTimer}>PAUSE</ClassicButton>
          ) : (
            <ClassicButton onClick={startTimer}>START</ClassicButton>
          )}
          <ClassicButton onClick={() => setShowResetDialog(true)}>RESET</ClassicButton>
          {timerState.timerType !== 'focus' && (
            <ClassicButton onClick={() => {
              // Skip break and go to next focus session
              const { preferences } = useTimerStore.getState();
              useTimerStore.getState().setShowSettings(false); // Close if open
              const nextSessionsInCycle = timerState.sessionsInCycle === 4 ? 1 : timerState.sessionsInCycle + 1;
              useTimerStore.setState({
                timerState: {
                  ...timerState,
                  timerType: 'focus',
                  remainingSeconds: preferences.workDuration,
                  isRunning: false,
                  sessionsInCycle: nextSessionsInCycle,
                },
              });
            }}>SKIP BREAK</ClassicButton>
          )}
        </div>



        {/* Actions */}
        <div className="flex gap-4 justify-center flex-wrap">
          <ClassicButton onClick={() => setShowLogs(true)}>
            View Log
          </ClassicButton>
          <ClassicButton onClick={() => setShowSettings(true)}>
            Settings
          </ClassicButton>
          <ClassicButton onClick={handlePopOut} disabled={PiPManager.getIsPiPOpen()}>
            Pop Out Timer
          </ClassicButton>
        </div>
      </div>
      
      <ResetDialog
        isOpen={showResetDialog}
        onClose={() => setShowResetDialog(false)}
        onResetSession={() => resetSession()}
        onResetEntireCycle={() => resetEntireCycle()}
      />
    </div>
  );
}
