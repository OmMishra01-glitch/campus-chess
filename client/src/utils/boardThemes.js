export const BOARD_THEMES = [
  {
    id: 'classic-green',
    name: 'Classic Green',
    dark: '#769656',
    light: '#eeeed2',
  },
  {
    id: 'wood-tournament',
    name: 'Wood / Tournament',
    dark: '#b58863',
    light: '#f0d9b5',
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    dark: '#4b7399',
    light: '#eae9d2',
  },
  {
    id: 'emerald-dark',
    name: 'Emerald Dark',
    dark: '#2f6f62',
    light: '#c9ddd8',
  },
  {
    id: 'hbtu-royal',
    name: 'HBTU Royal',
    dark: '#3b4d71',
    light: '#dde3ee',
  },
];

export function getSavedBoardTheme() {
  const id = localStorage.getItem('cc_board_theme') || 'classic-green';
  return BOARD_THEMES.find((t) => t.id === id) || BOARD_THEMES[0];
}

export const PIECE_STYLES = [
  { id: 'classic', name: 'Classic', filter: 'none' },
  { id: 'crisp-flat', name: 'Crisp Flat', filter: 'contrast(1.12) saturate(0.9)' },
  { id: 'neo-bold', name: 'Neo Bold', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.45)) contrast(1.08)' },
];

export function getSavedPieceStyle() {
  const id = localStorage.getItem('cc_piece_style') || 'classic';
  return PIECE_STYLES.find((p) => p.id === id) || PIECE_STYLES[0];
}
