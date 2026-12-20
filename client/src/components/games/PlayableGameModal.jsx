import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCcw, Trophy, ExternalLink, Gamepad2 } from 'lucide-react';
import GlassButton from '../common/GlassButton';
import { safeExternalUrl } from '../../utils/url';

// 2048 Game Helper
const getInitialBoard = () => {
  const board = Array(4).fill(0).map(() => Array(4).fill(0));
  addRandomTile(board);
  addRandomTile(board);
  return board;
};

const addRandomTile = (board) => {
  const empty = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length > 0) {
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    board[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
};

const PlayableGameModal = ({ isOpen, onClose, game }) => {
  const [board, setBoard] = useState(getInitialBoard);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // Space Shooter State
  const canvasRef = useRef(null);
  const [shooterScore, setShooterScore] = useState(0);
  const [shooterHealth, setShooterHealth] = useState(100);
  const [shooterOver, setShooterOver] = useState(false);
  const shooterOverRef = useRef(false);

  useEffect(() => {
    shooterOverRef.current = shooterOver;
  }, [shooterOver]);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setBoard(getInitialBoard());
      setScore(0);
      setGameOver(false);
      setShooterScore(0);
      setShooterHealth(100);
      setShooterOver(false);
    }
  }, [isOpen, game]);

  // Space Shooter Canvas Engine
  useEffect(() => {
    if (!isOpen || !game || game.gameType !== 'playable_space_shooter') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let player = { x: canvas.width / 2 - 15, y: canvas.height - 40, width: 30, height: 20, speed: 6 };
    let bullets = [];
    let enemies = [];
    let keys = {};
    let enemySpawnCounter = 0;

    const handleKeyDown = (e) => {
      keys[e.key] = true;
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, width: 4, height: 10, speed: 7 });
      }
    };

    const handleKeyUp = (e) => {
      keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const gameLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Starfield background
      ctx.fillStyle = '#06110C';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Player Movement
      if ((keys['ArrowLeft'] || keys['a']) && player.x > 0) player.x -= player.speed;
      if ((keys['ArrowRight'] || keys['d']) && player.x < canvas.width - player.width) player.x += player.speed;

      // Draw Player Ship
      ctx.fillStyle = '#39FF88';
      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y);
      ctx.lineTo(player.x, player.y + player.height);
      ctx.lineTo(player.x + player.width, player.y + player.height);
      ctx.fill();

      // Bullets
      ctx.fillStyle = '#FFC900';
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        ctx.fillRect(bullets[i].x, bullets[i].y, bullets[i].width, bullets[i].height);
        if (bullets[i].y < 0) bullets.splice(i, 1);
      }

      // Spawn Enemies
      enemySpawnCounter++;
      if (enemySpawnCounter % 40 === 0) {
        enemies.push({
          x: Math.random() * (canvas.width - 25),
          y: -20,
          width: 25,
          height: 20,
          speed: 2 + Math.random() * 2
        });
      }

      // Draw and Update Enemies
      ctx.fillStyle = '#D41514';
      for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.y += enemy.speed;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

        // Bullet collision
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (
            b.x < enemy.x + enemy.width &&
            b.x + b.width > enemy.x &&
            b.y < enemy.y + enemy.height &&
            b.y + b.height > enemy.y
          ) {
            enemies.splice(i, 1);
            bullets.splice(j, 1);
            setShooterScore((s) => s + 50);
            break;
          }
        }

        // Bottom hit
        if (enemy && enemy.y > canvas.height) {
          enemies.splice(i, 1);
          setShooterHealth((h) => {
            const nh = h - 20;
            if (nh <= 0) setShooterOver(true);
            return Math.max(0, nh);
          });
        }
      }

      if (shooterOverRef.current) return;
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isOpen, game]);

  // 2048 Movement Logic
  const move2048 = (direction) => {
    if (gameOver) return;

    let newBoard = board.map(row => [...row]);
    let moved = false;
    let earned = 0;

    const slide = (row) => {
      let filtered = row.filter(val => val !== 0);
      for (let i = 0; i < filtered.length - 1; i++) {
        if (filtered[i] === filtered[i + 1]) {
          filtered[i] *= 2;
          earned += filtered[i];
          filtered[i + 1] = 0;
        }
      }
      filtered = filtered.filter(val => val !== 0);
      while (filtered.length < 4) filtered.push(0);
      return filtered;
    };

    if (direction === 'left') {
      for (let r = 0; r < 4; r++) {
        const newRow = slide(newBoard[r]);
        if (newRow.join(',') !== newBoard[r].join(',')) moved = true;
        newBoard[r] = newRow;
      }
    } else if (direction === 'right') {
      for (let r = 0; r < 4; r++) {
        const reversed = [...newBoard[r]].reverse();
        const newRow = slide(reversed).reverse();
        if (newRow.join(',') !== newBoard[r].join(',')) moved = true;
        newBoard[r] = newRow;
      }
    } else if (direction === 'up') {
      for (let c = 0; c < 4; c++) {
        const col = [newBoard[0][c], newBoard[1][c], newBoard[2][c], newBoard[3][c]];
        const newCol = slide(col);
        for (let r = 0; r < 4; r++) {
          if (newBoard[r][c] !== newCol[r]) moved = true;
          newBoard[r][c] = newCol[r];
        }
      }
    } else if (direction === 'down') {
      for (let c = 0; c < 4; c++) {
        const col = [newBoard[3][c], newBoard[2][c], newBoard[1][c], newBoard[0][c]];
        const newCol = slide(col);
        for (let r = 0; r < 4; r++) {
          if (newBoard[3 - r][c] !== newCol[r]) moved = true;
          newBoard[3 - r][c] = newCol[r];
        }
      }
    }

    if (moved) {
      addRandomTile(newBoard);
      setBoard(newBoard);
      const newScore = score + earned;
      setScore(newScore);
      if (newScore > highScore) setHighScore(newScore);

      // Check if any valid 2048 moves remain
      let hasMoves = false;
      for (let r = 0; r < 4 && !hasMoves; r++) {
        for (let c = 0; c < 4 && !hasMoves; c++) {
          if (newBoard[r][c] === 0) hasMoves = true;
          else if (r < 3 && newBoard[r][c] === newBoard[r + 1][c]) hasMoves = true;
          else if (c < 3 && newBoard[r][c] === newBoard[r][c + 1]) hasMoves = true;
        }
      }
      if (!hasMoves) setGameOver(true);
    }
  };

  useEffect(() => {
    if (!isOpen || !game || game.gameType !== 'playable_2048') return;

    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'ArrowUp') move2048('up');
        if (e.key === 'ArrowDown') move2048('down');
        if (e.key === 'ArrowLeft') move2048('left');
        if (e.key === 'ArrowRight') move2048('right');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, game, board, score]);

  if (!isOpen || !game) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
      <div className="
        relative w-full max-w-2xl
        liquid-glass-elevated rounded-3xl p-6 sm:p-8
        border border-white/20 shadow-2xl bg-[#06110C]/95 text-white
      ">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <Gamepad2 className="w-6 h-6 text-[#A31C1B]" />
            <div>
              <h3 className="text-xl font-bold text-white">{game.title}</h3>
              <p className="text-xs text-white/50">{game.genre} • Interactive Game Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2048 Mode */}
        {game.gameType === 'playable_2048' && (
          <div className="flex flex-col items-center">
            {/* Scoreboard */}
            <div className="flex items-center justify-between w-full max-w-xs mb-4">
              <div className="liquid-glass px-4 py-2 rounded-xl text-center">
                <span className="text-[10px] text-white/50 block font-semibold">SCORE</span>
                <span className="text-base font-bold text-white font-mono">{score}</span>
              </div>
              <button
                onClick={() => { setBoard(getInitialBoard()); setScore(0); setGameOver(false); }}
                className="p-2.5 rounded-xl liquid-glass text-white/70 hover:text-white"
                title="Restart"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <div className="liquid-glass px-4 py-2 rounded-xl text-center">
                <span className="text-[10px] text-white/50 block font-semibold flex items-center gap-1 justify-center">
                  <Trophy className="w-3 h-3 text-amber-400" /> BEST
                </span>
                <span className="text-base font-bold text-amber-400 font-mono">{highScore}</span>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-black/60 border border-white/10 w-72 sm:w-80 aspect-square">
              {board.map((row, r) =>
                row.map((val, c) => {
                  let tileColor = 'bg-white/5 text-white/20';
                  if (val === 2) tileColor = 'bg-white/15 text-white';
                  else if (val === 4) tileColor = 'bg-amber-400/20 text-amber-300 font-bold';
                  else if (val === 8) tileColor = 'bg-orange-500/30 text-orange-400 font-bold';
                  else if (val === 16) tileColor = 'bg-red-500/30 text-red-400 font-bold';
                  else if (val >= 32) tileColor = 'bg-[#A31C1B] text-white font-black shadow-lg';

                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`
                        rounded-xl flex items-center justify-center text-lg sm:text-xl font-bold select-none
                        transition-transform duration-100 ${tileColor}
                      `}
                    >
                      {val > 0 ? val : ''}
                    </div>
                  );
                })
              )}
            </div>

            {/* Touch / D-Pad controls for mobile */}
            <div className="grid grid-cols-3 gap-2 mt-4 w-44">
              <div />
              <button onClick={() => move2048('up')} className="p-2 rounded-xl liquid-glass text-center font-bold text-sm">↑</button>
              <div />
              <button onClick={() => move2048('left')} className="p-2 rounded-xl liquid-glass text-center font-bold text-sm">←</button>
              <button onClick={() => move2048('down')} className="p-2 rounded-xl liquid-glass text-center font-bold text-sm">↓</button>
              <button onClick={() => move2048('right')} className="p-2 rounded-xl liquid-glass text-center font-bold text-sm">→</button>
            </div>
          </div>
        )}

        {/* Space Shooter Mode */}
        {game.gameType === 'playable_space_shooter' && (
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-between w-full max-w-sm mb-3">
              <span className="text-xs font-mono font-bold text-[#39FF88]">HEALTH: {shooterHealth}%</span>
              <span className="text-xs font-mono font-bold text-[#FFC900]">SCORE: {shooterScore}</span>
            </div>

            <div className="relative">
              <canvas
                ref={canvasRef}
                width={400}
                height={300}
                className="rounded-2xl border border-white/20 shadow-xl max-w-full"
              />
              {shooterOver && (
                <div className="absolute inset-0 bg-black/80 rounded-2xl flex flex-col items-center justify-center p-4 text-center">
                  <p className="text-xl font-black text-red-400 mb-1">GAME OVER</p>
                  <p className="text-xs text-white/70 mb-3">Final Score: {shooterScore}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShooterScore(0);
                      setShooterHealth(100);
                      setShooterOver(false);
                      shooterOverRef.current = false;
                    }}
                    className="px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-white/50 mt-3">
              Controls: <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">A / D</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">← / →</kbd> to move, <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">Space</kbd> to fire laser.
            </p>
          </div>
        )}

        {/* External Launch Mode */}
        {game.gameType === 'external' && (
          <div className="text-center py-6">
            <img
              src={game.banner}
              alt={game.title}
              className="w-full h-48 object-cover rounded-2xl mb-6 border border-white/15"
            />
            <h4 className="text-lg font-bold text-white mb-2">Official Portal Launch</h4>
            <p className="text-sm text-white/60 max-w-md mx-auto mb-6">
              {game.description}
            </p>
            <a
              href={safeExternalUrl(game.launchUrl) || 'https://www.google.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#A31C1B] hover:bg-[#b82221] text-white font-bold transition-all shadow-lg"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Launch Official Destination</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayableGameModal;
