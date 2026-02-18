
import React from 'react';

interface VideoControlsProps {
  onEndCall: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isConnected: boolean;
}

const VideoControls: React.FC<VideoControlsProps> = ({ 
  onEndCall, 
  isMuted, 
  onToggleMute,
  isConnected
}) => {
  return (
    <div className="grid grid-cols-3 gap-8 max-w-xs mx-auto">
      {/* Mute Button */}
      <div className="flex flex-col items-center gap-2">
        <button 
          onClick={onToggleMute}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
            isMuted ? 'bg-white text-gray-900' : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          {isMuted ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </button>
        <span className="text-xs font-bold uppercase tracking-widest text-white/60">Mute</span>
      </div>

      {/* End Call Button */}
      <div className="flex flex-col items-center gap-2">
        <button 
          onClick={onEndCall}
          className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-all shadow-xl hover:shadow-red-500/40 transform active:scale-90"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 rotate-[135deg]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6.62 10.79c1.44 2.82 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
          </svg>
        </button>
        <span className="text-xs font-bold uppercase tracking-widest text-white/60">End</span>
      </div>

      {/* Speaker Button (Placeholder/Decoration) */}
      <div className="flex flex-col items-center gap-2 opacity-40">
        <button 
          className="w-16 h-16 rounded-full bg-white/10 text-white flex items-center justify-center cursor-not-allowed"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>
        </button>
        <span className="text-xs font-bold uppercase tracking-widest text-white/60">Speaker</span>
      </div>
    </div>
  );
};

export default VideoControls;
