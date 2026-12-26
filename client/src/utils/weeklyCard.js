export function downloadWeeklyShareCard({ topPlayers = [], topBranch }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  // Dark gradient background
  const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
  grad.addColorStop(0, '#09090b');
  grad.addColorStop(1, '#111827');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 1016, 1016);

  // Title
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HBTU CAMPUS CHESS • WEEKLY STANDINGS', 540, 110);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px Inter, sans-serif';
  ctx.fillText('Top 5 Players of the Week', 540, 175);

  // Top 5 rows
  topPlayers.slice(0, 5).forEach((p, idx) => {
    const y = 260 + idx * 105;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(90, y, 900, 82);

    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 0 ? '#fbbf24' : '#9ca3af';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(`#${p.rank || idx + 1}`, 120, y + 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText(`${p.name} (${p.branch})`, 200, y + 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 32px monospace';
    ctx.fillText(`${p.elo} Elo`, 960, y + 52);
  });

  // Leading Branch
  if (topBranch) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 30px Inter, sans-serif';
    ctx.fillText(`Leading Branch: ${topBranch.branch} (Avg ${topBranch.avgElo} Elo)`, 540, 860);
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9ca3af';
  ctx.font = '22px Inter, sans-serif';
  ctx.fillText(`${new Date().toLocaleDateString()} • campus-chess-xi.vercel.app`, 540, 970);

  const link = document.createElement('a');
  link.download = `HBTU-Campus-Chess-Weekly-${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
