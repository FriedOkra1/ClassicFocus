// Picture-in-Picture window manager
// Supports Document PiP API (Chrome 116+, Edge 116+) with popup fallback for Firefox/Safari

import { useTimerStore } from './store';

type PiPWindow = Window | null;

class PictureInPictureManager {
  private pipWindow: PiPWindow = null;
  private isPiPOpen: boolean = false;
  private updateInterval: ReturnType<typeof setInterval> | null = null;
  private mainWindow: Window | null = null;

  // Check if Document PiP API is supported
  isPiPSupported(): boolean {
    return 'documentPictureInPicture' in window;
  }

  // Get the current PiP window
  getPiPWindow(): PiPWindow {
    return this.pipWindow;
  }

  // Check if PiP is currently open
  getIsPiPOpen(): boolean {
    return !!(this.isPiPOpen && this.pipWindow && !this.pipWindow.closed);
  }

  // Open PiP window using Document PiP API or popup fallback
  async openPiPWindow(): Promise<void> {
    // If already open, just return
    if (this.getIsPiPOpen()) {
      return;
    }

    if (this.isPiPSupported()) {
      // Use Document PiP API
      await this.openDocumentPiP();
    } else {
      // Use popup fallback
      this.openPopupWindow();
    }
  }

  // Open using Document PiP API (Chrome 116+, Edge 116+)
  private async openDocumentPiP(): Promise<void> {
    try {
      // Store reference to main window
      this.mainWindow = window;
      
      // @ts-ignore - documentPictureInPicture not in TypeScript types yet
      const pipWindow = await documentPictureInPicture.requestWindow({
        width: 500,
        height: 600,
      });

      this.pipWindow = pipWindow;
      this.isPiPOpen = true;

      // Wait for document to be ready
      if (pipWindow.document.readyState === 'loading') {
        pipWindow.document.addEventListener('DOMContentLoaded', () => {
          this.injectStyles(pipWindow.document);
          this.createPiPUI(pipWindow.document);
          this.startUpdateInterval(pipWindow.document);
        });
      } else {
        this.injectStyles(pipWindow.document);
        this.createPiPUI(pipWindow.document);
        this.startUpdateInterval(pipWindow.document);
      }

      // Handle window close
      pipWindow.addEventListener('pagehide', () => {
        this.onPiPWindowClose();
      });
    } catch (error) {
      console.error('Failed to open Document PiP window:', error);
      // Fallback to popup
      this.openPopupWindow();
    }
  }

  // Open using popup window (Firefox, Safari, older browsers)
  private openPopupWindow(): void {
    // Store reference to main window
    this.mainWindow = window;
    
    // Initial window size - will be resized after content loads
    // Make it tall enough to avoid scrollbars initially
    const initialWidth = 500;
    const initialHeight = 700;
    
    // Center the window on screen
    const left = (screen.width / 2) - (initialWidth / 2);
    const top = (screen.height / 2) - (initialHeight / 2);

    this.pipWindow = window.open(
      '',
      'ClassicFocus Timer',
      `width=${initialWidth},height=${initialHeight},left=${left},top=${top},resizable=yes`
    );

    if (this.pipWindow) {
      this.isPiPOpen = true;
      
      // Inject styles and create UI
      this.injectStyles(this.pipWindow.document);
      this.createPiPUI(this.pipWindow.document);

      // Resize window to fit content after a brief delay
      setTimeout(() => {
        if (this.pipWindow && !this.pipWindow.closed) {
          // Use scrollHeight/scrollWidth to get actual content dimensions
          const newWidth = this.pipWindow.document.body.scrollWidth;
          const newHeight = this.pipWindow.document.body.scrollHeight;
          
          // Only resize if dimensions are valid
          if (newWidth > 0 && newHeight > 0) {
            this.pipWindow.resizeTo(newWidth, newHeight);
            
            // Recenter the window after resize
            const newLeft = (screen.width / 2) - (newWidth / 2);
            const newTop = (screen.height / 2) - (newHeight / 2);
            this.pipWindow.moveTo(newLeft, newTop);
          }
        }
      }, 200);

      // Start update interval
      this.startUpdateInterval(this.pipWindow.document);

      // Handle window close
      this.pipWindow.addEventListener('beforeunload', () => {
        this.onPiPWindowClose();
      });

      // Focus the popup
      this.pipWindow.focus();
    }
  }

