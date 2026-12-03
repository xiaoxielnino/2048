import type { Tile, Direction, GameState, HistoryState } from './types';

const GRID_SIZE = 4;
let tileIdCounter = 0;

export function createEmptyBoard(): (Tile | null)[][] {
  return Array(GRID_SIZE)
    .fill(null)
    .map(() => Array(GRID_SIZE).fill(null));
}

export function getEmptyCells(board: (Tile | null)[][]): { row: number; col: number }[] {
  const emptyCells: { row: number; col: number }[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!board[row][col]) {
        emptyCells.push({ row, col });
      }
    }
  }
  return emptyCells;
}

export function addRandomTile(board: (Tile | null)[][]): (Tile | null)[][] {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) return board;

  const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  
  const newBoard = board.map((r) => [...r]);
  newBoard[row][col] = {
    id: ++tileIdCounter,
    value,
    row,
    col,
    isNew: true,
  };
  
  return newBoard;
}

export function initializeGame(): GameState {
  let board = createEmptyBoard();
  board = addRandomTile(board);
  board = addRandomTile(board);
  
  const bestScore = parseInt(localStorage.getItem('2048-best-score') || '0', 10);
  
  return {
    board,
    score: 0,
    bestScore,
    gameOver: false,
    hasWon: false,
    hasShownWinMessage: false,
    canContinue: false,
    history: [],
  };
}

function cloneBoard(board: (Tile | null)[][]): (Tile | null)[][] {
  return board.map((row) =>
    row.map((tile) => (tile ? { ...tile } : null))
  );
}

function clearTileFlags(board: (Tile | null)[][]): (Tile | null)[][] {
  return board.map((row) =>
    row.map((tile) =>
      tile ? { ...tile, isNew: false, isMerged: false, mergedFrom: undefined } : null
    )
  );
}

interface MoveResult {
  board: (Tile | null)[][];
  scoreIncrease: number;
  moved: boolean;
}

function slideLine(line: (Tile | null)[], rowOrCol: number, isRow: boolean): {
  newLine: (Tile | null)[];
  scoreIncrease: number;
  moved: boolean;
} {
  const tiles = line.filter((t) => t !== null) as Tile[];
  const newLine: (Tile | null)[] = [];
  let scoreIncrease = 0;
  let moved = false;
  
  let i = 0;
  while (i < tiles.length) {
    if (i + 1 < tiles.length && tiles[i].value === tiles[i + 1].value) {
      const mergedValue = tiles[i].value * 2;
      const newTile: Tile = {
        id: ++tileIdCounter,
        value: mergedValue,
        row: isRow ? rowOrCol : newLine.length,
        col: isRow ? newLine.length : rowOrCol,
        isMerged: true,
        mergedFrom: [tiles[i].id, tiles[i + 1].id],
      };
      newLine.push(newTile);
      scoreIncrease += mergedValue;
      i += 2;
    } else {
      const newPos = newLine.length;
      const tile = tiles[i];
      const newTile: Tile = {
        ...tile,
        row: isRow ? rowOrCol : newPos,
        col: isRow ? newPos : rowOrCol,
        isNew: false,
        isMerged: false,
      };
      newLine.push(newTile);
      i += 1;
    }
  }
  
  while (newLine.length < GRID_SIZE) {
    newLine.push(null);
  }
  
  for (let j = 0; j < GRID_SIZE; j++) {
    const original = line[j];
    const updated = newLine[j];
    if (original === null && updated !== null) moved = true;
    else if (original !== null && updated === null) moved = true;
    else if (original !== null && updated !== null && original.value !== updated.value) moved = true;
    else if (original !== null && updated !== null) {
      if (isRow && original.col !== j) moved = true;
      if (!isRow && original.row !== j) moved = true;
    }
  }
  
  return { newLine, scoreIncrease, moved };
}

export function move(board: (Tile | null)[][], direction: Direction): MoveResult {
  let newBoard = clearTileFlags(cloneBoard(board));
  let totalScore = 0;
  let anyMoved = false;
  
  if (direction === 'left') {
    for (let row = 0; row < GRID_SIZE; row++) {
      const line = newBoard[row];
      const { newLine, scoreIncrease, moved } = slideLine(line, row, true);
      newBoard[row] = newLine;
      totalScore += scoreIncrease;
      if (moved) anyMoved = true;
    }
  } else if (direction === 'right') {
    for (let row = 0; row < GRID_SIZE; row++) {
      const line = [...newBoard[row]].reverse();
      const { newLine, scoreIncrease, moved } = slideLine(line, row, true);
      newBoard[row] = newLine.reverse();
      totalScore += scoreIncrease;
      if (moved) anyMoved = true;
    }
  } else if (direction === 'up') {
    for (let col = 0; col < GRID_SIZE; col++) {
      const line = newBoard.map((row) => row[col]);
      const { newLine, scoreIncrease, moved } = slideLine(line, col, false);
      for (let row = 0; row < GRID_SIZE; row++) {
        newBoard[row][col] = newLine[row];
      }
      totalScore += scoreIncrease;
      if (moved) anyMoved = true;
    }
  } else if (direction === 'down') {
    for (let col = 0; col < GRID_SIZE; col++) {
      const line = newBoard.map((row) => row[col]).reverse();
      const { newLine, scoreIncrease, moved } = slideLine(line, col, false);
      const reversed = newLine.reverse();
      for (let row = 0; row < GRID_SIZE; row++) {
        newBoard[row][col] = reversed[row];
      }
      totalScore += scoreIncrease;
      if (moved) anyMoved = true;
    }
  }
  
  return {
    board: newBoard,
    scoreIncrease: totalScore,
    moved: anyMoved,
  };
}

export function canMove(board: (Tile | null)[][]): boolean {
  if (getEmptyCells(board).length > 0) return true;
  
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const tile = board[row][col];
      if (!tile) continue;
      
      if (col + 1 < GRID_SIZE && board[row][col + 1]?.value === tile.value) return true;
      if (row + 1 < GRID_SIZE && board[row + 1][col]?.value === tile.value) return true;
    }
  }
  
  return false;
}

export function hasWon(board: (Tile | null)[][]): boolean {
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (board[row][col]?.value === 2048) return true;
    }
  }
  return false;
}

export function saveHistory(state: GameState): HistoryState[] {
  const historyEntry: HistoryState = {
    board: cloneBoard(state.board),
    score: state.score,
  };
  return [...state.history.slice(-9), historyEntry];
}

export function undo(state: GameState): GameState {
  if (state.history.length === 0) return state;
  
  const lastState = state.history[state.history.length - 1];
  return {
    ...state,
    board: lastState.board,
    score: lastState.score,
    history: state.history.slice(0, -1),
    gameOver: false,
  };
}

export function saveBestScore(score: number): void {
  localStorage.setItem('2048-best-score', score.toString());
}
