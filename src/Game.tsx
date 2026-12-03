import { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import type { GameState, Direction } from './types';
import {
  initializeGame,
  move,
  addRandomTile,
  canMove,
  hasWon,
  saveHistory,
  undo,
  saveBestScore,
} from './gameLogic';
import { useSwipe } from './useSwipe';
import { Board } from './Board';
import { ScoreBoard } from './ScoreBoard';
import { GameOverlay } from './GameOverlay';
import './Game.css';

function useBoardSize() {
  const [size, setSize] = useState(400);
  
  useEffect(() => {
    const updateSize = () => {
      const maxWidth = Math.min(window.innerWidth - 32, 500);
      const maxHeight = window.innerHeight - 280;
      setSize(Math.min(maxWidth, maxHeight, 500));
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  
  return size;
}

export function Game() {
  const [gameState, setGameState] = useState<GameState>(initializeGame);
  const boardSize = useBoardSize();
  const hasShownConfettiRef = useRef(false);
  
  const triggerConfetti = useCallback(() => {
    if (hasShownConfettiRef.current) return;
    hasShownConfettiRef.current = true;
    
    const duration = 3000;
    const end = Date.now() + duration;
    
    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#f67c5f', '#f59563', '#edc22e', '#edcc61'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#f67c5f', '#f59563', '#edc22e', '#edcc61'],
      });
      
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    
    frame();
  }, []);
  
  const handleMove = useCallback(
    (direction: Direction) => {
      setGameState((state) => {
        if (state.gameOver) return state;
        if (state.hasWon && !state.canContinue) return state;
        
        const result = move(state.board, direction);
        if (!result.moved) return state;
        
        const newHistory = saveHistory(state);
        let newBoard = addRandomTile(result.board);
        const newScore = state.score + result.scoreIncrease;
        const newBestScore = Math.max(state.bestScore, newScore);
        
        if (newBestScore > state.bestScore) {
          saveBestScore(newBestScore);
        }
        
        const won = hasWon(newBoard);
        const isFirstWin = won && !state.hasShownWinMessage;
        const gameOver = !canMove(newBoard) && (!won || state.hasShownWinMessage);
        
        return {
          ...state,
          board: newBoard,
          score: newScore,
          bestScore: newBestScore,
          gameOver,
          hasWon: won,
          hasShownWinMessage: state.hasShownWinMessage || isFirstWin,
          canContinue: state.canContinue,
          history: newHistory,
        };
      });
    },
    []
  );
  
  useEffect(() => {
    if (gameState.hasWon && !gameState.hasShownWinMessage) {
      return;
    }
    if (gameState.hasWon && gameState.hasShownWinMessage && !hasShownConfettiRef.current) {
      triggerConfetti();
    }
  }, [gameState.hasWon, gameState.hasShownWinMessage, triggerConfetti]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      
      switch (e.key) {
        case 'ArrowUp':
          handleMove('up');
          break;
        case 'ArrowDown':
          handleMove('down');
          break;
        case 'ArrowLeft':
          handleMove('left');
          break;
        case 'ArrowRight':
          handleMove('right');
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);
  
  useSwipe(handleMove);
  
  const handleNewGame = useCallback(() => {
    hasShownConfettiRef.current = false;
    setGameState((state) => ({
      ...initializeGame(),
      bestScore: state.bestScore,
    }));
  }, []);
  
  const handleContinue = useCallback(() => {
    triggerConfetti();
    setGameState((state) => ({
      ...state,
      canContinue: true,
    }));
  }, [triggerConfetti]);
  
  const handleUndo = useCallback(() => {
    setGameState((state) => undo(state));
  }, []);
  
  const showWinOverlay = gameState.hasWon && !gameState.hasShownWinMessage;
  const showLoseOverlay = gameState.gameOver && !showWinOverlay;
  
  return (
    <div className="game-container">
      <header className="game-header">
        <div className="header-top">
          <h1 className="game-title">2048</h1>
          <ScoreBoard score={gameState.score} bestScore={gameState.bestScore} />
        </div>
        <div className="header-buttons">
          <button className="game-btn" onClick={handleNewGame}>
            新游戏
          </button>
          <button
            className="game-btn secondary"
            onClick={handleUndo}
            disabled={gameState.history.length === 0}
          >
            撤销
          </button>
        </div>
      </header>
      
      <div className="board-wrapper" style={{ width: boardSize, height: boardSize }}>
        <Board board={gameState.board} size={boardSize} />
        {showWinOverlay && (
          <GameOverlay type="win" onNewGame={handleNewGame} onContinue={handleContinue} />
        )}
        {showLoseOverlay && <GameOverlay type="lose" onNewGame={handleNewGame} />}
      </div>
      
      <footer className="game-instructions">
        <p className="instruction-title">游戏说明</p>
        <p className="instruction-text">
          使用 <strong>方向键</strong> 或 <strong>滑动屏幕</strong> 移动所有方块。
          当两个相同数字的方块相撞时，它们会合并成一个！
          目标是合成 <strong>2048</strong>！
        </p>
      </footer>
    </div>
  );
}
