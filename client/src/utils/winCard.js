export function downloadWinCard({ playerName, username, branch, eloDelta, newElo, accuracy = 88 }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#09090b');
  grad.addColorStop(1, '#064e3b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1008, 1008);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.fillText('HBTU KANPUR • CAMPUS CHESS', 540, 140);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 72px Inter, sans-serif';
  ctx.fillText('VICTORY!', 540, 260);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 46px Inter, sans-serif';
  ctx.fillText(`${playerName || username} (${branch || 'HBTU'})`, 540, 380);

  ctx.fillStyle = '#e4e4e7';
  ctx.font = 'bold 40px monospace';
  const deltaStr = eloDelta >= 0 ? `+${eloDelta}` : `${eloDelta}`;
  ctx.fillText(`New Elo: ${newElo} (${deltaStr})`, 540, 510);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(`Accuracy: ${accuracy}%`, 540, 590);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '24px Inter, sans-serif';
  ctx.fillText('campus-chess-xi.vercel.app', 540, 960);

  const link = document.createElement('a');
  link.download = `CampusChess-Win-${username}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
