import { useState, useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { GameState, Slime } from '../types';
import GameLobby from './GameLobby';
import SlimeCreator from './SlimeCreator';
import SlimeGuesser from './SlimeGuesser';
import BattleReveal from './BattleReveal';
import { motion, AnimatePresence } from 'motion/react';
import { Users, ShieldAlert, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Game() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use user metadata for name if available
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('slime_name') || '');

  const [playerId] = useState(() => {
    const saved = localStorage.getItem('slime_player_id');
    if (saved) return saved;
    const newId = 'p_' + Math.random().toString(36).substring(2, 9);
    localStorage.setItem('slime_player_id', newId);
    return newId;
  });

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('game_state', (state: GameState) => {
      setGameState(state);
      setIsSearching(false);
    });

    newSocket.on('timer_tick', (timer: number) => {
      setGameState((prev) => prev ? { ...prev, timer } : null);
    });

    newSocket.on('connect_error', () => {
      setError('Connection lost. Reconnecting...');
    });

    newSocket.on('error', (msg: string) => {
      setError(msg);
      setIsSearching(false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const me = useMemo(() => {
    if (!gameState) return null;
    return gameState.players.find((p) => p.playerId === playerId);
  }, [gameState, playerId]);

  const opponent = useMemo(() => {
    if (!gameState) return null;
    return gameState.players.find((p) => p.playerId !== playerId);
  }, [gameState, playerId]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleJoin = (name: string) => {
    if (!socket) return;
    setIsSearching(true);
    setPlayerName(name);
    socket.emit('join_game', { name, playerId });
  };

  const handleJoinAI = (name: string) => {
    if (!socket) return;
    setIsSearching(true);
    setPlayerName(name);
    socket.emit('join_ai_game', { name, playerId });
  };

  const handleCreateSlime = (slime: Slime) => {
    if (!socket || !gameState) return;
    socket.emit('submit_slime', { roomId: gameState.roomId, playerId, slime });
  };

  const handleSubmitGuess = (guess: Slime) => {
    if (!socket || !gameState) return;
    socket.emit('submit_guess', { roomId: gameState.roomId, playerId, guess });
  };

  const handlePlayAgain = () => {
    if (!socket || !gameState) return;
    socket.emit('play_again', { roomId: gameState.roomId, playerId });
  };

  const handleExit = () => {
    if (socket) {
      socket.disconnect();
      const newSocket = io();
      setSocket(newSocket);
      
      newSocket.on('game_state', (state: GameState) => {
        setGameState(state);
        setIsSearching(false);
      });

      newSocket.on('timer_tick', (timer: number) => {
        setGameState((prev) => prev ? { ...prev, timer } : null);
      });
    }
    setGameState(null);
    setIsSearching(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 relative">
      {/* Connection Status Indicator */}
      <div className="fixed top-4 right-4 flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur rounded-full border border-gray-100 shadow-sm z-50">
        <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-green-500" : "bg-red-500")} />
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-pink-200">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              {gameState ? 'Current Room' : 'Player Profile'}
            </p>
            <p className="text-sm font-black text-gray-800">
              {isSearching ? 'Searching...' : gameState ? gameState.roomId : playerName || 'Guest'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 px-4 py-2 rounded-full text-xs font-bold border border-red-100">
              <ShieldAlert size={16} />
              {error}
            </div>
          )}
          <button 
            onClick={handleExit}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-bold transition-colors"
          >
            <RefreshCw size={16} />
            Reset
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!gameState ? (
          <motion.div
            key="lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <GameLobby onJoin={handleJoin} onJoinAI={handleJoinAI} isSearching={isSearching} />
          </motion.div>
        ) : (
          <motion.div
            key={gameState.status}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {gameState.status === 'creating' && (
              <SlimeCreator 
                onSubmit={handleCreateSlime} 
                isReady={me?.isReady || false} 
              />
            )}
            {gameState.status === 'guessing' && (
              <SlimeGuesser 
                onSubmit={handleSubmitGuess} 
                timer={gameState.timer}
                isReady={me?.isReady || false} 
                mySlime={me?.slime}
                targetSlime={opponent?.slime}
              />
            )}
            {gameState.status === 'revealing' && (
              <BattleReveal 
                players={gameState.players} 
                playerId={playerId}
                onExit={handleExit}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="mt-24 pt-8 border-t border-gray-100 flex justify-between items-center text-gray-400 text-xs font-bold uppercase tracking-widest">
        <p>© 2026 Slime Battle Labs</p>
        <div className="flex gap-6">
          <p>Real-time Engine Active</p>
          <p>v1.0.0</p>
        </div>
      </div>
    </div>
  );
}
