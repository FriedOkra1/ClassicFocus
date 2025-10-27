import { useState, useEffect } from 'react';
import { useTimerStore } from '../../lib/store';

export function MacMenuBar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const { setShowAbout } = useTimerStore();
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  const dateString = new Date().toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });



  return (
    <div className="h-8 bg-white border-b-2 border-black flex items-center justify-between px-4 text-sm relative" style={{ color: '#000000' }}>
      {/* Left side - Menus */}
      <div className="flex items-center gap-2 relative">
        <button
          className="hover:bg-black hover:text-white px-2 py-0.5 rounded transition-colors"
          onClick={() => setShowAbout(true)}
        >
          ClassicFocus
        </button>


      </div>

      {/* Right side - Date and time */}
      <div className="text-sm">
        {dateString} {currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}
      </div>
    </div>
  );
}
