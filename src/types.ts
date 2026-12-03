export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  isNew?: boolean;
  isMerged?: boolean;
  mergedFrom?: number[];
}

export interface Position {
  row: number;
  col: number;
}

export interface GameState {
  board: (Tile | null)[][];
  score: number;
  bestScore: number;
  gameOver: boolean;
  hasWon: boolean;
  hasShownWinMessage: boolean;
  canContinue: boolean;
  history: HistoryState[];
}

export interface HistoryState {
  board: (Tile | null)[][];
  score: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';
