import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Slime, SlimeColor, SlimeCombo, EyeType, MouthType } from '../types';
import SlimePreview from './SlimePreview';
import { cn } from '../lib/utils';
import { Check, Dice5, Wand2, Loader2, Star, Heart, Sparkles } from 'lucide-react';
import { generateSlimeImage } from '../services/slimeImageService';

interface SlimeCreatorProps {
  onSubmit: (slime: Slime) => void;
  isReady: boolean;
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

export default function SlimeCreator({ onSubmit, isReady }: SlimeCreatorProps) {
  const [slime, setSlime] = useState<Slime>({
    color: 'pink',
    combo: 'sparkle',
    eyeType: 'normal',
    mouthType: 'smile',
    seed: Math.floor(Math.random() * 1000),
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateSlime = (updates: Partial<Slime>) => {
    setSlime((prev) => ({ ...prev, ...updates, imageUrl: undefined }));
  };

  const randomize = () => {
    updateSlime({
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      combo: COMBOS[Math.floor(Math.random() * COMBOS.length)],
      eyeType: EYES[Math.floor(Math.random() * EYES.length)],
      mouthType: MOUTHS[Math.floor(Math.random() * MOUTHS.length)],
      seed: Math.floor(Math.random() * 1000),
    });
  };

  const handleMashup = async () => {
    setIsGenerating(true);
    try {
      const imageUrl = await generateSlimeImage(slime);
      setSlime(prev => ({ ...prev, imageUrl }));
    } catch (error) {
      console.error("Failed to generate mashup, using fallback:", error);
      // Fallback to a placeholder image based on slime properties
      const fallbackUrl = `https://picsum.photos/seed/${slime.color}-${slime.combo}-${slime.seed}/400/400`;
      setSlime(prev => ({ ...prev, imageUrl: fallbackUrl }));
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!isReady) {
      setIsSubmitting(false);
    }
  }, [isReady]);

  useEffect(() => {
    let timeout: any;
    if (isSubmitting && !isReady) {
      timeout = setTimeout(() => {
        setIsSubmitting(false);
        console.warn("Submission timed out, resetting button");
      }, 5000);
    }
    return () => clearTimeout(timeout);
  }, [isSubmitting, isReady]);

  const handleLockIn = () => {
    if (!slime.imageUrl) return;
    console.log('Lock In clicked, slime:', slime);
    setIsSubmitting(true);
    onSubmit(slime);
  };

  if (isReady) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
        <SlimePreview {...slime} size="lg" />
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-800 mb-2">SLIME READY!</h2>
          <p className="text-gray-500 animate-pulse">Waiting for opponent to finish...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-12 items-start min-h-[60vh]">
      {/* Left Side: Preview */}
      <div className="w-full lg:w-1/2 flex flex-col items-center gap-8 lg:sticky lg:top-12 bg-gray-50/50 p-8 rounded-[3rem] border-2 border-dashed border-gray-200">
        <SlimePreview {...slime} size="lg" isLoading={isGenerating} />
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-800 uppercase tracking-tight">
            {slime.combo === 'sparkle' && 'Sparkly '}
            {slime.combo === 'heart' && 'Hearty '}
            {slime.combo === 'star' && 'Starry '}
            {slime.color.charAt(0).toUpperCase() + slime.color.slice(1)}
            {slime.mouthType === 'o' ? ' Gloop' : ' Ooze'}
          </h2>
          <p className="text-gray-500">Customize your secret recipe!</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={randomize}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-100 rounded-full font-bold text-gray-600 hover:border-pink-200 hover:text-pink-500 transition-all shadow-sm"
          >
            <Dice5 size={20} />
            Randomize
          </button>
        </div>
      </div>

      {/* Right Side: Controls */}
      <div className="w-full lg:w-1/2 flex flex-col gap-8 bg-white p-8 rounded-3xl shadow-xl border border-gray-50">
        {/* Color Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            1. Base Color
          </label>
          <div className="flex flex-wrap gap-4">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updateSlime({ color: c })}
                className={cn(
                  "w-12 h-12 rounded-2xl transition-all relative flex items-center justify-center",
                  colorMap[c],
                  slime.color === c ? "ring-4 ring-offset-2 ring-gray-200 scale-110" : "opacity-60 hover:opacity-100"
                )}
              >
                {slime.color === c && <Check size={20} className="text-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* Combo Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            2. Special Charm
          </label>
          <div className="grid grid-cols-3 gap-3">
            {COMBOS.map((c) => (
              <button
                key={c}
                onClick={() => updateSlime({ combo: c })}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-sm font-bold capitalize flex flex-col items-center gap-2",
                  slime.combo === c
                    ? "border-pink-500 bg-pink-50 text-pink-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="p-2 bg-white rounded-xl shadow-sm">
                  {c === 'sparkle' && <Sparkles size={20} className="text-yellow-400" />}
                  {c === 'heart' && <Heart size={20} className="text-red-400 fill-red-400" />}
                  {c === 'star' && <Star size={20} className="text-blue-400 fill-blue-400" />}
                </div>
                <span className="flex items-center gap-1">
                  {c}
                  {slime.combo === c && <Check size={14} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Eyes Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            3. Eye Style
          </label>
          <div className="grid grid-cols-3 gap-3">
            {EYES.map((e) => (
              <button
                key={e}
                onClick={() => updateSlime({ eyeType: e })}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-sm font-bold capitalize flex flex-col items-center gap-2",
                  slime.eyeType === e
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="h-8 flex items-center justify-center gap-2">
                  {e === 'normal' && (
                    <>
                      <div className="w-2 h-2 bg-current rounded-full" />
                      <div className="w-2 h-2 bg-current rounded-full" />
                    </>
                  )}
                  {e === 'angry' && (
                    <div className="relative flex gap-2">
                      <div className="w-2 h-1 bg-current rounded-full rotate-45 absolute -top-1 -left-1" />
                      <div className="w-2 h-1 bg-current rounded-full -rotate-45 absolute -top-1 -right-1" />
                      <div className="w-2 h-2 bg-current rounded-full" />
                      <div className="w-2 h-2 bg-current rounded-full" />
                    </div>
                  )}
                  {e === 'cute' && (
                    <>
                      <div className="w-3 h-3 bg-current rounded-full relative">
                        <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-white rounded-full" />
                      </div>
                      <div className="w-3 h-3 bg-current rounded-full relative">
                        <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-white rounded-full" />
                      </div>
                    </>
                  )}
                </div>
                <span className="flex items-center gap-1">
                  {e}
                  {slime.eyeType === e && <Check size={14} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mouth Selection */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            4. Mouth Style
          </label>
          <div className="grid grid-cols-3 gap-3">
            {MOUTHS.map((m) => (
              <button
                key={m}
                onClick={() => updateSlime({ mouthType: m })}
                className={cn(
                  "py-3 px-4 rounded-2xl border-2 transition-all text-sm font-bold capitalize flex flex-col items-center gap-2",
                  slime.mouthType === m
                    ? "border-green-500 bg-green-50 text-green-600"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                )}
              >
                <div className="h-8 flex items-center justify-center">
                  {m === 'smile' && (
                    <div className="w-6 h-3 border-b-2 border-current rounded-full" />
                  )}
                  {m === 'o' && (
                    <div className="w-4 h-4 border-2 border-current rounded-full" />
                  )}
                  {m === 'flat' && (
                    <div className="w-6 h-0.5 bg-current rounded-full" />
                  )}
                </div>
                <span className="flex items-center gap-1">
                  {m}
                  {slime.mouthType === m && <Check size={14} />}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 5: AI Mashup (Mandatory) */}
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              5. AI Mashup (Required)
            </label>
            {slime.imageUrl && (
              <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Ready!
              </span>
            )}
          </div>
          <button
            onClick={handleMashup}
            disabled={isGenerating}
            className={cn(
              "w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-lg transition-all shadow-lg disabled:opacity-50",
              !slime.imageUrl 
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white animate-pulse hover:scale-[1.02]" 
                : "bg-white border-2 border-purple-100 text-purple-600 hover:bg-purple-50"
            )}
          >
            {isGenerating ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <Wand2 size={24} className={cn(!slime.imageUrl && "animate-bounce")} />
            )}
            {!slime.imageUrl ? "GENERATE AI SLIME ✨" : "RE-ROLL MASHUP"}
          </button>
          <p className="text-[10px] text-gray-400 text-center font-medium">
            Gemini AI will create a unique 3D render of your recipe!
          </p>
        </div>

        {/* Step 6: Lock In */}
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            6. Finalize
          </label>
          <button
            onClick={handleLockIn}
            disabled={!slime.imageUrl || isGenerating || isReady || isSubmitting}
            className={cn(
              "w-full py-5 text-white rounded-2xl font-black text-xl active:scale-95 transition-all shadow-xl",
              (!slime.imageUrl || isGenerating || isReady || isSubmitting) 
                ? "bg-gray-200 cursor-not-allowed text-gray-400 shadow-none" 
                : "bg-pink-500 hover:bg-pink-600 shadow-pink-200"
            )}
          >
            {isReady 
              ? "RECIPE LOCKED!" 
              : isSubmitting 
                ? "SUBMITTING..." 
                : isGenerating 
                  ? "WAITING FOR AI..." 
                  : !slime.imageUrl 
                    ? "MASHUP REQUIRED" 
                    : "LOCK IN RECIPE"}
          </button>
        </div>
      </div>
    </div>
  );
}
