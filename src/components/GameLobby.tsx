import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, User, Edit2, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface GameLobbyProps {
  onJoin: (name: string) => void;
  onJoinAI: (name: string) => void;
  isSearching: boolean;
}

const FORBIDDEN_WORDS = ['rude', 'mean', 'badword', 'stupid']; // Basic example list

export default function GameLobby({ onJoin, onJoinAI, isSearching }: GameLobbyProps) {
  const [name, setName] = useState(() => localStorage.getItem('slime_name') || '');
  const [isNameLocked, setIsNameLocked] = useState(() => !!localStorage.getItem('slime_name'));
  const [error, setError] = useState<string | null>(null);

  const validateName = (n: string) => {
    const trimmedName = n.trim();
    if (!trimmedName) {
      setError('Please enter a name!');
      return false;
    }
    if (trimmedName.length > 12) {
      setError('Name too long! (Max 12)');
      return false;
    }
    
    const isRude = FORBIDDEN_WORDS.some(word => trimmedName.toLowerCase().includes(word));
    if (isRude) {
      setError('Hey! No rude names allowed! 😡');
      return false;
    }
    return true;
  };

  const handleLockName = () => {
    if (validateName(name)) {
      localStorage.setItem('slime_name', name.trim());
      setIsNameLocked(true);
      setError(null);
    }
  };

  const handleRename = () => {
    setIsNameLocked(false);
  };

  const validateAndJoin = (callback: (n: string) => void) => {
    if (!isNameLocked) {
      if (validateName(name)) {
        localStorage.setItem('slime_name', name.trim());
        callback(name.trim());
      }
    } else {
      callback(name.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center"
      >
        <h1 className="text-6xl font-black text-pink-500 tracking-tighter mb-2">
          SLIME BATTLE
        </h1>
        <p className="text-gray-500 font-medium uppercase tracking-widest text-sm">
          Real-time Multiplayer Slime Creation
        </p>
      </motion.div>

      {!isSearching ? (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col gap-4 w-full max-w-xs"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">
              Player Profile
            </label>
            <div className="relative group">
              <input
                type="text"
                placeholder="Enter your name..."
                value={name}
                disabled={isNameLocked}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                className={cn(
                  "w-full px-6 py-4 bg-white border-2 rounded-2xl outline-none transition-all text-lg font-black pr-12",
                  isNameLocked 
                    ? "border-gray-100 bg-gray-50/50 text-gray-500" 
                    : error 
                      ? "border-red-300 focus:border-red-400" 
                      : "border-gray-100 focus:border-pink-400"
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                {isNameLocked ? (
                  <button
                    onClick={handleRename}
                    className="p-2 text-gray-400 hover:text-pink-500 hover:bg-pink-50 rounded-xl transition-all"
                    title="Rename"
                  >
                    <Edit2 size={18} />
                  </button>
                ) : (
                  <button
                    onClick={handleLockName}
                    className="p-2 text-pink-500 hover:bg-pink-50 rounded-xl transition-all"
                    title="Lock In Name"
                  >
                    <Check size={20} />
                  </button>
                )}
              </div>
            </div>
            {error && (
              <p className="text-red-500 text-xs font-bold text-center animate-bounce">
                {error}
              </p>
            )}
          </div>

          <div className="pt-4 space-y-3">
            <button
              onClick={() => validateAndJoin(onJoin)}
              className="w-full py-4 bg-pink-500 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-pink-600 active:scale-95 transition-all shadow-lg shadow-pink-200"
            >
              <Play size={20} fill="currentColor" />
              FIND OPPONENT
            </button>
            <button
              onClick={() => validateAndJoin(onJoinAI)}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-black active:scale-95 transition-all shadow-lg"
            >
              <Play size={20} fill="currentColor" />
              PLAY VS AI
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear"
            }}
            className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full"
          />
          <p className="text-pink-500 font-bold animate-pulse">
            SEARCHING FOR SLIME RIVAL...
          </p>
        </div>
      )}
    </div>
  );
}
