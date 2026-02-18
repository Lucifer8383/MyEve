
export type Emotion = 'idle' | 'happy' | 'thinking' | 'blush' | 'sad' | 'talking';

export interface UserProfile {
  name: string;
  preferences: string[];
  lastSpoken: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface LiveSessionState {
  isConnected: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  currentEmotion: Emotion;
}
