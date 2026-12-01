let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }

  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }

  return sharedAudioCtx;
}

/**
 * Plays a short, pleasant, ascending digital chime when a positive action is registered.
 */
export function playPositiveSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Master gain to keep volume balanced and pleasant
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.22, now);
    masterGain.connect(ctx.destination);

    // Note 1: C5 (523.25 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(523.25, now);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.9, now + 0.01);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc1.connect(gain1);
    gain1.connect(masterGain);
    osc1.start(now);
    osc1.stop(now + 0.15);

    // Note 2: G5 (783.99 Hz) - ascending fifth interval for reward feel
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(783.99, now + 0.065);

    gain2.gain.setValueAtTime(0.0001, now + 0.065);
    gain2.gain.linearRampToValueAtTime(1.0, now + 0.075);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc2.connect(gain2);
    gain2.connect(masterGain);
    osc2.start(now + 0.065);
    osc2.stop(now + 0.26);

    // Subtle harmonic sparkle: C6 (1046.50 Hz)
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(1046.5, now + 0.11);

    gain3.gain.setValueAtTime(0.0001, now + 0.11);
    gain3.gain.linearRampToValueAtTime(0.35, now + 0.12);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc3.connect(gain3);
    gain3.connect(masterGain);
    osc3.start(now + 0.11);
    osc3.stop(now + 0.29);
  } catch {
    // Ignore audio playback errors gracefully
  }
}

/**
 * Plays a short, lower-pitched descending warning tone when a negative action is registered.
 */
export function playNegativeSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.2, now);
    masterGain.connect(ctx.destination);

    // Soft low-pass filter for warm, non-harsh tone
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.connect(masterGain);

    // Note 1: Eb4 (311.13 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(311.13, now);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.85, now + 0.01);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc1.connect(gain1);
    gain1.connect(filter);
    osc1.start(now);
    osc1.stop(now + 0.13);

    // Note 2: Ab3 (207.65 Hz) descending slightly to G3 (196 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(207.65, now + 0.085);
    osc2.frequency.exponentialRampToValueAtTime(185.0, now + 0.24);

    gain2.gain.setValueAtTime(0.0001, now + 0.085);
    gain2.gain.linearRampToValueAtTime(0.95, now + 0.095);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc2.connect(gain2);
    gain2.connect(filter);
    osc2.start(now + 0.085);
    osc2.stop(now + 0.27);
  } catch {
    // Ignore audio playback errors gracefully
  }
}
