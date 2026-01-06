import { PuzzleData } from './types';

export const PUZZLES: PuzzleData[] = [
  {
    id: 1,
    title: "Menanam Tumbuhan",
    image:"/mei1.jpg",
    rows: 3,
    cols: 4,
    difficulty: 'Menanam'
  },
  {
    id: 2,
    title: "Menyiram Tumbuhan",
    image: "/mei2.jpg",
    rows: 3,
    cols: 4,
    difficulty: 'Menyiram'
  },
  {
    id: 3,
    title: "Memanen Tumbuhan",
    image: "/mei3.jpg",
    rows: 3,
    cols: 4,
    difficulty: 'Memanen'
  }
];

export const GAME_TIME_SECONDS = 60; 
export const SNAP_THRESHOLD = 40; 

/**
 * PERBAIKAN UNTUK RESPONSIF:
 * Menentukan ukuran kepingan puzzle berdasarkan lebar layar.
 * Jika layar < 768px (Mobile), kita gunakan ukuran 80px agar tidak terlalu lebar.
 * Jika layar > 768px (Desktop), tetap 100px atau 120px.
 */
export const pieceSize = typeof window !== 'undefined' && window.innerWidth < 768 ? 80 : 120;