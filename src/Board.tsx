import { useMemo } from 'react';
import type { Tile } from './types';
import { TileComponent } from './Tile';
import './Board.css';

interface BoardProps {
  board: (Tile | null)[][];
  size: number;
}

const GRID_SIZE = 4;

export function Board({ board, size }: BoardProps) {
  const gap = Math.round(size * 0.03);
  const cellSize = Math.round((size - gap * (GRID_SIZE + 1)) / GRID_SIZE);
  
  const tiles = useMemo(() => {
    const result: Tile[] = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const tile = board[row][col];
        if (tile) {
          result.push(tile);
        }
      }
    }
    return result;
  }, [board]);
  
  const emptyCells = useMemo(() => {
    const cells = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        cells.push({ row, col });
      }
    }
    return cells;
  }, []);
  
  return (
    <div
      className="board"
      style={{
        width: size,
        height: size,
      }}
    >
      <div className="board-background">
        {emptyCells.map(({ row, col }) => (
          <div
            key={`cell-${row}-${col}`}
            className="cell"
            style={{
              width: cellSize,
              height: cellSize,
              left: col * (cellSize + gap) + gap,
              top: row * (cellSize + gap) + gap,
            }}
          />
        ))}
      </div>
      <div className="tiles-container">
        {tiles.map((tile) => (
          <TileComponent
            key={tile.id}
            tile={tile}
            cellSize={cellSize}
            gap={gap}
          />
        ))}
      </div>
    </div>
  );
}
