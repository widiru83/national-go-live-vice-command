let audioCtx = null;
let audioEnabled = true;

function ensureAudio() {
  if (!audioEnabled) return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, type, duration, vol = 0.08, delay = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

export const SFX = {
  incidentPing() {
    playTone(880, "sine", 0.14, 0.07, 0);
    playTone(1320, "triangle", 0.22, 0.05, 0.08);
  },
  click() {
    playTone(420, "square", 0.06, 0.04, 0);
    playTone(620, "sine", 0.08, 0.04, 0.03);
  },
  rcaScan() {
    playTone(330, "sawtooth", 0.16, 0.035, 0);
    playTone(495, "triangle", 0.18, 0.04, 0.09);
    playTone(660, "sine", 0.28, 0.055, 0.18);
  },
  delayedWarning() {
    playTone(110, "sawtooth", 0.35, 0.09, 0);
    playTone(82.4, "square", 0.45, 0.07, 0.18);
  },
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, "triangle", 0.35, 0.07, i * 0.12);
    });
  },
  gameOver() {
    [261.6, 233.1, 196.0, 130.8].forEach((f, i) => {
      playTone(f, "sawtooth", 0.32, 0.06, i * 0.15);
    });
  }
};

export function isAudioEnabled() {
  return audioEnabled;
}

export function toggleAudioEnabled() {
  audioEnabled = !audioEnabled;
  if (audioEnabled) SFX.click();
  return audioEnabled;
}
