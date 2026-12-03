// Realistic Web Audio API sound effects for SignalPowerTransfer (Academy)

export interface SignalAudioEngine {
  unlock: () => void;
  playSignalCut: () => void;
  playTowerSync: (index: number) => void;
  playContract: () => void;
  playHeadImpactRoll: () => void;
  playPhoneTap: () => void;
  playPowerReveal: (stage: number) => void;
  playSupermanTakeoff: () => void;
  playLandingImpact: () => void;
  playFingerSnap: () => void;
  playSadReaction: () => void;
  playVehicleStart: (kind: 'car' | 'helicopter') => void;
  startVehicleLoop: (kind: 'car' | 'helicopter') => void;
  setVehicleSpeed: (speed01: number) => void;
  stopVehicleLoop: () => void;
  playWeaponFire: (kind: 'car' | 'helicopter') => void;
  playHitDamage: () => void;
  playNetCapture: () => void;
  playCurseThunder: () => void;
  playRedemptionChime: () => void;
  playAnimalSound: (
    animal: 'snake' | 'dog' | 'bear' | 'elephant' | 'kangaroo' | 'camel' | 'horse' | 'pig'
  ) => void;
  playEatFood: (
    animal: 'snake' | 'dog' | 'bear' | 'elephant' | 'kangaroo' | 'camel' | 'horse' | 'pig'
  ) => void;
  playDrinkWater: () => void;
  playChendaDrum: () => void;
  playStoneMango: () => void;
  playTempleBell: () => void;
  playAutoHorn: () => void;
}

