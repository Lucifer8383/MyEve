
import React from 'react';
import { Emotion } from '../types';

interface CharacterDisplayProps {
  emotion: Emotion;
  isSpeaking: boolean;
}

const CharacterDisplay: React.FC<CharacterDisplayProps> = ({ emotion, isSpeaking }) => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-transparent overflow-hidden">
      {/* Centered Pulse Animation */}
      <div className="relative flex items-center justify-center">
        {/* Outer Rings */}
        <div className={`absolute w-64 h-64 rounded-full border-2 border-pink-400/30 transition-all duration-700 ${isSpeaking ? 'animate-ping scale-150' : 'scale-100'}`}></div>
        <div className={`absolute w-48 h-48 rounded-full border-2 border-pink-500/40 transition-all duration-1000 ${isSpeaking ? 'animate-pulse scale-125' : 'scale-100'}`}></div>
        
        {/* Core Avatar Placeholder */}
        <div className={`relative w-32 h-32 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center shadow-2xl z-10 transition-transform duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}>
          <span className="text-white text-4xl font-bold tracking-widest drop-shadow-md">E</span>
          
          {/* Status Indicator Dot */}
          <div className={`absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-4 border-white shadow-md ${isSpeaking ? 'bg-green-400 animate-pulse' : 'bg-gray-300'}`}></div>
        </div>
      </div>

      {/* Connection Text */}
      <div className="mt-12 text-center">
        <p className="text-pink-100/60 text-sm font-medium tracking-widest uppercase mb-2">Voice Call</p>
        <h2 className="text-white text-5xl font-black tracking-tight mb-4 drop-shadow-lg">Eve</h2>
        <div className="flex items-center justify-center gap-2">
           <span className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-400' : 'bg-pink-400'} animate-pulse`}></span>
           <span className="text-pink-100/80 text-lg font-semibold">{isSpeaking ? 'Eve is speaking...' : 'Listening...'}</span>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `}} />
    </div>
  );
};

export default CharacterDisplay;
