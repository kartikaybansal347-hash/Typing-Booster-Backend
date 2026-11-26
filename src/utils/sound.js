/**
 * Web Audio API synthesizer for realistic mechanical keyboard acoustics.
 * Models PBT keycap bottom-out thock, switch stem transient, and case resonance.
 * 100% self-contained, zero-latency, pre-buffered noise.
 */

let audioCtx = null;
let cachedNoiseBuffer = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  // 60ms white noise buffer reused across all keystrokes
  const length = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Play a realistic tactile/creamy mechanical key switch sound
 */
export function playKeyClick() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuffer = getNoiseBuffer(ctx);
    const pitchJitter = 0.92 + Math.random() * 0.16; // organic key-to-key variation

    // 1. Crisp switch stem / keycap transient (2-4ms plastic click)
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = noiseBuffer;
    clickSrc.playbackRate.value = pitchJitter;

    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(3400 * pitchJitter, now);
    clickFilter.Q.setValueAtTime(1.1, now); // wide Q = natural plastic click, not metallic ring

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.24, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.008);

    clickSrc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(ctx.destination);

    // 2. Deep bottom-out PBT keycap & plate "thock" (low-pass filtered noise body)
    const thockSrc = ctx.createBufferSource();
    thockSrc.buffer = noiseBuffer;
    thockSrc.playbackRate.value = 0.85 + Math.random() * 0.2;

    const thockFilter = ctx.createBiquadFilter();
    thockFilter.type = 'lowpass';
    thockFilter.frequency.setValueAtTime(520 * pitchJitter, now);
    thockFilter.Q.setValueAtTime(2.2, now);

    const thockGain = ctx.createGain();
    thockGain.gain.setValueAtTime(0.32, now);
    thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

    thockSrc.connect(thockFilter);
    thockFilter.connect(thockGain);
    thockGain.connect(ctx.destination);

    // 3. Subtle damped case resonance (very short sine punch)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(185 * pitchJitter, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(72, now + 0.022);

    bodyGain.gain.setValueAtTime(0.16, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);

    // 4. Soft switch upstroke / spring return (~28ms after downstroke)
    const upTime = now + 0.028 + Math.random() * 0.008;
    const upSrc = ctx.createBufferSource();
    upSrc.buffer = noiseBuffer;

    const upFilter = ctx.createBiquadFilter();
    upFilter.type = 'bandpass';
    upFilter.frequency.setValueAtTime(2200 * pitchJitter, upTime);
    upFilter.Q.setValueAtTime(1.4, upTime);

    const upGain = ctx.createGain();
    upGain.gain.setValueAtTime(0.055, upTime);
    upGain.gain.exponentialRampToValueAtTime(0.001, upTime + 0.007);

    upSrc.connect(upFilter);
    upFilter.connect(upGain);
    upGain.connect(ctx.destination);

    clickSrc.start(now);
    clickSrc.stop(now + 0.01);

    thockSrc.start(now);
    thockSrc.stop(now + 0.03);

    bodyOsc.start(now);
    bodyOsc.stop(now + 0.026);

    upSrc.start(upTime);
    upSrc.stop(upTime + 0.009);
  } catch {
    // Audio context may fail if restricted by user gesture
  }
}

/**
 * Play a muted, duller mechanical thud when typing the wrong character
 */
export function playErrorClick() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noiseBuffer = getNoiseBuffer(ctx);

    // Muffled low-end thud
    const errSrc = ctx.createBufferSource();
    errSrc.buffer = noiseBuffer;

    const errFilter = ctx.createBiquadFilter();
    errFilter.type = 'lowpass';
    errFilter.frequency.setValueAtTime(320, now);
    errFilter.Q.setValueAtTime(1.5, now);

    const errGain = ctx.createGain();
    errGain.gain.setValueAtTime(0.22, now);
    errGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    errSrc.connect(errFilter);
    errFilter.connect(errGain);
    errGain.connect(ctx.destination);

    // Subtle low-pitch tactile cue
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.04);

    oscGain.gain.setValueAtTime(0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    errSrc.start(now);
    errSrc.stop(now + 0.04);
    osc.start(now);
    osc.stop(now + 0.05);
  } catch {}
}

/**
 * Play a celebratory chime when the test finishes
 */
export function playFinishFanfare() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startTime = now + index * 0.08;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.12, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.4);
    });
  } catch {}
}
