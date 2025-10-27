import React from 'react';

interface ClassicButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function ClassicButton({ onClick, children, disabled = false, className = '' }: ClassicButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`mac-button ${className}`}
    >
      {children}
    </button>
  );
}
