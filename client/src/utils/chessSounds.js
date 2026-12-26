// Lightweight Web Audio API chess sound synthesizer (zero external audio files)
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', gainVal = 0.12) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playChessSound(kind, enabled = true) {
  if (!enabled) return;
  try {
    switch (kind) {
      case 'move':
        playTone(280, 0.06, 'triangle', 0.1);
        break;
      case 'capture':
        playTone(190, 0.09, 'sawtooth', 0.12);
        break;
      case 'check':
        playTone(540, 0.14, 'square', 0.1);
        break;
      case 'castle':
        playTone(320, 0.06, 'triangle', 0.1);
        setTimeout(() => playTone(400, 0.07, 'triangle', 0.1), 65);
        break;
      case 'gameOver':
        playTone(440, 0.12, 'sine', 0.12);
        setTimeout(() => playTone(330, 0.2, 'sine', 0.12), 110);
        break;
      default:
        break;
    }
  } catch {
    // Ignore audio errors
  }
}
