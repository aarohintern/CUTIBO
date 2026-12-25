// Lightweight Web Audio chimes for cart, wishlist, and order confirmation.
let sharedCtx = null;

function getCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

async function playNotes(notes, volume = 0.04, step = 0.075, duration = 0.16) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * step);
      gain.gain.setValueAtTime(0.001, now + i * step);
      gain.gain.exponentialRampToValueAtTime(volume, now + i * step + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * step + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * step);
      osc.stop(now + i * step + duration + 0.02);
    });
  } catch {
    // Ignore if audio is blocked by browser policy
  }
}

export const playCartSound = () => playNotes([523.25, 659.25], 0.045, 0.07, 0.16);
export const playWishlistSound = () => playNotes([783.99, 987.77], 0.028, 0.06, 0.12);
export const playOrderSound = () => playNotes([523.25, 659.25, 783.99], 0.045, 0.09, 0.24);
