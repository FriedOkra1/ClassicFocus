import { useTimerStore } from '../../lib/store';
import { ClassicWindow } from '../ui/ClassicWindow';
import { ClassicButton } from '../ui/ClassicButton';

export function AboutWindow() {
  const { showAbout, setShowAbout } = useTimerStore();

  if (!showAbout) return null;

  return (
    <ClassicWindow title="About ClassicFocus" onClose={() => setShowAbout(false)} width="400px">
      <div className="text-center space-y-4">
        <div className="text-2xl font-bold">ClassicFocus</div>
        <div className="text-xl">version 1.0.1</div>
        <div className="py-4">"Stay focused, the classic way."</div>
        <div>Built with React + TypeScript</div>
        <div>Theme: Classic Macintosh</div>
        <div className="pt-4">
          <ClassicButton onClick={() => setShowAbout(false)}>OK</ClassicButton>
        </div>
      </div>
    </ClassicWindow>
  );
}
