
import React, { useState, useEffect } from 'react';
import MazeRenderer from './components/MazeRenderer';

const App: React.FC = () => {
  const [mazeSize, setMazeSize] = useState(20);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showUI, setShowUI] = useState(true);

  // Hide UI after a few seconds like a screensaver
  useEffect(() => {
    const timer = setTimeout(() => setShowUI(false), 5000);
    const handleMove = () => {
      setShowUI(true);
      clearTimeout(timer);
      setTimeout(() => setShowUI(false), 5000);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('keydown', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('keydown', handleMove);
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <MazeRenderer 
        size={mazeSize} 
        onFlip={(flipped) => setIsFlipped(flipped)} 
      />
      
      {/* UI Overlay */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute top-4 left-4 p-4 bg-black/50 border border-gray-500 text-white pointer-events-auto backdrop-blur-sm">
          <h1 className="text-xl font-bold mb-2 tracking-widest text-blue-400">3D MAZE REBORN</h1>
          <div className="text-xs uppercase space-y-1 opacity-80">
            <p>Status: Navigating...</p>
            <p>Mode: {isFlipped ? 'Left-Hand Rule (Inverted)' : 'Right-Hand Rule'}</p>
            <p>Grid: {mazeSize}x{mazeSize}</p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <label className="text-[10px] font-bold">MAZE SIZE</label>
            <input 
              type="range" min="10" max="40" step="5" 
              value={mazeSize} 
              onChange={(e) => setMazeSize(parseInt(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="absolute bottom-4 right-4 text-gray-500 text-[10px] uppercase tracking-tighter text-right">
          Inspired by Windows 95<br/>
          Built with React & Three.js
        </div>
      </div>

      {/* Retro Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] z-50 opacity-20"></div>
    </div>
  );
};

export default App;
