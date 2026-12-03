import type { Tile as TileType } from './types';
import './Tile.css';

interface TileProps {
  tile: TileType;
  cellSize: number;
  gap: number;
}

const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  2: { bg: '#eee4da', text: '#776e65' },
  4: { bg: '#ede0c8', text: '#776e65' },
  8: { bg: '#f2b179', text: '#f9f6f2' },
  16: { bg: '#f59563', text: '#f9f6f2' },
  32: { bg: '#f67c5f', text: '#f9f6f2' },
  64: { bg: '#f65e3b', text: '#f9f6f2' },
  128: { bg: '#edcf72', text: '#f9f6f2' },
  256: { bg: '#edcc61', text: '#f9f6f2' },
  512: { bg: '#edc850', text: '#f9f6f2' },
  1024: { bg: '#edc53f', text: '#f9f6f2' },
  2048: { bg: '#edc22e', text: '#f9f6f2' },
};

const SUPER_TILE_COLORS: Record<number, { bg: string; text: string }> = {
  4096: { bg: '#3c3a32', text: '#f9f6f2' },
  8192: { bg: '#3c3a32', text: '#f9f6f2' },
  16384: { bg: '#3c3a32', text: '#f9f6f2' },
  32768: { bg: '#3c3a32', text: '#f9f6f2' },
  65536: { bg: '#3c3a32', text: '#f9f6f2' },
};

function getTileColors(value: number): { bg: string; text: string } {
  return TILE_COLORS[value] || SUPER_TILE_COLORS[value] || { bg: '#3c3a32', text: '#f9f6f2' };
}

function getFontSize(value: number, cellSize: number): number {
  const baseSize = cellSize * 0.45;
  if (value >= 10000) return baseSize * 0.55;
  if (value >= 1000) return baseSize * 0.7;
  if (value >= 100) return baseSize * 0.85;
  return baseSize;
}

export function TileComponent({ tile, cellSize, gap }: TileProps) {
  const { bg, text } = getTileColors(tile.value);
  const x = tile.col * (cellSize + gap) + gap;
  const y = tile.row * (cellSize + gap) + gap;
  
  const classes = ['tile'];
  if (tile.isNew) classes.push('tile-new');
  if (tile.isMerged) classes.push('tile-merged');
  if (tile.value === 2048) classes.push('tile-2048');
  
  return (
    <div
      className={classes.join(' ')}
      style={{
        width: cellSize,
        height: cellSize,
        transform: `translate(${x}px, ${y}px)`,
        backgroundColor: bg,
        color: text,
        fontSize: getFontSize(tile.value, cellSize),
      }}
    >
      {tile.value}
    </div>
  );
}
