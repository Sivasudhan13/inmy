import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, RotateCcw, Volume2 } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const KURAL_WORDS = [
  'தெய்வத்தால்',
  'ஆகாதெனினும்',
  'முயற்சிதன்',
  'மெய்வருத்தக்',
  'கூலி',
  'தரும்.',
];

// Fallback Web Audio warm vocal-formant cadence if the OS lacks a Tamil TTS voice
function playFallbackGuruVoice() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  // 6 deep, calm elderly-grandfather syllables matching the 6 Kural words
  const pitches = [110.0, 123.47, 130.81, 123.47, 110.0, 98.0];

  pitches.forEach((freq, idx) => {
    const start = now + idx * 0.68;
    const dur = 0.56;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.linearRampToValueAtTime(freq * 0.96, start + dur);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, start);

    // Warm vocal "Aa/Oh" formant filter
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(520, start);
    formant.frequency.linearRampToValueAtTime(680, start + dur * 0.5);
    formant.Q.setValueAtTime(2.8, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.08);
    gain.gain.setValueAtTime(0.14, start + dur - 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(formant);
    sub.connect(formant);
    formant.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    sub.start(start);
    osc.stop(start + dur + 0.02);
    sub.stop(start + dur + 0.02);
  });
}

export const ThiruvalluvarWisdom: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [hasEntered, setHasEntered] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [runKey, setRunKey] = useState(0);

  // Trigger recitation animation when user scrolls to this section
  useEffect(() => {
    if (reducedMotion) {
      setHasEntered(true);
      setActiveWordIdx(KURAL_WORDS.length - 1);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
            setHasEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: [0.4] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // Step through each word smoothly while Thiruvalluvar's mouth animates
  useEffect(() => {
    if (reducedMotion || (!hasEntered && runKey === 0)) return;

    setIsSpeaking(true);
    setActiveWordIdx(0);

    const timers: number[] = [];
    KURAL_WORDS.forEach((_, idx) => {
      if (idx === 0) return;
      timers.push(
        window.setTimeout(() => {
          setActiveWordIdx(idx);
        }, idx * 700)
      );
    });

    timers.push(
      window.setTimeout(() => {
        setIsSpeaking(false);
      }, KURAL_WORDS.length * 700 + 400)
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [hasEntered, runKey, reducedMotion]);

  const speakTamilKural = useCallback(() => {
    setRunKey((k) => k + 1);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();

        const voices = window.speechSynthesis.getVoices();
        const isMaleName = (name: string) =>
          /male|valluvar|ravi|prabhat|david|mark|george|daniel|alex|james|richard/i.test(
            name
          );
        const isFemaleName = (name: string) =>
          /female|zira|heera|hazel|susan|aria|jenny|neerja|kalpana|priya/i.test(
            name
          );

        const tamilVoice =
          voices.find(
            (v) => v.lang.toLowerCase().startsWith('ta') && isMaleName(v.name)
          ) || voices.find((v) => v.lang.toLowerCase().startsWith('ta'));

        // Prefer a clear male voice (Indian English / Male) for the elderly grandfather tone
        const grandfatherVoice =
          tamilVoice ||
          voices.find(
            (v) => v.lang.toLowerCase().includes('en-in') && isMaleName(v.name)
          ) ||
          voices.find((v) => isMaleName(v.name)) ||
          voices.find(
            (v) =>
              v.lang.toLowerCase().startsWith('en') && !isFemaleName(v.name)
          ) ||
          voices.find((v) => !isFemaleName(v.name));

        const utterance = new SpeechSynthesisUtterance(
          tamilVoice
            ? 'தெய்வத்தால்... ஆகாதெனினும்... முயற்சிதன்... மெய்வருத்தக்... கூலி... தரும்.'
            : 'They-va-thaal... aa-gaa-dhe-ni-num... mu-yar-chi-than... mey-va-ru-tha... koo-li... tha-rum.'
        );

        if (grandfatherVoice) {
          utterance.voice = grandfatherVoice;
          utterance.lang = grandfatherVoice.lang;
        } else {
          utterance.lang = 'en-IN';
        }

        // Deep, calm, clear elderly grandfather (Thatha) delivery
        utterance.rate = 0.74;
        utterance.pitch = 0.68;
        utterance.volume = 1;

        let started = false;
        utterance.onstart = () => {
          started = true;
        };
        utterance.onerror = () => {
          if (!started) playFallbackGuruVoice();
        };

        window.speechSynthesis.speak(utterance);

        // Safety net if browser TTS doesn't start
        window.setTimeout(() => {
          if (!started) playFallbackGuruVoice();
        }, 450);
        return;
      } catch {
        // Fall back to synthesized audio below
      }
    }

    playFallbackGuruVoice();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Thiruvalluvar Thirukkural Wisdom"
      className="py-16 sm:py-24 bg-white border-b border-[#E9E9EC] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#352673]">
          <BookOpen className="w-3.5 h-3.5 text-[#9C2FF1]" />
          <span>திருக்குறள் 619 · ஆள்வினையுடைமை</span>
        </div>

        {/* Plain, Box-Free Kural Typography */}
        <div className="mt-6 max-w-2xl w-full">
          <p className="font-display text-xl sm:text-3xl font-extrabold leading-relaxed tracking-tight flex flex-wrap justify-center gap-x-2.5 gap-y-1">
            {KURAL_WORDS.map((word, idx) => {
              const isCurrent = isSpeaking && idx === activeWordIdx;
              const isSpoken = idx <= activeWordIdx || !isSpeaking;
              return (
                <span
                  key={word}
                  className={`transition-colors duration-300 ${
                    isCurrent
                      ? 'text-[#9C2FF1]'
                      : isSpoken
                      ? 'text-[#0B0B0D]'
                      : 'text-[#D6D6DA]'
                  }`}
                >
                  {word}
                </span>
              );
            })}
          </p>

          <p className="mt-3 text-xs sm:text-sm text-[#6B6870] max-w-xl mx-auto">
            &ldquo;Even if destiny seems against it, persistent effort will always yield the true reward of hard work.&rdquo;
          </p>
        </div>

        {/* Plain Centered Sitting Thiruvalluvar Holding Book (Zero Card Border, Zero Shaking) */}
        <div data-thiruvalluvar="true" className="relative w-64 sm:w-72 mt-6">
          <svg
            viewBox="0 0 280 260"
            className="w-full h-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Thiruvalluvar sitting cross-legged holding a book and reciting Thirukkural"
          >
            {/* Subtle Aura Ring Behind Thiruvalluvar */}
            <circle
              cx="140"
              cy="96"
              r="64"
              fill="#F3E6FC"
              fillOpacity="0.55"
            />

            {/* Pedestal / Mat */}
            <ellipse cx="140" cy="238" rx="98" ry="12" fill="#E9E9EC" />
            <rect
              x="56"
              y="220"
              width="168"
              height="16"
              rx="8"
              fill="#FFFFFF"
              stroke="#D6D6DA"
              strokeWidth="2"
            />

            {/* Cross-legged Sitting Lower Robe */}
            <path
              d="M74 220 C70 198, 92 184, 140 184 C188 184, 210 198, 206 220 Z"
              fill="#FFFFFF"
              stroke="#0B0B0D"
              strokeWidth="2.2"
            />
            <path
              d="M96 206 Q140 218 184 206"
              stroke="#D6D6DA"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Torso & Draped Shawl */}
            <path
              d="M98 186 L104 128 C106 116, 122 110, 140 110 C158 110, 174 116, 176 128 L182 186 Z"
              fill="#FFFFFF"
              stroke="#0B0B0D"
              strokeWidth="2.2"
            />
            <path
              d="M112 114 L168 184 L152 186 L104 126 Z"
              fill="#F5EEFF"
              stroke="#9C2FF1"
              strokeWidth="1.5"
            />

            {/* Left Arm Holding Open Book / Manuscript */}
            <path
              d="M106 128 Q84 152 104 170"
              stroke="#0B0B0D"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <g transform="translate(88, 152) rotate(-8)">
              <path
                d="M0 10 Q18 2 34 10 L34 34 Q18 26 0 34 Z"
                fill="#FFFFFF"
                stroke="#0B0B0D"
                strokeWidth="2"
              />
              <path
                d="M34 10 Q50 2 68 10 L68 34 Q50 26 34 34 Z"
                fill="#F7F7F9"
                stroke="#0B0B0D"
                strokeWidth="2"
              />
              <line x1="8" y1="16" x2="26" y2="16" stroke="#9C2FF1" strokeWidth="1.8" />
              <line x1="8" y1="22" x2="26" y2="22" stroke="#9A9BA1" strokeWidth="1.5" />
              <line x1="42" y1="16" x2="60" y2="16" stroke="#9C2FF1" strokeWidth="1.8" />
              <line x1="42" y1="22" x2="60" y2="22" stroke="#9A9BA1" strokeWidth="1.5" />
            </g>

            {/* Right Arm & Calm Teaching Hand (no shaking) */}
            <path
              d="M174 128 Q198 148 184 164"
              stroke="#0B0B0D"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="183" cy="164" r="6" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="1.8" />

            {/* Calm Head (Zero Shaking) + Animated Speaking Mouth */}
            <circle cx="140" cy="44" r="13" fill="#0B0B0D" />
            <circle
              cx="140"
              cy="78"
              r="27"
              fill="#F7F7F9"
              stroke="#0B0B0D"
              strokeWidth="2.2"
            />
            <path
              d="M114 72 C118 52, 162 52, 166 72 C156 62, 124 62, 114 72 Z"
              fill="#0B0B0D"
            />
            <line x1="131" y1="65" x2="149" y2="65" stroke="#9A9BA1" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="133" y1="68.5" x2="147" y2="68.5" stroke="#9A9BA1" strokeWidth="1.2" strokeLinecap="round" />

            {/* Serene Eyes */}
            <circle cx="130" cy="76" r="2.3" fill="#0B0B0D" />
            <circle cx="150" cy="76" r="2.3" fill="#0B0B0D" />

            {/* Flowing White Beard & Moustache */}
            <path
              d="M116 86 C116 112, 130 128, 140 132 C150 128, 164 112, 164 86 C156 92, 124 92, 116 86 Z"
              fill="#FFFFFF"
              stroke="#D6D6DA"
              strokeWidth="1.8"
            />
            <path
              d="M126 88 Q140 82 154 88"
              stroke="#D6D6DA"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Animated Speaking Mouth */}
            <motion.ellipse
              cx="140"
              cy="93"
              rx="5"
              ry={1.4}
              fill="#0B0B0D"
              animate={
                isSpeaking && !reducedMotion
                  ? { ry: [1.2, 4.6, 1.8, 5.0, 1.4], rx: [5, 4.4, 5.4, 4.6, 5] }
                  : { ry: 1.2, rx: 5 }
              }
              transition={{
                duration: 0.52,
                repeat: isSpeaking ? Infinity : 0,
                ease: 'easeInOut',
              }}
            />
          </svg>
        </div>

        {/* Listen & Replay Controls */}
        {!reducedMotion && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={speakTamilKural}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold px-5 py-2.5 transition-colors shadow-sm"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>குறள் கேளுங்கள் · Listen</span>
            </button>

            <button
              type="button"
              onClick={() => setRunKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40 text-[#0B0B0D] text-xs font-semibold px-4 py-2.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#9C2FF1]" />
              <span>Replay</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
