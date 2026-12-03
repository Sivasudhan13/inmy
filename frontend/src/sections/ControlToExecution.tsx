import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Keyboard } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

type ControlMode = 'auto' | 'manual';
type ActiveKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | null;
type ArmAction = 'neutral' | 'dig' | 'lift';

export const ControlToExecution: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [mode, setMode] = useState<ControlMode>('auto');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isInView, setIsInView] = useState(false);

  // Manual JCB & Joystick physics state
  const [jcbX, setJcbX] = useState(0); // -150 (back) to +80 (forward near soil)
  const [armAction, setArmAction] = useState<ArmAction>('neutral');
  const [hasSoilInBucket, setHasSoilInBucket] = useState(false);
  const [activeKey, setActiveKey] = useState<ActiveKey>(null);

  const shouldAutoAnimate = mode === 'auto' && isAutoPlaying && !reducedMotion;

  // Track when user is viewing this section so arrow keys control the JCB cleanly
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.15);
        }
      },
      { threshold: [0.15] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerAction = useCallback((key: Exclude<ActiveKey, null>) => {
    setMode('manual');
    setActiveKey(key);

    if (key === 'ArrowLeft') {
      setJcbX((prev) => Math.max(-220, prev - 34));
    } else if (key === 'ArrowRight') {
      setJcbX((prev) => Math.min(95, prev + 34));
    } else if (key === 'ArrowDown') {
      setArmAction('dig');
      setHasSoilInBucket(true);
    } else if (key === 'ArrowUp') {
      setArmAction('lift');
    }
  }, []);

  // Keyboard listener for ArrowLeft, ArrowRight, ArrowDown, ArrowUp
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isInView && mode !== 'manual') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {
        e.preventDefault();
        triggerAction(e.key);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {
        setActiveKey((prev) => (prev === e.key ? null : prev));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isInView, mode, triggerAction]);

  // Derived manual angles for smooth spring transitions
  const wheelRotation = jcbX * 3.2;
  const boomRotate = armAction === 'dig' ? 20 : armAction === 'lift' ? -20 : 0;
  const dipperRotate = armAction === 'dig' ? -24 : armAction === 'lift' ? 16 : 0;
  const bucketRotate = armAction === 'dig' ? -34 : armAction === 'lift' ? 24 : 0;
  const joystickRotate =
    activeKey === 'ArrowLeft'
      ? -28
      : activeKey === 'ArrowRight'
      ? 28
      : armAction === 'dig'
      ? 22
      : armAction === 'lift'
      ? -22
      : 0;
  const operatorLean =
    activeKey === 'ArrowLeft' || armAction === 'lift'
      ? -6
      : activeKey === 'ArrowRight' || armAction === 'dig'
      ? 7
      : 0;

  return (
    <section
      ref={sectionRef}
      aria-label="Precision Control to Real-World Execution"
      className="py-14 sm:py-20 bg-white border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <span className="h-px w-5 bg-[#D6D6DA]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6870]">
                Human Control · Machine Execution
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
              <span className="text-[#0B0B0D]">Precision Control. </span>
              <span className="text-[#9A9BA1] font-semibold">
                Real-World Action.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            {/* Keyboard Controls Indicator & On-Screen Pad */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1.5">
              <Keyboard className="w-3.5 h-3.5 text-[#9C2FF1] mr-1" />
              {(
                [
                  { key: 'ArrowLeft' as const, label: 'Back', icon: <ArrowLeft className="w-3.5 h-3.5" /> },
                  { key: 'ArrowDown' as const, label: 'Dig', icon: <ArrowDown className="w-3.5 h-3.5" /> },
                  { key: 'ArrowUp' as const, label: 'Lift', icon: <ArrowUp className="w-3.5 h-3.5" /> },
                  { key: 'ArrowRight' as const, label: 'Fwd', icon: <ArrowRight className="w-3.5 h-3.5" /> },
                ] as const
              ).map((btn) => {
                const active = activeKey === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => {
                      triggerAction(btn.key);
                      window.setTimeout(() => setActiveKey(null), 180);
                    }}
                    title={`${btn.label} (${btn.key})`}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      active
                        ? 'bg-[#9C2FF1] text-white scale-95 shadow-sm'
                        : 'bg-white text-[#0B0B0D] border border-[#E9E9EC] hover:border-[#9C2FF1]/50 hover:bg-[#F5EEFF]'
                    }`}
                  >
                    {btn.icon}
                    <span className="hidden sm:inline">{btn.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (mode === 'manual') {
                  setMode('auto');
                  setIsAutoPlaying(true);
                  setJcbX(0);
                  setArmAction('neutral');
                  setHasSoilInBucket(false);
                } else {
                  setIsAutoPlaying((prev) => !prev);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  mode === 'manual'
                    ? 'bg-[#9C2FF1]'
                    : shouldAutoAnimate
                    ? 'bg-[#9C2FF1] animate-pulse'
                    : 'bg-[#9A9BA1]'
                }`}
              />
              <span>
                {mode === 'manual'
                  ? 'Keyboard Mode (Reset Auto)'
                  : shouldAutoAnimate
                  ? 'Live Operation: On'
                  : 'Live Operation: Paused'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Natural Box-Free Scene */}
      <div className="w-full max-w-[1400px] mx-auto px-2 sm:px-6">
        <svg
          key={mode}
          viewBox="0 0 1200 280"
          className="w-full h-auto min-h-[190px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Operator pulling joystick on the left controlling a JCB excavator driving and scooping soil on the right"
        >
          {/* Continuous Natural Ground Line */}
          <line
            x1="20"
            y1="252"
            x2="1180"
            y2="252"
            stroke="#D6D6DA"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Subtle Dashed Control Signal Line from Left Console to Right JCB */}
          <line
            x1="285"
            y1="252"
            x2="720"
            y2="252"
            stroke="#E9E9EC"
            strokeWidth="2"
          />
          {(shouldAutoAnimate || activeKey !== null) && (
            <motion.line
              x1="260"
              y1="230"
              x2="760"
              y2="230"
              stroke="#9C2FF1"
              strokeOpacity={activeKey ? 0.8 : 0.45}
              strokeWidth={activeKey ? 3 : 2}
              strokeDasharray="8 12"
              animate={{ strokeDashoffset: [80, 0] }}
              transition={{ duration: activeKey ? 0.7 : 1.6, repeat: Infinity, ease: 'linear' }}
            />
          )}

          {/* ================= LEFT CORNER: OPERATOR + JOYSTICK ================= */}
          <g transform="translate(24, 16)">
            {/* Chair */}
            <rect x="44" y="150" width="52" height="58" rx="10" fill="#E9E9EC" />
            <rect x="34" y="118" width="16" height="84" rx="8" fill="#D6D6DA" />
            <rect x="65" y="208" width="10" height="24" fill="#9A9BA1" />
            <rect x="48" y="228" width="44" height="6" rx="3" fill="#6B6870" />

            {/* Legs */}
            <path
              d="M64 176 L112 176 L118 226 L102 226 L98 190 L64 190 Z"
              fill="#6B6870"
            />
            <rect x="100" y="224" width="26" height="10" rx="4" fill="#0B0B0D" />

            {/* Operator Upper Body */}
            <motion.g
              animate={
                mode === 'manual'
                  ? { rotate: operatorLean }
                  : shouldAutoAnimate
                  ? { rotate: [-5, 7, -4, 6, -5] }
                  : { rotate: 0 }
              }
              transition={
                mode === 'manual'
                  ? { type: 'spring', stiffness: 220, damping: 20 }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '78px 176px' }}
            >
              <path
                d="M54 120 C54 106, 88 106, 92 124 L98 178 L56 178 Z"
                fill="#0B0B0D"
              />
              <circle
                cx="75"
                cy="84"
                r="20"
                fill="#F4F4F6"
                stroke="#D6D6DA"
                strokeWidth="2"
              />
              <path
                d="M56 80 C58 62, 92 60, 95 80 C88 72, 64 72, 56 80 Z"
                fill="#0B0B0D"
              />
            </motion.g>

            {/* Control Console Desk */}
            <path
              d="M148 156 L262 156 L276 236 L158 236 Z"
              fill="#F7F7F9"
              stroke="#D6D6DA"
              strokeWidth="2"
            />
            <rect
              x="162"
              y="168"
              width="86"
              height="16"
              rx="5"
              fill="#FFFFFF"
              stroke="#E9E9EC"
            />

            {/* Console Telemetry Screen */}
            <rect
              x="212"
              y="112"
              width="52"
              height="38"
              rx="7"
              fill="#FFFFFF"
              stroke="#D6D6DA"
              strokeWidth="2"
            />
            <motion.rect
              x="220"
              y="122"
              width="24"
              height="5"
              rx="2.5"
              fill="#9C2FF1"
              animate={
                mode === 'manual'
                  ? { width: activeKey ? 36 : 20 }
                  : shouldAutoAnimate
                  ? { width: [14, 36, 18, 36] }
                  : { width: 20 }
              }
              transition={
                mode === 'manual'
                  ? { duration: 0.2 }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
            />
            <rect x="220" y="132" width="32" height="4" rx="2" fill="#E9E9EC" />

            {/* Interactive Joystick */}
            {mode === 'manual' ? (
              <g
                style={{
                  transform: `rotate(${joystickRotate}deg)`,
                  transformOrigin: '186px 156px',
                  transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <rect x="182" y="114" width="8" height="42" rx="4" fill="#6B6870" />
                <circle cx="186" cy="112" r="10" fill="#0B0B0D" />
                <circle cx="186" cy="112" r="4.5" fill="#9C2FF1" />
              </g>
            ) : (
              <motion.g
                animate={
                  shouldAutoAnimate
                    ? { rotate: [-28, 28, -22, 26, -28] }
                    : { rotate: 0 }
                }
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '186px 156px' }}
              >
                <rect x="182" y="114" width="8" height="42" rx="4" fill="#6B6870" />
                <circle cx="186" cy="112" r="10" fill="#0B0B0D" />
                <circle cx="186" cy="112" r="4.5" fill="#9C2FF1" />
              </motion.g>
            )}

            {/* Operator Arm pulling the joystick */}
            <motion.path
              d="M84 128 L132 138 L186 114"
              stroke="#0B0B0D"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={
                mode === 'manual'
                  ? {
                      d:
                        joystickRotate < -10
                          ? 'M82 128 L126 140 L166 118'
                          : joystickRotate > 10
                          ? 'M88 128 L142 134 L206 118'
                          : 'M84 128 L132 138 L186 114',
                    }
                  : shouldAutoAnimate
                  ? {
                      d: [
                        'M82 128 L126 140 L166 118',
                        'M88 128 L142 134 L206 118',
                        'M82 128 L128 140 L170 118',
                        'M88 128 L140 134 L204 118',
                        'M82 128 L126 140 L166 118',
                      ],
                    }
                  : undefined
              }
              transition={
                mode === 'manual'
                  ? { duration: 0.2 }
                  : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              }
            />
          </g>

          {/* ================= RIGHT CORNER: MOVING JCB + SOIL MOUND ================= */}
          {/* Natural Soil Mound on Far Right */}
          <path
            d="M1040 252 C1058 216, 1098 202, 1134 214 C1156 222, 1172 238, 1180 252 Z"
            fill="#D6D6DA"
          />
          <path
            d="M1066 252 C1080 228, 1110 220, 1138 228 C1152 234, 1162 244, 1168 252 Z"
            fill="#9A9BA1"
            fillOpacity="0.45"
          />

          {/* Falling Soil Particles when Auto-Digging or Manual Digging */}
          {(shouldAutoAnimate || (mode === 'manual' && armAction === 'dig')) &&
            [0, 1, 2].map((p) => (
              <motion.circle
                key={p}
                cx={1075 + p * 14}
                cy={210}
                r="3.5"
                fill="#6B6870"
                animate={{
                  cy: [185, 220, 242],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  delay: p * 0.25,
                  ease: 'easeIn',
                }}
              />
            ))}

          {/* Moving Wheeled JCB (drives back & forward with rotating tires!) */}
          <g
            style={
              mode === 'manual'
                ? {
                    transform: `translateX(${jcbX}px)`,
                    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }
                : undefined
            }
          >
            <motion.g
              animate={
                mode === 'auto' && shouldAutoAnimate
                  ? { x: [0, -85, 0] }
                  : undefined
              }
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            >
            <g transform="translate(760, 24)">
              {/* Chassis / Body */}
              <rect
                x="44"
                y="148"
                width="126"
                height="42"
                rx="10"
                fill="#F7F7F9"
                stroke="#D6D6DA"
                strokeWidth="2"
              />
              <rect x="56" y="164" width="76" height="7" rx="3.5" fill="#9A9BA1" />

              {/* Cab */}
              <path
                d="M58 148 L72 94 L126 94 L138 148 Z"
                fill="#FFFFFF"
                stroke="#D6D6DA"
                strokeWidth="2"
              />
              <path
                d="M78 102 L120 102 L128 140 L68 140 Z"
                fill="#F4F4F6"
                stroke="#E9E9EC"
                strokeWidth="1.5"
              />

              {/* Rear Wheel */}
              <g transform="translate(74, 200)">
                <g
                  style={
                    mode === 'manual'
                      ? {
                          transform: `rotate(${wheelRotation}deg)`,
                          transformOrigin: '0px 0px',
                          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }
                      : undefined
                  }
                >
                  <motion.g
                    animate={
                      mode === 'auto' && shouldAutoAnimate
                        ? { rotate: [0, -260, 0] }
                        : undefined
                    }
                    transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <circle cx="0" cy="0" r="26" fill="#0B0B0D" />
                    <circle cx="0" cy="0" r="14" fill="#F4F4F6" />
                    <line x1="-12" y1="0" x2="12" y2="0" stroke="#6B6870" strokeWidth="2.5" />
                    <line x1="0" y1="-12" x2="0" y2="12" stroke="#6B6870" strokeWidth="2.5" />
                    <circle cx="0" cy="0" r="5" fill="#9C2FF1" />
                  </motion.g>
                </g>
              </g>

              {/* Front Wheel */}
              <g transform="translate(148, 204)">
                <g
                  style={
                    mode === 'manual'
                      ? {
                          transform: `rotate(${wheelRotation * 1.15}deg)`,
                          transformOrigin: '0px 0px',
                          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }
                      : undefined
                  }
                >
                  <motion.g
                    animate={
                      mode === 'auto' && shouldAutoAnimate
                        ? { rotate: [0, -320, 0] }
                        : undefined
                    }
                    transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <circle cx="0" cy="0" r="22" fill="#0B0B0D" />
                    <circle cx="0" cy="0" r="11" fill="#F4F4F6" />
                    <line x1="-10" y1="0" x2="10" y2="0" stroke="#6B6870" strokeWidth="2.2" />
                    <line x1="0" y1="-10" x2="0" y2="10" stroke="#6B6870" strokeWidth="2.2" />
                    <circle cx="0" cy="0" r="4" fill="#9C2FF1" />
                  </motion.g>
                </g>
              </g>

              {/* Articulated Boom + Dipper + Scooping Bucket */}
              <g
                style={{
                  transform: mode === 'manual' ? `rotate(${boomRotate}deg)` : undefined,
                  transformOrigin: '154px 154px',
                  transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <motion.g
                  animate={
                    mode === 'auto' && shouldAutoAnimate
                      ? { rotate: [0, 12, -6, 0] }
                      : undefined
                  }
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '154px 154px' }}
                >
                  {/* Main Boom */}
                  <path
                    d="M154 154 L218 76 L232 86 L168 164 Z"
                    fill="#FFFFFF"
                    stroke="#6B6870"
                    strokeWidth="2"
                  />
                  <circle cx="158" cy="156" r="5" fill="#9C2FF1" />

                  {/* Dipper Arm */}
                  <g
                    style={{
                      transform: mode === 'manual' ? `rotate(${dipperRotate}deg)` : undefined,
                      transformOrigin: '224px 82px',
                      transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <motion.g
                      animate={
                        mode === 'auto' && shouldAutoAnimate
                          ? { rotate: [0, -20, 12, 0] }
                          : undefined
                      }
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformOrigin: '224px 82px' }}
                    >
                      <path
                        d="M224 82 L278 162 L266 170 L214 90 Z"
                        fill="#F4F4F6"
                        stroke="#6B6870"
                        strokeWidth="2"
                      />
                      <circle cx="224" cy="82" r="5" fill="#0B0B0D" />

                      {/* Scooping Bucket + Lifted Soil Lump */}
                      <g
                        style={{
                          transform: mode === 'manual' ? `rotate(${bucketRotate}deg)` : undefined,
                          transformOrigin: '272px 166px',
                          transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <motion.g
                          animate={
                            mode === 'auto' && shouldAutoAnimate
                              ? { rotate: [0, -30, 16, 0] }
                              : undefined
                          }
                          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ transformOrigin: '272px 166px' }}
                        >
                          {/* Visible Scooped Soil inside Bucket when lifted after digging */}
                          {mode === 'manual' && hasSoilInBucket && (
                            <path
                              d="M274 166 C284 152, 304 156, 308 172 Z"
                              fill="#9A9BA1"
                            />
                          )}
                          <path
                            d="M270 162 L310 172 L300 202 C282 204, 266 194, 264 176 Z"
                            fill="#0B0B0D"
                          />
                          <path
                            d="M308 174 L318 177 M305 184 L315 187 M302 194 L311 197"
                            stroke="#6B6870"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          <circle cx="272" cy="166" r="4.5" fill="#9C2FF1" />
                        </motion.g>
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>
            </g>
          </motion.g>
          </g>
        </svg>
      </div>
    </section>
  );
};
