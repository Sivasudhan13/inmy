import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Cloud,
  CreditCard,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { scrollToSection } from '../utils/scroll';
import { createStoryAudio, StoryAudioEngine } from '../utils/storyAudio';

type StoryBeat =
  | 'idle'
  | 'shopExit'
  | 'heroDrivesFirst'
  | 'rearToCockpit'
  | 'cockpitDodge'
  | 'hillClimbZoomOut'
  | 'launcherBlast'
  | 'finale';

interface ObstacleApp {
  id: string;
  name: string;
  lane: 'left' | 'right';
  swerveTo: 'left' | 'right';
  icon: React.ReactNode;
}

const OBSTACLE_APPS: ObstacleApp[] = [
  {
    id: 'zomato',
    name: 'Zomato App',
    lane: 'right',
    swerveTo: 'left',
    icon: <Utensils className="w-4 h-4" />,
  },
  {
    id: 'swiggy',
    name: 'Swiggy Delivery',
    lane: 'left',
    swerveTo: 'right',
    icon: <Truck className="w-4 h-4" />,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT / AI',
    lane: 'right',
    swerveTo: 'left',
    icon: <Bot className="w-4 h-4" />,
  },
  {
    id: 'fintech',
    name: 'FinTech Pay',
    lane: 'left',
    swerveTo: 'right',
    icon: <CreditCard className="w-4 h-4" />,
  },
  {
    id: 'cloud',
    name: 'Cloud SaaS',
    lane: 'right',
    swerveTo: 'left',
    icon: <Cloud className="w-4 h-4" />,
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce',
    lane: 'left',
    swerveTo: 'right',
    icon: <ShoppingBag className="w-4 h-4" />,
  },
];

