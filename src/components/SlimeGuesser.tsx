import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Slime, SlimeColor, SlimeCombo, EyeType, MouthType } from '../types';
import SlimePreview from './SlimePreview';
import { cn } from '../lib/utils';
import { Check, Timer, Star, Heart, Sparkles } from 'lucide-react';

interface SlimeGuesserProps {
  onSubmit: (guess: Slime) => void;
  timer: number;
  isReady: boolean;
  mySlime?: Slime;
  targetSlime?: Slime;
}

const COLORS: SlimeColor[] = ['pink', 'blue', 'green', 'yellow'];
const COMBOS: SlimeCombo[] = ['sparkle', 'heart', 'star'];
const EYES: EyeType[] = ['normal', 'angry', 'cute'];
const MOUTHS: MouthType[] = ['smile', 'o', 'flat'];

const colorMap: Record<SlimeColor, string> = {
  pink: 'bg-pink-400',
  blue: 'bg-blue-400',
  green: 'bg-green-400',
  yellow: 'bg-yellow-400',
};

export default function SlimeGuesser({ onSubmit, timer, isReady, mySlime, targetSlime }: SlimeGuesserProps) {
  const [guess, setGuess] = useState<Slime>({
    color: 'pink',
    combo: 'sparkle',
    eyeType: 'normal',
    mouthType: 'smile',
    seed: 0,
  });

  if (isReady) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
        <div className="flex gap-12 items-center">
          {mySlime && (
            <div className="flex flex-col items-center gap-4 opacity-50 scale-75">
              <SlimePreview {...mySlime} size="md" />
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Slime</p>
            </div>
          )}
          <SlimePreview {...guess} size="lg" isSilhouette />
        </div>
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-800 mb-2">GUESS SUBMITTED!</h2>
          <p className="text-gray-500 animate-pulse">Waiting for opponent...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-12 items-start min-h-[60vh]">
      {/* Left Side: Preview */}
      <div className="w-full lg:w-1/2 flex flex-col items-center gap-8 lg:sticky lg:top-12 bg-gray-50/50 p-8 rounded-[3rem] border-2 border-dashed border-gray-200">
        <div className="flex flex-col items-center gap-8">
          <div className="relative">
            <SlimePreview color="pink" size="lg" isSilhouette />
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-full font-black text-xl shadow-lg">
              <Timer size={24} />
              {timer}s
            </div>
          </div>
          
          {mySlime && (
            <div className="flex flex-col items-center gap-2">
              <div className="scale-50 -my-8">
                <SlimePreview {...mySlime} size="md" />
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Your Slime</p>
            </div>
          )}
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
            Guess Their Slime!
          </h2>
          <p className="text-gray-500 text-sm">What did they pick? Hurry!</p>
        </div>
      </div>

      {/* Right Side: Controls */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6 bg-white p-8 rounded-3xl shadow-xl border border-gray-50 overflow-y-auto max-h-[70vh]">
        {/* Color Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Guess Color
          </label>
          <div className="flex flex-wrap gap-4">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setGuess((prev) => ({ ...prev, color: c }))}
                className={cn(
                  "w-10 h-10 rounded-2xl transition-all relative flex items-center justify-center",
                  colorMap[c],
                  guess.color === c ? "ring-4 ring-offset-2 ring-gray-200 scale-110" : "opacity-60 hover:opacity-100"
                )}
              >
                {guess.color === c && <Check size={16} className="text-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* Combo Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Guess Charm
          </label>
          <div className="grid grid-cols-3 gap-3">
            {COMBOS.map((c) => (
              <button
                key={c}
                onClick={() => setGuess((prev) => ({ ...prev, combo: c }))}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-xs font-bold capitalize flex flex-col items-center gap-2",
                  guess.combo === c
                    ? "border-pink-500 bg-pink-50 text-pink-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  {c === 'sparkle' && <Sparkles size={16} className="text-yellow-400" />}
                  {c === 'heart' && <Heart size={16} className="text-red-400 fill-red-400" />}
                  {c === 'star' && <Star size={16} className="text-blue-400 fill-blue-400" />}
                </div>
                <span className="flex items-center gap-1">
                  {c}
                  {guess.combo === c && <Check size={12} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Eyes Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Guess Eyes
          </label>
          <div className="grid grid-cols-3 gap-3">
            {EYES.map((e) => (
              <button
                key={e}
                onClick={() => setGuess((prev) => ({ ...prev, eyeType: e }))}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-xs font-bold capitalize flex flex-col items-center gap-2",
                  guess.eyeType === e
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="h-6 flex items-center justify-center gap-1">
                  {e === 'normal' && (
                    <>
                      <div className="w-1.5 h-1.5 bg-current rounded-full" />
                      <div className="w-1.5 h-1.5 bg-current rounded-full" />
                    </>
                  )}
                  {e === 'angry' && (
                    <div className="relative flex gap-1">
                      <div className="w-1.5 h-0.5 bg-current rounded-full rotate-45 absolute -top-0.5 -left-0.5" />
                      <div className="w-1.5 h-0.5 bg-current rounded-full -rotate-45 absolute -top-0.5 -right-0.5" />
                      <div className="w-1.5 h-1.5 bg-current rounded-full" />
                      <div className="w-1.5 h-1.5 bg-current rounded-full" />
                    </div>
                  )}
                  {e === 'cute' && (
                    <>
                      <div className="w-2 h-2 bg-current rounded-full relative">
                        <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 bg-white rounded-full" />
                      </div>
                      <div className="w-2 h-2 bg-current rounded-full relative">
                        <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 bg-white rounded-full" />
                      </div>
                    </>
                  )}
                </div>
                <span className="flex items-center gap-1">
                  {e}
                  {guess.eyeType === e && <Check size={12} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mouth Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Guess Mouth
          </label>
          <div className="grid grid-cols-3 gap-3">
            {MOUTHS.map((m) => (
              <button
                key={m}
                onClick={() => setGuess((prev) => ({ ...prev, mouthType: m }))}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-xs font-bold capitalize flex flex-col items-center gap-2",
                  guess.mouthType === m
                    ? "border-green-500 bg-green-50 text-green-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="h-6 flex items-center justify-center">
                  {m === 'smile' && (
                    <div className="w-4 h-2 border-b-2 border-current rounded-full" />
                  )}
                  {m === 'o' && (
                    <div className="w-3 h-3 border-2 border-current rounded-full" />
                  )}
                  {m === 'flat' && (
                    <div className="w-4 h-0.5 bg-current rounded-full" />
                  )}
                </div>
                <span className="flex items-center gap-1">
                  {m}
                  {guess.mouthType === m && <Check size={12} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => onSubmit(guess)}
          className="w-full py-5 bg-pink-500 text-white rounded-2xl font-black text-lg hover:bg-pink-600 active:scale-95 transition-all shadow-xl"
        >
          SUBMIT GUESS
        </button>
      </div>
    </div>
  );
}
