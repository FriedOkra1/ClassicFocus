import { ClassicWindow } from '../ui/ClassicWindow';
import { ClassicButton } from '../ui/ClassicButton';

interface ResetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onResetSession: () => void;
  onResetEntireCycle: () => void;
}

export function ResetDialog({ isOpen, onClose, onResetSession, onResetEntireCycle }: ResetDialogProps) {
  if (!isOpen) return null;

  return (
    <ClassicWindow title="Reset Timer" onClose={onClose} width="400px">
      <div className="space-y-4">
        <div className="text-center">
          <p className="mb-4">What would you like to reset?</p>
        </div>
        
        <div className="flex gap-4 justify-center">
          <ClassicButton 
            onClick={() => {
              onResetSession();
              onClose();
            }}
          >
            Reset Session Only
          </ClassicButton>
          <ClassicButton 
            onClick={() => {
              onResetEntireCycle();
              onClose();
            }}
          >
            Reset to Session 1
          </ClassicButton>
        </div>
        
        <div className="text-center">
          <ClassicButton onClick={onClose}>
            Cancel
          </ClassicButton>
        </div>
      </div>
    </ClassicWindow>
  );
}
