/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Trophy, Music, Gamepad2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 150;

const TRACKS = [
  {
    id: 1,
    title: "Neon Pulse",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "text-cyan-400",
    glow: "shadow-cyan-500/50"
  },
  {
    id: 2,
    title: "Cyber Drift",
    artist: "Neural Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "text-magenta-400",
    glow: "shadow-magenta-500/50"
  },
  {
    id: 3,
    title: "Synth Wave",
    artist: "Digital Dream",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "text-lime-400",
    glow: "shadow-lime-500/50"
  }
];

// --- Components ---

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  // Music State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Game Logic ---

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on snake
      const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case 'r':
        case 'R':
          resetGame();
          break;
        case ' ':
          setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  // --- Music Logic ---

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Audio play failed", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipTrack = (dir: 'next' | 'prev') => {
    let nextIndex;
    if (dir === 'next') {
      nextIndex = (currentTrackIndex + 1) % TRACKS.length;
    } else {
      nextIndex = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
    }
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed", e));
    }
  }, [currentTrackIndex, isPlaying]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-500/10 blur-[120px] rounded-full" />
      </div>

      <header className="mb-12 text-center z-10 w-full max-w-2xl mx-auto">
        <motion.div 
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          className="h-16 w-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-lime-400 mb-6 shadow-[0_0_40px_rgba(34,211,238,0.2)]" 
        />
        <p className="text-slate-400 text-xs font-mono tracking-[0.5em] uppercase">Retro Arcade x Synthwave Player</p>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 items-center max-w-7xl w-full z-10">
        
        {/* Left Panel: Stats */}
        <div className="hidden lg:flex flex-col gap-6">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 mb-4 text-cyan-400">
              <Trophy size={20} className="drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              <h2 className="font-bold uppercase tracking-wider text-sm">Leaderboard</h2>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="border border-cyan-500/40 px-3 py-2 rounded-sm bg-cyan-500/5">
                  <span className="text-slate-400 text-[10px] uppercase font-mono tracking-widest">Current Score</span>
                </div>
                <span className="text-5xl font-black text-cyan-400 tabular-nums leading-none">{score}</span>
              </div>
              <div className="h-px bg-slate-800/50" />
              <div className="flex justify-between items-center">
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-widest pl-2">High Score</span>
                <span className="text-5xl font-black text-fuchsia-500 tabular-nums leading-none">{highScore}</span>
              </div>
            </div>
          </motion.div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4 text-lime-400">
              <Gamepad2 size={20} className="drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]" />
              <h2 className="font-bold uppercase tracking-wider text-sm">Controls</h2>
            </div>
            <ul className="space-y-2 text-xs font-mono text-slate-400">
              <li className="flex justify-between"><span>ARROWS</span> <span>MOVE</span></li>
              <li className="flex justify-between"><span>SPACE</span> <span>PAUSE</span></li>
              <li className="flex justify-between"><span>R</span> <span>RESTART</span></li>
            </ul>
          </div>
        </div>

        {/* Center Panel: Snake Game */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-fuchsia-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-slate-950 border-2 border-slate-800 rounded-lg overflow-hidden shadow-2xl">
            <div 
              className="grid bg-slate-900/20"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                width: 'min(80vw, 500px)',
                height: 'min(80vw, 500px)',
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                const x = i % GRID_SIZE;
                const y = Math.floor(i / GRID_SIZE);
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isFood = food.x === x && food.y === y;

                return (
                  <div 
                    key={i} 
                    className={`
                      relative transition-all duration-150
                      ${isSnake ? 'z-10' : 'z-0'}
                    `}
                  >
                    {isSnake && (
                      <motion.div 
                        layoutId={`snake-${x}-${y}`}
                        className={`absolute inset-[1px] rounded-sm ${isHead ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'bg-cyan-600/50'}`}
                      />
                    )}
                    {isFood && (
                      <motion.div 
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="absolute inset-1.5 bg-fuchsia-600 rounded-full shadow-[0_0_20px_rgba(217,70,239,0.9)]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Game Over Overlay */}
            <AnimatePresence>
              {(gameOver || isPaused) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
                >
                  {gameOver ? (
                    <>
                      <h3 className="text-4xl font-black text-fuchsia-500 mb-2 italic uppercase tracking-tighter">System Failure</h3>
                      <p className="text-slate-400 mb-6 font-mono text-sm">SNAKE_COLLISION_DETECTED</p>
                      <button 
                        onClick={resetGame}
                        className="flex items-center gap-2 px-8 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold rounded-full transition-all shadow-[0_0_20px_rgba(217,70,239,0.4)] hover:shadow-[0_0_30_rgba(217,70,239,0.6)]"
                      >
                        <RefreshCw size={18} className="drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                        REBOOT SYSTEM
                      </button>
                    </>
                  ) : (
                    <>
                      <h3 className="text-7xl font-black text-cyan-400 mb-4 italic uppercase tracking-tighter drop-shadow-[0_0_20px_rgba(34,211,238,0.5)]">Paused</h3>
                      <p className="text-slate-400 mb-10 font-mono text-xs tracking-[0.4em] uppercase">Awaiting_Input...</p>
                      <button 
                        onClick={() => setIsPaused(false)}
                        className="flex items-center gap-3 px-12 py-4 bg-cyan-500 hover:bg-cyan-400 text-white font-black rounded-full transition-all shadow-[0_0_30px_rgba(6,182,212,0.6)] hover:scale-105 active:scale-95"
                      >
                        <Play size={24} fill="currentColor" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                        <span className="tracking-widest uppercase italic">Resume</span>
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Panel: Music Player */}
        <div className="flex flex-col gap-6">
          <motion.div 
            layout
            className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl relative overflow-hidden"
          >
            {/* Visualizer Mock */}
            <div className="flex items-end gap-1 h-12 mb-8 opacity-60">
              {Array.from({ length: 24 }).map((_, i) => (
                <motion.div 
                  key={i}
                  animate={{ height: isPlaying ? [8, 32, 16, 44, 12] : 8 }}
                  transition={{ repeat: Infinity, duration: 0.4 + Math.random() * 0.6, delay: i * 0.03 }}
                  className="flex-1 bg-cyan-500/80 rounded-t-[1px]"
                />
              ))}
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-xl bg-slate-800 ${currentTrack.color}`}>
                <Music size={24} className="drop-shadow-[0_0_8px_currentColor]" />
              </div>
              <div>
                <h3 className="font-black uppercase tracking-tight leading-tight">{currentTrack.title}</h3>
                <p className="text-slate-500 text-xs font-mono uppercase">{currentTrack.artist}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-8">
              <button onClick={() => skipTrack('prev')} className="text-slate-400 hover:text-white transition-colors">
                <SkipBack size={24} className="drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]" />
              </button>
              <button 
                onClick={togglePlay}
                className={`w-16 h-16 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700 transition-all ${isPlaying ? 'scale-110 shadow-[0_0_30px_rgba(255,255,255,0.1)]' : ''}`}
              >
                {isPlaying ? (
                  <Pause size={32} fill="currentColor" className="drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                ) : (
                  <Play size={32} fill="currentColor" className="ml-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                )}
              </button>
              <button onClick={() => skipTrack('next')} className="text-slate-400 hover:text-white transition-colors">
                <SkipForward size={24} className="drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]" />
              </button>
            </div>

            <audio 
              ref={audioRef}
              src={currentTrack.url}
              onEnded={() => skipTrack('next')}
            />

            <div className="space-y-4">
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: isPlaying ? '100%' : '0%' }}
                  transition={{ duration: 180, ease: "linear" }}
                  className={`h-full ${currentTrack.color.replace('text', 'bg')}`}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 uppercase">
                <span>00:00</span>
                <span>03:00</span>
              </div>
            </div>
          </motion.div>

          {/* Track List */}
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl backdrop-blur-xl">
            <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] mb-4 px-2">Playlist</h4>
            <div className="space-y-1">
              {TRACKS.map((track, idx) => (
                <button 
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full flex items-center justify-between p-3.5 rounded-lg transition-all ${currentTrackIndex === idx ? 'bg-slate-800/90 text-white shadow-[inset_0_0_20px_rgba(217,70,239,0.05)] ring-1 ring-slate-700' : 'text-slate-500 hover:bg-slate-800/40'}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-mono opacity-40">0{idx + 1}</span>
                    <span className="text-xs font-black uppercase tracking-widest">{track.title}</span>
                  </div>
                  {currentTrackIndex === idx && isPlaying && (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className={`w-1.5 h-1.5 rounded-full ${track.color.replace('text', 'bg')}`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Stats (Visible on small screens) */}
      <div className="lg:hidden mt-8 flex gap-4 z-10">
        <div className="bg-slate-900/50 border border-slate-800 px-6 py-3 rounded-full backdrop-blur-xl flex items-center gap-4">
          <span className="text-slate-500 text-[10px] uppercase font-mono">Score</span>
          <span className="text-xl font-black text-cyan-400">{score}</span>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 px-6 py-3 rounded-full backdrop-blur-xl flex items-center gap-4">
          <span className="text-slate-500 text-[10px] uppercase font-mono">Best</span>
          <span className="text-xl font-black text-fuchsia-400">{highScore}</span>
        </div>
      </div>

      <footer className="mt-12 text-slate-600 text-[10px] font-mono uppercase tracking-[0.3em] z-10">
        &copy; 2026 Neon Arcade Systems // v1.0.4
      </footer>
    </div>
  );
}