  // Inject CSS styles into PiP document
  private injectStyles(doc: Document): void {
    // Add Google Font
    const fontLink = doc.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=VT323&display=swap';
    doc.head.appendChild(fontLink);

    // Add Tailwind base styles
    const link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/globals.css';
    doc.head.appendChild(link);

    // Add inline styles to match main timer exactly
    const style = doc.createElement('style');
    style.textContent = `
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      html, body {
        margin: 0;
        padding: 0;
        height: auto;
        width: auto;
        overflow: visible;
      }
      body {
        font-family: 'VT323', monospace;
        background: #ffffff;
        color: #000;
        -webkit-font-smoothing: none;
        -moz-osx-font-smoothing: grayscale;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .mac-window {
        background: #ffffff;
        border: 3px solid #000;
        box-shadow: 4px 4px 0px #000;
        color: #000;
        font-family: 'VT323', monospace;
      }
      .mac-titlebar {
        background: #ffffff;
        border-bottom: 2px solid #000;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        color: #000;
        height: 40px;
      }
      .mac-titlebar-pattern {
        background-image: repeating-linear-gradient(
          90deg,
          #000 0px,
          #000 1px,
          #fff 1px,
          #fff 2px
        );
        height: 100%;
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        opacity: 0.3;
        pointer-events: none;
      }
      .content-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        position: relative;
        z-index: 10;
      }
      .timer-badge {
        background: #000;
        color: #fff;
        padding: 4px 12px;
        display: inline-block;
        border: 2px solid #000;
        font-size: 18px;
      }
      .timer-display {
        font-size: 64px;
        font-weight: normal;
        letter-spacing: 0.1em;
      }
      .mac-button {
        background: #fff;
        border: 2px solid #000;
        border-radius: 8px;
        padding: 8px 24px;
        cursor: pointer;
        transition: all 0.1s;
        font-family: 'VT323', monospace;
        font-size: 22px;
        color: #000;
      }
      .mac-button:hover {
        background: #000;
        color: #fff;
      }
      .mac-button:active {
        transform: translate(2px, 2px);
        box-shadow: none;
      }
      .mac-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .mac-button:disabled:hover {
        background: #fff;
        color: #000;
      }
      .controls-row {
        display: flex;
        gap: 16px;
        justify-content: center;
        flex-wrap: wrap;
      }
      .reset-dialog {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }
      .reset-dialog-content {
        background: #fff;
        border: 3px solid #000;
        padding: 24px;
        max-width: 400px;
      }
    `;
    doc.head.appendChild(style);
  }