export function createSignalAudio(): SignalAudioEngine {
  let ctx: AudioContext | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let activeLoopStop: (() => void) | null = null;
  let activeSpeedSetter: ((s: number) => void) | null = null;

  const ensureCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  };

  const playBandpassNoise = (
    duration: number,
    startFreq: number,
    endFreq: number,
    gainVal: number,
    q = 1.6
  ) => {
    const c = ensureCtx();
    if (!c || c.state !== 'running' || !noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + duration * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  };

  return {
    unlock: () => {
      ensureCtx();
    },

    playSignalCut: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.45);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.5);
      playBandpassNoise(0.28, 2400, 400, 0.14, 3);
    },

    playTowerSync: (index: number) => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      const freqs = [440, 554.37, 659.25];
      const freq = freqs[index % freqs.length];
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.35);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    },

    playContract: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 1.4);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 1.55);
      playBandpassNoise(1.3, 300, 1400, 0.14, 2);
    },

    playHeadImpactRoll: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      const sub = c.createOscillator();
      const gain = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sub.connect(gain);
      gain.connect(c.destination);
      sub.start(now);
      sub.stop(now + 0.62);
      // Spin whoosh
      setTimeout(() => playBandpassNoise(0.95, 420, 1500, 0.2, 1.8), 220);
    },

    playPhoneTap: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + idx * 0.12;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
    },

    playPowerReveal: (stage: number) => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      const base = [330, 392, 493.88, 659.25][Math.max(0, stage - 1) % 4];
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.45);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.55);
      playBandpassNoise(0.38, 900, 2200, 0.1, 2.2);
    },

    playSupermanTakeoff: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Sonic boom takeoff thump
      const sub = c.createOscillator();
      const subGain = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(30, now + 0.8);
      subGain.gain.setValueAtTime(0.38, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      sub.connect(subGain);
      subGain.connect(c.destination);
      sub.start(now);
      sub.stop(now + 0.95);
      // Continuous wind rush as costume flutters
      playBandpassNoise(1.85, 350, 1750, 0.28, 1.2);
    },

    playLandingImpact: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Heavy superhero ground-landing thud + triumphant chord
      const sub = c.createOscillator();
      const subGain = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(120, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.65);
      subGain.gain.setValueAtTime(0.45, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      sub.connect(subGain);
      subGain.connect(c.destination);
      sub.start(now);
      sub.stop(now + 0.75);
      playBandpassNoise(0.4, 500, 180, 0.24, 1.2);

      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + 0.15 + idx * 0.08;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.9);
      });
    },

    playFingerSnap: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Crisp finger snap transient
      const snapOsc = c.createOscillator();
      const snapGain = c.createGain();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(2400, now);
      snapOsc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      snapGain.gain.setValueAtTime(0.32, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      snapOsc.connect(snapGain);
      snapGain.connect(c.destination);
      snapOsc.start(now);
      snapOsc.stop(now + 0.06);
      playBandpassNoise(0.05, 1900, 3200, 0.28, 3.0);

      // Magical rose-materialize shimmer
      [659.25, 880, 1174.66].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + 0.09 + idx * 0.07;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.075, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.7);
      });
    },

    playSadReaction: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Gentle descending sad two-note sigh
      [440, 349.23, 293.66].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + idx * 0.18;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, start + 0.25);
        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.35);
      });
    },

    playVehicleStart: (kind: 'car' | 'helicopter') => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      if (kind === 'car') {
        // Sporty engine rev + short double-beep
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(75, now);
        osc.frequency.exponentialRampToValueAtTime(195, now + 0.38);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.7);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.78);
      } else {
        // Helicopter turbine spool-up + rotor thump
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.75);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.9);
        playBandpassNoise(0.75, 220, 950, 0.18, 1.4);
      }
    },

    startVehicleLoop: (kind: 'car' | 'helicopter') => {
      if (activeLoopStop) {
        activeLoopStop();
        activeLoopStop = null;
        activeSpeedSetter = null;
      }
      const c = ensureCtx();
      if (!c) return;
      if (c.state === 'suspended') {
        c.resume().catch(() => {});
      }
      const master = c.createGain();
      master.gain.setValueAtTime(0.001, c.currentTime);
      master.gain.linearRampToValueAtTime(kind === 'helicopter' ? 0.16 : 0.12, c.currentTime + 0.35);
      master.connect(c.destination);

      if (kind === 'helicopter') {
        // Chopper blade thump-thump (LFO-modulated noise) + turbine hum
        const src = c.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, c.currentTime);

        const chopGain = c.createGain();
        chopGain.gain.setValueAtTime(0.55, c.currentTime);

        const lfo = c.createOscillator();
        const lfoDepth = c.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(11.5, c.currentTime);
        lfoDepth.gain.setValueAtTime(0.45, c.currentTime);
        lfo.connect(lfoDepth);
        lfoDepth.connect(chopGain.gain);

        const turbine = c.createOscillator();
        const turbGain = c.createGain();
        turbine.type = 'triangle';
        turbine.frequency.setValueAtTime(84, c.currentTime);
        turbGain.gain.setValueAtTime(0.24, c.currentTime);

        src.connect(filter);
        filter.connect(chopGain);
        chopGain.connect(master);
        turbine.connect(turbGain);
        turbGain.connect(master);

        src.start();
        lfo.start();
        turbine.start();

        activeSpeedSetter = (s: number) => {
          if (!ctx) return;
          const clamped = Math.max(0, Math.min(1, s));
          lfo.frequency.setTargetAtTime(11.5 + clamped * 6.5, ctx.currentTime, 0.08);
          turbine.frequency.setTargetAtTime(84 + clamped * 32, ctx.currentTime, 0.08);
          filter.frequency.setTargetAtTime(380 + clamped * 380, ctx.currentTime, 0.08);
        };

        activeLoopStop = () => {
          try {
            master.gain.setTargetAtTime(0.0001, c.currentTime, 0.06);
            window.setTimeout(() => {
              try {
                src.stop();
                lfo.stop();
                turbine.stop();
                master.disconnect();
              } catch {
                // ignore
              }
            }, 180);
          } catch {
            // ignore
          }
        };
      } else {
        // Futuristic Tesla Flying Car: electric dual-oscillator hum + under-car gas thruster
        const osc1 = c.createOscillator();
        const osc2 = c.createOscillator();
        const thruster = c.createBufferSource();
        thruster.buffer = noiseBuffer;
        thruster.loop = true;

        const tFilter = c.createBiquadFilter();
        tFilter.type = 'bandpass';
        tFilter.frequency.setValueAtTime(280, c.currentTime);
        tFilter.Q.setValueAtTime(1.4, c.currentTime);

        const tGain = c.createGain();
        tGain.gain.setValueAtTime(0.28, c.currentTime);

        const oGain = c.createGain();
        oGain.gain.setValueAtTime(0.22, c.currentTime);

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(112, c.currentTime);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(224, c.currentTime);

        osc1.connect(oGain);
        osc2.connect(oGain);
        oGain.connect(master);

        thruster.connect(tFilter);
        tFilter.connect(tGain);
        tGain.connect(master);

        osc1.start();
        osc2.start();
        thruster.start();

        activeSpeedSetter = (s: number) => {
          if (!ctx) return;
          const clamped = Math.max(0, Math.min(1, s));
          osc1.frequency.setTargetAtTime(112 + clamped * 95, ctx.currentTime, 0.08);
          osc2.frequency.setTargetAtTime(224 + clamped * 190, ctx.currentTime, 0.08);
          tFilter.frequency.setTargetAtTime(260 + clamped * 520, ctx.currentTime, 0.08);
        };

        activeLoopStop = () => {
          try {
            master.gain.setTargetAtTime(0.0001, c.currentTime, 0.06);
            window.setTimeout(() => {
              try {
                osc1.stop();
                osc2.stop();
                thruster.stop();
                master.disconnect();
              } catch {
                // ignore
              }
            }, 180);
          } catch {
            // ignore
          }
        };
      }
    },

    setVehicleSpeed: (speed01: number) => {
      activeSpeedSetter?.(speed01);
    },

    stopVehicleLoop: () => {
      if (activeLoopStop) {
        activeLoopStop();
        activeLoopStop = null;
        activeSpeedSetter = null;
      }
    },

    playWeaponFire: (kind: 'car' | 'helicopter') => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      if (kind === 'car') {
        // Futuristic plasma blaster shot
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1050, now);
        osc.frequency.exponentialRampToValueAtTime(135, now + 0.16);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.19);
        playBandpassNoise(0.1, 1400, 3200, 0.16, 2.0);
      } else {
        // Heavy helicopter autocannon / rocket burst
        const sub = c.createOscillator();
        const subGain = c.createGain();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(320, now);
        sub.frequency.exponentialRampToValueAtTime(58, now + 0.14);
        subGain.gain.setValueAtTime(0.28, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        sub.connect(subGain);
        subGain.connect(c.destination);
        sub.start(now);
        sub.stop(now + 0.17);
        playBandpassNoise(0.18, 600, 2200, 0.24, 1.5);
      }
    },

    playHitDamage: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Deep impact boom + debris crackle
      const boom = c.createOscillator();
      const boomGain = c.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(145, now);
      boom.frequency.exponentialRampToValueAtTime(28, now + 0.34);
      boomGain.gain.setValueAtTime(0.36, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      boom.connect(boomGain);
      boomGain.connect(c.destination);
      boom.start(now);
      boom.stop(now + 0.38);

      playBandpassNoise(0.28, 350, 1800, 0.28, 1.2);
      // Secondary metallic crackle
      window.setTimeout(() => {
        playBandpassNoise(0.14, 1800, 4200, 0.16, 2.4);
      }, 65);
    },

    playNetCapture: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Net whoosh + lock-in chime
      playBandpassNoise(0.24, 900, 2600, 0.22, 1.8);
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + 0.08 + idx * 0.06;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.38);
      });
    },

    playCurseThunder: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Mystical thunder + descending curse tone
      const sub = c.createOscillator();
      const subGain = c.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(220, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.9);
      subGain.gain.setValueAtTime(0.28, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      sub.connect(subGain);
      subGain.connect(c.destination);
      sub.start(now);
      sub.stop(now + 1.0);
      playBandpassNoise(0.65, 220, 1400, 0.25, 1.1);
    },

    playRedemptionChime: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Ascending divine liberation chord
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const start = now + idx * 0.08;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(start);
        osc.stop(start + 0.8);
      });
    },

    playAnimalSound: (animal) => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;

      if (animal === 'dog') {
        // Realistic double "Woof! Woof!" bark
        [0, 0.24].forEach((offset) => {
          const t = now + offset;
          const osc = c.createOscillator();
          const f = c.createBiquadFilter();
          const g = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(240, t);
          osc.frequency.exponentialRampToValueAtTime(115, t + 0.14);
          f.type = 'bandpass';
          f.frequency.setValueAtTime(580, t);
          f.Q.setValueAtTime(1.8, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.28, t + 0.025);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
          osc.connect(f);
          f.connect(g);
          g.connect(c.destination);
          osc.start(t);
          osc.stop(t + 0.18);
        });
      } else if (animal === 'bear') {
        // Deep Bear Growl
        const osc = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.65);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(340, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.3, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        osc.connect(f);
        f.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.72);
      } else if (animal === 'elephant') {
        // Elephant Trumpet!
        const osc = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.65);
        f.type = 'bandpass';
        f.frequency.setValueAtTime(1100, now);
        f.Q.setValueAtTime(2.0, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.26, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(f);
        f.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      } else if (animal === 'horse') {
        // Horse Neigh / Whinny
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.linearRampToValueAtTime(780, now + 0.14);
        osc.frequency.linearRampToValueAtTime(540, now + 0.32);
        osc.frequency.exponentialRampToValueAtTime(310, now + 0.56);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (animal === 'kangaroo') {
        // Kangaroo Hop Boing + Chuff
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (animal === 'camel') {
        // Camel Low Grumble
        const osc = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(98, now);
        osc.frequency.linearRampToValueAtTime(128, now + 0.22);
        osc.frequency.exponentialRampToValueAtTime(76, now + 0.52);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(360, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
        osc.connect(f);
        f.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.56);
      } else if (animal === 'snake') {
        // Realistic Sibilant Snake Hiss ("Sssss!")
        playBandpassNoise(0.65, 3600, 6800, 0.2, 2.8);
      } else {
        // Pig double "Oink! Oink!"
        [0, 0.22].forEach((offset) => {
          const t = now + offset;
          const osc = c.createOscillator();
          const f = c.createBiquadFilter();
          const g = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(150, t);
          osc.frequency.linearRampToValueAtTime(210, t + 0.08);
          osc.frequency.exponentialRampToValueAtTime(115, t + 0.15);
          f.type = 'bandpass';
          f.frequency.setValueAtTime(450, t);
          f.Q.setValueAtTime(2.5, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.24, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
          osc.connect(f);
          f.connect(g);
          g.connect(c.destination);
          osc.start(t);
          osc.stop(t + 0.19);
        });
      }
    },

    playEatFood: (animal) => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      if (animal === 'snake') {
        // Whole-gulp swallow slide
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.28);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.32);
        return;
      }
      // 3 crisp rhythmic chew / crunch bites
      [0, 0.16, 0.32].forEach((offset) => {
        window.setTimeout(() => {
          playBandpassNoise(0.09, 750, 2600, 0.22, 1.8);
        }, offset * 1000);
      });
    },

    playDrinkWater: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Rhythmic water-lapping & soft bubble pops
      [0, 0.18, 0.36].forEach((offset, idx) => {
        const t = now + offset;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380 + idx * 65, t);
        osc.frequency.exponentialRampToValueAtTime(680 + idx * 70, t + 0.08);
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.12);
        window.setTimeout(() => {
          playBandpassNoise(0.06, 1100, 2400, 0.1, 2.2);
        }, offset * 1000);
      });
    },

    playChendaDrum: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Rhythmic Kerala Chenda Melam Beat ("Ta-Ka-Dhi-Mi")
      [0, 0.16, 0.32, 0.44, 0.62].forEach((offset, idx) => {
        const t = now + offset;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        const base = idx % 2 === 0 ? 185 : 290;
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(72, t + 0.11);
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.14);
        window.setTimeout(() => {
          playBandpassNoise(0.05, 900, 2800, 0.18, 2.2);
        }, offset * 1000);
      });
    },

    playStoneMango: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      // Whoosh + leaf rustle + mango plop
      playBandpassNoise(0.14, 1400, 3400, 0.2, 2.0);
      window.setTimeout(() => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(85, c.currentTime + 0.14);
        g.gain.setValueAtTime(0.24, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.16);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(c.currentTime);
        osc.stop(c.currentTime + 0.17);
      }, 280);
    },

    playTempleBell: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Rich metallic bronze temple bell harmonics
      [440, 880, 1318.5, 1760].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.18 / (idx + 1), now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.6);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 1.65);
      });
    },

    playAutoHorn: () => {
      const c = ensureCtx();
      if (!c || c.state !== 'running') return;
      const now = c.currentTime;
      // Classic Indian Auto-Rickshaw "Pom-Pom!" double horn
      [0, 0.16].forEach((offset) => {
        const t = now + offset;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    },
  };
}
