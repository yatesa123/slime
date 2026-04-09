export type SlimeColor = 'pink' | 'blue' | 'green' | 'yellow';
export type SlimeCombo = 'sparkle' | 'heart' | 'star';
export type EyeType = 'normal' | 'angry' | 'cute';
export type MouthType = 'smile' | 'o' | 'flat';

export interface Slime {
  color: SlimeColor;
  combo: SlimeCombo;
  eyeType: EyeType;
  mouthType: MouthType;
  seed: number; // For unique shape generation
  imageUrl?: string; // AI generated image URL
}

export interface Player {
  id: string; // Socket ID
  playerId: string; // Persistent ID
  name: string;
  slime?: Slime;
  guess?: Partial<Slime>; // Allow partial guesses for more complexity
  score: number;
  isReady: boolean;
  isAI?: boolean;
}

export interface GameState {
  roomId: string;
  players: Player[];
  status: 'lobby' | 'creating' | 'guessing' | 'revealing' | 'finished';
  timer: number;
}
