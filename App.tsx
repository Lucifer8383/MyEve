
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { Emotion, LiveSessionState } from './types';
import { SYSTEM_INSTRUCTION, AUDIO_SAMPLE_RATE, MIC_SAMPLE_RATE } from './constants';
import { decode, encode, decodeAudioData } from './services/audioUtils';
import CharacterDisplay from './components/CharacterDisplay';
import VideoControls from './components/VideoControls';

const App: React.FC = () => {
  const [sessionState, setSessionState] = useState<LiveSessionState>({
    isConnected: false,
    isListening: false,
    isSpeaking: false,
    currentEmotion: 'idle'
  });
  const [transcription, setTranscription] = useState<string>('');
  const [isMuted, setIsMuted] = useState(false);
  const [userName, setUserName] = useState<string | null>(localStorage.getItem('eve_user_name'));
  const [callTime, setCallTime] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (sessionState.isConnected) {
      timerRef.current = window.setInterval(() => {
        setCallTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallTime(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [sessionState.isConnected]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const initAudio = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ 
        sampleRate: AUDIO_SAMPLE_RATE 
      });
    }
  };

  const startCall = async () => {
    try {
      await initAudio();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setSessionState(prev => ({ ...prev, isConnected: true, currentEmotion: 'happy' }));
            
            const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: MIC_SAMPLE_RATE });
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              setSessionState(prev => ({ ...prev, isSpeaking: true, currentEmotion: 'talking' }));
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, AUDIO_SAMPLE_RATE, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) {
                  setSessionState(prev => ({ ...prev, isSpeaking: false, currentEmotion: 'idle' }));
                }
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.outputTranscription) {
              setTranscription(prev => (prev + ' ' + message.serverContent?.outputTranscription?.text).trim());
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setSessionState(prev => ({ ...prev, isSpeaking: false, currentEmotion: 'thinking' }));
            }
            
            if (message.serverContent?.turnComplete) {
              setTranscription('');
            }
          },
          onerror: (e) => console.error('Eve Connection Error:', e),
          onclose: () => endCall(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: SYSTEM_INSTRUCTION + (userName ? ` \nUser's name is ${userName}.` : ''),
          outputAudioTranscription: {},
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start call:', err);
      alert('Could not start call. Please check your mic permissions!');
    }
  };

  const endCall = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setSessionState({
      isConnected: false,
      isListening: false,
      isSpeaking: false,
      currentEmotion: 'idle'
    });
    setTranscription('');
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const createBlob = (data: Float32Array): Blob => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  return (
    <div className="h-screen w-screen bg-[#1a1a1a] text-white flex flex-col overflow-hidden font-sans">
      {!sessionState.isConnected ? (
        <div className="flex-1 flex flex-col items-center justify-between py-24 px-8 bg-gradient-to-b from-[#2d1b2d] to-[#1a1a1a]">
          <div className="text-center">
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 mx-auto mb-8 flex items-center justify-center shadow-2xl ring-8 ring-white/5">
              <span className="text-6xl font-black">E</span>
            </div>
            <h1 className="text-5xl font-extrabold mb-2 tracking-tight">Eve</h1>
            <p className="text-pink-300 font-medium tracking-wide">Ready to talk</p>
          </div>

          <div className="w-full max-w-xs space-y-6">
            {!userName && (
              <input 
                type="text" 
                placeholder="What's your name?" 
                className="w-full p-5 rounded-3xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 text-center text-xl transition-all"
                onChange={(e) => {
                  const val = e.target.value;
                  setUserName(val);
                  localStorage.setItem('eve_user_name', val);
                }}
              />
            )}
            <button 
              onClick={startCall}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-6 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-4 text-3xl"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6.62 10.79c1.44 2.82 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
              </svg>
              Call Eve
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col p-8 bg-gradient-to-b from-[#1a1a1a] to-[#2d1b2d] relative animate-fade-in">
          {/* Header */}
          <div className="flex flex-col items-center pt-12 mb-16">
            <h2 className="text-4xl font-bold mb-2">Eve</h2>
            <p className="text-pink-400 font-mono text-xl tabular-nums tracking-widest">{formatTime(callTime)}</p>
          </div>

          {/* Center Pulse Area */}
          <div className="flex-1 flex items-center justify-center relative">
            <CharacterDisplay emotion={sessionState.currentEmotion} isSpeaking={sessionState.isSpeaking} />
            
            {/* Live Captions (Subtitles) - Mobile Style Overlay */}
            {transcription && (
              <div className="absolute top-1/2 mt-32 left-0 w-full px-6 pointer-events-none">
                <div className="bg-black/40 backdrop-blur-xl py-4 px-8 rounded-3xl text-xl text-center font-medium border border-white/10 animate-fade-up">
                  {transcription}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Calling Controls */}
          <div className="pb-12">
            <VideoControls 
              isConnected={sessionState.isConnected}
              onEndCall={endCall}
              isMuted={isMuted}
              onToggleMute={toggleMute}
            />
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fade-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-fade-up { animation: fade-up 0.3s ease-out forwards; }
      `}} />
    </div>
  );
};

export default App;
