# ClassicFocus

A retro Macintosh System 6/7-themed Pomodoro timer built with React, TypeScript, and Zustand.

## Features

- **Pomodoro Technique**: 25-minute focus sessions with 5-minute breaks
- **Retro Mac Aesthetic**: Authentic System 6/7 UI with pixel-perfect styling
- **Sound Alerts**: Beep or chime notifications for timer completion
- **Progress Tracking**: Session logs and streak tracking
- **Picture-in-Picture**: Floating timer window (Chrome/Edge) or popup (Firefox/Safari)
- **Customizable**: Adjustable timer durations and preferences
- **Offline Support**: PWA with localStorage persistence

## Live Demo

https://classicfocus.vercel.app

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
git clone https://github.com/yourusername/classicfocus.git
cd classicfocus
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173

### Production Build

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Zustand** - State management
- **Tailwind CSS** - Utility-first styling
- **Vite** - Build tool
- **Web Audio API** - Sound generation

## Project Structure

```
classicfocus/
├── src/
│   ├── components/
│   │   ├── common/       # Shared components
│   │   ├── logs/         # Session log viewer
│   │   ├── settings/     # Settings panel
│   │   ├── timer/        # Timer display
│   │   └── ui/           # UI primitives
│   ├── lib/
│   │   ├── localStorage.ts
│   │   ├── pictureInPicture.ts
│   │   └── store.ts      # Zustand store
│   ├── types/
│   │   └── index.ts      # TypeScript interfaces
│   ├── App.tsx
│   ├── globals.css
│   └── main.tsx
├── public/
│   ├── manifest.json
│   └── sounds/
├── docs/
└── README.md
```

## Architecture

### State Management

The app uses Zustand for global state management with the following stores:

- **Timer State**: Current session, remaining time, cycle progress
- **Preferences**: User settings (durations, sounds, auto-start)
- **Session Logs**: Historical data with streak tracking
- **UI State**: Modal visibility, PiP state

### Data Persistence

All data is stored in `localStorage`:
- Timer state (resume after refresh)
- User preferences
- Session logs and streaks
- Picture-in-Picture preferences

### Picture-in-Picture

The app supports two PiP modes:

1. **Document PiP API** (Chrome 116+, Edge 116+)
   - True floating window
   - Draggable and resizable
   - Auto-opens when tab is inactive

2. **Popup Window** (Firefox, Safari, fallback)
   - Separate browser window
   - Same functionality
   - Auto-opens when tab is inactive

## Deployment

### Vercel

The project is configured for one-click deployment to Vercel:

```bash
npm install -g vercel
vercel --prod
```

### Environment Setup

No environment variables required.

## Contributing

Contributions welcome! Please open an issue or submit a PR.

## License

MIT License - see LICENSE file for details.

## Credits

- UI inspiration: Macintosh System 6/7
- Font: VT323 (Google Fonts)
- Built for productivity
