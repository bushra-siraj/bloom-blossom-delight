// Synthesized sound effects using Web Audio API — no external dependencies

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

export interface BloomMelodyPlayback {
  ready: Promise<boolean>;
  stop: () => void;
}

/** Starts the uploaded track as a quiet, looping melody for the bloom viewer. */
export function startBloomMelody(): BloomMelodyPlayback {
  let stopped = false;
  const audio = new Audio(`${import.meta.env.BASE_URL}audio/bloom-theme.mp3`);
  audio.loop = true;
  audio.volume = 0.18;
  const ready = audio.play()
    .then(() => {
      if (stopped) audio.pause();
      return !stopped;
    })
    .catch(() => false);

  return {
    ready,
    stop: () => {
      if (stopped) return;
      stopped = true;
      audio.pause();
      audio.currentTime = 0;
    },
  };
}

/** Soft chime – two harmonics with gentle decay */
export function playBloomChime() {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.15, now + i * 0.15 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 1.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 1.3);
    });
  } catch { /* audio not supported */ }
}

/** Paper unfold – filtered noise burst */
export function playPaperUnfold() {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const duration = 0.35;

    // White noise buffer
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass to make it sound papery
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3000;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  } catch { /* audio not supported */ }
}
