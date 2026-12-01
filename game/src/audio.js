// Sunny Plot — tiny synthesized sounds. One job: WebAudio bleeps made
// in code, no audio files, so the game stays silent on disk and offline.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.05, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 2400;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  plant() { tone(420, 0.09, 'triangle', 0.07); tone(640, 0.12, 'triangle', 0.06, 0.06); },
  water() { noise(0.28, 0.06); tone(300, 0.2, 'sine', 0.03, 0.05); },
  harvest() { tone(660, 0.1, 'sine', 0.08); tone(880, 0.14, 'sine', 0.08, 0.08); tone(1320, 0.18, 'sine', 0.06, 0.16); },
  coin() { tone(990, 0.08, 'square', 0.04); tone(1320, 0.16, 'square', 0.04, 0.07); },
  buy() { tone(520, 0.08, 'triangle', 0.07); tone(780, 0.1, 'triangle', 0.06, 0.07); },
  error() { tone(180, 0.16, 'sawtooth', 0.04); },
  day() { tone(523, 0.12, 'sine', 0.06); tone(659, 0.12, 'sine', 0.06, 0.1); tone(784, 0.2, 'sine', 0.06, 0.2); },
  rain() { noise(0.6, 0.04); },
};
