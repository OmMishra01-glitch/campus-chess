export function downloadWinnerCertificate({ name, username, branch, title, dateStr }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  // Background
  const grad = ctx.createLinearGradient(0, 0, 1200, 800);
  grad.addColorStop(0, '#09090b');
  grad.addColorStop(1, '#111827');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 800);

  // Gold Border
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1128, 728);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, 1096, 696);

  // Header
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 28px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HBTU KANPUR • CAMPUS CHESS', 600, 140);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px Inter, sans-serif';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 600, 220);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '24px Inter, sans-serif';
  ctx.fillText('THIS IS PROUDLY PRESENTED TO', 600, 300);

  // Player Name
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 64px Inter, sans-serif';
  ctx.fillText(name || username, 600, 390);

  ctx.fillStyle = '#d1d5db';
  ctx.font = '26px Inter, sans-serif';
  ctx.fillText(`@${username}  •  ${branch || 'HBTU'}`, 600, 445);

  // Title
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 40px Inter, sans-serif';
  ctx.fillText(title || 'Campus Chess Winner', 600, 540);

  // Footer
  ctx.fillStyle = '#9ca3af';
  ctx.font = '20px Inter, sans-serif';
  ctx.fillText(`Awarded on ${dateStr || new Date().toLocaleDateString()}`, 600, 650);
  ctx.fillText('campus-chess-xi.vercel.app', 600, 690);

  const link = document.createElement('a');
  link.download = `CampusChess-${username}-${(title || 'Certificate').replace(/\s+/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
