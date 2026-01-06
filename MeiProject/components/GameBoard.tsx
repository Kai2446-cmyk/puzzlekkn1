import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PuzzleData, PieceState } from '../types';
import { generateJigsawPath } from '../utils/jigsawPath';
import { SNAP_THRESHOLD, GAME_TIME_SECONDS } from '../constants';
import Timer from './Timer';
import SuccessModal from './SuccessModal';

interface GameBoardProps {
  puzzle: PuzzleData;
  onExit: () => void;
  onWin: () => void;
}

interface WrongFeedback {
  x: number;
  y: number;
  id: number;
}

const GameBoard: React.FC<GameBoardProps> = ({ puzzle, onExit, onWin }) => {
  const [pieces, setPieces] = useState<PieceState[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [activePieceId, setActivePieceId] = useState<string | null>(null);
  const [wrongFeedback, setWrongFeedback] = useState<WrongFeedback | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [countdown, setCountdown] = useState<number | 'GO' | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME_SECONDS);
  const [scoreAnim, setScoreAnim] = useState(false);
  
  const tableRef = useRef<HTMLDivElement>(null);
  const [boardOffset, setBoardOffset] = useState({ x: 0, y: 0 });

  const pieceSize = 110; 
  const padding = 60; 

  const calculateBoardCenter = useCallback(() => {
    if (!tableRef.current) return;
    const rect = tableRef.current.getBoundingClientRect();
    const boardW = puzzle.cols * pieceSize;
    const boardH = puzzle.rows * pieceSize;
    const offsetX = (rect.width - boardW) / 2;
    const offsetY = (rect.height - boardH) / 2;
    setBoardOffset({ x: offsetX, y: offsetY });
  }, [puzzle.cols, puzzle.rows]);

  useEffect(() => {
    const timeout = setTimeout(calculateBoardCenter, 50);
    const shelfHeight = 128;
    const windowHeight = window.innerHeight;
    const windowWidth = window.innerWidth;
    
    const newPieces: PieceState[] = [];
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const id = `piece-${r}-${c}`;
        const index = r * puzzle.cols + c;
        const trayX = Math.random() * (windowWidth - pieceSize - 250) + 100;
        const trayY = windowHeight - shelfHeight + Math.random() * (shelfHeight - pieceSize - 20) + 10;

        newPieces.push({
          id,
          row: r,
          col: c,
          currentPos: { x: trayX, y: trayY },
          targetPos: { x: c * pieceSize, y: r * pieceSize },
          isLocked: false,
          zIndex: 10 + index
        });
      }
    }
    setPieces(newPieces);

    window.addEventListener('resize', calculateBoardCenter);
    return () => {
      window.removeEventListener('resize', calculateBoardCenter);
      clearTimeout(timeout);
    };
  }, [puzzle, calculateBoardCenter]);

  const startCountdown = () => {
    setIsStarting(false);
    let count = 3;
    setCountdown(count);

    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else if (count === 0) {
        setCountdown('GO');
      } else {
        clearInterval(timer);
        setCountdown(null);
      }
    }, 1000);
  };

  const handleMouseDown = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    if (isFinished || isTimeUp || countdown !== null || isStarting) return;
    
    const piece = pieces.find(p => p.id === id);
    if (!piece || piece.isLocked) return;

    setActivePieceId(id);
    setPieces(prev => prev.map(p => 
      p.id === id ? { ...p, zIndex: 2000 } : p
    ));
  };

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!activePieceId || isTimeUp || countdown !== null) return;

    const clientX = 'touches' in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

    const x = clientX - (pieceSize / 2);
    const y = clientY - (pieceSize / 2);

    setPieces(prev => prev.map(p => 
      p.id === activePieceId ? { ...p, currentPos: { x, y } } : p
    ));
  }, [activePieceId, isTimeUp, countdown]);

  const handleMouseUp = useCallback((e: MouseEvent | TouchEvent) => {
    if (!activePieceId || isTimeUp || countdown !== null) return;

    setPieces(prev => {
      const active = prev.find(p => p.id === activePieceId);
      if (!active || !tableRef.current) return prev;

      const tableRect = tableRef.current.getBoundingClientRect();
      const slotScreenX = tableRect.left + boardOffset.x + active.targetPos.x;
      const slotScreenY = tableRect.top + boardOffset.y + active.targetPos.y;

      const dist = Math.sqrt(
        Math.pow(active.currentPos.x - slotScreenX, 2) + 
        Math.pow(active.currentPos.y - slotScreenY, 2)
      );

      if (dist < SNAP_THRESHOLD) {
        setScore(s => s + 100);
        setScoreAnim(true);
        setTimeout(() => setScoreAnim(false), 500);

        const updated = prev.map(p => 
          p.id === activePieceId 
            ? { ...p, currentPos: { x: slotScreenX, y: slotScreenY }, isLocked: true, zIndex: 1 } 
            : p
        );
        if (updated.every(p => p.isLocked)) {
           const timeBonus = timeLeft * 50;
           setScore(s => s + timeBonus);
           setTimeout(() => setIsFinished(true), 800);
        }
        return updated;
      } else {
        const clientX = 'touches' in e ? (e as TouchEvent).changedTouches[0].clientX : (e as MouseEvent).clientX;
        const clientY = 'touches' in e ? (e as TouchEvent).changedTouches[0].clientY : (e as MouseEvent).clientY;
        
        const boardW = puzzle.cols * pieceSize;
        const boardH = puzzle.rows * pieceSize;
        const boardScreenX = tableRect.left + boardOffset.x;
        const boardScreenY = tableRect.top + boardOffset.y;
        
        const isNearBoard = 
          clientX > boardScreenX - 40 && 
          clientX < boardScreenX + boardW + 40 &&
          clientY > boardScreenY - 40 && 
          clientY < boardScreenY + boardH + 40;

        if (isNearBoard) {
          setWrongFeedback({ x: clientX, y: clientY, id: Date.now() });
          setTimeout(() => setWrongFeedback(null), 800);
        }
        return prev;
      }
    });

    setActivePieceId(null);
  }, [activePieceId, boardOffset, isTimeUp, countdown, puzzle.cols, puzzle.rows, timeLeft]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp as any);
    window.addEventListener('touchmove', handleMouseMove, { passive: false });
    window.addEventListener('touchend', handleMouseUp as any);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp as any);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp as any);
    };
  }, [handleMouseMove, handleMouseUp]);

  const renderBoardSlots = () => {
    const slots = [];
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const path = generateJigsawPath(r, c, puzzle.rows, puzzle.cols, pieceSize, pieceSize);
        slots.push(
          <path 
            key={`slot-${r}-${c}`}
            d={path}
            transform={`translate(${c * pieceSize}, ${r * pieceSize})`}
            fill="#065f46"
            fillOpacity="0.08"
            stroke="#065f46"
            strokeWidth="1.5"
            strokeOpacity="0.2"
            strokeDasharray="4 4"
          />
        );
      }
    }
    return slots;
  };

  return (
    <div 
      className="relative w-full h-screen flex flex-col bg-[#f0fdf4] overflow-hidden fixed inset-0 touch-none"
      style={{ touchAction: 'none' }}
    >
      {/* 1. HUD Navbar */}
      <div className="h-24 shrink-0 px-10 flex justify-between items-center bg-white border-b-4 border-emerald-100 z-[100] shadow-md">
        <button onClick={onExit} className="bg-white border-b-4 border-red-200 p-3 rounded-2xl text-red-500 hover:bg-red-50 active:translate-y-1 active:border-b-0 transition-all shadow-sm">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        
        <div className="text-center">
            <h2 className="text-4xl font-fredoka text-emerald-900 tracking-tighter uppercase">{puzzle.title}</h2>
            <p className="text-[10px] font-bold text-emerald-500/60 uppercase tracking-widest mt-0.5">{puzzle.rows} x {puzzle.cols} Puzzle • HijauYu</p>
        </div>

        <div className="flex items-center gap-6">
          <Timer 
            initialSeconds={GAME_TIME_SECONDS} 
            isActive={!isFinished && !isTimeUp && countdown === null && !isStarting} 
            onTimeUp={() => setIsTimeUp(true)} 
          />
          <InternalTimerEffect isActive={!isFinished && !isTimeUp && countdown === null && !isStarting} onTick={(t) => setTimeLeft(t)} />
        </div>
      </div>

      {/* 2. Playable Area & Score Sidebar */}
      <div className="flex-1 relative flex overflow-hidden touch-none">
        
        {/* Main Table Surface */}
        <div ref={tableRef} className="flex-1 relative bg-[#f8fafc] shadow-inner p-8 flex items-center justify-center overflow-hidden touch-none">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/pinstriped-suit.png")' }}></div>
          
          <div 
            className="absolute bg-[#dae9cc] border-[14px] border-[#5d4037] shadow-[0_35px_80px_-20px_rgba(0,0,0,0.35)] rounded-[3rem] overflow-hidden"
            style={{
              width: puzzle.cols * pieceSize + 28,
              height: puzzle.rows * pieceSize + 28,
              left: boardOffset.x - 14,
              top: boardOffset.y - 14,
            }}
          >
             <div className="absolute inset-0 opacity-[0.02] grayscale pointer-events-none select-none">
                  <img src={puzzle.image} className="w-full h-full object-cover" />
             </div>
             <svg 
                width={puzzle.cols * pieceSize} 
                height={puzzle.rows * pieceSize} 
                className="absolute top-0 left-0 pointer-events-none"
              >
                {renderBoardSlots()}
             </svg>
          </div>
        </div>

        {/* SCORE SIDEBAR - RIGHT SIDE */}
        <div className="w-64 bg-white/40 backdrop-blur-xl border-l-4 border-emerald-100 flex flex-col items-center py-10 px-4 z-[90]">
            <div className="w-full bg-emerald-600 p-1 rounded-3xl mb-8 shadow-lg rotate-1">
                <div className="bg-white rounded-[1.4rem] p-6 text-center border-2 border-emerald-100">
                    <p className="text-[10px] font-black text-emerald-300 uppercase tracking-[0.3em] mb-1">SCORE</p>
                    <p className={`text-5xl font-fredoka text-emerald-600 transition-all duration-300 ${scoreAnim ? 'scale-125 text-yellow-500' : 'scale-100'}`}>
                        {score}
                    </p>
                </div>
            </div>

            <div className="flex-1 space-y-6 w-full">
                <div className="bg-white/80 p-5 rounded-[2rem] border-2 border-emerald-50 shadow-sm">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Progress</p>
                    <div className="h-4 w-full bg-emerald-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-500" 
                          style={{ width: `${(pieces.filter(p => p.isLocked).length / pieces.length) * 100}%` }}
                        />
                    </div>
                    <p className="text-right text-xs font-bold text-emerald-600 mt-2">
                        {pieces.filter(p => p.isLocked).length}/{pieces.length} Pieces
                    </p>
                </div>

                <div className="bg-yellow-50 p-5 rounded-[2rem] border-2 border-yellow-100 shadow-sm animate-pulse-slow">
                    <p className="text-[9px] font-bold text-yellow-600 uppercase tracking-widest mb-1">Time Bonus</p>
                    <p className="text-2xl font-fredoka text-yellow-700">+{timeLeft * 50}</p>
                </div>

                <div className="pt-10 flex flex-col items-center opacity-20 pointer-events-none">
                    <div className="text-6xl mb-2">🌿</div>
                    <p className="font-fredoka text-emerald-900 text-sm">HijauYu</p>
                </div>
            </div>
        </div>
      </div>

      {/* 3. Piece Shelf (Bottom) */}
      <div className="h-32 shrink-0 bg-[#4e342e] border-t-8 border-[#3e2723] relative z-[50] shadow-[0_-15px_45px_rgba(0,0,0,0.5)] touch-none">
        <div className="absolute inset-4 bg-black/20 rounded-[2rem] shadow-inner flex flex-col items-center justify-center border border-white/5">
            <span className="text-white/10 font-fredoka text-xs uppercase tracking-[1.2em] mb-1 select-none">RAK KEPINGAN PUZZLE</span>
        </div>
      </div>

      {/* 4. Draggable Pieces (Global Layer) */}
      <div className="fixed inset-0 pointer-events-none z-[150] touch-none">
        {pieces.map((p) => {
          const path = generateJigsawPath(p.row, p.col, puzzle.rows, puzzle.cols, pieceSize, pieceSize);
          const isActive = activePieceId === p.id;
          const canDrag = !isFinished && !isTimeUp && countdown === null && !isStarting;
          
          return (
            <div
              key={p.id}
              onMouseDown={(e) => handleMouseDown(p.id, e)}
              onTouchStart={(e) => handleMouseDown(p.id, e)}
              className={`absolute pointer-events-auto transition-shadow ${p.isLocked || !canDrag ? '' : 'cursor-grab active:cursor-grabbing'}`}
              style={{
                left: p.currentPos.x,
                top: p.currentPos.y,
                width: pieceSize + padding,
                height: pieceSize + padding,
                zIndex: isActive ? 3000 : p.isLocked ? 1 : p.zIndex,
                transform: `translate(${-padding/2}px, ${-padding/2}px) ${isActive ? 'scale(1.15)' : 'scale(1)'}`,
                transition: isActive ? 'none' : 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s',
                opacity: (isTimeUp || isStarting || countdown !== null) && !p.isLocked ? 0.3 : 1,
                touchAction: 'none'
              }}
            >
              <svg 
                width={pieceSize + padding} 
                height={pieceSize + padding} 
                viewBox={`${-padding/2} ${-padding/2} ${pieceSize + padding} ${pieceSize + padding}`}
                className={`${isActive ? 'drop-shadow-[0_25px_30px_rgba(0,0,0,0.6)]' : p.isLocked ? 'drop-shadow-sm' : 'drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]'}`}
              >
                <defs>
                  <clipPath id={`clip-${p.id}`}>
                    <path d={path} />
                  </clipPath>
                </defs>
                <path d={path} fill="white" stroke={p.isLocked ? "white" : "#064e3b"} strokeWidth={p.isLocked ? 1.5 : 2.5} />
                <g clipPath={`url(#clip-${p.id})`}>
                    <image href={puzzle.image} width={puzzle.cols * pieceSize} height={puzzle.rows * pieceSize} x={-p.targetPos.x} y={-p.targetPos.y} preserveAspectRatio="none" />
                </g>
              </svg>
            </div>
          );
        })}
      </div>

      {/* Overlays */}
      {isStarting && (
        <div className="fixed inset-0 z-[1000] bg-[#064e3b]/60 backdrop-blur-md flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white p-12 rounded-[4rem] border-[12px] border-emerald-400 shadow-2xl text-center transform animate-pop max-w-lg w-full">
            <div className="text-8xl mb-6 animate-bounce">🌱</div>
            <h2 className="text-5xl font-fredoka text-emerald-800 mb-4 uppercase">Siap Main?</h2>
            <p className="text-xl text-emerald-600/80 mb-10 font-bold">Susun cepat untuk skor maksimal!</p>
            <button 
              onClick={startCountdown}
              className="group w-full bg-[#10b981] hover:bg-[#059669] text-white font-fredoka text-4xl py-8 rounded-[2.5rem] shadow-[0_12px_0_0_#065f46] hover:shadow-[0_6px_0_0_#065f46] hover:translate-y-[6px] active:translate-y-[12px] active:shadow-none transition-all flex items-center justify-center gap-4"
            >
              MULAI!
              <span className="text-5xl group-hover:rotate-12 transition-transform">🚀</span>
            </button>
          </div>
        </div>
      )}

      {countdown !== null && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center pointer-events-none bg-black/10">
          <div key={countdown} className={`text-[15rem] md:text-[25rem] font-fredoka animate-countdown-pop drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]
              ${countdown === 3 ? 'text-yellow-400' : ''}
              ${countdown === 2 ? 'text-orange-400' : ''}
              ${countdown === 1 ? 'text-red-400' : ''}
              ${countdown === 'GO' ? 'text-emerald-500' : ''}
            `}>
            {countdown}
          </div>
        </div>
      )}

      {wrongFeedback && (
        <div className="fixed z-[5000] pointer-events-none animate-wrong-pop" style={{ left: wrongFeedback.x, top: wrongFeedback.y }}>
          <div className="relative -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="bg-red-500 text-white font-fredoka text-7xl px-7 py-3 rounded-3xl border-[6px] border-white shadow-2xl rotate-12">X</div>
          </div>
        </div>
      )}

      {isTimeUp && !isFinished && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#064e3b]/80 backdrop-blur-xl animate-fade-in">
              <div className="bg-white p-12 rounded-[4rem] text-center shadow-2xl border-[10px] border-red-500 transform animate-pop max-w-sm mx-auto">
                  <div className="text-8xl mb-6">⏳</div>
                  <h2 className="text-5xl font-fredoka text-red-600 mb-2 uppercase">Yah Habis!</h2>
                  <p className="text-xl text-slate-500 mb-10 font-bold">Waktunya habis, coba lagi yuk!</p>
                  <button onClick={onExit} className="bg-red-500 hover:bg-red-600 text-white font-fredoka text-3xl py-6 w-full rounded-full shadow-[0_10px_0_0_#991b1b] active:translate-y-2 active:shadow-none transition-all">ULANGI ♻️</button>
              </div>
          </div>
      )}

      {isFinished && <SuccessModal score={score} onNext={onWin} />}

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.02); opacity: 0.9; }
        }
        .animate-pulse-slow { animation: pulse-slow 3s ease-in-out infinite; }
        @keyframes countdown-pop {
          0% { transform: scale(0) rotate(-20deg); opacity: 0; }
          40% { transform: scale(1.2) rotate(10deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 0; }
        }
        .animate-countdown-pop { animation: countdown-pop 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
        .animate-pop { animation: pop 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pop { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes wrong-pop {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 0; }
        }
        .animate-wrong-pop { animation: wrong-pop 0.8s ease-out forwards; }
      `}</style>
    </div>
  );
};

const InternalTimerEffect: React.FC<{isActive: boolean, onTick: (t: number) => void}> = ({isActive, onTick}) => {
    const [t, setT] = useState(GAME_TIME_SECONDS);
    useEffect(() => {
        let interval: any;
        if(isActive && t > 0) {
            interval = setInterval(() => {
                setT(prev => {
                    const next = prev - 1;
                    onTick(next);
                    return next;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isActive, t, onTick]);
    return null;
}

export default GameBoard;