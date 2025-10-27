# Architecture

## Overview

ClassicFocus is a single-page application built with React 18, TypeScript, and modern web APIs. The architecture follows a component-based design with centralized state management.

## Design Decisions

### State Management: Zustand

Zustand was chosen for its simplicity and performance:
- Minimal boilerplate compared to Redux
- Built-in TypeScript support
- No context provider needed
- Auto-unsubscription

### Styling: Tailwind + Custom CSS

- Tailwind for utility classes
- Custom CSS for pixel-perfect retro Mac UI
- CSS variables for theme consistency

### Build Tool: Vite

Vite provides:
- Fast HMR
- Optimized production builds
- No configuration needed
- ES modules support

## Component Hierarchy

```
App
├── MacMenuBar
├── PomodoroTimer
│   └── ResetDialog
├── SettingsPanel
├── SessionLogViewer
└── AboutWindow
```

## Data Flow

1. User interaction triggers action in component
2. Component calls Zustand store action
3. Store updates state and saves to localStorage
4. Components re-render based on state changes

## State Management

### Store Structure

```typescript
{
  // Timer state
  timerState: {
    remainingSeconds: number
    timerType: 'focus' | 'shortBreak' | 'longBreak'
    isRunning: boolean
    sessionsCompletedToday: number
    sessionsInCycle: number
  }
  
  // User preferences
  preferences: {
    workDuration: number
    shortBreakDuration: number
    longBreakDuration: number
    autoStart: boolean
    autoSwitch: boolean
    soundEnabled: boolean
    soundType: 'beep' | 'chime' | 'off'
    fontSize: 'small' | 'medium' | 'large'
  }
  
  // Session history
  logs: SessionLog[]
  streak: Streak
  
  // UI state
  showSettings: boolean
  showLogs: boolean
  showAbout: boolean
  autoOpenPiP: boolean
}
```

### Persistence

All state is persisted to localStorage:
- Saves every 30 seconds automatically
- Saves on important state changes
- Loads on app initialization

## Timer Logic

### State Machine

```
[Focus] → [Short Break] → [Focus] → [Short Break] → [Focus] → [Long Break] → [repeat]
  ↓           ↓             ↓           ↓             ↓           ↓
Session 1  Session 2    Session 3   Session 4     Reset      Reset
```

### Auto-Transition

- When auto-switch enabled: Automatically moves to next session
- When auto-start enabled: Automatically starts next session
- Timer state preserved across page refresh

## Sound System

Uses Web Audio API for sound generation:
- No external audio files needed
- Synthesizes beep (440Hz sine) and chime (523Hz triangle)
- Volume: 0.3 (30% gain)
- Duration: 0.2 seconds

## Picture-in-Picture

### Implementation

Two modes with automatic fallback:

1. **Document PiP** (Chrome 116+, Edge 116+)
   - Uses `documentPictureInPicture.requestWindow()`
   - True floating window with HTML content
   - Can be draggable and resizable

2. **Popup Window** (Firefox, Safari, fallback)
   - Uses `window.open()` with features
   - Separate browser window
   - Same functionality, different UX

### Auto-Open

When tab becomes inactive AND timer is running:
- Check if PiP already open
- If not, open PiP window
- Display full timer interface in PiP

## Performance Considerations

- Only timer updates every second (debounced state)
- LocalStorage writes batched (every 30s)
- Memoization not needed (simple state structure)
- Lightweight bundle (~170KB gzipped)

## Browser Support

- Chrome/Edge: Full support
- Firefox: Full support (popup mode)
- Safari: Full support (popup mode)
- Mobile: Responsive but desktop-focused

## Security

- No external API calls
- No user authentication
- All data stored locally
- No tracking or analytics

## Future Enhancements

Potential improvements:
- Custom sound upload
- Sync across devices
- Export logs
- Themes/variations
- Statistics charts
