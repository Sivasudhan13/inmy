import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Car,
  Home,
  Navigation,
  Radio,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
  WifiOff,
  Zap,
} from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSignalAudio, SignalAudioEngine } from '../utils/signalAudio';
import { useVehicleCruiser } from '../context/VehicleCruiserContext';

type SignalBeat =
  | 'idle'
  | 'lazyWalk'
  | 'connecting'
  | 'contract'
  | 'brainHitRoll'
  | 'phoneUse'
  | 'slowReveal'
  | 'supermanFly'
  | 'villaLanding'
  | 'snapRose'
  | 'kneelRose'
  | 'explore';

const RIGHT_TOWERS = [
  { x: 585, topY: 132, label: 'AI & LOGIC', delay: 0 },
  { x: 695, topY: 94, label: 'INNOVATION', delay: 0.28 },
  { x: 805, topY: 140, label: 'POWER', delay: 0.56 },
];

export const SignalPowerTransfer: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [beat, setBeat] = useState<SignalBeat>(() =>
    reducedMotion ? 'villaLanding' : 'idle'
  );
  const [revealStage, setRevealStage] = useState<number>(() =>
    reducedMotion ? 4 : 0
  );
  const {
    pickedVehicle,
    soundEnabled,
    setSoundEnabled,
    pickVehicle,
    exitVehicle,
  } = useVehicleCruiser();
  const [runKey, setRunKey] = useState(0);

  // Interactive Player Control State
  const [heroX, setHeroX] = useState(228);
  const [heroFacing, setHeroFacing] = useState<1 | -1>(1);
  const [isHeroMoving, setIsHeroMoving] = useState(false);
  const keysRef = useRef<Set<string>>(new Set());

  const audioRef = useRef<SignalAudioEngine | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    audioRef.current = createSignalAudio();
    const unlockOnce = () => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnce, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  const sfx = useCallback((fn: (a: SignalAudioEngine) => void) => {
    if (!soundEnabledRef.current || !audioRef.current) return;
    fn(audioRef.current);
  }, []);

  useEffect(() => {
    if (reducedMotion || hasEntered) return;
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            setHasEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.45] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, hasEntered]);

  useEffect(() => {
    if (reducedMotion) {
      setBeat('kneelRose');
      setRevealStage(4);
      return;
    }
    if (!hasEntered && runKey === 0) return;

    setBeat('lazyWalk');
    setRevealStage(0);
    sfx((a) => a.playSignalCut());

    const timers: number[] = [];
    // 1. Lazy walk (0 - 2.8s)
    timers.push(
      window.setTimeout(() => {
        setBeat('connecting');
        sfx((a) => a.playTowerSync(0));
      }, 2800)
    );
    timers.push(window.setTimeout(() => sfx((a) => a.playTowerSync(1)), 3250));
    timers.push(window.setTimeout(() => sfx((a) => a.playTowerSync(2)), 3700));
    // 2. Signals contract above head (5.2s)
    timers.push(
      window.setTimeout(() => {
        setBeat('contract');
        sfx((a) => a.playContract());
      }, 5200)
    );
    // 3. Energy hits crown of head -> 360° roll (7.4s)
    timers.push(
      window.setTimeout(() => {
        setBeat('brainHitRoll');
        window.setTimeout(() => sfx((a) => a.playHeadImpactRoll()), 450);
      }, 7400)
    );
    // 4. Phone appears & he taps it (10.0s)
    timers.push(
      window.setTimeout(() => {
        setBeat('phoneUse');
        sfx((a) => a.playPhoneTap());
      }, 10000)
    );
    // 5. Slow-mo one-by-one reveal (12.2s - 17.4s)
    timers.push(window.setTimeout(() => setBeat('slowReveal'), 12200));
    timers.push(
      window.setTimeout(() => {
        setRevealStage(1);
        sfx((a) => a.playPowerReveal(1));
      }, 12300)
    );
    timers.push(
      window.setTimeout(() => {
        setRevealStage(2);
        sfx((a) => a.playPowerReveal(2));
      }, 13450)
    );
    timers.push(
      window.setTimeout(() => {
        setRevealStage(3);
        sfx((a) => a.playPowerReveal(3));
      }, 14600)
    );
    timers.push(
      window.setTimeout(() => {
        setRevealStage(4);
        sfx((a) => a.playPowerReveal(4));
      }, 15750)
    );
    // 6. Horizontal Superman Flight across the sky! (17.4s - 20.5s)
    timers.push(
      window.setTimeout(() => {
        setBeat('supermanFly');
        sfx((a) => a.playSupermanTakeoff());
      }, 17400)
    );
    // 7. Lands at Modern Villa + Car + Helicopter & Girl waves "Hi Baby!" (20.5s+)
    timers.push(
      window.setTimeout(() => {
        setBeat('villaLanding');
        window.setTimeout(() => {
          sfx((a) => a.playLandingImpact());
          if (
            soundEnabledRef.current &&
            typeof window !== 'undefined' &&
            'speechSynthesis' in window
          ) {
            try {
              window.speechSynthesis.cancel();
              window.speechSynthesis.resume();
              const voices = window.speechSynthesis.getVoices();
              const isMaleName = (n: string) =>
                /male|valluvar|ravi|prabhat|david|mark|george|daniel|alex|james|richard/i.test(
                  n
                );
              const isFemaleName = (n: string) =>
                /female|zira|heera|hazel|susan|aria|jenny|neerja|kalpana|priya|samantha|victoria|karen/i.test(
                  n
                );
              const femaleVoice =
                voices.find((v) => isFemaleName(v.name)) ||
                voices.find((v) => !isMaleName(v.name));

              const u = new SpeechSynthesisUtterance('Hi Baby!');
              if (femaleVoice) {
                u.voice = femaleVoice;
                u.lang = femaleVoice.lang;
              } else {
                u.lang = 'en-IN';
              }
              u.pitch = 1.45;
              u.rate = 0.94;
              u.volume = 1;
              window.speechSynthesis.speak(u);
            } catch {
              // ignore
            }
          }
        }, 700);
      }, 20500)
    );
    // 8. Hero snaps fingers -> Rose appears -> looks at phone & says "Thank you, thank you my application" (23.3s)
    timers.push(
      window.setTimeout(() => {
        setBeat('snapRose');
        sfx((a) => a.playFingerSnap());
        window.setTimeout(() => {
          if (
            soundEnabledRef.current &&
            typeof window !== 'undefined' &&
            'speechSynthesis' in window
          ) {
            try {
              window.speechSynthesis.cancel();
              window.speechSynthesis.resume();
              const voices = window.speechSynthesis.getVoices();
              const isMaleName = (n: string) =>
                /male|ravi|prabhat|david|mark|george|daniel|alex|james|richard/i.test(
                  n
                );
              const maleVoice = voices.find((v) => isMaleName(v.name));
              const u = new SpeechSynthesisUtterance(
                'Thank you, thank you my application'
              );
              if (maleVoice) {
                u.voice = maleVoice;
                u.lang = maleVoice.lang;
              } else {
                u.lang = 'en-IN';
              }
              u.pitch = 0.92;
              u.rate = 0.96;
              u.volume = 1;
              window.speechSynthesis.speak(u);
            } catch {
              // ignore
            }
          }
        }, 550);
        window.setTimeout(() => sfx((a) => a.playSadReaction()), 1750);
      }, 23300)
    );
    // 9. Hero walks up to her at the door & kneels to offer the rose (26.7s)
    timers.push(
      window.setTimeout(() => {
        setBeat('kneelRose');
      }, 26700)
    );
    // 10. Interactive Control Mode: Walk Left/Right & Pick Car or Helicopter (29.6s+)
    timers.push(
      window.setTimeout(() => {
        setHeroX(228);
        setHeroFacing(1);
        setBeat('explore');
      }, 29600)
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [hasEntered, runKey, reducedMotion, sfx]);

  const nearCar = beat === 'explore' && !pickedVehicle && heroX >= 245 && heroX <= 435;
  const nearHeli = beat === 'explore' && !pickedVehicle && heroX >= 565 && heroX <= 800;

  const handlePickVehicle = useCallback(
    (kind: 'car' | 'helicopter') => {
      audioRef.current?.unlock();
      pickVehicle(kind);
    },
    [pickVehicle]
  );

  // Keyboard listener for Explore Mode (walking Left/Right + E/Enter to pick)
  useEffect(() => {
    if (beat !== 'explore' || pickedVehicle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) {
        keysRef.current.add(k);
      }
      if (k === 'e' || k === 'enter') {
        if (nearCar) handlePickVehicle('car');
        else if (nearHeli) handlePickVehicle('helicopter');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [beat, pickedVehicle, nearCar, nearHeli, handlePickVehicle]);

  // Smooth 60fps loop for Hero Walking in Explore Mode
  useEffect(() => {
    if (beat !== 'explore' || pickedVehicle) return;
    let rafId = 0;
    const step = () => {
      const keys = keysRef.current;
      let dx = 0;
      if (keys.has('arrowleft') || keys.has('a')) dx -= 4.2;
      if (keys.has('arrowright') || keys.has('d')) dx += 4.2;
      if (dx !== 0) {
        setIsHeroMoving(true);
        setHeroFacing(dx > 0 ? 1 : -1);
        setHeroX((prev) => Math.max(155, Math.min(805, prev + dx)));
      } else {
        setIsHeroMoving(false);
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [beat, pickedVehicle]);

  const isWalkingLazily = beat === 'lazyWalk';
  const isLanded =
    beat === 'villaLanding' ||
    beat === 'snapRose' ||
    beat === 'kneelRose' ||
    beat === 'explore';
  const isSnapping = beat === 'snapRose';
  const isKneeling = beat === 'kneelRose';
  const isExplore = beat === 'explore';
  const isGirlSad =
    beat === 'snapRose' || beat === 'kneelRose' || beat === 'explore';
  const isPowered =
    beat === 'brainHitRoll' ||
    beat === 'phoneUse' ||
    beat === 'slowReveal' ||
    beat === 'supermanFly' ||
    isLanded;
  const hasPhone =
    beat === 'phoneUse' || beat === 'slowReveal' || beat === 'snapRose';
  const hasRose = beat === 'snapRose' || beat === 'kneelRose';
  const isFlying = beat === 'supermanFly';

  return (
    <section
      aria-label="Skills Innovation and Power Brain Upload"
      className="py-16 sm:py-24 bg-white border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="h-px w-5 bg-[#D6D6DA]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6870]">
                Skills · AI · Innovation · Power
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
              <span className="text-[#0B0B0D]">Every Signal Converges. </span>
              <span className="text-[#9A9BA1] font-semibold">
                Into One Mind.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                beat === 'lazyWalk'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : isFlying || isLanded || beat === 'slowReveal'
                  ? 'bg-[#0B0B0D] text-[#FBBF24] border border-[#F59E0B]'
                  : beat === 'brainHitRoll' || beat === 'phoneUse'
                  ? 'bg-[#9C2FF1] text-white'
                  : 'bg-[#F7F7F9] text-[#352673] border border-[#E9E9EC]'
              }`}
            >
              {beat === 'lazyWalk' ? (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Low Energy</span>
                </>
              ) : beat === 'connecting' ? (
                <>
                  <Radio className="w-3.5 h-3.5 text-[#9C2FF1] animate-pulse" />
                  <span>Syncing 4 Towers</span>
                </>
              ) : beat === 'contract' ? (
                <>
                  <Zap className="w-3.5 h-3.5 text-[#9C2FF1] animate-pulse" />
                  <span>Contracting Signal</span>
                </>
              ) : beat === 'brainHitRoll' ? (
                <>
                  <Brain className="w-3.5 h-3.5" />
                  <span>Brain Powered!</span>
                </>
              ) : beat === 'phoneUse' ? (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Using Phone</span>
                </>
              ) : beat === 'slowReveal' ? (
                <span>
                  {revealStage === 1
                    ? 'Muscular Arms'
                    : revealStage === 2
                    ? 'Six-Pack & Workout Legs'
                    : revealStage === 3
                    ? 'Gold Shirt'
                    : 'Gold Chain & Shades'}
                </span>
              ) : isFlying ? (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  <span>Horizontal Superman Flight</span>
                </>
              ) : beat === 'snapRose' ? (
                <>
                  <Home className="w-3.5 h-3.5" />
                  <span>Finger Snap · Rose Appears!</span>
                </>
              ) : beat === 'kneelRose' ? (
                <>
                  <Home className="w-3.5 h-3.5" />
                  <span>Kneeling · Offering Rose ♥</span>
                </>
              ) : beat === 'explore' ? (
                <>
                  <Navigation className="w-3.5 h-3.5" />
                  <span>
                    {pickedVehicle === 'car'
                      ? 'Cruising App · Sports Car'
                      : pickedVehicle === 'helicopter'
                      ? 'Flying App · Helicopter'
                      : 'Take Control · Walk to Car or Heli'}
                  </span>
                </>
              ) : isLanded ? (
                <>
                  <Home className="w-3.5 h-3.5" />
                  <span>Landed · Hi Baby!</span>
                </>
              ) : (
                <span>Signal Grid</span>
              )}
            </span>

            {!reducedMotion && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    if (next) audioRef.current?.unlock();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#9C2FF1]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#6B6870]" />
                  )}
                  <span>{soundEnabled ? 'SFX On' : 'SFX Off'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.unlock();
                    exitVehicle();
                    setRunKey((k) => k + 1);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
                  <span>Replay</span>
                </button>
                {beat !== 'explore' && (
                  <button
                    type="button"
                    onClick={() => {
                      audioRef.current?.unlock();
                      setRevealStage(4);
                      setHeroX(228);
                      setHeroFacing(1);
                      exitVehicle();
                      setBeat('explore');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Take Control</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Box-Free Natural Full-Width Stage */}
      <div ref={stageRef} className="w-full max-w-[1400px] mx-auto px-2 sm:px-6">
        <svg
          key={runKey}
          viewBox="0 0 900 390"
          className="w-full h-auto min-h-[260px]"
          preserveAspectRatio="xMidYMax meet"
          fill="none"
        >
          {/* Ground Line */}
          <line x1="20" y1="348" x2="880" y2="348" stroke="#D6D6DA" strokeWidth="2.2" />

          {/* ================= SCENE A: TOWERS (Hidden once landed at Villa) ================= */}
          {!isLanded && (
            <g>
              {/* 1 TOWER IN LEFT BACK: SKILLS */}
              <g opacity="0.9">
                <path
                  d="M98 348 L116 118 L134 348 M104 268 H128 M108 202 H124 M102 306 L130 268 M130 306 L102 268 M106 234 L126 202 M126 234 L106 202"
                  stroke="#6B6870"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <motion.circle
                  cx="116"
                  cy="110"
                  r="7.5"
                  fill={isWalkingLazily ? '#EF4444' : '#9C2FF1'}
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />
                <rect x="78" y="74" width="76" height="22" rx="11" fill="#FFFFFF" stroke="#D6D6DA" strokeWidth="1.5" />
                <text x="116" y="89" textAnchor="middle" fill="#0B0B0D" fontSize="10" fontWeight="800">
                  SKILLS
                </text>
              </g>

              {/* 3 TOWERS ON RIGHT */}
              {RIGHT_TOWERS.map((t) => (
                <g key={t.label}>
                  <path
                    d={`M${t.x - 19} 348 L${t.x} ${t.topY} L${t.x + 19} 348 M${
                      t.x - 13
                    } ${t.topY + 124} H${t.x + 13} M${t.x - 8} ${
                      t.topY + 66
                    } H${t.x + 8} M${t.x - 15} ${t.topY + 160} L${t.x + 11} ${
                      t.topY + 124
                    } M${t.x + 15} ${t.topY + 160} L${t.x - 11} ${t.topY + 124}`}
                    stroke="#0B0B0D"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <motion.circle
                    cx={t.x}
                    cy={t.topY - 7}
                    r="7"
                    fill={isWalkingLazily ? '#9A9BA1' : '#9C2FF1'}
                    animate={
                      beat !== 'idle' && !isWalkingLazily
                        ? { scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }
                        : undefined
                    }
                    transition={{ duration: 0.85, delay: t.delay, repeat: Infinity }}
                  />
                  {(beat === 'connecting' || beat === 'contract') && (
                    <motion.circle
                      cx={t.x}
                      cy={t.topY - 7}
                      r="16"
                      stroke="#9C2FF1"
                      strokeWidth="2"
                      initial={{ scale: 0.5, opacity: 0.9 }}
                      animate={{ scale: 2.3, opacity: 0 }}
                      transition={{ duration: 1.2, delay: t.delay, repeat: Infinity }}
                    />
                  )}
                  <rect
                    x={t.x - 42}
                    y={t.topY - 40}
                    width="84"
                    height="22"
                    rx="11"
                    fill="#FFFFFF"
                    stroke={isPowered ? '#9C2FF1' : '#D6D6DA'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={t.x}
                    y={t.topY - 25}
                    textAnchor="middle"
                    fill={isPowered ? '#9C2FF1' : '#0B0B0D'}
                    fontSize="9.5"
                    fontWeight="800"
                  >
                    {t.label}
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* ================= SCENE B: LUXURY VILLA + CAR + HELICOPTER ON LANDING ================= */}
          {isLanded && (
            <motion.g
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              {/* Modern Architectural Villa (Left) */}
              <g transform="translate(46, 128)">
                {/* Main Two-Story Structure */}
                <rect x="20" y="76" width="230" height="144" rx="6" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                <rect x="55" y="24" width="165" height="54" rx="5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="2.2" />
                {/* Flat Modern Roof Overhangs */}
                <rect x="10" y="72" width="250" height="9" rx="4" fill="#0B0B0D" />
                <rect x="44" y="18" width="188" height="8" rx="4" fill="#0B0B0D" />
                {/* Panoramic Glass Windows */}
                <rect x="74" y="36" width="54" height="30" rx="3" fill="#F5EEFF" stroke="#9C2FF1" strokeWidth="1.6" />
                <rect x="142" y="36" width="60" height="30" rx="3" fill="#F5EEFF" stroke="#9C2FF1" strokeWidth="1.6" />
                {/* Entrance Door (Opened) & Girl Peeking Out Saying "Hi Baby! ♥" */}
                <rect x="38" y="102" width="64" height="58" rx="4" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.8" />
                {/* Open Lit Doorway */}
                <rect x="122" y="128" width="44" height="92" rx="4" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="2" />
                {/* Swung-Open Door Leaf on Left Side */}
                <path d="M122 128 L106 135 V215 L122 220 Z" fill="#0B0B0D" />

                {/* Girl Standing Near the Open Doorway (Live Runaway Girl takes over when vehicle is picked) */}
                {!pickedVehicle && (
                  <motion.g
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 16, opacity: 1 }}
                    transition={{ delay: 0.7, duration: 0.65, ease: 'easeOut' }}
                    transform="translate(120, 140)"
                  >
                  {/* Speech Bubble: "Hi Baby! ♥" */}
                  <motion.g
                    initial={{ scale: 0, y: 8 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ delay: 1.1, type: 'spring', stiffness: 260, damping: 16 }}
                    style={{ transformOrigin: '30px 0px' }}
                  >
                    <rect
                      x="-6"
                      y="-38"
                      width="94"
                      height="27"
                      rx="13.5"
                      fill="#FFFFFF"
                      stroke={isGirlSad ? '#60A5FA' : '#9C2FF1'}
                      strokeWidth="2"
                    />
                    <text
                      x="41"
                      y="-20"
                      textAnchor="middle"
                      fill="#0B0B0D"
                      fontSize="11"
                      fontWeight="800"
                    >
                      {isGirlSad ? 'Oh... 😢' : 'Hi Baby! ♥'}
                    </text>
                  </motion.g>

                  {/* Girl Standing by Doorway (Happy -> Sad when boy thanks application) */}
                  <motion.g
                    initial={{ rotate: 0 }}
                    animate={{ rotate: isGirlSad ? 2 : 10 }}
                    transition={{ delay: isGirlSad ? 0 : 0.85, duration: 0.55 }}
                    style={{ transformOrigin: '24px 72px' }}
                  >
                    <path d="M11 22 C11 6, 37 6, 37 22 L39 46 L9 46 Z" fill="#0B0B0D" />
                    <circle cx="24" cy="20" r="11.5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="1.8" />
                    {isGirlSad && (
                      <>
                        <line x1="18" y1="16.5" x2="22" y2="15.5" stroke="#0B0B0D" strokeWidth="1.3" strokeLinecap="round" />
                        <line x1="26" y1="15.5" x2="30" y2="16.5" stroke="#0B0B0D" strokeWidth="1.3" strokeLinecap="round" />
                        <motion.circle
                          cx="28.5"
                          cy="22.5"
                          r="1.6"
                          fill="#60A5FA"
                          animate={{ y: [0, 3, 0], opacity: [0.85, 1, 0.85] }}
                          transition={{ duration: 1.1, repeat: Infinity }}
                        />
                      </>
                    )}
                    <circle cx="20.5" cy="19.5" r="1.5" fill="#0B0B0D" />
                    <circle cx="27.5" cy="19.5" r="1.5" fill="#0B0B0D" />
                    <path
                      d={isGirlSad ? 'M20 26 Q24 22 28 26' : 'M21 24 Q24 27 27 24'}
                      stroke={isGirlSad ? '#60A5FA' : '#9C2FF1'}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path d="M15 33 C15 30, 33 30, 33 37 L36 79 L12 79 Z" fill="#9C2FF1" stroke="#352673" strokeWidth="1.6" />
                    {/* Waving Hand -> Drops Down Sadly */}
                    <motion.path
                      animate={
                        isGirlSad
                          ? { rotate: 0, d: 'M33 38 L37 60' }
                          : { rotate: [-15, 18, -15], d: 'M33 38 L47 22' }
                      }
                      transition={
                        isGirlSad
                          ? { duration: 0.45 }
                          : { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
                      }
                      style={{ transformOrigin: '33px 38px' }}
                      d="M33 38 L47 22"
                      stroke="#F7F7F9"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                    />
                  </motion.g>
                  </motion.g>
                )}

                <rect x="182" y="102" width="50" height="58" rx="4" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.8" />
                {/* INMY Villa Crest */}
                <rect x="118" y="92" width="52" height="16" rx="8" fill="#9C2FF1" />
                <text x="144" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="bold">
                  INMY
                </text>
              </g>

              {/* Luxury Sports Car Parked Beside Villa (Hidden when cruising app) */}
              {pickedVehicle !== 'car' && (
                <g transform="translate(278, 286)">
                  <ellipse cx="78" cy="56" rx="74" ry="7" fill="#0B0B0D" fillOpacity="0.14" />
                  <path
                    d="M10 42 L20 24 L54 10 L108 10 L136 24 L152 32 L150 46 L10 46 Z"
                    fill="#FFFFFF"
                    stroke={nearCar ? '#9C2FF1' : '#0B0B0D'}
                    strokeWidth={nearCar ? '3' : '2.2'}
                  />
                  <path d="M56 14 L104 14 L124 25 L44 25 Z" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.5" />
                  <line x1="132" y1="28" x2="150" y2="32" stroke="#9C2FF1" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="38" cy="48" r="11" fill="#0B0B0D" />
                  <circle cx="38" cy="48" r="4.5" fill="#FBBF24" />
                  <circle cx="120" cy="48" r="11" fill="#0B0B0D" />
                  <circle cx="120" cy="48" r="4.5" fill="#FBBF24" />

                  {nearCar && (
                    <g
                      onClick={() => handlePickVehicle('car')}
                      className="cursor-pointer"
                    >
                      <rect
                        x="30"
                        y="-28"
                        width="96"
                        height="26"
                        rx="13"
                        fill="#9C2FF1"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x="78"
                        y="-11"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="11"
                        fontWeight="800"
                      >
                        Pick Car 🚗
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* Helipad + Realistic Helicopter on Right (Hidden when flying app) */}
              <g transform="translate(615, 224)">
                {/* Helipad Circle */}
                <ellipse cx="125" cy="122" rx="95" ry="12" fill="#E9E9EC" stroke="#9A9BA1" strokeWidth="2" />
                <text x="125" y="126" textAnchor="middle" fill="#6B6870" fontSize="11" fontWeight="bold">
                  H
                </text>

                {pickedVehicle !== 'helicopter' && (
                  <>
                    {/* Helicopter Skids */}
                    <path d="M72 114 H164 M92 98 L86 114 M144 98 L150 114" stroke="#0B0B0D" strokeWidth="3.2" strokeLinecap="round" />
                    {/* Tail Boom & Tail Rotor */}
                    <path d="M150 74 L224 66 L228 74 L152 86 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                    <path d="M220 52 L232 66 L220 74 Z" fill="#0B0B0D" />
                    <motion.circle
                      cx="226"
                      cy="60"
                      r="11"
                      stroke="#9C2FF1"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
                      style={{ transformOrigin: '226px 60px' }}
                    />
                    {/* Helicopter Fuselage */}
                    <path
                      d="M64 82 C64 58, 92 48, 128 48 C154 48, 166 64, 164 84 C162 98, 138 100, 98 100 C74 100, 64 94, 64 82 Z"
                      fill="#FFFFFF"
                      stroke={nearHeli ? '#9C2FF1' : '#0B0B0D'}
                      strokeWidth={nearHeli ? '3' : '2.4'}
                    />
                    {/* Cockpit Glass */}
                    <path
                      d="M68 80 C68 62, 92 54, 114 54 L114 82 L68 82 Z"
                      fill="#F5EEFF"
                      stroke="#0B0B0D"
                      strokeWidth="1.8"
                    />
                    <rect x="124" y="68" width="28" height="8" rx="4" fill="#9C2FF1" />
                    {/* Main Rotor Mast & Spinning Blades */}
                    <rect x="112" y="34" width="8" height="15" fill="#0B0B0D" />
                    <motion.line
                      x1="34"
                      y1="34"
                      x2="198"
                      y2="34"
                      stroke="#0B0B0D"
                      strokeWidth="4"
                      strokeLinecap="round"
                      animate={{ scaleX: [1, 0.15, 1] }}
                      transition={{ duration: 0.22, repeat: Infinity, ease: 'linear' }}
                      style={{ transformOrigin: '116px 34px' }}
                    />

                    {nearHeli && (
                      <g
                        onClick={() => handlePickVehicle('helicopter')}
                        className="cursor-pointer"
                      >
                        <rect
                          x="56"
                          y="-4"
                          width="124"
                          height="26"
                          rx="13"
                          fill="#9C2FF1"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x="118"
                          y="13"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="11"
                          fontWeight="800"
                        >
                          Pick Helicopter 🚁
                        </text>
                      </g>
                    )}
                  </>
                )}
              </g>

              {/* Landing Shockwave at Hero's Feet (505, 344) */}
              <motion.ellipse
                cx="505"
                cy="346"
                rx="46"
                ry="9"
                stroke="#F59E0B"
                strokeWidth="3"
                initial={{ scale: 0.2, opacity: 1 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ delay: 0.65, duration: 0.9, ease: 'easeOut' }}
              />
            </motion.g>
          )}

          {/* ================= BEAT 1: SIGNAL CUT ================= */}
          {beat === 'lazyWalk' && (
            <g>
              {[
                'M124 110 Q290 60 415 100',
                'M465 114 Q530 122 578 130',
                'M465 96 Q580 76 688 92',
              ].map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  stroke="#EF4444"
                  strokeWidth="2.5"
                  strokeDasharray="6 8"
                  animate={{ opacity: [0.2, 0.9, 0.2] }}
                  transition={{ duration: 0.65, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
              <motion.g
                animate={{ scale: [0.9, 1.15, 0.9] }}
                transition={{ duration: 0.55, repeat: Infinity }}
                style={{ transformOrigin: '440px 106px' }}
              >
                <circle cx="440" cy="106" r="14" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
                <path d="M434 100 L446 112 M446 100 L434 112" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
              </motion.g>
            </g>
          )}

          {/* ================= BEAT 2: CONNECTING ALL 4 TOWERS ================= */}
          {beat === 'connecting' && (
            <g>
              {[
                'M116 110 Q350 38 585 125',
                'M116 110 Q405 16 695 87',
                'M116 110 Q460 28 805 133',
              ].map((d, idx) => (
                <motion.path
                  key={idx}
                  d={d}
                  stroke="#9C2FF1"
                  strokeWidth="3"
                  strokeDasharray="12 6"
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: 140, opacity: 0.25 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 1.2, delay: idx * 0.35, ease: 'easeOut' }}
                />
              ))}
            </g>
          )}

          {/* ================= BEAT 3: CONTRACTING ABOVE HEAD ================= */}
          {beat === 'contract' && (
            <g>
              {[
                { x1: 116, y1: 110 },
                { x1: 585, y1: 125 },
                { x1: 695, y1: 87 },
                { x1: 805, y1: 133 },
              ].map((pt, idx) => (
                <motion.line
                  key={idx}
                  x1={pt.x1}
                  y1={pt.y1}
                  x2={345}
                  y2={118}
                  stroke="#9C2FF1"
                  strokeWidth="3"
                  strokeDasharray="10 6"
                  initial={{ opacity: 0.35, strokeDashoffset: 60 }}
                  animate={{ opacity: 1, strokeDashoffset: 0 }}
                  transition={{ duration: 1.2, ease: 'easeInOut' }}
                />
              ))}
              <motion.circle
                cx={345}
                cy={118}
                r={22}
                fill="#9C2FF1"
                initial={{ scale: 2.3, opacity: 0.4 }}
                animate={{ scale: [2.3, 0.85, 1.15], opacity: 1 }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
          )}

          {/* ================= BEAT 4: HEAD IMPACT ================= */}
          {beat === 'brainHitRoll' && (
            <g>
              <motion.circle
                cx={345}
                cy={118}
                r={20}
                fill="#9C2FF1"
                initial={{ cy: 118, scale: 1.1, opacity: 1 }}
                animate={{ cy: 214, scale: [1.1, 1.4, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.75, ease: 'easeIn' }}
              />
              <motion.circle
                cx={345}
                cy={214}
                r={24}
                stroke="#9C2FF1"
                strokeWidth="4"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.3, 2.8], opacity: [1, 0] }}
                transition={{ delay: 0.55, duration: 0.9, ease: 'easeOut' }}
              />
            </g>
          )}

          {/* ================= HERO: WALK -> ROLL -> PHONE -> SLOW-MO -> HORIZONTAL FLIGHT -> VILLA LANDING -> EXPLORE ================= */}
          {!pickedVehicle && (
            <motion.g
              initial={{ x: 165, y: 196 }}
              animate={
                isFlying
                  ? { x: [260, 790], y: [108, 108] }
                  : isExplore
                  ? { x: heroX, y: 202 }
                  : isKneeling
                  ? { x: 228, y: 202 }
                  : isLanded
                  ? { x: 455, y: 202 }
                  : { x: 295, y: 196 }
              }
              transition={{
                duration: isExplore
                  ? 0.08
                  : isFlying
                  ? 3.0
                  : isKneeling
                  ? 1.25
                  : isLanded
                  ? 0.95
                  : 2.4,
                ease: isExplore || isFlying ? 'linear' : [0.22, 1, 0.36, 1],
              }}
            >
            {/* Hero Speech Bubble when looking at phone after snapping rose */}
            {isSnapping && (
              <motion.g
                initial={{ scale: 0, y: 8, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ delay: 0.45, type: 'spring', stiffness: 250, damping: 18 }}
                style={{ transformOrigin: '50px 0px' }}
              >
                <rect
                  x="-74"
                  y="-46"
                  width="248"
                  height="28"
                  rx="14"
                  fill="#0B0B0D"
                  stroke="#F59E0B"
                  strokeWidth="2"
                />
                <text
                  x="50"
                  y="-28"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  &ldquo;Thank you, thank you my application&rdquo;
                </text>
              </motion.g>
            )}

            {/* Floating Love Heart when Kneeling with Rose */}
            {isKneeling && (
              <motion.text
                x="-6"
                y="18"
                fontSize="18"
                fill="#EF4444"
                initial={{ scale: 0, y: 32, opacity: 0 }}
                animate={{ scale: [0.9, 1.25, 1], y: [32, 12, 6], opacity: 1 }}
                transition={{ delay: 1.0, duration: 1.1, ease: 'easeOut' }}
              >
                ♥
              </motion.text>
            )}
            {isWalkingLazily && (
              <motion.g
                animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              >
                <text x="72" y="10" fill="#6B6870" fontSize="13" fontWeight="bold">
                  zZz...
                </text>
              </motion.g>
            )}

            {/* Wind Cape & Speed Streaks during Horizontal Flight */}
            {isFlying && (
              <g>
                {[0, 1, 2].map((w) => (
                  <motion.line
                    key={w}
                    x1={-120}
                    y1={36 + w * 28}
                    x2={-35}
                    y2={36 + w * 28}
                    stroke="#9A9BA1"
                    strokeOpacity="0.5"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    animate={{ x: [200, -160], opacity: [0, 0.8, 0] }}
                    transition={{ duration: 0.75, delay: w * 0.2, repeat: Infinity, ease: 'linear' }}
                  />
                ))}
                <motion.path
                  animate={{
                    d: [
                      'M22 68 Q-36 52 -96 76 Q-45 96 -82 114 Q-20 100 22 88 Z',
                      'M22 68 Q-40 72 -106 62 Q-48 88 -90 104 Q-22 96 22 88 Z',
                      'M22 68 Q-36 52 -96 76 Q-45 96 -82 114 Q-20 100 22 88 Z',
                    ],
                  }}
                  transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
                  fill="#FBBF24"
                  fillOpacity="0.6"
                  stroke="#9C2FF1"
                  strokeWidth="2"
                />
              </g>
            )}

            {/* Body Rotation: Roll -> Horizontal Superman Flight (rotate 86) -> Upright Command Stance */}
            <motion.g
              animate={
                beat === 'brainHitRoll'
                  ? { y: [0, -34, 0], rotate: [0, 360] }
                  : isFlying
                  ? { y: [0, -5, 0], rotate: 90 }
                  : isKneeling
                  ? { y: 22, rotate: -4, scaleX: 1 }
                  : isExplore
                  ? {
                      y: isHeroMoving ? [0, -3, 0] : 0,
                      rotate: isHeroMoving ? 3 : 0,
                      scaleX: heroFacing,
                    }
                  : isLanded
                  ? { y: 0, rotate: 0, scaleX: 1 }
                  : isWalkingLazily
                  ? { y: [0, 3, 0, 3, 0], rotate: 8 }
                  : { y: 0, rotate: 0 }
              }
              transition={
                beat === 'brainHitRoll'
                  ? { delay: 0.55, duration: 1.85, ease: [0.22, 1, 0.36, 1] }
                  : isFlying
                  ? {
                      rotate: { duration: 0.65, ease: 'easeOut' },
                      y: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
                    }
                  : isLanded
                  ? { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
                  : isWalkingLazily
                  ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.8, ease: 'easeOut' }
              }
              style={{ transformOrigin: '50px 78px' }}
            >
              {/* Head */}
              <circle
                cx="50"
                cy="28"
                r="17"
                fill="#FFFFFF"
                stroke={revealStage >= 4 ? '#F59E0B' : isPowered ? '#9C2FF1' : '#0B0B0D'}
                strokeWidth="2.5"
              />
              <path
                d="M34 23 C37 10, 63 10, 66 23 C58 17, 42 17, 34 23 Z"
                fill="#0B0B0D"
              />

              {beat === 'brainHitRoll' || beat === 'phoneUse' ? (
                <motion.g
                  animate={{ scale: [0.95, 1.12, 0.95] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ transformOrigin: '50px 23px' }}
                >
                  <path
                    d="M42 25 C39 22, 41 17, 46 17 C48 15, 52 15, 54 17 C59 17, 61 22, 58 25 C59 28, 55 30, 50 29 C45 30, 41 28, 42 25 Z"
                    fill="#9C2FF1"
                    fillOpacity="0.9"
                  />
                  <path d="M50 17 V29 M44 22 H56" stroke="#FFFFFF" strokeWidth="1.4" />
                </motion.g>
              ) : revealStage >= 4 ? (
                <motion.g
                  initial={{ y: -12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                >
                  <rect x="37" y="24" width="11" height="6" rx="2" fill="#0B0B0D" />
                  <rect x="52" y="24" width="11" height="6" rx="2" fill="#0B0B0D" />
                  <line x1="48" y1="26.5" x2="52" y2="26.5" stroke="#F59E0B" strokeWidth="1.8" />
                  <path d="M44 36 Q50 40 56 36" stroke="#0B0B0D" strokeWidth="2" strokeLinecap="round" />
                </motion.g>
              ) : (
                <>
                  <line x1="41" y1="29" x2="47" y2="29" stroke="#0B0B0D" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="53" y1="29" x2="59" y2="29" stroke="#0B0B0D" strokeWidth="2.2" strokeLinecap="round" />
                </>
              )}

              {/* TORSO */}
              <path
                d={
                  revealStage >= 2
                    ? 'M27 48 C27 42, 73 42, 73 54 L66 100 L34 100 Z'
                    : 'M33 48 C33 42, 67 42, 67 52 L63 98 L37 98 Z'
                }
                fill={revealStage >= 2 ? '#F4F4F6' : '#0B0B0D'}
                stroke={isPowered ? '#9C2FF1' : '#0B0B0D'}
                strokeWidth="2"
              />

              {/* STAGE 2: SIX-PACK ABS */}
              {revealStage >= 2 && (
                <motion.path
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.95, ease: 'easeOut' }}
                  d="M42 64 H58 M42 74 H58 M43 84 H57 M50 58 V92"
                  stroke="#6B6870"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}

              {/* STAGE 3: OPEN GOLD SHIRT (Flutters in Wind) */}
              {revealStage >= 3 && (
                <motion.g
                  initial={{ opacity: 0, scaleX: 0.6 }}
                  animate={
                    isFlying
                      ? { opacity: 1, scaleX: 1, skewX: [-8, 10, -8] }
                      : { opacity: 1, scaleX: 1, skewX: 0 }
                  }
                  transition={
                    isFlying
                      ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.95, ease: 'easeOut' }
                  }
                  style={{ transformOrigin: '50px 52px' }}
                >
                  <path
                    d="M27 48 L41 48 L39 100 L32 100 Z"
                    fill="#FBBF24"
                    stroke="#B45309"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M73 48 L59 48 L61 100 L68 100 Z"
                    fill="#FBBF24"
                    stroke="#B45309"
                    strokeWidth="1.8"
                  />
                </motion.g>
              )}

              {/* STAGE 4: CHUNKY GOLD CHAIN */}
              {revealStage >= 4 && (
                <motion.g
                  initial={{ y: -14, opacity: 0 }}
                  animate={
                    isFlying
                      ? { y: 0, opacity: 1, rotate: [-8, 6, -8] }
                      : { y: 0, opacity: 1, rotate: 0 }
                  }
                  transition={
                    isFlying
                      ? { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.95, ease: 'easeOut' }
                  }
                  style={{ transformOrigin: '50px 45px' }}
                >
                  <path
                    d="M39 45 Q50 58 61 45"
                    stroke="#F59E0B"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <circle cx="50" cy="54" r="3.4" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
                </motion.g>
              )}

              {/* ARMS: Superman Extended Fist -> Command Salute on Landing -> Muscular Arms */}
              {isFlying ? (
                <g>
                  <path
                    d="M68 48 L56 6"
                    stroke="#FBBF24"
                    strokeWidth="11.5"
                    strokeLinecap="round"
                  />
                  <circle cx="55" cy="4" r="5.5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="1.8" />
                  <path
                    d="M30 52 L22 86"
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                </g>
              ) : isSnapping ? (
                /* Extended Left Arm Snapping Fingers + Rose Appearing, Right Arm Holding Phone */
                <g>
                  <motion.path
                    initial={{ d: 'M28 52 L16 74' }}
                    animate={{ d: 'M28 52 L-14 48' }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                  {/* Finger Snap Burst */}
                  <motion.g
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: [0.4, 1.45, 0], opacity: [1, 1, 0] }}
                    transition={{ delay: 0.25, duration: 0.55 }}
                    style={{ transformOrigin: '-16px 46px' }}
                  >
                    <line x1="-26" y1="36" x2="-34" y2="28" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="-16" y1="32" x2="-16" y2="22" stroke="#9C2FF1" strokeWidth="2.4" strokeLinecap="round" />
                    <line x1="-6" y1="36" x2="2" y2="28" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
                  </motion.g>
                  <path
                    d="M72 52 C82 56, 84 68, 74 74"
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                </g>
              ) : isKneeling ? (
                /* Kneeling & Offering Rose to Girl at the Door */
                <g>
                  <path
                    d="M28 52 L-14 58"
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 52 L82 78"
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                </g>
              ) : isLanded ? (
                /* Command Stance / Confident Boss Salute after Landing */
                <motion.g
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <path
                    d="M28 52 C14 56, 12 72, 24 80"
                    stroke="#FBBF24"
                    strokeWidth="11.5"
                    strokeLinecap="round"
                  />
                  {/* Right Arm Raised in Command Salute */}
                  <motion.path
                    initial={{ d: 'M72 52 L84 74' }}
                    animate={{ d: 'M72 52 L88 38 L68 24' }}
                    transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
                    stroke="#FBBF24"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.g>
              ) : revealStage >= 1 ? (
                <motion.g
                  initial={{ scale: 0.82, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.95, ease: 'easeOut' }}
                >
                  <path
                    d="M28 52 C14 54, 10 68, 22 78"
                    stroke={revealStage >= 3 ? '#FBBF24' : '#0B0B0D'}
                    strokeWidth="11.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 52 C84 56, 88 70, 74 74"
                    stroke={revealStage >= 3 ? '#FBBF24' : '#0B0B0D'}
                    strokeWidth="11.5"
                    strokeLinecap="round"
                  />
                </motion.g>
              ) : (
                <motion.path
                  animate={{
                    d: isWalkingLazily
                      ? [
                          'M35 54 L26 88 M65 54 L72 86',
                          'M35 54 L32 86 M65 54 L66 88',
                          'M35 54 L26 88 M65 54 L72 86',
                        ]
                      : hasPhone
                      ? 'M35 54 L28 84 M65 54 L74 74'
                      : 'M35 54 L28 84 M65 54 L72 84',
                  }}
                  transition={{ duration: 1.1, repeat: isWalkingLazily ? Infinity : 0 }}
                  stroke="#0B0B0D"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              )}

              {/* SMARTPHONE IN HAND */}
              {hasPhone && (
                <motion.g
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1, y: [0, -2, 0] }}
                  transition={{
                    scale: { duration: 0.7, ease: 'easeOut' },
                    y: { duration: 1.4, repeat: Infinity },
                  }}
                >
                  <rect
                    x="69"
                    y="54"
                    width="17"
                    height="27"
                    rx="3.5"
                    fill="#0B0B0D"
                    stroke="#9C2FF1"
                    strokeWidth="2"
                  />
                  <rect x="71.5" y="57.5" width="12" height="18" rx="1.5" fill="#F3E6FC" />
                  <motion.circle
                    cx="77.5"
                    cy="66.5"
                    r="3.2"
                    fill="#9C2FF1"
                    animate={{ scale: [0.6, 1.45, 0.6], opacity: [0.9, 0.2, 0.9] }}
                    transition={{ duration: 1.0, repeat: Infinity }}
                  />
                </motion.g>
              )}

              {/* ROSE APPEARING AUTOMATICALLY IN HAND (snapRose & kneelRose) */}
              {hasRose && (
                <motion.g
                  initial={{ scale: 0, rotate: -25, opacity: 0 }}
                  animate={{
                    scale: 1,
                    rotate: 0,
                    opacity: 1,
                    x: 0,
                    y: isKneeling ? 10 : 0,
                  }}
                  transition={{
                    delay: isSnapping ? 0.35 : 0,
                    type: 'spring',
                    stiffness: 260,
                    damping: 16,
                  }}
                  style={{ transformOrigin: '-16px 48px' }}
                >
                  {/* Green Stem & Leaves */}
                  <line x1="-16" y1="48" x2="-23" y2="26" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M-19 39 Q-28 36 -25 31 Q-19 34 -19 39 Z" fill="#22C55E" />
                  <path d="M-21 34 Q-12 31 -15 26 Q-20 29 -21 34 Z" fill="#22C55E" />
                  {/* Layered Red Rose Petals */}
                  <circle cx="-24" cy="22" r="7.2" fill="#DC2626" stroke="#991B1B" strokeWidth="1.2" />
                  <circle cx="-27" cy="20" r="4.5" fill="#EF4444" />
                  <circle cx="-21" cy="20" r="4.5" fill="#EF4444" />
                  <path d="M-27 21 Q-24 17 -21 21 Q-24 24 -27 21 Z" fill="#B91C1C" />
                </motion.g>
              )}

              {/* LEGS: Kneeling Pose -> Muscular Workout Quads & Calves + Athletic Shoes */}
              {isKneeling ? (
                <g>
                  {/* Front Bent Knee + Foot Flat on Ground */}
                  <path
                    d="M42 98 L22 100 L22 122"
                    stroke="#0B0B0D"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="8" y="118" width="21" height="9" rx="4" fill="#0B0B0D" stroke="#F59E0B" strokeWidth="1.6" />
                  <rect x="8" y="124" width="21" height="3.2" rx="1.5" fill="#FFFFFF" />
                  {/* Back Knee Resting on Ground */}
                  <path
                    d="M58 98 L60 122 L78 122"
                    stroke="#0B0B0D"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="74" y="115" width="10" height="14" rx="4" fill="#0B0B0D" stroke="#F59E0B" strokeWidth="1.6" />
                </g>
              ) : revealStage >= 2 ? (
                <motion.g
                  initial={{ scale: 0.9, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                >
                  <path
                    d="M36 98 C30 112, 31 124, 34 140 L43 140 C46 124, 46 112, 46 98 Z"
                    fill="#0B0B0D"
                  />
                  <path
                    d="M54 98 C54 112, 54 124, 57 140 L66 140 C69 124, 70 112, 64 98 Z"
                    fill="#0B0B0D"
                  />
                  <g>
                    <rect x="26" y="138" width="21" height="10" rx="4.5" fill="#0B0B0D" stroke="#F59E0B" strokeWidth="1.6" />
                    <rect x="26" y="145" width="21" height="3.5" rx="1.5" fill="#FFFFFF" />
                    <rect x="53" y="138" width="21" height="10" rx="4.5" fill="#0B0B0D" stroke="#F59E0B" strokeWidth="1.6" />
                    <rect x="53" y="145" width="21" height="3.5" rx="1.5" fill="#FFFFFF" />
                  </g>
                </motion.g>
              ) : (
                <motion.path
                  animate={{
                    d: isWalkingLazily
                      ? [
                          'M42 98 L30 142 M58 98 L68 142',
                          'M42 98 L54 142 M58 98 L44 142',
                          'M42 98 L30 142 M58 98 L68 142',
                        ]
                      : 'M42 98 L35 142 M58 98 L65 142',
                  }}
                  transition={{ duration: 1.1, repeat: isWalkingLazily ? Infinity : 0 }}
                  stroke="#6B6870"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              )}
            </motion.g>
          </motion.g>
          )}
        </svg>

        {/* On-Screen Left / Right & Pick Controls during Explore Mode */}
        {isExplore && !pickedVehicle && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onPointerDown={() => keysRef.current.add('arrowleft')}
              onPointerUp={() => keysRef.current.delete('arrowleft')}
              onPointerLeave={() => keysRef.current.delete('arrowleft')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white px-4 py-2 text-xs font-bold text-[#0B0B0D] select-none transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Left (←)</span>
            </button>

            {nearCar && (
              <button
                type="button"
                onClick={() => handlePickVehicle('car')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] px-5 py-2 text-xs font-bold text-white shadow-md animate-bounce"
              >
                <Car className="w-4 h-4" />
                <span>Pick Car (E)</span>
              </button>
            )}

            {nearHeli && (
              <button
                type="button"
                onClick={() => handlePickVehicle('helicopter')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] px-5 py-2 text-xs font-bold text-white shadow-md animate-bounce"
              >
                <Navigation className="w-4 h-4" />
                <span>Pick Helicopter (E)</span>
              </button>
            )}

            <button
              type="button"
              onPointerDown={() => keysRef.current.add('arrowright')}
              onPointerUp={() => keysRef.current.delete('arrowright')}
              onPointerLeave={() => keysRef.current.delete('arrowright')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white px-4 py-2 text-xs font-bold text-[#0B0B0D] select-none transition-colors"
            >
              <span>Right (→)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