export const InmyActionStory: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const [beat, setBeat] = useState<StoryBeat>(() =>
    reducedMotion ? 'finale' : 'idle'
  );
  const [policeChasing, setPoliceChasing] = useState(false);
  const [pushThroughRear, setPushThroughRear] = useState(false);
  const [activeAppIndex, setActiveAppIndex] = useState(-1);
  const [dodgeDir, setDodgeDir] = useState<'center' | 'left' | 'right'>('center');
  const [zoomedOutHill, setZoomedOutHill] = useState(false);
  const [rocketFired, setRocketFired] = useState(false);
  const [screenBlasted, setScreenBlasted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [runKey, setRunKey] = useState(0);

  const audioRef = useRef<StoryAudioEngine | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    audioRef.current = createStoryAudio();
    const unlockOnce = () => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnce, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  const sfx = useCallback((fn: (a: StoryAudioEngine) => void) => {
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
          if (entry.isIntersecting && entry.intersectionRatio >= 0.72) {
            setHasEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.72] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, hasEntered]);

  useEffect(() => {
    if (reducedMotion) {
      setBeat('finale');
      return;
    }
    if (!hasEntered && runKey === 0) return;

    // Reset sub-states for a clean slow cinematic run
    setBeat('shopExit');
    setPoliceChasing(false);
    setPushThroughRear(false);
    setActiveAppIndex(-1);
    setDodgeDir('center');
    setZoomedOutHill(false);
    setRocketFired(false);
    setScreenBlasted(false);

    const timers: number[] = [];

    // 1. Hero steps out of shop -> gets in car -> starts & drives off FIRST (2.8s)
    timers.push(
      window.setTimeout(() => {
        setBeat('heroDrivesFirst');
        sfx((a) => a.playEngineStart());
      }, 2800)
    );

    // 2. THEN police spot him & start chasing AFTER he takes off (4.2s)
    timers.push(
      window.setTimeout(() => {
        setPoliceChasing(true);
        sfx((a) => a.playSiren());
      }, 4200)
    );

    // 3. Camera zooms onto realistic REAR view of his car (6.6s)
    timers.push(
      window.setTimeout(() => {
        setBeat('rearToCockpit');
        sfx((a) => {
          a.playZoomWhoosh();
          a.playCarSpeeding();
        });
      }, 6600)
    );

    // 4. Camera pushes THROUGH the rear window into the front windshield cockpit (9.0s)
    timers.push(
      window.setTimeout(() => {
        setPushThroughRear(true);
        sfx((a) => a.playZoomWhoosh());
      }, 9000)
    );

    // 5. Cockpit front windshield view: weaving left/right around 6 applications (10.3s - 18.8s)
    timers.push(
      window.setTimeout(() => {
        setBeat('cockpitDodge');
        sfx((a) => {
          a.playCarSpeeding();
          a.playSiren(true);
        });
      }, 10300)
    );

    OBSTACLE_APPS.forEach((app, idx) => {
      const startAt = 10700 + idx * 1350;
      timers.push(
        window.setTimeout(() => {
          setActiveAppIndex(idx);
          setDodgeDir(app.swerveTo);
          sfx((a) => a.playSwerve(app.swerveTo));
        }, startAt)
      );
    });

    timers.push(
      window.setTimeout(() => {
        setDodgeDir('center');
        setActiveAppIndex(-1);
      }, 18900)
    );

    // 6. Car climbs up a hill/ridge -> camera zooms out to show him on mountain top (19.3s)
    timers.push(
      window.setTimeout(() => {
        setBeat('hillClimbZoomOut');
        sfx((a) => a.playEngineStart());
      }, 19300)
    );

    timers.push(
      window.setTimeout(() => {
        setZoomedOutHill(true);
        sfx((a) => a.playZoomWhoosh());
      }, 21100)
    );

    // 7. Hero gets out of car & fires launcher STRAIGHT at the user's face (23.0s)
    timers.push(
      window.setTimeout(() => {
        setBeat('launcherBlast');
      }, 23000)
    );

    timers.push(
      window.setTimeout(() => {
        setRocketFired(true);
        sfx((a) => a.playLauncherFire());
      }, 24100)
    );

    // 8. Rocket hits user's screen -> HUGE BLAST (25.0s) -> INMY SOLUTIONS Finale (25.8s)
    timers.push(
      window.setTimeout(() => {
        setScreenBlasted(true);
        sfx((a) => a.playFaceBlast());
      }, 25000)
    );

    timers.push(
      window.setTimeout(() => {
        setBeat('finale');
        sfx((a) => a.playFinaleChime());
      }, 25900)
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [hasEntered, runKey, reducedMotion, sfx]);

  const handleReplay = () => {
    if (reducedMotion) return;
    audioRef.current?.unlock();
    setRunKey((k) => k + 1);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      audioRef.current?.unlock();
    }
  };

  const currentApp = activeAppIndex >= 0 ? OBSTACLE_APPS[activeAppIndex] : null;

  return (
    <section
      aria-label="INMY Solutions Action Story"
      className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="h-px w-5 bg-[#D6D6DA]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6870]">
                Interactive Story · Dodging Obstacles
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
              <span className="text-[#0B0B0D]">Navigating Challenges. </span>
              <span className="text-[#9A9BA1] font-semibold">
                Launching Solutions.
              </span>
            </h2>
          </div>

          {!reducedMotion && (
            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundEnabled ? 'Mute story sound effects' : 'Enable story sound effects'}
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
                onClick={handleReplay}
                className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
                <span>Replay Story</span>
              </button>
            </div>
          )}
        </div>

        {/* Centered Interactive Cinema Stage */}
        <div
          ref={stageRef}
          className="relative max-w-5xl mx-auto rounded-3xl border border-[#E9E9EC] bg-[#F7F7F9] h-[380px] sm:h-[430px] overflow-hidden shadow-sm"
        >
          <AnimatePresence mode="wait">
            {/* IDLE PREVIEW: Frozen opening scene until user enters the INMY Action Story */}
            {beat === 'idle' && (
              <motion.div
                key="idle-preview"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 flex items-end justify-between px-4 sm:px-10 pb-8"
              >
                <div className="absolute bottom-0 inset-x-0 h-10 bg-[#E9E9EC] border-t border-[#D6D6DA]" />
                <div className="relative z-10 shrink-0 mb-2">
                  <svg viewBox="0 0 150 140" className="w-32 sm:w-40 h-auto" fill="none">
                    <rect x="14" y="38" width="122" height="96" rx="8" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                    <path d="M8 38 L22 14 H128 L142 38 Z" fill="#0B0B0D" />
                    <rect x="44" y="20" width="62" height="12" rx="4" fill="#9C2FF1" />
                    <text x="58" y="29" fill="#FFFFFF" fontSize="8" fontWeight="bold">SHOP</text>
                    <rect x="52" y="72" width="46" height="62" rx="4" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="2" />
                    <rect x="24" y="54" width="20" height="24" rx="3" fill="#F4F4F6" stroke="#D6D6DA" />
                    <rect x="106" y="54" width="20" height="24" rx="3" fill="#F4F4F6" stroke="#D6D6DA" />
                  </svg>
                </div>
                <div className="relative z-20 flex items-end gap-2.5 mb-1">
                  <div className="flex items-end gap-1.5">
                    {[0, 1].map((officer) => (
                      <svg key={officer} viewBox="0 0 60 100" className="w-10 h-auto" fill="none">
                        <rect x="18" y="8" width="24" height="7" rx="2" fill="#0B0B0D" />
                        <circle cx="30" cy="24" r="10" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="2" />
                        <path d="M18 38 C18 32, 42 32, 42 42 L40 72 L20 72 Z" fill="#352673" />
                        <path d="M24 72 L20 96 M36 72 L40 96" stroke="#0B0B0D" strokeWidth="6" strokeLinecap="round" />
                      </svg>
                    ))}
                  </div>
                  <svg viewBox="0 0 165 68" className="w-36 sm:w-40 h-auto" fill="none">
                    <rect x="68" y="7" width="24" height="6" rx="3" fill="#9C2FF1" opacity="0.4" />
                    <path d="M12 46 L20 28 L54 14 L108 14 L136 28 L152 36 L150 50 L12 50 Z" fill="#0B0B0D" />
                    <rect x="54" y="30" width="48" height="14" rx="2" fill="#FFFFFF" />
                    <text x="64" y="40" fill="#0B0B0D" fontSize="8" fontWeight="bold">POLICE</text>
                    <circle cx="42" cy="52" r="11" fill="#6B6870" stroke="#0B0B0D" strokeWidth="2" />
                    <circle cx="120" cy="52" r="11" fill="#6B6870" stroke="#0B0B0D" strokeWidth="2" />
                  </svg>
                </div>
              </motion.div>
            )}

            {/* BEAT 1 & 2: Shop Exit -> Hero Drives Off FIRST -> Police Chase AFTER + Camera Zooms In */}
            {(beat === 'shopExit' || beat === 'heroDrivesFirst') && (
              <motion.div
                key={`side-${runKey}`}
                initial={{ opacity: 0, scale: 1 }}
                animate={{
                  opacity: 1,
                  scale: policeChasing ? 1.24 : 1,
                  x: policeChasing ? -40 : 0,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 flex items-end justify-between px-4 sm:px-10 pb-8 origin-right"
              >
                {/* Ground Road */}
                <div className="absolute bottom-0 inset-x-0 h-10 bg-[#E9E9EC] border-t border-[#D6D6DA]" />

                {/* Little Shop on Left */}
                <div className="relative z-10 shrink-0 mb-2">
                  <svg viewBox="0 0 150 140" className="w-32 sm:w-40 h-auto" fill="none">
                    <rect x="14" y="38" width="122" height="96" rx="8" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                    <path d="M8 38 L22 14 H128 L142 38 Z" fill="#0B0B0D" />
                    <rect x="44" y="20" width="62" height="12" rx="4" fill="#9C2FF1" />
                    <text x="58" y="29" fill="#FFFFFF" fontSize="8" fontWeight="bold">SHOP</text>
                    <rect x="52" y="72" width="46" height="62" rx="4" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="2" />
                    <rect x="24" y="54" width="20" height="24" rx="3" fill="#F4F4F6" stroke="#D6D6DA" />
                    <rect x="106" y="54" width="20" height="24" rx="3" fill="#F4F4F6" stroke="#D6D6DA" />
                  </svg>
                </div>

                {/* Our Hero: Steps out calmly -> gets into his car -> drives off FIRST */}
                <motion.div
                  initial={{ x: -120, opacity: 0 }}
                  animate={
                    beat === 'shopExit'
                      ? { x: 20, opacity: 1 }
                      : { x: 480, opacity: 1 }
                  }
                  transition={{
                    duration: beat === 'shopExit' ? 1.8 : 2.6,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute left-36 sm:left-48 bottom-9 z-20 flex items-end gap-2"
                >
                  {beat === 'shopExit' && (
                    <motion.svg
                      initial={{ x: -30 }}
                      animate={{ x: 26 }}
                      transition={{ duration: 1.6, ease: 'easeOut' }}
                      viewBox="0 0 70 105"
                      className="w-12 h-auto"
                      fill="none"
                    >
                      <circle cx="35" cy="22" r="11" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="2" />
                      <path d="M24 37 C24 31, 46 31, 46 41 L44 72 L26 72 Z" fill="#0B0B0D" />
                      <path d="M30 72 L24 100 M40 72 L46 100" stroke="#6B6870" strokeWidth="6" strokeLinecap="round" />
                    </motion.svg>
                  )}

                  {/* Hero's Sleek White EV Car */}
                  <div className="relative">
                    {beat === 'heroDrivesFirst' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: [0.7, 0], scale: [0.8, 1.8], x: [-6, -28] }}
                        transition={{ duration: 0.6, repeat: Infinity }}
                        className="absolute -left-6 bottom-2 w-6 h-4 rounded-full bg-[#D6D6DA]"
                      />
                    )}
                    <svg viewBox="0 0 175 68" className="w-36 sm:w-44 h-auto" fill="none">
                      <path
                        d="M12 44 L22 25 L62 12 L120 12 L150 26 L166 34 L164 48 L12 48 Z"
                        fill="#FFFFFF"
                        stroke="#0B0B0D"
                        strokeWidth="2.2"
                      />
                      <path d="M64 16 L114 16 L136 27 L52 27 Z" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.5" />
                      <line x1="145" y1="30" x2="164" y2="34" stroke="#9C2FF1" strokeWidth="3.5" strokeLinecap="round" />
                      <circle cx="44" cy="50" r="11" fill="#0B0B0D" />
                      <circle cx="44" cy="50" r="4.5" fill="#9A9BA1" />
                      <circle cx="132" cy="50" r="11" fill="#0B0B0D" />
                      <circle cx="132" cy="50" r="4.5" fill="#9A9BA1" />
                    </svg>
                  </div>
                </motion.div>

                {/* Two Police Officers + Police Car Parked -> Spot him -> Chase AFTER he drives off */}
                <motion.div
                  initial={{ x: 0 }}
                  animate={policeChasing ? { x: 420 } : { x: 0 }}
                  transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 flex items-end gap-2.5 mb-1"
                >
                  {beat === 'heroDrivesFirst' && !policeChasing && (
                    <motion.span
                      initial={{ scale: 0, y: 8 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{ type: 'spring' }}
                      className="absolute -top-9 left-3 rounded-full bg-[#9C2FF1] text-white text-xs font-extrabold px-2.5 py-0.5 shadow"
                    >
                      ! ! Chase Him!
                    </motion.span>
                  )}

                  {!policeChasing && (
                    <div className="flex items-end gap-1.5">
                      {[0, 1].map((officer) => (
                        <svg key={officer} viewBox="0 0 60 100" className="w-10 h-auto" fill="none">
                          <rect x="18" y="8" width="24" height="7" rx="2" fill="#0B0B0D" />
                          <circle cx="30" cy="24" r="10" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="2" />
                          <path d="M18 38 C18 32, 42 32, 42 42 L40 72 L20 72 Z" fill="#352673" />
                          <path d="M24 72 L20 96 M36 72 L40 96" stroke="#0B0B0D" strokeWidth="6" strokeLinecap="round" />
                        </svg>
                      ))}
                    </div>
                  )}

                  {/* Police Car */}
                  <svg viewBox="0 0 165 68" className="w-36 sm:w-40 h-auto" fill="none">
                    <motion.rect
                      x="68"
                      y="7"
                      width="24"
                      height="6"
                      rx="3"
                      fill="#9C2FF1"
                      animate={policeChasing ? { opacity: [1, 0.15, 1] } : { opacity: 0.4 }}
                      transition={{ duration: 0.3, repeat: Infinity }}
                    />
                    <path d="M12 46 L20 28 L54 14 L108 14 L136 28 L152 36 L150 50 L12 50 Z" fill="#0B0B0D" />
                    <rect x="54" y="30" width="48" height="14" rx="2" fill="#FFFFFF" />
                    <text x="64" y="40" fill="#0B0B0D" fontSize="8" fontWeight="bold">POLICE</text>
                    <circle cx="42" cy="52" r="11" fill="#6B6870" stroke="#0B0B0D" strokeWidth="2" />
                    <circle cx="120" cy="52" r="11" fill="#6B6870" stroke="#0B0B0D" strokeWidth="2" />
                  </svg>
                </motion.div>
              </motion.div>
            )}

            {/* BEAT 3: Realistic Car REAR View -> Camera pushes THROUGH rear window into Front Windshield */}
            {beat === 'rearToCockpit' && (
              <motion.div
                key={`rear-${runKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 bg-gradient-to-b from-[#F5EEFF]/50 via-[#F7F7F9] to-[#E9E9EC] flex flex-col items-center justify-end overflow-hidden"
              >
                {/* Perspective Highway */}
                <div
                  className="absolute bottom-0 w-[620px] h-[270px] bg-[#D6D6DA]/60 border-x-2 border-[#9A9BA1]/50"
                  style={{ clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)' }}
                />
                <motion.div
                  animate={{ y: [0, 48] }}
                  transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
                  className="absolute bottom-0 h-[250px] w-1.5 border-l-4 border-dashed border-white"
                />

                {/* Police Car Chasing Farther Behind in Distance */}
                <motion.div
                  initial={{ scale: 0.45, y: -155, opacity: 0.6 }}
                  animate={{ scale: 0.58, y: -145, opacity: 0.95 }}
                  transition={{ duration: 2, ease: 'easeOut' }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div className="flex gap-2 mb-0.5">
                    <motion.span
                      animate={{ opacity: [1, 0.2, 1] }}
                      transition={{ duration: 0.25, repeat: Infinity }}
                      className="w-2.5 h-2.5 rounded-full bg-[#9C2FF1]"
                    />
                    <motion.span
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 0.25, repeat: Infinity }}
                      className="w-2.5 h-2.5 rounded-full bg-[#352673]"
                    />
                  </div>
                  <div className="px-3 py-1 rounded-md bg-[#0B0B0D] text-white text-[9px] font-bold tracking-widest shadow">
                    POLICE
                  </div>
                </motion.div>

                {/* Realistic REAR VIEW of Hero's Car -> Camera zooms/pushes THROUGH rear glass */}
                <motion.div
                  initial={{ scale: 0.88, y: -12 }}
                  animate={
                    pushThroughRear
                      ? { scale: 3.6, y: 120, opacity: 0.15 }
                      : { scale: 1.08, y: -24, opacity: 1 }
                  }
                  transition={{
                    duration: pushThroughRear ? 1.25 : 2.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative z-20 mb-8"
                >
                  <svg viewBox="0 0 320 175" className="w-72 sm:w-96 h-auto drop-shadow-xl" fill="none">
                    {/* Ground Shadow */}
                    <ellipse cx="160" cy="158" rx="135" ry="12" fill="#0B0B0D" fillOpacity="0.18" />
                    {/* Left & Right Rear Tires */}
                    <rect x="28" y="114" width="38" height="42" rx="8" fill="#0B0B0D" />
                    <rect x="254" y="114" width="38" height="42" rx="8" fill="#0B0B0D" />
                    {/* Sculpted Car Body */}
                    <path
                      d="M30 128 L24 88 C24 76 34 68 48 64 L78 24 C86 14 102 10 160 10 C218 10 234 14 242 24 L272 64 C286 68 296 76 296 88 L290 128 C288 140 276 144 256 144 L64 144 C44 144 32 140 30 128 Z"
                      fill="#FFFFFF"
                      stroke="#0B0B0D"
                      strokeWidth="3"
                    />
                    {/* Rear Windshield Glass (showing driver silhouette inside!) */}
                    <path
                      d="M84 28 C90 20 108 18 160 18 C212 18 230 20 236 28 L258 60 L62 60 Z"
                      fill="#1B1926"
                      stroke="#0B0B0D"
                      strokeWidth="2.5"
                    />
                    {/* Driver Silhouette visible through rear glass */}
                    <circle cx="132" cy="43" r="9" fill="#352673" />
                    <path d="M116 59 C118 50 146 50 148 59 Z" fill="#9C2FF1" fillOpacity="0.65" />
                    {/* Full-width LED Rear Taillight Bar */}
                    <rect x="34" y="74" width="252" height="10" rx="5" fill="#0B0B0D" />
                    <rect x="38" y="76" width="64" height="6" rx="3" fill="#9C2FF1" />
                    <rect x="218" y="76" width="64" height="6" rx="3" fill="#9C2FF1" />
                    <rect x="110" y="77.5" width="100" height="3" rx="1.5" fill="#F3E6FC" />
                    {/* License Plate */}
                    <rect x="126" y="96" width="68" height="20" rx="4" fill="#F7F7F9" stroke="#D6D6DA" strokeWidth="1.5" />
                    <text x="136" y="110" fill="#0B0B0D" fontSize="10" fontWeight="bold" letterSpacing="1">INMY-01</text>
                    {/* Rear Diffuser */}
                    <path d="M72 132 H248 L240 144 H80 Z" fill="#0B0B0D" />
                  </svg>
                </motion.div>
              </motion.div>
            )}

            {/* BEAT 4: Cockpit Front Windshield + Rearview Mirror Police + Weaving Through 6 Apps */}
            {beat === 'cockpitDodge' && (
              <motion.div
                key={`cockpit-${runKey}`}
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-gradient-to-b from-[#F5EEFF]/60 via-white to-[#F4F4F6] flex flex-col justify-between overflow-hidden"
              >
                {/* Top Rearview Mirror showing Police Car Chasing Behind */}
                <div className="relative z-30 mx-auto mt-3 w-52 h-14 rounded-xl border-2 border-[#0B0B0D] bg-[#F7F7F9] shadow-md flex flex-col items-center justify-center overflow-hidden px-3">
                  <motion.div
                    animate={{ scale: [0.9, 1.08, 0.9] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="flex items-center gap-2"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9C2FF1] animate-ping" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B0B0D]">
                      Police Chasing Behind
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#352673] animate-ping" />
                  </motion.div>
                </div>

                {/* Perspective Road & Smooth Swerving Around 6 Applications */}
                <motion.div
                  animate={{
                    x: dodgeDir === 'left' ? 88 : dodgeDir === 'right' ? -88 : 0,
                    rotate: dodgeDir === 'left' ? -1.5 : dodgeDir === 'right' ? 1.5 : 0,
                  }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex-1 flex items-center justify-center"
                >
                  <div
                    className="w-[500px] h-full bg-[#E9E9EC]/85 border-x-2 border-[#D6D6DA]"
                    style={{ clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)' }}
                  />

                  <motion.div
                    animate={{ y: [0, 64] }}
                    transition={{ duration: 0.4, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-y-0 w-1.5 border-l-4 border-dashed border-[#9A9BA1]"
                  />

                  {/* Current Application Obstacle on Road */}
                  <AnimatePresence mode="popLayout">
                    {currentApp && (
                      <motion.div
                        key={currentApp.id}
                        initial={{
                          scale: 0.22,
                          y: -75,
                          x: currentApp.lane === 'right' ? 28 : -28,
                          opacity: 0,
                        }}
                        animate={{
                          scale: [0.25, 1.12, 1.45],
                          y: [-75, 25, 145],
                          x:
                            currentApp.lane === 'right'
                              ? [28, 86, 145]
                              : [-28, -86, -145],
                          opacity: [0, 1, 0],
                        }}
                        transition={{ duration: 1.25, ease: 'easeIn' }}
                        className="absolute z-20 flex items-center gap-2.5 rounded-2xl border-2 border-[#0B0B0D] bg-white px-4 py-2.5 shadow-lg"
                      >
                        <div className="w-8 h-8 rounded-xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                          {currentApp.icon}
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-[#0B0B0D]">
                            {currentApp.name}
                          </div>
                          <div className="text-[10px] font-semibold text-[#6B6870]">
                            {currentApp.swerveTo === 'left'
                              ? 'Dodging Left ←'
                              : 'Dodging Right →'}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Car Dashboard + Steering Wheel */}
                <div className="relative z-30 h-20 bg-[#0B0B0D] border-t-2 border-[#352673] flex items-center justify-between px-8">
                  <span className="text-[11px] font-semibold text-[#9A9BA1] hidden sm:inline">
                    Dodging Apps · Zero Collisions
                  </span>
                  <motion.div
                    animate={{
                      rotate: dodgeDir === 'left' ? -42 : dodgeDir === 'right' ? 42 : 0,
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="w-16 h-16 rounded-full border-4 border-[#9A9BA1] flex items-center justify-center -mt-7 mx-auto sm:mx-0 bg-[#0B0B0D] shadow-xl"
                  >
                    <div className="w-full h-1.5 bg-[#9A9BA1]" />
                    <div className="w-3 h-3 rounded-full bg-[#9C2FF1] absolute" />
                  </motion.div>
                  <span className="text-[11px] font-bold text-[#9C2FF1] hidden sm:inline">
                    {activeAppIndex >= 0
                      ? `${activeAppIndex + 1} / ${OBSTACLE_APPS.length}`
                      : 'Summit Ahead'}
                  </span>
                </div>
              </motion.div>
            )}

            {/* BEAT 5: Climbing Hilltop + Camera Zooms Out to Wide Mountain Peak */}
            {beat === 'hillClimbZoomOut' && (
              <motion.div
                key={`hill-${runKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 bg-gradient-to-b from-white via-[#F5EEFF]/40 to-[#F7F7F9] flex items-center justify-center overflow-hidden"
              >
                <motion.div
                  initial={{ scale: 1.65, x: -60, y: 35 }}
                  animate={
                    zoomedOutHill
                      ? { scale: 1, x: 0, y: 0 }
                      : { scale: 1.45, x: -20, y: 15 }
                  }
                  transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full flex items-end justify-center"
                >
                  <svg viewBox="0 0 800 360" className="w-full h-full" preserveAspectRatio="xMidYMax slice" fill="none">
                    {/* Distant Mountain Ridge */}
                    <path d="M0 360 L140 230 L280 280 L480 180 L680 270 L800 220 L800 360 Z" fill="#E9E9EC" />
                    {/* Main Hill / Summit Platform */}
                    <path d="M0 360 L240 205 L520 205 L660 360 Z" fill="#D6D6DA" stroke="#9A9BA1" strokeWidth="2" />
                    {/* Hero Car Climbing Up onto the Summit */}
                    <motion.g
                      initial={{ x: -160, y: 95, rotate: -26 }}
                      animate={{ x: 20, y: 0, rotate: 0 }}
                      transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <path
                        d="M270 198 L280 180 L318 166 L372 166 L402 180 L416 188 L414 202 L270 202 Z"
                        fill="#FFFFFF"
                        stroke="#0B0B0D"
                        strokeWidth="2.4"
                      />
                      <line x1="398" y1="184" x2="414" y2="188" stroke="#9C2FF1" strokeWidth="3" />
                      <circle cx="300" cy="204" r="11" fill="#0B0B0D" />
                      <circle cx="384" cy="204" r="11" fill="#0B0B0D" />
                    </motion.g>
                  </svg>
                </motion.div>
              </motion.div>
            )}

            {/* BEAT 6: Hero Steps Out on Mountain Top & Fires Launcher STRAIGHT AT THE USER'S FACE */}
            {beat === 'launcherBlast' && (
              <motion.div
                key={`blast-${runKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-gradient-to-b from-white to-[#F7F7F9] flex items-end justify-center overflow-hidden"
              >
                {/* Mountain Summit & Parked Car + Hero Aiming Straight at Camera */}
                <svg viewBox="0 0 800 360" className="w-full h-full" preserveAspectRatio="xMidYMax slice" fill="none">
                  <path d="M0 360 L220 210 L580 210 L800 360 Z" fill="#E9E9EC" stroke="#D6D6DA" strokeWidth="2" />
                  {/* Parked Car Behind */}
                  <g transform="translate(-75, 4)">
                    <path
                      d="M270 198 L280 180 L318 166 L372 166 L402 180 L416 188 L414 202 L270 202 Z"
                      fill="#FFFFFF"
                      stroke="#0B0B0D"
                      strokeWidth="2.4"
                    />
                    <circle cx="300" cy="204" r="11" fill="#0B0B0D" />
                    <circle cx="384" cy="204" r="11" fill="#0B0B0D" />
                  </g>

                  {/* Hero Standing Center-Front Aiming Launcher Directly at Viewer */}
                  <motion.g
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <circle cx="440" cy="138" r="15" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="2.5" />
                    <path d="M424 156 C424 148, 456 148, 456 160 L453 206 L427 206 Z" fill="#0B0B0D" />
                    <path d="M432 206 L426 238 M448 206 L454 238" stroke="#6B6870" strokeWidth="8" strokeLinecap="round" />
                    {/* Front-facing Launcher Barrel aimed straight at camera */}
                    <circle cx="466" cy="166" r="14" fill="#0B0B0D" stroke="#9C2FF1" strokeWidth="3.5" />
                    <circle cx="466" cy="166" r="6" fill="#9C2FF1" />
                  </motion.g>
                </svg>

                {/* Energy Projectile Flying Straight Toward User's Face */}
                {rocketFired && !screenBlasted && (
                  <motion.div
                    initial={{ scale: 0.15, opacity: 0.9, x: 55, y: -15 }}
                    animate={{ scale: 16, opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.85, ease: [0.32, 0, 0.85, 0.45] }}
                    className="absolute z-30 w-10 h-10 rounded-full bg-gradient-to-br from-white via-[#9C2FF1] to-[#352673] shadow-[0_0_50px_rgba(156,47,241,0.9)]"
                  />
                )}

                {/* Full-Screen Blast Impact Flash & Shockwave */}
                {screenBlasted && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: [1, 0.95, 0], scale: [0.6, 2.2, 3.0] }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="absolute inset-0 z-40 bg-radial from-white via-[#F3E6FC] to-[#9C2FF1] flex items-center justify-center"
                  >
                    <div className="w-64 h-64 rounded-full border-8 border-[#9C2FF1] bg-white/90 shadow-[0_0_120px_#9C2FF1]" />
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* BEAT 7: Finale — "INMY SOLUTIONS" Revealed from the Blast */}
            {beat === 'finale' && (
              <motion.div
                key={`finale-${runKey}`}
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-gradient-to-br from-white via-[#F7F7F9] to-[#F3E6FC]/70 flex items-center justify-center px-6"
              >
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                  className="rounded-3xl border border-[#9C2FF1]/40 bg-white p-7 sm:p-10 shadow-[0_22px_55px_rgba(156,47,241,0.16)] max-w-lg text-center"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E6FC] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#352673]">
                    <Sparkles className="w-3.5 h-3.5 text-[#9C2FF1]" />
                    <span>Mission Complete</span>
                  </span>
                  <h3 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold text-[#0B0B0D] tracking-tight">
                    INMY <span className="text-[#9C2FF1]">SOLUTIONS</span>
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm text-[#6B6870] leading-relaxed">
                    Navigating complex challenges to deliver mobile apps, AI systems, and digital platforms.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('our-work')}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 transition-colors"
                    >
                      <span>Explore Our Work</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