  // Create PiP UI - EXACT COPY of main timer
  private createPiPUI(doc: Document): void {
    const store = useTimerStore.getState();
    const { timerState } = store;

    const container = doc.createElement('div');
    container.innerHTML = `
      <div class="mac-window" style="width: 500px; max-width: 90vw;">
        <div class="mac-titlebar">
          <div class="mac-titlebar-pattern"></div>
          <div class="content-wrapper" style="justify-content: center;">
            <span style="font-size: 20px;">ClassicFocus</span>
          </div>
        </div>
        <div style="padding: 32px;">
          <div style="text-align: center; margin-bottom: 16px;">
            <div class="timer-badge">${this.getTimerTypeLabel(timerState.timerType)}</div>
          </div>
          <div style="text-align: center; margin-bottom: 16px;">
            <div class="timer-display">${this.formatTime(timerState.remainingSeconds)}</div>
          </div>
          <div style="text-align: center; margin-bottom: 24px;">
            <div id="pip-session-indicator">Session ${timerState.sessionsInCycle} of 4</div>
          </div>
          <div class="controls-row" style="margin-bottom: 24px;">
            <button class="mac-button" id="pip-start-pause">${timerState.isRunning ? 'PAUSE' : 'START'}</button>
            <button class="mac-button" id="pip-reset">RESET</button>
            ${timerState.timerType !== 'focus' ? '<button class="mac-button" id="pip-skip">SKIP BREAK</button>' : ''}
          </div>
          <div class="controls-row" style="flex-wrap: wrap;">
            <button class="mac-button" id="pip-return">Return to Main</button>
          </div>
        </div>
      </div>
    `;

    // Clear body and set it to fit content
    doc.body.innerHTML = '';
    doc.body.style.cssText = 'margin: 0; padding: 0; display: flex; align-items: center; justify-content: center;';
    doc.body.appendChild(container);

    // Attach event listeners
    const startPauseBtn = doc.getElementById('pip-start-pause');
    const resetBtn = doc.getElementById('pip-reset');
    const skipBtn = doc.getElementById('pip-skip');
    const returnBtn = doc.getElementById('pip-return');

    if (startPauseBtn) {
      startPauseBtn.addEventListener('click', () => {
        const currentState = useTimerStore.getState();
        if (currentState.timerState.isRunning) {
          currentState.pauseTimer();
        } else {
          currentState.startTimer();
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.showResetDialog(doc);
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        const store = useTimerStore.getState();
        const { preferences } = store;
        const nextSessionsInCycle = store.timerState.sessionsInCycle === 4 ? 1 : store.timerState.sessionsInCycle + 1;
        useTimerStore.setState({
          timerState: {
            ...store.timerState,
            timerType: 'focus',
            remainingSeconds: preferences.workDuration,
            isRunning: false,
            sessionsInCycle: nextSessionsInCycle,
          },
        });
      });
    }

    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        this.closePiPWindow();
        const mainWin = this.mainWindow || window.opener;
        if (mainWin && !mainWin.closed) {
          mainWin.focus();
        }
      });
    }
  }

  // Show reset dialog
  private showResetDialog(doc: Document): void {
    const dialog = doc.createElement('div');
    dialog.className = 'reset-dialog';
    dialog.innerHTML = `
      <div class="reset-dialog-content">
        <p style="margin-bottom: 16px; text-align: center;">What would you like to reset?</p>
        <div style="display: flex; gap: 16px; justify-content: center; margin-bottom: 16px;">
          <button class="mac-button" id="pip-reset-session">Reset Session Only</button>
          <button class="mac-button" id="pip-reset-cycle">Reset to Session 1</button>
        </div>
        <div style="text-align: center;">
          <button class="mac-button" id="pip-reset-cancel">Cancel</button>
        </div>
      </div>
    `;

    doc.body.appendChild(dialog);

    // Attach listeners
    const resetSessionBtn = doc.getElementById('pip-reset-session');
    const resetCycleBtn = doc.getElementById('pip-reset-cycle');
    const cancelBtn = doc.getElementById('pip-reset-cancel');

    if (resetSessionBtn) {
      resetSessionBtn.addEventListener('click', () => {
        useTimerStore.getState().resetSession();
        doc.body.removeChild(dialog);
      });
    }

    if (resetCycleBtn) {
      resetCycleBtn.addEventListener('click', () => {
        useTimerStore.getState().resetEntireCycle();
        doc.body.removeChild(dialog);
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        doc.body.removeChild(dialog);
      });
    }
  }

  // Start interval to update PiP UI
  private startUpdateInterval(doc: Document): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(() => {
      // Check if window is still open
      if (!this.isPiPOpen || !this.pipWindow || this.pipWindow.closed) {
        this.onPiPWindowClose();
        return;
      }

      if (!doc.body) {
        this.stopUpdateInterval();
        return;
      }

      this.updatePiPUI(doc);
    }, 1000);
  }

  // Stop update interval
  private stopUpdateInterval(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Update PiP UI with current state
  private updatePiPUI(doc: Document): void {
    const store = useTimerStore.getState();
    const { timerState } = store;

    // Update timer display
    const timerEl = doc.querySelector('.timer-display');
    if (timerEl) {
      timerEl.textContent = this.formatTime(timerState.remainingSeconds);
    }

    // Update badge
    const badgeEl = doc.querySelector('.timer-badge');
    if (badgeEl) {
      badgeEl.textContent = this.getTimerTypeLabel(timerState.timerType);
    }

    // Update session indicator
    const sessionEl = doc.getElementById('pip-session-indicator');
    if (sessionEl) {
      sessionEl.textContent = `Session ${timerState.sessionsInCycle} of 4`;
    }

    // Update start/pause button
    const startPauseBtn = doc.getElementById('pip-start-pause');
    if (startPauseBtn) {
      startPauseBtn.textContent = timerState.isRunning ? 'PAUSE' : 'START';
    }

    // Update skip button visibility
    const skipBtn = doc.getElementById('pip-skip');
    if (skipBtn) {
      if (timerState.timerType !== 'focus') {
        skipBtn.style.display = '';
      } else {
        skipBtn.style.display = 'none';
      }
    }

    // Recreate UI if session changed to update skip button
    const controlsRow = doc.querySelector('.controls-row');
    if (controlsRow && timerState.timerType !== 'focus' && !doc.getElementById('pip-skip')) {
      // Need to recreate with skip button
      this.createPiPUI(doc);
    }
  }

  // Format time helper
  private formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // Get timer type label helper
  private getTimerTypeLabel(type: string): string {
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

  // Handle PiP window close
  private onPiPWindowClose(): void {
    console.log('PiP window closed');
    this.stopUpdateInterval();
    this.pipWindow = null;
    this.isPiPOpen = false;
    this.mainWindow = null;
  }

  // Close PiP window
  closePiPWindow(): void {
    if (this.pipWindow) {
      this.pipWindow.close();
    }
    this.onPiPWindowClose();
  }
}

export const PiPManager = new PictureInPictureManager();
