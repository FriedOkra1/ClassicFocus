import { useState } from 'react';
import { useTimerStore } from '../../lib/store';
import { ClassicButton } from '../ui/ClassicButton';
import { ClassicWindow } from '../ui/ClassicWindow';
import { Preferences } from '../../types';
import { PiPManager } from '../../lib/pictureInPicture';

export function SettingsPanel() {
  const { showSettings, setShowSettings, preferences, updatePreferences, saveToStorage, autoOpenPiP, setAutoOpenPiP } = useTimerStore();
  const [localPrefs, setLocalPrefs] = useState<Preferences>(preferences);

  if (!showSettings) return null;

  const handleSave = () => {
    updatePreferences(localPrefs);
    saveToStorage();
    setShowSettings(false);
  };

  const handleCancel = () => {
    setLocalPrefs(preferences);
    setShowSettings(false);
  };

  const handleAutoOpenPiPToggle = () => {
    const newValue = !autoOpenPiP;
    setAutoOpenPiP(newValue);
    saveToStorage();
  };

  const toggleCheckbox = (key: keyof Preferences) => {
    setLocalPrefs({ ...localPrefs, [key]: !localPrefs[key] });
  };

  const playSound = (type: 'beep' | 'chime') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      if (type === 'beep') {
        oscillator.frequency.value = 440;
        oscillator.type = 'sine';
      } else {
        oscillator.frequency.value = 523;
        oscillator.type = 'triangle';
      }
      
      gainNode.gain.value = 0.3;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  const setSoundType = (type: 'beep' | 'chime' | 'off') => {
    setLocalPrefs({ ...localPrefs, soundType: type });
    
    // Play the sound when clicked
    if (type !== 'off') {
      playSound(type);
    }
  };

  return (
    <ClassicWindow title="ClassicFocus Settings" onClose={handleCancel} width="600px">
      <div className="space-y-6">
        {/* Timer Durations */}
        <div className="mac-fieldset">
          <div className="mac-fieldset-legend">Timer Durations</div>
          <div className="mb-4">
            <label className="block mb-2 text-center">Quick Presets:</label>
            <div className="flex gap-2 justify-center">
              <ClassicButton 
                onClick={() => {
                  setLocalPrefs({ ...localPrefs, workDuration: 3000, shortBreakDuration: 600, longBreakDuration: 1800 });
                }}
              >
                50/10/30 min
              </ClassicButton>
              <ClassicButton 
                onClick={() => {
                  setLocalPrefs({ ...localPrefs, workDuration: 1500, shortBreakDuration: 300, longBreakDuration: 900 });
                }}
              >
                25/5/15 min
              </ClassicButton>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="w-32">Work Session:</label>
              <input
                type="number"
                className="mac-input w-24"
                value={localPrefs.workDuration / 60}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (!isNaN(value) && value > 0) {
                    setLocalPrefs({ ...localPrefs, workDuration: value * 60 });
                  }
                }}
                min="1"
                max="120"
              />
              <span>minutes</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="w-32">Short Break:</label>
              <input
                type="number"
                className="mac-input w-24"
                value={localPrefs.shortBreakDuration / 60}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (!isNaN(value) && value > 0) {
                    setLocalPrefs({ ...localPrefs, shortBreakDuration: value * 60 });
                  }
                }}
                min="1"
                max="30"
              />
              <span>minutes</span>
            </div>
            <div className="flex items-center gap-4">
              <label className="w-32">Long Break:</label>
              <input
                type="number"
                className="mac-input w-24"
                value={localPrefs.longBreakDuration / 60}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (!isNaN(value) && value > 0) {
                    setLocalPrefs({ ...localPrefs, longBreakDuration: value * 60 });
                  }
                }}
                min="1"
                max="60"
              />
              <span>minutes</span>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="mac-fieldset">
          <div className="mac-fieldset-legend">Options</div>
          <div className="space-y-3">
            <div 
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => toggleCheckbox('autoStart')}
            >
              <div className={`checkbox ${localPrefs.autoStart ? 'checked' : ''}`} />
              <span>Auto-Start Next Session</span>
            </div>
            <div 
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => toggleCheckbox('autoSwitch')}
            >
              <div className={`checkbox ${localPrefs.autoSwitch ? 'checked' : ''}`} />
              <span>Auto-Switch to Break</span>
            </div>
            <div 
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => toggleCheckbox('soundEnabled')}
            >
              <div className={`checkbox ${localPrefs.soundEnabled ? 'checked' : ''}`} />
              <span>Play Sound Alerts</span>
            </div>
            {PiPManager.isPiPSupported() && (
              <div 
                className="flex items-center gap-3 cursor-pointer"
                onClick={handleAutoOpenPiPToggle}
              >
                <div className={`checkbox ${autoOpenPiP ? 'checked' : ''}`} />
                <span>Auto-open timer in Picture-in-Picture when tab is inactive</span>
              </div>
            )}
          </div>
        </div>

        {/* Sound Type */}
        <div className="space-y-2">
          <label className="block font-semibold">Sound Type:</label>
          <div className="flex gap-4 items-center">
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setSoundType('beep')}
            >
              <div className={`radio ${localPrefs.soundType === 'beep' ? 'selected' : ''}`} />
              <span>System Beep</span>
            </div>
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setSoundType('chime')}
            >
              <div className={`radio ${localPrefs.soundType === 'chime' ? 'selected' : ''}`} />
              <span>Chime</span>
            </div>
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setSoundType('off')}
            >
              <div className={`radio ${localPrefs.soundType === 'off' ? 'selected' : ''}`} />
              <span>Off</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 justify-end pt-4">
          <ClassicButton onClick={handleCancel}>Cancel</ClassicButton>
          <ClassicButton onClick={handleSave}>Save</ClassicButton>
        </div>
      </div>
    </ClassicWindow>
  );
}
