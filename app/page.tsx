'use client';

import { useState, useEffect } from 'react';
import { X, Circle, RotateCcw, User, Users, Play } from 'lucide-react';
import {
  SquareValue,
  calculateWinner,
  isDraw,
  getBestMove,
  Difficulty,
} from '../lib/gameLogic';

export default function Home() {
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);
  const [gameMode, setGameMode] = useState<'single' | 'multi'>('single');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Derived state
  const { winner, line } = calculateWinner(board);
  const draw = isDraw(board);

  // Handle AI turn
  useEffect(() => {
    if (gameMode === 'single' && !xIsNext && !winner && !draw && gameStarted) {
      const makeAiMove = async () => {
        setIsAiThinking(true);
        // Add a small delay to make it feel more natural
        await new Promise((resolve) => setTimeout(resolve, 600));

        const aiMoveIndex = getBestMove(board, difficulty, 'O');
        
        if (aiMoveIndex !== -1) {
          const newBoard = [...board];
          newBoard[aiMoveIndex] = 'O';
          setBoard(newBoard);
          setXIsNext(true);
        }
        setIsAiThinking(false);
      };

      makeAiMove();
    }
  }, [xIsNext, gameMode, board, winner, draw, difficulty, gameStarted]);

  const handleSquareClick = (index: number) => {
    if (board[index] || winner || (gameMode === 'single' && !xIsNext) || isAiThinking) {
      return;
    }

    const newBoard = [...board];
    newBoard[index] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setGameStarted(false);
    setIsAiThinking(false);
  };

  const playAgain = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setIsAiThinking(false);
  };

  const renderSquare = (index: number) => {
    const isWinningSquare = line?.includes(index);
    const value = board[index];

    return (
      <button
        key={index}
        className={`h-24 w-24 sm:h-32 sm:w-32 flex items-center justify-center text-4xl sm:text-6xl rounded-2xl glass-panel transition-all duration-300
          ${!value && !winner && (!isAiThinking || (gameMode === 'multi' || xIsNext)) ? 'hover-glow hover:bg-white/10 cursor-pointer' : 'cursor-default'}
          ${isWinningSquare ? 'bg-white/20 shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105' : ''}
        `}
        onClick={() => handleSquareClick(index)}
        aria-label={`Square ${index}`}
        disabled={!!winner || !!draw || !!value || isAiThinking || (gameMode === 'single' && !xIsNext && gameStarted)}
      >
        {value === 'X' && (
          <X className="w-16 h-16 sm:w-20 sm:h-20 text-brand-cyan glow-text-cyan animate-pop-in" strokeWidth={2.5} />
        )}
        {value === 'O' && (
          <Circle className="w-14 h-14 sm:w-16 sm:h-16 text-brand-purple glow-text-purple animate-pop-in" strokeWidth={3} />
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 flex flex-col items-center justify-center p-4 selection:bg-brand-cyan/30 overflow-hidden relative">
      
      {/* Decorative ambient blurred blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-cyan/10 rounded-full blur-3xl opacity-50 mix-blend-screen pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-purple/10 rounded-full blur-3xl opacity-50 mix-blend-screen pointer-events-none" />

      <main className="z-10 flex flex-col items-center max-w-2xl w-full glass-panel p-6 sm:p-10 rounded-3xl animate-pop-in border border-slate-700/50">
        
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-brand-cyan to-brand-purple bg-clip-text text-transparent pb-2 drop-shadow-sm">
            Tic Tac Toe
          </h1>
        </div>

        {/* Game Setup / Menu */}
        {!gameStarted && (
          <div className="flex flex-col items-center space-y-6 w-full animate-pop-in">
            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
              <button
                onClick={() => setGameMode('single')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-medium transition-all duration-300 ${
                  gameMode === 'single'
                    ? 'bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/50 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    : 'glass-panel text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <User size={20} />
                1 Player
              </button>
              <button
                onClick={() => setGameMode('multi')}
                className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-medium transition-all duration-300 ${
                  gameMode === 'multi'
                    ? 'bg-brand-purple/20 text-brand-purple border border-brand-purple/50 shadow-[0_0_15px_rgba(192,132,252,0.2)]'
                    : 'glass-panel text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Users size={20} />
                2 Players
              </button>
            </div>

            {gameMode === 'single' && (
              <div className="w-full space-y-3">
                <p className="text-sm font-medium text-slate-400 text-center uppercase tracking-widest">Difficulty</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['easy', 'medium', 'high', 'expert'] as Difficulty[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`px-3 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                        difficulty === level
                          ? 'bg-gradient-to-r from-brand-cyan/80 to-brand-cyan text-slate-950 shadow-md'
                          : 'glass-panel text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setGameStarted(true)}
              className="mt-8 flex items-center justify-center gap-2 w-full max-w-xs px-8 py-4 bg-gradient-to-r from-brand-cyan to-brand-purple text-white font-bold rounded-2xl hover:opacity-90 hover:scale-105 transition-all duration-300 shadow-lg shadow-brand-purple/20"
            >
              <Play size={20} fill="currentColor" />
              Start Game
            </button>
          </div>
        )}

        {/* Game Board Section */}
        {gameStarted && (
          <div className="flex flex-col items-center w-full animate-pop-in">
            {/* Status Header */}
            <div className="flex items-center justify-between w-full mb-8 px-4 h-12">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Mode</span>
                <span className="text-sm sm:text-base font-medium text-slate-200">
                  {gameMode === 'single' ? `vs AI (${difficulty})` : 'Player vs Player'}
                </span>
              </div>
              
              <div className={`px-4 py-2 rounded-full glass-panel font-bold text-lg flex items-center gap-2 ${
                winner === 'X' ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30 border' :
                winner === 'O' ? 'bg-brand-purple/10 text-brand-purple border-brand-purple/30 border' :
                draw ? 'bg-slate-800 text-slate-300 border-slate-600 border' :
                xIsNext ? 'text-brand-cyan' : 'text-brand-purple'
              }`}>
                {winner ? (
                  <>Winner: {winner}</>
                ) : draw ? (
                  <>It's a Draw!</>
                ) : isAiThinking ? (
                  <span className="animate-pulse">AI thinking...</span>
                ) : (
                   <>Turn: {xIsNext ? 'X' : 'O'}</>
                )}
              </div>
              
              <button 
                onClick={resetGame}
                className="p-2 text-slate-400 hover:text-slate-200 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                title="Return to Menu"
              >
                <User size={20} className={gameMode==='single' ? 'initial' : 'hidden'}/>
                <Users size={20} className={gameMode==='multi' ? 'initial' : 'hidden'}/>
              </button>
            </div>

            {/* Board */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-10 w-fit">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(renderSquare)}
            </div>

            {/* Post Match Actions */}
            {(winner || draw) && (
              <div className="flex gap-4 animate-pop-in w-full max-w-xs">
                <button
                  onClick={playAgain}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-brand-cyan to-brand-purple text-white font-bold rounded-xl hover:opacity-90 hover:scale-[1.02] shadow-lg transition-all"
                >
                  <RotateCcw size={20} />
                  Play Again
                </button>
              </div>
            )}
            
             {!(winner || draw) && (
               <div className="h-14"></div> // Spacer to keep layout jump minimal
             )}
          </div>
        )}
      </main>

    </div>
  );
}
