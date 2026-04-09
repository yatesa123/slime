import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());
  
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
    },
    maxHttpBufferSize: 1e7, // 10MB buffer to handle base64 images
  });

  const PORT = 3000;

  // Game state management
  const rooms = new Map();
  const intervals = new Map<string, NodeJS.Timeout>();

  const stopInterval = (roomId: string) => {
    const interval = intervals.get(roomId);
    if (interval) {
      clearInterval(interval);
      intervals.delete(roomId);
    }
  };

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_game', ({ name, playerId }) => {
      let roomToJoin = null;
      console.log(`Player ${name} (${playerId}) joining game...`);

      // Find an available room
      for (const [roomId, room] of rooms.entries()) {
        if (room.players.length < 2 && room.status === 'lobby' && !room.players.some((p: any) => p.isAI)) {
          roomToJoin = roomId;
          break;
        }
      }

      if (!roomToJoin) {
        roomToJoin = `room_${Math.random().toString(36).substring(7)}`;
        rooms.set(roomToJoin, {
          roomId: roomToJoin,
          players: [],
          status: 'lobby',
          timer: 0,
        });
      }

      const room = rooms.get(roomToJoin);
      const newPlayer = {
        id: socket.id,
        playerId,
        name: name || `Player ${room.players.length + 1}`,
        score: 0,
        isReady: false,
      };

      room.players.push(newPlayer);
      socket.join(roomToJoin);

      socket.emit('game_state', room);
      io.to(roomToJoin).emit('game_state', room);

      if (room.players.length === 2) {
        room.status = 'creating';
        socket.emit('game_state', room);
        io.to(roomToJoin).emit('game_state', room);
      }
    });

    socket.on('join_ai_game', ({ name, playerId }) => {
      const roomId = `ai_room_${Math.random().toString(36).substring(7)}`;
      console.log(`[JOIN_AI] Player ${name} (${playerId}) joining AI game. Room: ${roomId}`);
      const colors = ['pink', 'blue', 'green', 'yellow'];
      const combos = ['sparkle', 'heart', 'star'];
      const eyes = ['normal', 'angry', 'cute'];
      const mouths = ['smile', 'o', 'flat'];

      const aiPlayer = {
        id: 'ai_bot',
        playerId: 'ai_bot_id',
        name: 'SlimeBot 3000',
        score: 0,
        isReady: true,
        isAI: true,
        slime: {
          color: colors[Math.floor(Math.random() * colors.length)],
          combo: combos[Math.floor(Math.random() * combos.length)],
          eyeType: eyes[Math.floor(Math.random() * eyes.length)],
          mouthType: mouths[Math.floor(Math.random() * mouths.length)],
          seed: Math.floor(Math.random() * 1000000),
        }
      };

      const humanPlayer = {
        id: socket.id,
        playerId,
        name: name || 'Player 1',
        score: 0,
        isReady: false,
      };

      const room = {
        roomId,
        players: [humanPlayer, aiPlayer],
        status: 'creating',
        timer: 0,
      };

      rooms.set(roomId, room);
      socket.join(roomId);
      console.log(`[JOIN_AI] Room ${roomId} created with players:`, room.players.map((p: any) => p.playerId));
      socket.emit('game_state', room);
      io.to(roomId).emit('game_state', room);
    });

    socket.on('submit_slime', ({ roomId, playerId, slime }) => {
      socket.join(roomId);
      console.log(`[SUBMIT_SLIME] Player ${playerId} submitting slime for room ${roomId}`);
      const room = rooms.get(roomId);
      if (!room) {
        console.error(`[SUBMIT_SLIME] Room ${roomId} not found for submit_slime. Available rooms:`, Array.from(rooms.keys()));
        socket.emit('error', 'Game session not found. Please try joining again.');
        return;
      }

      console.log(`[SUBMIT_SLIME] Players in room ${roomId}:`, room.players.map((p: any) => ({ id: p.id, playerId: p.playerId, name: p.name, isAI: p.isAI, isReady: p.isReady })));
      const player = room.players.find((p: any) => p.playerId === playerId);
      if (player) {
        console.log(`[SUBMIT_SLIME] Found player ${player.name} (${playerId}), marking as ready.`);
        player.id = socket.id; // Update socket ID in case of reconnection
        player.slime = slime;
        player.isReady = true;
      } else {
        console.error(`[SUBMIT_SLIME] Player ${playerId} not found in room ${roomId}. Searching by socket.id...`);
        const playerBySocket = room.players.find((p: any) => p.id === socket.id);
        if (playerBySocket) {
          console.log(`[SUBMIT_SLIME] Found player by socket.id: ${playerBySocket.name}. Updating their playerId to ${playerId}`);
          playerBySocket.playerId = playerId;
          playerBySocket.slime = slime;
          playerBySocket.isReady = true;
        } else {
          console.error(`[SUBMIT_SLIME] Player ${playerId} (and socket ${socket.id}) NOT found in room ${roomId}`);
        }
      }

      const aiPlayer = room.players.find((p: any) => p.isAI);

      if (room.players.every((p: any) => p.isReady)) {
        console.log(`[SUBMIT_SLIME] All players ready in room ${roomId}. Transitioning to guessing.`);
        room.status = 'guessing';
        room.players.forEach((p: any) => (p.isReady = false));
        room.timer = 10;
        io.to(roomId).emit('game_state', room);

        // AI makes a guess after a short delay
        if (aiPlayer) {
          setTimeout(() => {
            if (!rooms.has(roomId)) return;
            const currentRoom = rooms.get(roomId);
            const currentAi = currentRoom.players.find((p: any) => p.isAI);
            
            const colors = ['pink', 'blue', 'green', 'yellow'];
            const combos = ['sparkle', 'heart', 'star'];
            const eyes = ['normal', 'angry', 'cute'];
            const mouths = ['smile', 'o', 'flat'];
            
            currentAi.guess = {
              color: colors[Math.floor(Math.random() * colors.length)],
              combo: combos[Math.floor(Math.random() * combos.length)],
              eyeType: eyes[Math.floor(Math.random() * eyes.length)],
              mouthType: mouths[Math.floor(Math.random() * mouths.length)],
            };
            currentAi.isReady = true;
            
            // If human already guessed, move to reveal
            const human = currentRoom.players.find((p: any) => !p.isAI);
            if (human && human.isReady) {
              currentRoom.status = 'revealing';
              calculateResults(currentRoom);
              io.to(roomId).emit('game_state', currentRoom);
            } else {
              io.to(roomId).emit('game_state', currentRoom);
            }
          }, 2000 + Math.random() * 3000);
        }

        // Start guessing timer
        stopInterval(roomId);
        const interval = setInterval(() => {
          room.timer--;
          io.to(roomId).emit('timer_tick', room.timer);

          if (room.timer <= 0) {
            stopInterval(roomId);
            if (room.status === 'guessing') {
              room.status = 'revealing';
              calculateResults(room);
              io.to(roomId).emit('game_state', room);
            }
          }
        }, 1000);
        intervals.set(roomId, interval);
      } else {
        console.log(`[SUBMIT_SLIME] Not all players ready in room ${roomId}. Emitting current state.`);
        io.to(roomId).emit('game_state', room);
      }
    });

    socket.on('submit_guess', ({ roomId, playerId, guess }) => {
      socket.join(roomId);
      const room = rooms.get(roomId);
      if (!room) {
        socket.emit('error', 'Game session not found.');
        return;
      }

      const player = room.players.find((p: any) => p.playerId === playerId);
      if (player) {
        player.id = socket.id;
        player.guess = guess;
        player.isReady = true;
      }

      if (room.players.every((p: any) => p.isReady)) {
        room.status = 'revealing';
        stopInterval(roomId);
        calculateResults(room);
        io.to(roomId).emit('game_state', room);
      } else {
        io.to(roomId).emit('game_state', room);
      }
    });

    socket.on('play_again', ({ roomId, playerId }) => {
      const room = rooms.get(roomId);
      if (!room) {
        socket.emit('error', 'Game session not found.');
        return;
      }

      const player = room.players.find((p: any) => p.playerId === playerId);
      if (player) {
        player.id = socket.id;
        player.isReady = true;
      }

      const aiPlayer = room.players.find((p: any) => p.isAI);

      if (room.players.every((p: any) => p.isReady)) {
        room.status = 'creating';
        const colors = ['pink', 'blue', 'green', 'yellow'];
        const combos = ['sparkle', 'heart', 'star'];
        const eyes = ['normal', 'angry', 'cute'];
        const mouths = ['smile', 'o', 'flat'];

        room.players.forEach((p: any) => {
          p.isReady = p.isAI ? true : false;
          p.slime = p.isAI ? {
            color: colors[Math.floor(Math.random() * colors.length)],
            combo: combos[Math.floor(Math.random() * combos.length)],
            eyeType: eyes[Math.floor(Math.random() * eyes.length)],
            mouthType: mouths[Math.floor(Math.random() * mouths.length)],
            seed: Math.floor(Math.random() * 1000000),
          } : undefined;
          p.guess = undefined;
          p.score = 0;
        });
        io.to(roomId).emit('game_state', room);
      } else {
        io.to(roomId).emit('game_state', room);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      for (const [roomId, room] of rooms.entries()) {
        const playerIndex = room.players.findIndex((p: any) => p.id === socket.id);
        if (playerIndex !== -1) {
          room.players.splice(playerIndex, 1);
          if (room.players.length === 0) {
            stopInterval(roomId);
            rooms.delete(roomId);
          } else {
            room.status = 'lobby';
            io.to(roomId).emit('game_state', room);
          }
        }
      }
    });
  });

  function calculateResults(room: any) {
    const p1 = room.players[0];
    const p2 = room.players[1];

    if (!p1 || !p2) return;

    // P1 guesses P2's slime
    if (p1.guess && p2.slime) {
      if (p1.guess.color === p2.slime.color) p1.score += 2;
      if (p1.guess.combo === p2.slime.combo) p1.score += 1;
      if (p1.guess.eyeType === p2.slime.eyeType) p1.score += 1;
      if (p1.guess.mouthType === p2.slime.mouthType) p1.score += 1;
    }

    // P2 guesses P1's slime
    if (p2.guess && p1.slime) {
      if (p2.guess.color === p1.slime.color) p2.score += 2;
      if (p2.guess.combo === p1.slime.combo) p2.score += 1;
      if (p2.guess.eyeType === p1.slime.eyeType) p2.score += 1;
      if (p2.guess.mouthType === p1.slime.mouthType) p2.score += 1;
    }
  }

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
