import { useMemo } from 'react';
import { motion } from 'motion/react';
import { SlimeColor, SlimeCombo, EyeType, MouthType } from '../types';
import { Star, Heart, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

interface SlimePreviewProps {
  color: SlimeColor;
  combo?: SlimeCombo;
  eyeType?: EyeType;
  mouthType?: MouthType;
  seed?: number;
  size?: 'sm' | 'md' | 'lg';
  isSilhouette?: boolean;
  imageUrl?: string;
  isLoading?: boolean;
}

const colorMap: Record<SlimeColor, string> = {
  pink: 'from-pink-300 to-pink-500',
  blue: 'from-blue-300 to-blue-500',
  green: 'from-green-300 to-green-500',
  yellow: 'from-yellow-200 to-yellow-400',
};

const shadowMap: Record<SlimeColor, string> = {
  pink: 'shadow-pink-500/40',
  blue: 'shadow-blue-500/40',
  green: 'shadow-green-500/40',
  yellow: 'shadow-yellow-400/40',
};

export default function SlimePreview({ 
  color, 
  combo, 
  eyeType = 'normal', 
  mouthType = 'smile', 
  seed = 0,
  size = 'md', 
  isSilhouette = false,
  imageUrl,
  isLoading = false
}: SlimePreviewProps) {
  const sizeClasses = {
    sm: 'w-20 h-16',
    md: 'w-36 h-28',
    lg: 'w-48 h-40',
  };

  const iconSize = {
    sm: 14,
    md: 18,
    lg: 24,
  };

  if (isLoading) {
    return (
      <div className={cn(sizeClasses[size], "flex items-center justify-center bg-gray-100 rounded-3xl animate-pulse")}>
        <div className="w-1/2 h-1/2 bg-gray-200 rounded-full" />
      </div>
    );
  }

  if (imageUrl) {
    return (
      <div className="relative flex items-center justify-center pointer-events-none">
        {!isSilhouette && (
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className={cn("absolute inset-0 blur-3xl rounded-full", colorMap[color].split(' ')[1].replace('to-', 'bg-'))}
          />
        )}
        <motion.img
          key={imageUrl}
          src={imageUrl}
          alt="Slime"
          referrerPolicy="no-referrer"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            sizeClasses[size],
            "object-contain transition-all duration-500",
            isSilhouette && "grayscale brightness-0 opacity-80"
          )}
          onError={(e) => {
            console.error("Image failed to load:", imageUrl);
            // Optionally handle broken image here
          }}
        />
      </div>
    );
  }

  // Unique "Slimeishness" derived from seed and properties
  const slimeTraits = useMemo(() => {
    // Combine seed with properties to ensure every "mix" feels different
    const s = (seed || 0) + 
              (color.length * 100) + 
              ((combo?.length || 0) * 50) + 
              (eyeType.length * 20) + 
              (mouthType.length * 10);
              
    return {
      wobbleDuration: 3 + (s % 4),
      glowOpacity: 0.1 + (s % 3) * 0.05,
      dripCount: 2 + (s % 3),
      bubbleCount: 3 + (s % 5),
      texture: (s % 3), // 0: plain, 1: dots, 2: stripes
      wobbleIntensity: 1.02 + (s % 5) * 0.02,
      rotationOffset: (s % 10) - 5,
      combinedSeed: s
    };
  }, [seed, color, combo, eyeType, mouthType]);

  // Generate unique shape based on combined seed
  const getShape = (s: number) => {
    // More radical ranges for "wilder" slime shapes
    const r1 = (s % 40) + 25;
    const r2 = ((s * 7) % 40) + 25;
    const r3 = ((s * 13) % 40) + 25;
    const r4 = ((s * 17) % 40) + 25;
    const r5 = ((s * 23) % 35) + 30;
    const r6 = ((s * 29) % 35) + 30;
    return `${r1}% ${100-r1}% ${r2}% ${100-r2}% / ${r3}% ${r5}% ${100-r6}% ${100-r3}%`;
  };

  const dripOffsets = useMemo(() => {
    const s = slimeTraits.combinedSeed;
    return [...Array(slimeTraits.dripCount)].map((_, i) => ({
      left: `${15 + i * (70 / slimeTraits.dripCount) + ((s * (i + 1)) % 10)}%`,
      delay: i * 0.4 + (s % 10) * 0.1,
      height: 8 + ((s * (i + 2)) % 12),
      width: 2 + (s % 2)
    }));
  }, [slimeTraits]);

  const bubbleOffsets = useMemo(() => {
    const s = slimeTraits.combinedSeed;
    return [...Array(slimeTraits.bubbleCount)].map((_, i) => ({
      left: `${(s * (i + 1)) % 100}%`,
      delay: i * 0.5 + (s % 5) * 0.2,
      duration: 1.5 + ((s * (i + 3)) % 2.5),
      size: 1 + ((s * (i + 4)) % 2)
    }));
  }, [slimeTraits]);

  return (
    <div className="relative flex items-center justify-center pointer-events-none">
      {/* Background Glow */}
      {!isSilhouette && (
        <motion.div
          animate={{ 
            scale: [1, 1.2, 0.9, 1], 
            opacity: [slimeTraits.glowOpacity, slimeTraits.glowOpacity * 2, slimeTraits.glowOpacity],
            rotate: [0, 180, 360]
          }}
          transition={{ duration: slimeTraits.wobbleDuration * 2, repeat: Infinity, ease: "linear" }}
          className={cn("absolute inset-0 blur-3xl rounded-full", colorMap[color].split(' ')[1].replace('to-', 'bg-'))}
        />
      )}

      <motion.div
        animate={{
          scaleX: [1, slimeTraits.wobbleIntensity, 2 - slimeTraits.wobbleIntensity, 1],
          scaleY: [1, 2 - slimeTraits.wobbleIntensity, slimeTraits.wobbleIntensity, 1],
          rotate: [slimeTraits.rotationOffset, slimeTraits.rotationOffset + 4, slimeTraits.rotationOffset],
          borderRadius: [
            getShape(slimeTraits.combinedSeed),
            getShape(slimeTraits.combinedSeed + 7),
            getShape(slimeTraits.combinedSeed + 13),
            getShape(slimeTraits.combinedSeed),
          ],
        }}
        transition={{
          duration: slimeTraits.wobbleDuration,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={cn(
          sizeClasses[size],
          "relative overflow-hidden shadow-xl transition-colors duration-500",
          isSilhouette ? 'bg-gray-800' : `bg-gradient-to-br ${colorMap[color]}`,
          !isSilhouette && shadowMap[color]
        )}
      >
        {/* Texture Overlay */}
        {!isSilhouette && (
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            {slimeTraits.texture === 1 && (
              <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
            )}
            {slimeTraits.texture === 2 && (
              <div className="w-full h-full" style={{ backgroundImage: 'linear-gradient(45deg, white 1px, transparent 1px)', backgroundSize: '8px 8px' }} />
            )}
          </div>
        )}

        {/* Bubbles */}
        {!isSilhouette && (
          <div className="absolute inset-0 pointer-events-none">
            {bubbleOffsets.map((b, i) => (
              <motion.div
                key={i}
                initial={{ y: '120%', x: b.left }}
                animate={{ y: '-20%' }}
                transition={{
                  duration: b.duration,
                  repeat: Infinity,
                  delay: b.delay,
                  ease: "linear"
                }}
                style={{ width: b.size * 2, height: b.size * 2 }}
                className="absolute bg-white/20 rounded-full blur-[0.5px]"
              />
            ))}
          </div>
        )}

        {/* Shine effect */}
        {!isSilhouette && (
          <div 
            className="absolute bg-white/30 rounded-full blur-md -rotate-12" 
            style={{
              top: `${8 + (seed % 12)}%`,
              left: `${12 + (seed % 18)}%`,
              width: `${15 + (seed % 15)}%`,
              height: `${10 + (seed % 15)}%`
            }}
          />
        )}

        {/* Combo Items */}
        {!isSilhouette && combo && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="grid grid-cols-2 gap-4 p-4"
            >
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -8, 0],
                    rotate: [0, 20, -20, 0],
                    scale: [1, 1.15, 1],
                  }}
                  transition={{
                    duration: 1.5 + (seed % 2) + (i * 0.3),
                    repeat: Infinity,
                    delay: i * 0.4 + (seed % 5) * 0.1,
                  }}
                  className="text-white/80 drop-shadow-md"
                >
                  {combo === 'sparkle' && <Sparkles size={iconSize[size]} />}
                  {combo === 'heart' && <Heart size={iconSize[size]} fill="currentColor" />}
                  {combo === 'star' && <Star size={iconSize[size]} fill="currentColor" />}
                </motion.div>
              ))}
            </motion.div>
          </div>
        )}
      </motion.div>
      
      {/* Face */}
      {!isSilhouette && (
        <div 
          className="absolute flex flex-col items-center gap-1.5"
          style={{
            top: `${42 + (seed % 15)}%`,
            left: `${50 + ((seed * 4) % 12) - 6}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {/* Eyes */}
          <div className="flex gap-6">
            <motion.div 
              animate={{ 
                scaleY: [1, 0.1, 1],
                height: eyeType === 'angry' ? [10, 6, 10] : [14, 14, 14]
              }}
              transition={{ duration: 3.5 + (seed % 2.5), repeat: Infinity, repeatDelay: 1.5 + (seed % 4) }}
              className={cn(
                "w-2.5 h-3.5 rounded-full", 
                'bg-white',
                eyeType === 'angry' && 'rotate-12'
              )} 
            />
            <motion.div 
              animate={{ 
                scaleY: [1, 0.1, 1],
                height: eyeType === 'angry' ? [10, 6, 10] : [14, 14, 14]
              }}
              transition={{ duration: 3.5 + (seed % 2.5), repeat: Infinity, repeatDelay: 1.5 + (seed % 4) }}
              className={cn(
                "w-2.5 h-3.5 rounded-full", 
                'bg-white',
                eyeType === 'angry' && '-rotate-12'
              )} 
            />
          </div>

          {/* Mouth */}
          <motion.div
            animate={mouthType === 'o' ? { scale: [1, 1.15, 1] } : {}}
            className={cn(
              "bg-white/40 rounded-full",
              mouthType === 'smile' && "w-4 h-1.5",
              mouthType === 'o' && "w-3 h-3",
              mouthType === 'flat' && "w-3.5 h-1"
            )}
          />
        </div>
      )}

      {/* Drips */}
      {!isSilhouette && (
        <div className="absolute -bottom-1 flex w-full justify-around px-2">
          {dripOffsets.map((d, i) => (
            <motion.div
              key={i}
              animate={{ height: [d.height, d.height + 10, d.height], y: [0, 4, 0] }}
              transition={{ duration: 1.8 + (seed % 2) * 0.6, repeat: Infinity, delay: d.delay }}
              style={{ width: d.width * 1.5 }}
              className={cn("rounded-full", colorMap[color].split(' ')[1].replace('to-', 'bg-'))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
