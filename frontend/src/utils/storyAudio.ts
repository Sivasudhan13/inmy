// Realistic multi-layered Web Audio API sound effects engine for InmyActionStory

export interface StoryAudioEngine {
  unlock: () => void;
  playEngineStart: () => void;
  playCarSpeeding: () => void;
  playSiren: (distant?: boolean) => void;
  playZoomWhoosh: () => void;
  playSwerve: (direction: 'left' | 'right') => void;
  playLauncherFire: () => void;
  playFaceBlast: () => void;
  playFinaleChime: () => void;
}

export function createStoryAudio(): StoryAudioEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;

  const ensureCtx = (): { c: AudioContext; out: GainNode } | null => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.2, ctx.currentTime);

      master = ctx.createGain();
      master.gain.setValueAtTime(0.85, ctx.currentTime);
      compressor.connect(master);
      master.connect(ctx.destination);
      master = compressor as unknown as GainNode;
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      // Pink-ish noise for warmer, realistic engine/wind/explosion textures
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
      }
    }

    return ctx && master ? { c: ctx, out: master } : null;
  };

  const makeNoise = (
    c: AudioContext,
    duration: number
  ): AudioBufferSourceNode => {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer!;
    src.loop = duration > 2;
    return src;
  };

  const connectPanned = (
    c: AudioContext,
    node: AudioNode,
    out: AudioNode,
    pan: number
  ) => {
    if (typeof c.createStereoPanner === 'function') {
      const panner = c.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), c.currentTime);
      node.connect(panner);
      panner.connect(out);
    } else {
      node.connect(out);
    }
  };

  return {
    unlock: () => {
      ensureCtx();
    },

    // Realistic ignition crank + V-engine rev up
    playEngineStart: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      const osc1 = c.createOscillator();
      const osc2 = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      // Crank pulse then rev up + gear shift
      osc1.frequency.setValueAtTime(42, now);
      osc1.frequency.setValueAtTime(52, now + 0.15);
      osc1.frequency.exponentialRampToValueAtTime(165, now + 0.75);
      osc1.frequency.exponentialRampToValueAtTime(118, now + 0.95);
      osc1.frequency.exponentialRampToValueAtTime(185, now + 1.55);

      osc2.frequency.setValueAtTime(21, now);
      osc2.frequency.exponentialRampToValueAtTime(82, now + 0.75);
      osc2.frequency.exponentialRampToValueAtTime(92, now + 1.55);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.2, now);
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(760, now + 0.8);
      filter.frequency.exponentialRampToValueAtTime(420, now + 1.65);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.18);
      gain.gain.setValueAtTime(0.2, now + 1.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.75);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.8);
      osc2.stop(now + 1.8);

      // Exhaust / tire air rush
      const noise = makeNoise(c, 1.5);
      const nFilter = c.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(320, now);
      nFilter.frequency.exponentialRampToValueAtTime(900, now + 1.1);
      const nGain = c.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.14, now + 0.35);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      noise.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 1.55);
    },

    // High-speed highway engine hum + wind rush for cockpit chase
    playCarSpeeding: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      const osc = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(98, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 1.4);
      osc.frequency.exponentialRampToValueAtTime(132, now + 2.6);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.linearRampToValueAtTime(680, now + 1.6);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 2.85);
    },

    // Realistic echoing dual-tone police wail + yelp siren
    playSiren: (distant = false) => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      const osc1 = c.createOscillator();
      const osc2 = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      // Authentic wail sweep
      const cycles = distant ? 2 : 3;
      const step = 0.42;
      osc1.frequency.setValueAtTime(580, now);
      osc2.frequency.setValueAtTime(584, now);
      for (let i = 0; i < cycles; i++) {
        const t = now + i * step * 2;
        osc1.frequency.linearRampToValueAtTime(1080, t + step);
        osc1.frequency.linearRampToValueAtTime(580, t + step * 2);
        osc2.frequency.linearRampToValueAtTime(1086, t + step);
        osc2.frequency.linearRampToValueAtTime(584, t + step * 2);
      }

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(distant ? 950 : 1450, now);
      filter.Q.setValueAtTime(1.6, now);

      const dur = cycles * step * 2;
      const peak = distant ? 0.065 : 0.14;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.12);
      gain.gain.setValueAtTime(peak, now + dur - 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      // Subtle echo delay for street acoustics
      const delay = c.createDelay(0.4);
      delay.delayTime.setValueAtTime(0.16, now);
      const fb = c.createGain();
      fb.gain.setValueAtTime(0.28, now);
      delay.connect(fb);
      fb.connect(delay);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      gain.connect(delay);
      delay.connect(out);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    },

    // Cinematic camera zoom / transition whoosh
    playZoomWhoosh: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      const noise = makeNoise(c, 0.9);
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.8, now);
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(1600, now + 0.38);
      filter.frequency.exponentialRampToValueAtTime(340, now + 0.85);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
      noise.stop(now + 0.9);
    },

    // Realistic tire screech + stereo-panned Doppler dodge whoosh
    playSwerve: (direction: 'left' | 'right') => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;
      const pan = direction === 'left' ? -0.7 : 0.7;

      // 1. Tire rubber chirp / screech
      const tire = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const tireFilter = c.createBiquadFilter();
      const tireGain = c.createGain();

      tire.type = 'triangle';
      tire.frequency.setValueAtTime(1450, now);
      tire.frequency.exponentialRampToValueAtTime(1920, now + 0.14);
      tire.frequency.exponentialRampToValueAtTime(1280, now + 0.34);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(34, now);
      lfoGain.gain.setValueAtTime(55, now);
      lfo.connect(lfoGain);
      lfoGain.connect(tire.frequency);

      tireFilter.type = 'bandpass';
      tireFilter.frequency.setValueAtTime(1750, now);
      tireFilter.Q.setValueAtTime(4.5, now);

      tireGain.gain.setValueAtTime(0.001, now);
      tireGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      tireGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      tire.connect(tireFilter);
      tireFilter.connect(tireGain);
      connectPanned(c, tireGain, out, pan);

      tire.start(now);
      lfo.start(now);
      tire.stop(now + 0.38);
      lfo.stop(now + 0.38);

      // 2. Fast Doppler air-pass whoosh as the app flies past
      const whoosh = makeNoise(c, 0.55);
      const wFilter = c.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.Q.setValueAtTime(2.0, now);
      wFilter.frequency.setValueAtTime(480, now);
      wFilter.frequency.exponentialRampToValueAtTime(2100, now + 0.18);
      wFilter.frequency.exponentialRampToValueAtTime(320, now + 0.52);

      const wGain = c.createGain();
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.24, now + 0.15);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

      whoosh.connect(wFilter);
      wFilter.connect(wGain);
      connectPanned(c, wGain, out, -pan);
      whoosh.start(now);
      whoosh.stop(now + 0.56);
    },

    // Heavy launcher thump + pressurized rocket whistle toward camera
    playLauncherFire: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      // Tube launch punch
      const punch = c.createOscillator();
      const punchGain = c.createGain();
      punch.type = 'sine';
      punch.frequency.setValueAtTime(185, now);
      punch.frequency.exponentialRampToValueAtTime(38, now + 0.24);
      punchGain.gain.setValueAtTime(0.42, now);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      punch.connect(punchGain);
      punchGain.connect(out);
      punch.start(now);
      punch.stop(now + 0.3);

      // Incoming rocket shriek rising in pitch as it approaches viewer
      const shriek = c.createOscillator();
      const shriekGain = c.createGain();
      shriek.type = 'sawtooth';
      shriek.frequency.setValueAtTime(280, now + 0.05);
      shriek.frequency.exponentialRampToValueAtTime(1450, now + 0.82);

      const sFilter = c.createBiquadFilter();
      sFilter.type = 'bandpass';
      sFilter.frequency.setValueAtTime(800, now);
      sFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.82);
      sFilter.Q.setValueAtTime(2.5, now);

      shriekGain.gain.setValueAtTime(0.001, now);
      shriekGain.gain.linearRampToValueAtTime(0.16, now + 0.2);
      shriekGain.gain.linearRampToValueAtTime(0.24, now + 0.78);
      shriekGain.gain.exponentialRampToValueAtTime(0.001, now + 0.86);

      shriek.connect(sFilter);
      sFilter.connect(shriekGain);
      shriekGain.connect(out);
      shriek.start(now);
      shriek.stop(now + 0.88);

      // Propellant exhaust hiss
      const hiss = makeNoise(c, 0.85);
      const hFilter = c.createBiquadFilter();
      hFilter.type = 'highpass';
      hFilter.frequency.setValueAtTime(900, now);
      const hGain = c.createGain();
      hGain.gain.setValueAtTime(0.22, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
      hiss.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(out);
      hiss.start(now);
      hiss.stop(now + 0.85);
    },

    // 3-layer cinema explosion right at the user's face
    playFaceBlast: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;

      // Layer 1: Sub-bass chest-thump shockwave
      const sub = c.createOscillator();
      const subGain = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(130, now);
      sub.frequency.exponentialRampToValueAtTime(24, now + 1.15);
      subGain.gain.setValueAtTime(0.65, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      sub.connect(subGain);
      subGain.connect(out);
      sub.start(now);
      sub.stop(now + 1.4);

      // Layer 2: Sharp initial crack
      const crack = makeNoise(c, 0.16);
      const crackFilter = c.createBiquadFilter();
      crackFilter.type = 'highpass';
      crackFilter.frequency.setValueAtTime(1200, now);
      const crackGain = c.createGain();
      crackGain.gain.setValueAtTime(0.55, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      crack.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(out);
      crack.start(now);
      crack.stop(now + 0.16);

      // Layer 3: Rolling fireball & debris rumble
      const boom = makeNoise(c, 1.65);
      const boomFilter = c.createBiquadFilter();
      boomFilter.type = 'lowpass';
      boomFilter.frequency.setValueAtTime(3200, now);
      boomFilter.frequency.exponentialRampToValueAtTime(140, now + 1.55);

      const boomGain = c.createGain();
      boomGain.gain.setValueAtTime(0.58, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.62);

      boom.connect(boomFilter);
      boomFilter.connect(boomGain);
      boomGain.connect(out);
      boom.start(now);
      boom.stop(now + 1.66);
    },

    // Warm harmonic chord for "INMY SOLUTIONS" reveal
    playFinaleChime: () => {
      const audio = ensureCtx();
      if (!audio || audio.c.state !== 'running') return;
      const { c, out } = audio;
      const now = c.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + idx * 0.09;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.05);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 1.1);
      });
    },
  };
}
