
export type GameState = 'TITLE' | 'LEVEL_SELECT' | 'PLAYING' | 'FINISHED';

export interface PuzzleData {
  id: number;
  title: string;
  image: string;
  rows: number;
  cols: number;
  difficulty: 'Menyiram' | 'Menanam' | 'Sulit';
}

export interface PieceState {
  id: string;
  row: number;
  col: number;
  currentPos: { x: number; y: number };
  targetPos: { x: number; y: number };
  isLocked: boolean;
  zIndex: number;
}
