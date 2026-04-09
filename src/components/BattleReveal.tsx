import { motion } from 'motion/react';
import { Player } from '../types';
import SlimePreview from './SlimePreview';
import { Trophy, Swords, RefreshCw } from 'lucide-react';

interface BattleRevealProps {
  players: Player[];
  playerId: string;
  onExit: () => void;
}

export default function BattleReveal({ players, playerId, onExit }: BattleRevealProps) {
  const me = players.find(p => p.playerId === playerId) || players[0];
  const opponent = players.find(p => p.playerId !== playerId) || players[1];

  const getResult = () => {
    if (me.score > opponent.score) return 'WIN';
    if (me.score < opponent.score) return 'LOSE';
    return 'TIE';
  };

  const result = getResult();

  return (
    <div className="flex flex-col items-center gap-12 min-h-[60vh] py-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="text-center"
      >
        <div className="flex items-center justify-center gap-4 mb-4">
          <Swords size={48} className="text-pink-500" />
          <h2 className="text-7xl font-black text-gray-900 tracking-tighter">
            {result}!
          </h2>
          <Swords size={48} className="text-pink-500" />
        </div>
        <p className="text-gray-500 font-bold uppercase tracking-widest">
          The Battle Results are in!
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 w-full max-w-4xl">
        {/* My Slime vs Opponent's Guess */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col items-center gap-6 bg-white p-8 rounded-3xl shadow-xl border border-gray-100"
        >
          <div className="text-center">
            <h3 className="text-xl font-black text-gray-800 uppercase">Your Slime</h3>
            <p className="text-gray-400 text-sm">{me.name}</p>
          </div>
          <SlimePreview {...me.slime!} size="md" imageUrl={me.slime?.imageUrl} />
          <div className="w-full h-px bg-gray-100" />
          <div className="text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
              Opponent's Guess
            </p>
            <div className="flex gap-2 justify-center">
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${opponent.guess?.color === me.slime?.color ? 'bg-green-500' : 'bg-red-500'}`}>
                Color: {opponent.guess?.color || 'Missed'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${opponent.guess?.combo === me.slime?.combo ? 'bg-green-500' : 'bg-red-500'}`}>
                Charm: {opponent.guess?.combo || 'Missed'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Opponent's Slime vs My Guess */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col items-center gap-6 bg-white p-8 rounded-3xl shadow-xl border border-gray-100"
        >
          <div className="text-center">
            <h3 className="text-xl font-black text-gray-800 uppercase">Opponent's Slime</h3>
            <p className="text-gray-400 text-sm">{opponent.name}</p>
          </div>
          <SlimePreview {...opponent.slime!} size="md" imageUrl={opponent.slime?.imageUrl} />
          <div className="w-full h-px bg-gray-100" />
          <div className="text-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
              Your Guess
            </p>
            <div className="flex gap-2 justify-center">
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${me.guess?.color === opponent.slime?.color ? 'bg-green-500' : 'bg-red-500'}`}>
                Color: {me.guess?.color || 'Missed'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${me.guess?.combo === opponent.slime?.combo ? 'bg-green-500' : 'bg-red-500'}`}>
                Charm: {me.guess?.combo || 'Missed'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-8 text-2xl font-black">
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase">Your Score</p>
            <p className="text-pink-500">{me.score}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase">Opponent Score</p>
            <p className="text-gray-800">{opponent.score}</p>
          </div>
        </div>

        <button
          onClick={onExit}
          className="mt-4 px-12 py-5 bg-gray-900 text-white rounded-2xl font-black text-lg hover:bg-black active:scale-95 transition-all shadow-xl flex items-center gap-3"
        >
          <RefreshCw size={24} />
          BACK TO LOBBY
        </button>
      </div>
    </div>
  );
}
