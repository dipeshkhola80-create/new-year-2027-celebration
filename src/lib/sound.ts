let sharedCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  // Tiny silent buffer kick for iOS Safari / WhatsApp in-app browser
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  gain.gain.value = 0.0001;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.02);
}

export function playSoftChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.07);
    gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.07 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 1.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 1.2);
  });
}

export function playFireworkPop(intensity = 1): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.min(1.4, Math.max(0.5, intensity));

  // 1. Deep punchy bass boom
  const boomOsc = ctx.createOscillator();
  const boomGain = ctx.createGain();
  boomOsc.type = 'triangle';
  boomOsc.frequency.setValueAtTime(140 + Math.random() * 45, now);
  boomOsc.frequency.exponentialRampToValueAtTime(34, now + 0.38);

  boomGain.gain.setValueAtTime(0.001, now);
  boomGain.gain.linearRampToValueAtTime(0.42 * vol, now + 0.012);
  boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

  boomOsc.connect(boomGain);
  boomGain.connect(ctx.destination);
  boomOsc.start(now);
  boomOsc.stop(now + 0.5);

  // 2. Loud initial crack transient
  const crack = ctx.createBufferSource();
  crack.buffer = getNoiseBuffer(ctx);
  const crackFilter = ctx.createBiquadFilter();
  crackFilter.type = 'bandpass';
  crackFilter.frequency.setValueAtTime(950 + Math.random() * 500, now);
  crackFilter.Q.setValueAtTime(0.65, now);

  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.46 * vol, now);
  crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

  crack.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(ctx.destination);
  crack.start(now);
  crack.stop(now + 0.38);

  // 3. Sparkle crackle tail (3 quick mini pops)
  for (let i = 0; i < 3; i++) {
    const offset = 0.09 + i * 0.075 + Math.random() * 0.05;
    const pop = ctx.createBufferSource();
    pop.buffer = getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800 + Math.random() * 1400, now + offset);

    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.001, now + offset);
    pGain.gain.linearRampToValueAtTime(0.18 * vol, now + offset + 0.008);
    pGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.09);

    pop.connect(hp);
    hp.connect(pGain);
    pGain.connect(ctx.destination);
    pop.start(now + offset);
    pop.stop(now + offset + 0.11);
  }
}

export function playConfettiPop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Punchy cork/popper thump
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(220, now);
  thump.frequency.exponentialRampToValueAtTime(52, now + 0.14);
  thumpGain.gain.setValueAtTime(0.001, now);
  thumpGain.gain.linearRampToValueAtTime(0.5, now + 0.008);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(now);
  thump.stop(now + 0.2);

  // Crisp confetti blast hiss
  const blast = ctx.createBufferSource();
  blast.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(800, now + 0.22);
  filter.Q.setValueAtTime(0.7, now);

  const bGain = ctx.createGain();
  bGain.gain.setValueAtTime(0.42, now);
  bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

  blast.connect(filter);
  filter.connect(bGain);
  bGain.connect(ctx.destination);
  blast.start(now);
  blast.stop(now + 0.28);
}

export function playCelebrationFanfare(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Quick celebratory drumroll (5 rapid snare taps rising in energy)
  for (let i = 0; i < 5; i++) {
    const t = now + i * 0.055;
    const hit = ctx.createBufferSource();
    hit.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1200 + i * 180, t);
    bp.Q.setValueAtTime(1.1, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11 + i * 0.03, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

    hit.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    hit.start(t);
    hit.stop(t + 0.085);
  }

  // Festive brassy fanfare notes (C5 -> E5 -> G5 -> C6)
  const melody = [
    { freq: 523.25, time: 0.28, dur: 0.16, peak: 0.13 },
    { freq: 659.25, time: 0.42, dur: 0.16, peak: 0.14 },
    { freq: 783.99, time: 0.56, dur: 0.18, peak: 0.15 },
    { freq: 1046.5, time: 0.72, dur: 0.65, peak: 0.18 },
    // Warm supporting harmony on final hit
    { freq: 523.25, time: 0.72, dur: 0.65, peak: 0.1 },
    { freq: 659.25, time: 0.72, dur: 0.65, peak: 0.1 },
  ];

  for (const n of melody) {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(n.freq, now + n.time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, now + n.time);
    lp.frequency.exponentialRampToValueAtTime(1100, now + n.time + n.dur);

    g.gain.setValueAtTime(0.0001, now + n.time);
    g.gain.linearRampToValueAtTime(n.peak, now + n.time + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now + n.time);
    osc.stop(now + n.time + n.dur + 0.05);
  }
}

export function speakHappyNewYear(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance('Happy New Year 2027!');
    utterance.rate = 1.02;
    utterance.pitch = 1.12;
    utterance.volume = 1;
    utterance.lang = 'en-US';
    window.setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech playback denials gracefully
      }
    }, 320);
  } catch {
    // Ignore unsupported browsers
  }
}

export function vibrateCelebrate(): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([70, 40, 120]);
    } catch {
      // Ignore vibration errors
    }
  }
}
