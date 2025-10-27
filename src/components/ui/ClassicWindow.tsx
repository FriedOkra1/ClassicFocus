import React from 'react';

interface ClassicWindowProps {
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
  width?: string;
}

export function ClassicWindow({ title, onClose, children, width = 'auto' }: ClassicWindowProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-50" onClick={onClose}>
      <div 
        className="mac-window" 
        style={{ width, maxWidth: '90vw', maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mac-titlebar">
          <div className="mac-titlebar-pattern opacity-30" />
          <div className="flex items-center gap-3 relative z-10">
            {onClose && (
              <div 
                className="mac-close-box" 
                onClick={onClose}
                style={{ width: '24px', height: '16px', border: '2px solid #000', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold' }}
              >
                ×
              </div>
            )}
            <span className="text-xl">{title}</span>
          </div>
        </div>
        <div className="p-6 overflow-auto" style={{ maxHeight: 'calc(90vh - 60px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
