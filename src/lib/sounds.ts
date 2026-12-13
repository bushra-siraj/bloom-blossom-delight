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

const melodyNotes = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880, 783.99,
  659.25, 783.99, 1046.5, 783.99,
  880, 698.46, 587.33, 523.25,
];

function playSoftPianoNote(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
  startAt: number,
  duration: number,
  volume: number,
) {
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0.0001, startAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  envelope.connect(destination);

  const fundamental = ctx.createOscillator();
  fundamental.type = 'triangle';
  fundamental.frequency.setValueAtTime(frequency, startAt);
  const fundamentalLevel = ctx.createGain();
  fundamentalLevel.gain.value = 0.72;
  fundamental.connect(fundamentalLevel).connect(envelope);

  const overtone = ctx.createOscillator();
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(frequency * 2, startAt);
  const overtoneLevel = ctx.createGain();
  overtoneLevel.gain.value = 0.18;
  overtone.connect(overtoneLevel).connect(envelope);

  fundamental.start(startAt);
  overtone.start(startAt);
  fundamental.stop(startAt + duration + 0.04);
  overtone.stop(startAt + duration + 0.04);
}

/** Starts a quiet, looping piano-like melody for the bloom viewer. */
export function startBloomMelody(): BloomMelodyPlayback {
  let stopped = false;
  let scheduler: number | undefined;
  let masterGain: GainNode | null = null;

  const ready = (async () => {
    try {
      const ctx = getCtx();
      if (ctx.state !== 'running') await ctx.resume();
      if (stopped || ctx.state !== 'running') return false;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.2);
      master.connect(ctx.destination);
      masterGain = master;

      let noteIndex = 0;
      let nextNoteAt = ctx.currentTime + 0.1;
      const scheduleNotes = () => {
        while (nextNoteAt < ctx.currentTime + 0.2) {
          const frequency = melodyNotes[noteIndex % melodyNotes.length];
          playSoftPianoNote(ctx, master, frequency, nextNoteAt, 0.56, 0.24);
          if (noteIndex % 4 === 0) {
            playSoftPianoNote(ctx, master, frequency / 2, nextNoteAt, 1.08, 0.09);
          }
          noteIndex += 1;
          nextNoteAt += 0.64;
        }
      };

      scheduleNotes();
      scheduler = window.setInterval(scheduleNotes, 100);
      return true;
    } catch {
      return false;
    }
  })();

  return {
    ready,
    stop: () => {
      if (stopped) return;
      stopped = true;
      if (scheduler !== undefined) window.clearInterval(scheduler);
      if (masterGain && audioCtx) {
        try {
          masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
          masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.18);
          const gainToDisconnect = masterGain;
          window.setTimeout(() => gainToDisconnect.disconnect(), 1200);
        } catch { /* audio context may already be unavailable */ }
      }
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
