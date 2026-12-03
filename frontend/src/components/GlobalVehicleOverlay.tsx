import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CornerDownLeft,
  Flame,
  MapPin,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CursedAnimal, useVehicleCruiser } from '../context/VehicleCruiserContext';

interface NavTarget {
  label: string;
  el: HTMLElement;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  kind: 'car' | 'helicopter';
  traveled: number;
}

interface Explosion {
  id: number;
  x: number;
  y: number;
}

interface DamageDecal {
  id: number;
  docX: number;
  docY: number;
  rot: number;
}

interface SavedElStyle {
  transform: string;
  filter: string;
  transition: string;
}

export const GlobalVehicleOverlay: React.FC = () => {
  const {
    pickedVehicle,
    cursedAnimal,
    isDropped,
    soundEnabled,
    setSoundEnabled,
    dropVehicle,
    boardVehicle,
    exitVehicle,
    triggerCurse,
    redeemCurse,
    audioEngine,
  } = useVehicleCruiser();

  const location = useLocation();
  const navigate = useNavigate();
  const [curseDialogOpen, setCurseDialogOpen] = useState(false);
  const [askedCurseHelp, setAskedCurseHelp] = useState(false);
  const [redeemedToast, setRedeemedToast] = useState(false);
  const [autoCruise, setAutoCruise] = useState(false);
  const [vehPos, setVehPos] = useState({
    x: 240,
    y: 240,
    facing: 1 as 1 | -1,
    tilt: 0,
    speed01: 0,
  });
  const [droppedDocPos, setDroppedDocPos] = useState<{
    docX: number;
    docY: number;
    facing: 1 | -1;
    pathname: string;
  } | null>(null);

  const [nearbyNav, setNearbyNav] = useState<NavTarget | null>(null);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const [decals, setDecals] = useState<DamageDecal[]>([]);
  const [scrollTick, setScrollTick] = useState(0);

  // Animal Survival: Winding River + 3 Document-Scattered Species Food Spots + Auto-Hunt
  const [foodItems, setFoodItems] = useState<Array<{ id: number; docX: number; docY: number }>>([]);
  const foodRef = useRef(foodItems);
  foodRef.current = foodItems;
  const [autoHunt, setAutoHunt] = useState(false);
  const [animalBubble, setAnimalBubble] = useState<string | null>(null);
  const lastDrinkRef = useRef(0);
  const lastEatRef = useRef(0);

  const scatterFoodAcrossPage = useCallback(() => {
    if (typeof window === 'undefined') return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const docH = Math.max(h + 360, document.documentElement.scrollHeight - 260);
    const curY = window.scrollY;
    const leftX = Math.round(Math.max(85, Math.min(w * 0.2, w - 170)));
    const centerX = Math.round(Math.max(110, Math.min(w * 0.48, w - 170)));
    const rightX = Math.round(Math.max(130, Math.min(w * 0.72, w - 170)));
    setFoodItems([
      { id: 1, docX: leftX, docY: Math.round(Math.max(165, curY + h * 0.34)) },
      { id: 2, docX: centerX, docY: Math.round(Math.max(200, curY + h * 0.56)) },
      { id: 3, docX: rightX, docY: Math.round(Math.min(docH - 220, curY + h * 0.42)) },
      { id: 4, docX: centerX, docY: Math.round(Math.min(docH - 210, curY + h * 1.15)) },
    ]);
  }, []);

  // Runaway Girl ("ஐயையோ!") & Net Capture State
  const [girlState, setGirlState] = useState({
    x: 190,
    y: 340,
    facing: 1 as 1 | -1,
    running: false,
    scared: false,
    cornered: false,
    captured: false,
  });
  const girlRef = useRef(girlState);
  girlRef.current = girlState;
  const lastAiyaiyoRef = useRef(0);

  const keysRef = useRef<Set<string>>(new Set());
  const cruiseAngleRef = useRef(0);
  const posRef = useRef(vehPos);
  posRef.current = vehPos;
  const projRef = useRef<Projectile[]>([]);
  const nextIdRef = useRef(1);
  const damagedElsRef = useRef<Map<HTMLElement, SavedElStyle>>(new Map());

  const clearAllDamage = useCallback(() => {
    damagedElsRef.current.forEach((saved, el) => {
      if (el && el.isConnected) {
        el.style.transform = saved.transform;
        el.style.filter = saved.filter;
        el.style.transition = saved.transition;
      }
    });
    damagedElsRef.current.clear();
    projRef.current = [];
    setProjectiles([]);
    setExplosions([]);
    setDecals([]);
  }, []);

  // Trigger Curse Helper: speaks Valluvar's curse & opens story dialogue (1 unique animal)
  const activateValluvarCurse = useCallback(
    (animal?: CursedAnimal) => {
      const list: CursedAnimal[] = [
        'snake',
        'dog',
        'bear',
        'elephant',
        'kangaroo',
        'camel',
        'horse',
        'pig',
      ];
      const chosen = animal || list[Math.floor(Math.random() * list.length)];
      projRef.current = [];
      setProjectiles([]);
      setAutoCruise(false);
      setAskedCurseHelp(false);
      setCurseDialogOpen(true);
      triggerCurse(chosen);
      scatterFoodAcrossPage();
      if (soundEnabled) {
        window.setTimeout(() => audioEngine?.playAnimalSound(chosen), 750);
      }
      if (soundEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.resume();
          const u = new SpeechSynthesisUtterance('Saabam! Nee mirugamaaga maaruvaai!');
          u.lang = 'en-IN';
          u.pitch = 0.65;
          u.rate = 0.85;
          window.speechSynthesis.speak(u);
        } catch {
          // ignore
        }
      }
    },
    [triggerCurse, soundEnabled, audioEngine]
  );

  const handleAnimalVoice = useCallback(() => {
    if (!cursedAnimal) return;
    if (soundEnabled) {
      audioEngine?.unlock();
      audioEngine?.playAnimalSound(cursedAnimal);
    }
    const label =
      cursedAnimal === 'snake'
        ? 'Ssssss! 🐍'
        : cursedAnimal === 'dog'
        ? 'Woof! Woof! 🐕'
        : cursedAnimal === 'bear'
        ? 'Grrrr! 🐻'
        : cursedAnimal === 'elephant'
        ? 'Pawoooh! 🐘'
        : cursedAnimal === 'kangaroo'
        ? 'Boing! 🦘'
        : cursedAnimal === 'camel'
        ? 'Grrr-umph! 🐪'
        : cursedAnimal === 'horse'
        ? 'Neighhh! 🐎'
        : 'Oink! Oink! 🐖';
    setAnimalBubble(label);
    window.setTimeout(() => setAnimalBubble(null), 1500);
  }, [cursedAnimal, soundEnabled, audioEngine]);

  // Break Curse ("சாப விமோசனம்") whenever user submits ANY form (App / Internship / Course)
  useEffect(() => {
    if (!cursedAnimal) return;
    const onFormSubmit = () => {
      redeemCurse();
      setCurseDialogOpen(false);
      setRedeemedToast(true);
      window.setTimeout(() => setRedeemedToast(false), 4500);
    };
    window.addEventListener('submit', onFormSubmit, true);
    return () => window.removeEventListener('submit', onFormSubmit, true);
  }, [cursedAnimal, redeemCurse]);
  // Clear all damage whenever the user navigates to another page (and re-scatter food if cursed!)
  useEffect(() => {
    clearAllDamage();
    if (cursedAnimal) {
      window.setTimeout(() => scatterFoodAcrossPage(), 120);
    }
  }, [location.pathname, clearAllDamage, cursedAnimal, scatterFoodAcrossPage]);

  useEffect(() => {
    if (!pickedVehicle && !cursedAnimal) {
      clearAllDamage();
      setNearbyNav(null);
      setDroppedDocPos(null);
      setAutoCruise(false);
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const init = {
      x: Math.round(w * 0.36),
      y: pickedVehicle === 'car' ? Math.max(150, h - 185) : Math.round(h * 0.3),
      facing: 1 as 1 | -1,
      tilt: 0,
      speed01: 0,
    };
    setVehPos(init);
    posRef.current = init;
    const initGirl = {
      x: Math.max(70, Math.round(w * 0.18)),
      y: Math.max(180, Math.min(h - 175, Math.round(h * 0.54))),
      facing: 1 as 1 | -1,
      running: false,
      scared: false,
      cornered: false,
      captured: false,
    };
    setGirlState(initGirl);
    girlRef.current = initGirl;
  }, [pickedVehicle, clearAllDamage]);

  const speakAiyaiyo = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const now = Date.now();
    if (now - lastAiyaiyoRef.current < 2200) return;
    lastAiyaiyoRef.current = now;
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const voices = window.speechSynthesis.getVoices();
      const isMaleName = (n: string) =>
        /male|valluvar|ravi|prabhat|david|mark|george|daniel|alex|james|richard/i.test(n);
      const isFemaleName = (n: string) =>
        /female|zira|heera|hazel|susan|aria|jenny|neerja|kalpana|priya|samantha|victoria|karen/i.test(n);
      const femaleVoice =
        voices.find((v) => isFemaleName(v.name)) ||
        voices.find((v) => !isMaleName(v.name));
      const u = new SpeechSynthesisUtterance('Aiyaiyo!');
      if (femaleVoice) {
        u.voice = femaleVoice;
        u.lang = femaleVoice.lang;
      } else {
        u.lang = 'en-IN';
      }
      u.pitch = 1.55;
      u.rate = 1.08;
      u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const handleCaptureGirl = useCallback(() => {
    if (!pickedVehicle || isDropped || cursedAnimal || girlRef.current.captured) return;
    // If near Thiruvalluvar and trying to capture -> Curse!
    const valluvarEl = document.querySelector('[data-thiruvalluvar="true"]');
    if (valluvarEl) {
      const r = valluvarEl.getBoundingClientRect();
      const vx = posRef.current.x + 95;
      const vy = posRef.current.y + 45;
      const distV = Math.hypot(vx - (r.left + r.width / 2), vy - (r.top + r.height / 2));
      if (distV < 190) {
        activateValluvarCurse();
        return;
      }
    }
    if (soundEnabled) {
      audioEngine?.unlock();
      audioEngine?.playNetCapture();
    }
    setGirlState((prev) => ({
      ...prev,
      captured: true,
      running: false,
      scared: true,
      cornered: false,
    }));
  }, [pickedVehicle, isDropped, cursedAnimal, soundEnabled, audioEngine, activateValluvarCurse]);

  const handleReleaseGirl = useCallback(() => {
    const p = posRef.current;
    setGirlState((prev) => ({
      ...prev,
      captured: false,
      scared: false,
      running: false,
      cornered: false,
      x: Math.max(40, Math.min(window.innerWidth - 90, p.x + 80)),
      y: Math.max(120, Math.min(window.innerHeight - 165, p.y + 40)),
    }));
  }, []);

  // Keep dropped decals & parked vehicle aligned during manual page scroll
  useEffect(() => {
    if (!pickedVehicle) return;
    const onScroll = () => setScrollTick((t) => (t + 1) % 10000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pickedVehicle]);

  const handleDropHere = useCallback(() => {
    const p = posRef.current;
    setDroppedDocPos({
      docX: p.x + window.scrollX,
      docY: p.y + window.scrollY,
      facing: p.facing,
      pathname: location.pathname,
    });
    setAutoCruise(false);
    setNearbyNav(null);
    dropVehicle();
  }, [dropVehicle, location.pathname]);

  const handleEnterNav = useCallback((target: NavTarget) => {
    target.el.click();
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
    setNearbyNav(null);
    setVehPos((prev) => ({
      ...prev,
      y: Math.max(150, Math.min(window.innerHeight - 160, 220)),
      tilt: 0,
    }));
  }, []);

  const handleFire = useCallback(() => {
    if (!pickedVehicle || isDropped) return;
    const p = posRef.current;
    if (soundEnabled) {
      audioEngine?.unlock();
      audioEngine?.playWeaponFire(pickedVehicle);
    }
    const id = nextIdRef.current++;
    const muzzleX = p.facing === 1 ? p.x + 188 : p.x + 12;
    const muzzleY = p.y + (pickedVehicle === 'car' ? 46 : 62);
    const shot: Projectile = {
      id,
      x: muzzleX,
      y: muzzleY,
      vx: p.facing * 15,
      facing: p.facing,
      kind: pickedVehicle,
      traveled: 0,
    };
    projRef.current = [...projRef.current, shot];
    setProjectiles(projRef.current);
  }, [pickedVehicle, isDropped, soundEnabled, audioEngine]);

  // Keyboard steering + Fire (F) + Enter nearby page + Space/P drop/board
  useEffect(() => {
    if (!pickedVehicle) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) {
        e.preventDefault();
      }
      if (
        ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(
          k
        )
      ) {
        keysRef.current.add(k);
        if (isDropped) {
          boardVehicle();
        }
        setAutoCruise(false);
        setAutoHunt(false);
      }
      if (k === 'v' && cursedAnimal) {
        e.preventDefault();
        handleAnimalVoice();
      }
      if (k === 'f' && !isDropped) {
        e.preventDefault();
        handleFire();
      }
      if (k === 'c' && !isDropped && !girlRef.current.captured) {
        const vx = posRef.current.x + 95;
        const vy = posRef.current.y + 45;
        const gx = girlRef.current.x + 24;
        const gy = girlRef.current.y + 40;
        if (girlRef.current.cornered || Math.hypot(vx - gx, vy - gy) < 210) {
          e.preventDefault();
          handleCaptureGirl();
        }
      }
      if (k === 'enter' && !isDropped && nearbyNav) {
        e.preventDefault();
        handleEnterNav(nearbyNav);
      }
      if (k === 'p' || (k === ' ' && !isDropped)) {
        e.preventDefault();
        if (isDropped) boardVehicle();
        else handleDropHere();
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
  }, [
    pickedVehicle,
    isDropped,
    nearbyNav,
    boardVehicle,
    handleDropHere,
    handleEnterNav,
    handleFire,
  ]);

  // 60fps flight/drive (or Cursed Animal walk) + page auto-scroll + projectile hit & damage + Navbar proximity
  useEffect(() => {
    if ((!pickedVehicle && !cursedAnimal) || isDropped) return;
    let rafId = 0;
    let frameCount = 0;

    const step = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxX = Math.max(180, w - (cursedAnimal ? 120 : 210));
      const maxY = Math.max(140, h - 135);
      const keys = keysRef.current;

      if (cursedAnimal && autoHunt && foodRef.current.length > 0) {
        // Animal sniffs & walks/scrolls across the page to find the nearest food spot!
        const axDoc = posRef.current.x + 48;
        const ayDoc = posRef.current.y + window.scrollY + 34;
        let nearest = foodRef.current[0];
        let bestDist = Infinity;
        for (const f of foodRef.current) {
          const d = Math.hypot(axDoc - (f.docX + 24), ayDoc - (f.docY + 22));
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        const targetVX = nearest.docX;
        const targetVY = nearest.docY - window.scrollY;
        const dx = targetVX - posRef.current.x;
        const dy = targetVY - posRef.current.y;
        const dist = Math.hypot(dx, dy) || 1;
        const huntSpd = 5.4;
        const vx = (dx / dist) * huntSpd;
        const vy = (dy / dist) * huntSpd;

        if (targetVY > maxY - 30) window.scrollBy(0, 8);
        else if (targetVY < 110 && window.scrollY > 0) window.scrollBy(0, -8);

        setVehPos((prev) => ({
          x: Math.max(16, Math.min(maxX, prev.x + vx)),
          y: Math.max(40, Math.min(maxY, prev.y + vy)),
          facing: vx >= 0 ? 1 : -1,
          tilt: 0,
          speed01: 0.7,
        }));
      } else if (autoCruise) {
        cruiseAngleRef.current += pickedVehicle === 'car' ? 0.017 : 0.02;
        const t = cruiseAngleRef.current;
        setVehPos((prev) => {
          const nx =
            pickedVehicle === 'car'
              ? 60 + ((Math.sin(t) + 1) / 2) * (maxX - 90)
              : w * 0.45 + Math.cos(t) * Math.min(w * 0.36, 460);
          const ny =
            pickedVehicle === 'car'
              ? h * 0.62 + Math.sin(t * 2) * Math.min(130, h * 0.18)
              : h * 0.38 + Math.sin(t * 2) * Math.min(h * 0.24, 190);
          const nextFacing = nx >= prev.x ? 1 : -1;
          const nextTilt = nx >= prev.x ? 7 : -7;
          audioEngine?.setVehicleSpeed(0.65);
          return {
            x: Math.max(24, Math.min(maxX, nx)),
            y: Math.max(48, Math.min(maxY, ny)),
            facing: nextFacing,
            tilt: nextTilt,
            speed01: 0.65,
          };
        });
      } else {
        let vx = 0;
        let vy = 0;
        const spd = pickedVehicle === 'helicopter' ? 7.2 : 6.6;
        if (keys.has('arrowleft') || keys.has('a')) vx -= spd;
        if (keys.has('arrowright') || keys.has('d')) vx += spd;
        if (keys.has('arrowup') || keys.has('w')) vy -= spd;
        if (keys.has('arrowdown') || keys.has('s')) vy += spd;

        const moving = vx !== 0 || vy !== 0;
        const speedVal = moving ? (vx !== 0 && vy !== 0 ? 1 : 0.8) : 0.08;
        audioEngine?.setVehicleSpeed(speedVal);

        if (vy > 0 && posRef.current.y >= maxY - 22) {
          window.scrollBy(0, 9);
        } else if (vy < 0 && posRef.current.y <= 92 && window.scrollY > 0) {
          window.scrollBy(0, -9);
        }

        if (moving) {
          setVehPos((prev) => ({
            x: Math.max(16, Math.min(maxX, prev.x + vx)),
            y: Math.max(24, Math.min(maxY, prev.y + vy)),
            facing: vx !== 0 ? (vx > 0 ? 1 : -1) : prev.facing,
            tilt: vx > 0 ? 10 : vx < 0 ? -10 : vy < 0 ? -5 : vy > 0 ? 5 : 0,
            speed01: speedVal,
          }));
        } else {
          setVehPos((prev) =>
            prev.tilt === 0 && prev.speed01 <= 0.1
              ? prev
              : { ...prev, tilt: 0, speed01: 0.08 }
          );
        }
      }

      // Advance projectiles & detect hits against visible page elements
      if (projRef.current.length > 0) {
        const surviving: Projectile[] = [];
        for (const proj of projRef.current) {
          const nx = proj.x + proj.vx;
          const nTraveled = proj.traveled + Math.abs(proj.vx);

          // Check hit once projectile clears the vehicle nose
          let hitEl: HTMLElement | null = null;
          if (nTraveled > 36 && nx > 0 && nx < w && proj.y > 0 && proj.y < h) {
            const stack = document.elementsFromPoint(nx, proj.y);
            for (const raw of stack) {
              const el = raw as HTMLElement;
              if (
                el.closest('[data-vehicle-overlay]') ||
                el.closest('header') ||
                el.tagName === 'HTML' ||
                el.tagName === 'BODY' ||
                el.tagName === 'MAIN' ||
                el.tagName === 'SECTION'
              ) {
                continue;
              }
              const rect = el.getBoundingClientRect();
              if (
                rect.width >= 26 &&
                rect.width <= w * 0.9 &&
                rect.height >= 18 &&
                rect.height <= 620
              ) {
                hitEl = el;
                break;
              }
            }
          }

          if (hitEl || nTraveled > 440 || nx < -30 || nx > w + 30) {
            if (hitEl) {
              // Attacking Thiruvalluvar triggers the Curse!
              if (hitEl.closest('[data-thiruvalluvar="true"]')) {
                activateValluvarCurse();
                break;
              }
              if (!damagedElsRef.current.has(hitEl)) {
                damagedElsRef.current.set(hitEl, {
                  transform: hitEl.style.transform,
                  filter: hitEl.style.filter,
                  transition: hitEl.style.transition,
                });
              }
              const tiltSign = proj.facing === 1 ? 1 : -1;
              hitEl.style.transition =
                'transform 160ms ease-out, filter 220ms ease-out';
              hitEl.style.transform = `rotate(${tiltSign * 2.4}deg) translateY(3px)`;
              hitEl.style.filter = 'contrast(1.16) brightness(0.85) saturate(0.82)';

              const expId = nextIdRef.current++;
              setExplosions((prev) => [...prev, { id: expId, x: nx, y: proj.y }]);
              window.setTimeout(() => {
                setExplosions((prev) => prev.filter((e) => e.id !== expId));
              }, 520);

              const decalId = nextIdRef.current++;
              setDecals((prev) => [
                ...prev.slice(-18),
                {
                  id: decalId,
                  docX: nx + window.scrollX,
                  docY: proj.y + window.scrollY,
                  rot: (decalId * 37) % 360,
                },
              ]);

              if (soundEnabled) {
                audioEngine?.playHitDamage();
              }
            }
          } else {
            surviving.push({ ...proj, x: nx, traveled: nTraveled });
          }
        }
        projRef.current = surviving;
        setProjectiles(surviving);
      }

      // Animal Survival: Drink from Winding River & Search/Eat Species-Specific Food!
      if (cursedAnimal) {
        const ax = posRef.current.x + 48;
        const ay = posRef.current.y + 34;

        // 1. Easy pickup across any of the 3 document-scattered Species Food spots
        const axDoc = posRef.current.x + 48;
        const ayDoc = posRef.current.y + window.scrollY + 34;
        const hitFood = foodRef.current.find(
          (f) => Math.hypot(axDoc - (f.docX + 24), ayDoc - (f.docY + 22)) < 108
        );
        if (hitFood && Date.now() - lastEatRef.current > 500) {
          lastEatRef.current = Date.now();
          if (soundEnabled) {
            audioEngine?.playEatFood(cursedAnimal);
          }
          setAnimalBubble(
            cursedAnimal === 'snake'
              ? 'Gulp! 🐸'
              : cursedAnimal === 'dog'
              ? 'Yum! Pedigree! 🥣'
              : cursedAnimal === 'bear'
              ? 'Sweet Honey! 🍯'
              : cursedAnimal === 'elephant'
              ? 'Yum! Sugarcane! 🎋'
              : cursedAnimal === 'kangaroo'
              ? 'Yum! Berries! 🫐'
              : cursedAnimal === 'camel'
              ? 'Yum! Dates! 🌴'
              : cursedAnimal === 'horse'
              ? 'Crunch! Carrot! 🥕'
              : 'Nom Nom! 🌽'
          );
          window.setTimeout(() => setAnimalBubble(null), 1600);
          // Disappear eaten food immediately!
          setFoodItems((prev) => prev.filter((item) => item.id !== hitFood.id));
        }

        // 2. Check proximity to Winding River (bottom-left stream: x 20..185, y h-270..h-115)
        const riverCx = 95;
        const riverCy = Math.max(200, h - 195);
        if (
          Math.hypot(ax - riverCx, ay - riverCy) < 82 &&
          Date.now() - lastDrinkRef.current > 2400
        ) {
          lastDrinkRef.current = Date.now();
          if (soundEnabled) {
            audioEngine?.playDrinkWater();
          }
          setAnimalBubble('Refreshing! 💧');
          window.setTimeout(() => setAnimalBubble(null), 1600);
        }
      }

      // Runaway Girl AI: panics ("ஐயையோ!") & runs away when vehicle or shot approaches!
      const g = girlRef.current;
      if (!g.captured) {
        const vxCenter = posRef.current.x + 95;
        const vyCenter = posRef.current.y + 45;
        const gxCenter = g.x + 24;
        const gyCenter = g.y + 40;
        const distToVeh = Math.hypot(gxCenter - vxCenter, gyCenter - vyCenter);
        const shotNear = projRef.current.some(
          (pr) => Math.hypot(pr.x - gxCenter, pr.y - gyCenter) < 145
        );

        if (distToVeh < 225 || shotNear) {
          speakAiyaiyo();
          const dxRaw = gxCenter - vxCenter || 1;
          const dyRaw = gyCenter - vyCenter || 0.2;
          const len = Math.hypot(dxRaw, dyRaw) || 1;
          const runSpd = 4.6;
          const minX = 28;
          const maxGX = Math.max(100, w - 76);
          const minY = 96;
          const maxGY = Math.max(180, h - 150);

          const nx = Math.max(minX, Math.min(maxGX, g.x + (dxRaw / len) * runSpd));
          const ny = Math.max(minY, Math.min(maxGY, g.y + (dyRaw / len) * runSpd));
          const isCornered =
            nx <= minX + 4 || nx >= maxGX - 4 || ny <= minY + 4 || ny >= maxGY - 4;

          setGirlState({
            x: nx,
            y: ny,
            facing: dxRaw >= 0 ? 1 : -1,
            running: !isCornered,
            scared: true,
            cornered: isCornered,
            captured: false,
          });
        } else if (g.scared && distToVeh > 280) {
          setGirlState((prev) => ({
            ...prev,
            running: false,
            scared: false,
            cornered: false,
          }));
        }
      }

      // Check Navbar proximity every ~6 frames
      frameCount += 1;
      if (frameCount % 6 === 0) {
        const p = posRef.current;
        if (p.y < 145) {
          const cx = p.x + 95;
          const cy = p.y + 42;
          const candidates = Array.from(
            document.querySelectorAll<HTMLElement>(
              'header a[href="#home"], header nav button'
            )
          );
          let best: NavTarget | null = null;
          let bestDist = 118;
          for (const el of candidates) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const ex = rect.left + rect.width / 2;
            const ey = rect.top + rect.height / 2;
            const dist = Math.hypot(cx - ex, cy - ey);
            if (dist < bestDist) {
              bestDist = dist;
              const rawText = (el.textContent || '').trim();
              const label =
                el.tagName === 'A' || rawText.toUpperCase().includes('INMY') || !rawText
                  ? 'Home'
                  : rawText;
              best = { label, el };
            }
          }
          setNearbyNav(best);
        } else {
          setNearbyNav(null);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    pickedVehicle,
    cursedAnimal,
    isDropped,
    autoCruise,
    autoHunt,
    audioEngine,
    soundEnabled,
    speakAiyaiyo,
    activateValluvarCurse,
  ]);

  if (!pickedVehicle && !cursedAnimal && !redeemedToast) return null;

  if (redeemedToast && !pickedVehicle && !cursedAnimal) {
    return (
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#0B0B0D] text-[#FBBF24] border-2 border-[#F59E0B] px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-2xl">
        ✨ சாப விமோசனம்! நீ மீண்டும் ஹீரோவாக மாறிவிட்டாய்!
      </div>
    );
  }

  const nearValluvar = (() => {
    if (cursedAnimal || isDropped || !pickedVehicle) return false;
    const el = document.querySelector('[data-thiruvalluvar="true"]');
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return (
      Math.hypot(
        vehPos.x + 95 - (r.left + r.width / 2),
        vehPos.y + 45 - (r.top + r.height / 2)
      ) < 190
    );
  })();

  const girlDist = Math.hypot(
    girlState.x + 24 - (vehPos.x + 95),
    girlState.y + 40 - (vehPos.y + 45)
  );
  const canCapture =
    !cursedAnimal &&
    !isDropped &&
    !girlState.captured &&
    (girlState.cornered || girlDist < 210 || nearValluvar);

  void scrollTick;
  const activeX =
    isDropped && droppedDocPos && droppedDocPos.pathname === location.pathname
      ? droppedDocPos.docX - window.scrollX
      : vehPos.x;
  const activeY =
    isDropped && droppedDocPos && droppedDocPos.pathname === location.pathname
      ? droppedDocPos.docY - window.scrollY
      : vehPos.y;
  const activeFacing =
    isDropped && droppedDocPos ? droppedDocPos.facing : vehPos.facing;

  const hideDroppedOnOtherPage =
    isDropped && droppedDocPos && droppedDocPos.pathname !== location.pathname;

  return (
    <div
      data-vehicle-overlay="true"
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
    >
      {/* Scorch / Crack Damage Decals (Cleared automatically on page navigation) */}
      {decals.map((d) => (
        <div
          key={d.id}
          style={{
            transform: `translate3d(${d.docX - window.scrollX - 24}px, ${
              d.docY - window.scrollY - 24
            }px, 0) rotate(${d.rot}deg)`,
          }}
          className="absolute top-0 left-0 pointer-events-none"
        >
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="16" fill="#0B0B0D" fillOpacity="0.32" />
            <circle cx="24" cy="24" r="8" fill="#F97316" fillOpacity="0.45" />
            <path
              d="M24 24 L10 10 M24 24 L38 14 M24 24 L14 38 M24 24 L36 35 M24 24 L24 6"
              stroke="#0B0B0D"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <motion.circle
              cx="24"
              cy="18"
              r="5"
              fill="#6B6870"
              fillOpacity="0.4"
              animate={{ y: [-2, -16], opacity: [0.55, 0], scale: [0.8, 1.8] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
            />
          </svg>
        </div>
      ))}

      {/* Active Fired Projectiles */}
      {projectiles.map((proj) => (
        <div
          key={proj.id}
          style={{
            transform: `translate3d(${proj.x - 14}px, ${proj.y - 6}px, 0) scaleX(${
              proj.facing
            })`,
          }}
          className="absolute top-0 left-0 pointer-events-none"
        >
          <svg width="28" height="12" viewBox="0 0 28 12" fill="none">
            <rect
              x="2"
              y="3"
              width="20"
              height="6"
              rx="3"
              fill={proj.kind === 'car' ? '#38BDF8' : '#F97316'}
            />
            <circle cx="23" cy="6" r="4" fill="#FEF08A" />
          </svg>
        </div>
      ))}

      {/* Impact Explosion Bursts */}
      {explosions.map((exp) => (
        <motion.div
          key={exp.id}
          initial={{ scale: 0.3, opacity: 1 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{
            left: exp.x - 28,
            top: exp.y - 28,
          }}
          className="absolute pointer-events-none"
        >
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="18" fill="#F97316" fillOpacity="0.75" />
            <circle cx="28" cy="28" r="9" fill="#FEF08A" />
            <path
              d="M28 4 L32 20 L48 16 L35 28 L49 40 L32 36 L28 52 L24 36 L7 40 L21 28 L8 16 L24 20 Z"
              fill="#FBBF24"
            />
          </svg>
        </motion.div>
      ))}

      {/* ================= CURSED ANIMAL WORLD: WINDING RIVER + SPECIES FOOD ================= */}
      {cursedAnimal && (
        <>
          {/* Winding Little River / Stream ("வளைஞ்சு நெளிஞ்சு போற குட்டி ஆறு") */}
          <div
            style={{ left: 14, bottom: 108 }}
            className="absolute pointer-events-none"
          >
            <div className="mb-1 inline-block rounded-full bg-[#EFF6FF] border border-[#60A5FA] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1D4ED8] shadow-sm">
              💧 குட்டி ஆறு (Drink Water)
            </div>
            <svg width="175" height="128" viewBox="0 0 175 128" fill="none">
              {/* Soft River Banks */}
              <path
                d="M14 114 C48 92, 22 58, 72 48 C118 38, 94 16, 152 10"
                stroke="#BAE6FD"
                strokeWidth="34"
                strokeLinecap="round"
              />
              {/* Main Winding Water */}
              <path
                d="M14 114 C48 92, 22 58, 72 48 C118 38, 94 16, 152 10"
                stroke="#38BDF8"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {/* Flowing Animated Ripples */}
              <motion.path
                d="M14 114 C48 92, 22 58, 72 48 C118 38, 94 16, 152 10"
                stroke="#E0F2FE"
                strokeWidth="3.2"
                strokeDasharray="10 14"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [48, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              />
            </svg>
          </div>

          {/* 3 Scattered Species-Specific Food Items (Only shown when cursed as an animal!) */}
          {foodItems.map((food) => (
            <motion.div
              key={food.id}
              animate={{ y: [0, -5, 0] }}
              transition={{
                duration: 1.4,
                delay: food.id * 0.25,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                transform: `translate3d(${food.docX}px, ${
                  food.docY - window.scrollY
                }px, 0)`,
              }}
              className="absolute top-0 left-0 pointer-events-none"
            >
              <div className="mb-1 -ml-3 whitespace-nowrap rounded-full bg-[#FEF3C7] border border-[#F59E0B] px-2 py-0.5 text-[9.5px] font-extrabold text-[#92400E] shadow-sm">
                {cursedAnimal === 'snake'
                  ? '🐸 Frog (Eat!)'
                  : cursedAnimal === 'dog'
                  ? '🥣 Pedigree (Eat!)'
                  : cursedAnimal === 'bear'
                  ? '🍯 Honey (Eat!)'
                  : cursedAnimal === 'elephant'
                  ? '🎋 Sugarcane (Eat!)'
                  : cursedAnimal === 'kangaroo'
                  ? '🫐 Berries (Eat!)'
                  : cursedAnimal === 'camel'
                  ? '🌴 Dates (Eat!)'
                  : cursedAnimal === 'horse'
                  ? '🥕 Carrot (Eat!)'
                  : '🌽 Corn (Eat!)'}
              </div>
              {cursedAnimal === 'dog' ? (
                <svg width="52" height="40" viewBox="0 0 52 40" fill="none">
                  <path d="M8 22 H44 L40 36 H12 Z" fill="#9C2FF1" stroke="#0B0B0D" strokeWidth="2" />
                  <ellipse cx="26" cy="21" rx="16" ry="5.5" fill="#78350F" stroke="#0B0B0D" strokeWidth="1.5" />
                  <circle cx="19" cy="19" r="3" fill="#B45309" />
                  <circle cx="26" cy="18" r="3.2" fill="#D97706" />
                  <circle cx="33" cy="20" r="3" fill="#B45309" />
                </svg>
              ) : cursedAnimal === 'bear' ? (
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                  <ellipse cx="22" cy="26" rx="14" ry="13" fill="#F59E0B" stroke="#0B0B0D" strokeWidth="2" />
                  <rect x="12" y="10" width="20" height="6" rx="3" fill="#78350F" stroke="#0B0B0D" strokeWidth="1.6" />
                  <path d="M16 16 Q20 22 24 16" fill="#FDE047" />
                </svg>
              ) : cursedAnimal === 'elephant' ? (
                <svg width="52" height="36" viewBox="0 0 52 36" fill="none">
                  <rect x="4" y="14" width="44" height="8" rx="4" fill="#22C55E" stroke="#15803D" strokeWidth="1.8" />
                  <line x1="16" y1="14" x2="16" y2="22" stroke="#15803D" strokeWidth="1.6" />
                  <line x1="28" y1="14" x2="28" y2="22" stroke="#15803D" strokeWidth="1.6" />
                  <line x1="40" y1="14" x2="40" y2="22" stroke="#15803D" strokeWidth="1.6" />
                </svg>
              ) : cursedAnimal === 'horse' ? (
                <svg width="46" height="40" viewBox="0 0 46 40" fill="none">
                  <polygon points="8,32 34,12 38,18" fill="#F97316" stroke="#0B0B0D" strokeWidth="1.8" />
                  <path d="M35 13 L43 8 M36 16 L44 15" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              ) : cursedAnimal === 'snake' ? (
                <svg width="44" height="38" viewBox="0 0 44 38" fill="none">
                  <ellipse cx="22" cy="22" rx="13" ry="10" fill="#22C55E" stroke="#0B0B0D" strokeWidth="1.8" />
                  <circle cx="16" cy="12" r="4" fill="#4ADE80" stroke="#0B0B0D" strokeWidth="1.5" />
                  <circle cx="28" cy="12" r="4" fill="#4ADE80" stroke="#0B0B0D" strokeWidth="1.5" />
                  <circle cx="16" cy="12" r="1.5" fill="#0B0B0D" />
                  <circle cx="28" cy="12" r="1.5" fill="#0B0B0D" />
                </svg>
              ) : cursedAnimal === 'kangaroo' ? (
                <svg width="44" height="38" viewBox="0 0 44 38" fill="none">
                  <circle cx="16" cy="22" r="7" fill="#6366F1" stroke="#0B0B0D" strokeWidth="1.6" />
                  <circle cx="27" cy="24" r="7" fill="#8B5CF6" stroke="#0B0B0D" strokeWidth="1.6" />
                  <circle cx="22" cy="14" r="6.5" fill="#4F46E5" stroke="#0B0B0D" strokeWidth="1.6" />
                </svg>
              ) : cursedAnimal === 'camel' ? (
                <svg width="44" height="40" viewBox="0 0 44 40" fill="none">
                  <ellipse cx="16" cy="22" rx="7" ry="10" fill="#78350F" stroke="#0B0B0D" strokeWidth="1.6" />
                  <ellipse cx="28" cy="22" rx="7" ry="10" fill="#92400E" stroke="#0B0B0D" strokeWidth="1.6" />
                </svg>
              ) : (
                <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                  <ellipse cx="22" cy="22" rx="9" ry="15" fill="#FACC15" stroke="#0B0B0D" strokeWidth="1.8" />
                  <path d="M13 24 Q22 38 31 24" stroke="#16A34A" strokeWidth="4" fill="none" />
                </svg>
              )}
            </motion.div>
          ))}
        </>
      )}

      {/* ================= LIVE RUNAWAY GIRL ("ஐயையோ!") WHEN FREE ================= */}
      {!cursedAnimal && !girlState.captured && (
        <div
          style={{
            transform: `translate3d(${girlState.x}px, ${girlState.y}px, 0)`,
          }}
          className="absolute top-0 left-0 pointer-events-none"
        >
          {girlState.scared && (
            <div className="mb-1 -ml-3 whitespace-nowrap rounded-full bg-[#FEF2F2] border-2 border-[#EF4444] px-2.5 py-0.5 text-[11px] font-extrabold text-[#DC2626] shadow-md">
              {girlState.cornered ? 'ஐயையோ! Locked! 😱' : 'ஐயையோ! 😱'}
            </div>
          )}
          <div
            style={{
              transform: `scaleX(${girlState.facing})`,
              transition: 'transform 160ms ease-out',
            }}
          >
            <svg width="48" height="84" viewBox="0 0 48 84" fill="none">
              <path d="M11 22 C11 6, 37 6, 37 22 L39 46 L9 46 Z" fill="#0B0B0D" />
              <circle cx="24" cy="20" r="11.5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="1.8" />
              <circle cx="20.5" cy="19.5" r="1.5" fill="#0B0B0D" />
              <circle cx="27.5" cy="19.5" r="1.5" fill="#0B0B0D" />
              {/* Scared open mouth */}
              <circle cx="24" cy="25.5" r={girlState.scared ? 2.6 : 1.5} fill="#EF4444" />
              {/* Dress */}
              <path d="M15 33 C15 30, 33 30, 33 37 L36 66 L12 66 Z" fill="#9C2FF1" stroke="#352673" strokeWidth="1.6" />
              {/* Arms waving in panic when running */}
              <motion.path
                animate={
                  girlState.scared
                    ? { d: ['M14 36 L4 22 M34 36 L44 22', 'M14 36 L6 30 M34 36 L42 30'] }
                    : { d: 'M14 36 L9 54 M34 36 L39 54' }
                }
                transition={{ duration: 0.22, repeat: girlState.scared ? Infinity : 0 }}
                stroke="#F7F7F9"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Running Legs */}
              <motion.path
                animate={
                  girlState.running
                    ? {
                        d: [
                          'M19 66 L10 81 M29 66 L38 79',
                          'M19 66 L28 80 M29 66 L18 81',
                        ],
                      }
                    : { d: 'M19 66 L18 81 M29 66 L30 81' }
                }
                transition={{ duration: 0.18, repeat: girlState.running ? Infinity : 0 }}
                stroke="#0B0B0D"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Vehicle Sprite (Active or Parked/Dropped) */}
      {!hideDroppedOnOtherPage && (
        <div
          style={{
            transform: `translate3d(${activeX}px, ${activeY}px, 0)`,
            transition: isDropped ? 'transform 280ms ease-out' : undefined,
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          {/* Nearby Navbar "Enter [Page]" Prompt */}
          {!isDropped && nearbyNav && (
            <button
              type="button"
              onClick={() => handleEnterNav(nearbyNav)}
              className="pointer-events-auto absolute -top-11 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] text-white px-3.5 py-1.5 text-xs font-extrabold shadow-lg border-2 border-white animate-bounce"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
              <span>Enter {nearbyNav.label}</span>
            </button>
          )}

          {/* Dropped Badge */}
          {isDropped && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0B0B0D]/90 text-[#FBBF24] px-3 py-1 text-[10px] font-bold uppercase tracking-wider border border-[#F59E0B]">
              Parked Here
            </div>
          )}

          {/* Smooth Turning + Realistic Banking Tilt Wrapper */}
          <div
            style={{
              transform: `scaleX(${activeFacing}) rotate(${
                isDropped ? 0 : vehPos.tilt
              }deg)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="origin-center"
          >
            {cursedAnimal ? (
              /* ================= CURSED ANIMAL (DOG / CAT / TIGER / SNAKE / PIG) ================= */
              <div className="relative">
                <div className="mb-1 -ml-2 whitespace-nowrap rounded-full bg-[#0B0B0D] text-[#FBBF24] border border-[#F59E0B] px-2.5 py-0.5 text-[10px] font-extrabold shadow-md">
                  {animalBubble
                    ? animalBubble
                    : cursedAnimal === 'snake'
                    ? '🐍 சாபம்: பாம்பு!'
                    : cursedAnimal === 'dog'
                    ? '🐕 சாபம்: நாய்!'
                    : cursedAnimal === 'bear'
                    ? '🐻 சாபம்: கரடி!'
                    : cursedAnimal === 'elephant'
                    ? '🐘 சாபம்: யானை!'
                    : cursedAnimal === 'kangaroo'
                    ? '🦘 சாபம்: கங்காரு!'
                    : cursedAnimal === 'camel'
                    ? '🐪 சாபம்: ஒட்டகம்!'
                    : cursedAnimal === 'horse'
                    ? '🐎 சாபம்: குதிரை!'
                    : '🐖 சாபம்: பன்றி!'}
                </div>

                {cursedAnimal === 'snake' ? (
                  <svg width="108" height="52" viewBox="0 0 108 52" fill="none">
                    <motion.path
                      animate={{
                        d: [
                          'M12 32 Q28 16 44 32 T76 32 L90 26',
                          'M12 26 Q28 42 44 26 T76 26 L90 30',
                        ],
                      }}
                      transition={{ duration: 0.35, repeat: Infinity, repeatType: 'reverse' }}
                      stroke="#16A34A"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <circle cx="92" cy="28" r="8" fill="#15803D" stroke="#0B0B0D" strokeWidth="1.8" />
                    <circle cx="94" cy="25.5" r="1.8" fill="#FEF08A" />
                    <path d="M100 28 L107 25 M100 28 L107 31" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="104" height="74" viewBox="0 0 104 74" fill="none">
                    {/* Body */}
                    <ellipse
                      cx="48"
                      cy="42"
                      rx={cursedAnimal === 'elephant' ? 28 : 24}
                      ry={cursedAnimal === 'elephant' ? 17 : 14}
                      fill={
                        cursedAnimal === 'dog'
                          ? '#D97706'
                          : cursedAnimal === 'bear'
                          ? '#78350F'
                          : cursedAnimal === 'elephant'
                          ? '#9CA3AF'
                          : cursedAnimal === 'kangaroo'
                          ? '#B45309'
                          : cursedAnimal === 'camel'
                          ? '#EAB308'
                          : cursedAnimal === 'horse'
                          ? '#92400E'
                          : '#F9A8D4'
                      }
                      stroke="#0B0B0D"
                      strokeWidth="2.2"
                    />
                    {/* Camel Hump */}
                    {cursedAnimal === 'camel' && (
                      <path d="M34 30 Q48 12 62 30 Z" fill="#CA8A04" stroke="#0B0B0D" strokeWidth="2" />
                    )}
                    {/* Horse Mane */}
                    {cursedAnimal === 'horse' && (
                      <path d="M62 20 L54 34 L66 34 Z" fill="#0B0B0D" />
                    )}
                    {/* Tail */}
                    <motion.path
                      d={
                        cursedAnimal === 'pig'
                          ? 'M22 40 Q12 32 18 26'
                          : cursedAnimal === 'kangaroo'
                          ? 'M24 46 Q6 56 4 42'
                          : 'M22 38 Q10 26 14 18'
                      }
                      stroke="#0B0B0D"
                      strokeWidth={cursedAnimal === 'kangaroo' ? 6 : 3}
                      strokeLinecap="round"
                      animate={{ rotate: [-10, 14, -10] }}
                      transition={{ duration: 0.45, repeat: Infinity }}
                      style={{ transformOrigin: '22px 38px' }}
                    />
                    {/* Head */}
                    <circle
                      cx={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 76 : 72}
                      cy={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 22 : 30}
                      r={cursedAnimal === 'elephant' ? 15 : 13}
                      fill={
                        cursedAnimal === 'dog'
                          ? '#F59E0B'
                          : cursedAnimal === 'bear'
                          ? '#92400E'
                          : cursedAnimal === 'elephant'
                          ? '#9CA3AF'
                          : cursedAnimal === 'kangaroo'
                          ? '#D97706'
                          : cursedAnimal === 'camel'
                          ? '#FACC15'
                          : cursedAnimal === 'horse'
                          ? '#78350F'
                          : '#FBCFE8'
                      }
                      stroke="#0B0B0D"
                      strokeWidth="2.2"
                    />
                    {/* Elephant Trunk + Big Ear */}
                    {cursedAnimal === 'elephant' && (
                      <>
                        <ellipse cx="63" cy="30" rx="7" ry="11" fill="#6B7280" stroke="#0B0B0D" strokeWidth="1.6" />
                        <path d="M84 32 Q94 42 86 52" stroke="#9CA3AF" strokeWidth="6" strokeLinecap="round" fill="none" />
                      </>
                    )}
                    {/* Ears */}
                    {cursedAnimal === 'bear' ? (
                      <>
                        <circle cx="63" cy="18" r="5" fill="#78350F" stroke="#0B0B0D" strokeWidth="1.8" />
                        <circle cx="79" cy="18" r="5" fill="#78350F" stroke="#0B0B0D" strokeWidth="1.8" />
                      </>
                    ) : cursedAnimal === 'kangaroo' || cursedAnimal === 'horse' ? (
                      <>
                        <polygon points="66,14 70,2 76,14" fill="#B45309" stroke="#0B0B0D" strokeWidth="1.6" />
                        <polygon points="75,14 81,2 84,14" fill="#B45309" stroke="#0B0B0D" strokeWidth="1.6" />
                      </>
                    ) : cursedAnimal === 'dog' ? (
                      <ellipse cx="64" cy="30" rx="4.5" ry="9" fill="#92400E" stroke="#0B0B0D" strokeWidth="1.5" />
                    ) : cursedAnimal === 'pig' ? (
                      <>
                        <ellipse cx="66" cy="19" rx="4" ry="5" fill="#F472B6" stroke="#0B0B0D" strokeWidth="1.5" />
                        <ellipse cx="79" cy="19" rx="4" ry="5" fill="#F472B6" stroke="#0B0B0D" strokeWidth="1.5" />
                      </>
                    ) : null}
                    {/* Snout / Eye */}
                    {cursedAnimal === 'pig' ? (
                      <ellipse cx="83" cy="32" rx="5.5" ry="4" fill="#F472B6" stroke="#0B0B0D" strokeWidth="1.4" />
                    ) : (
                      <circle cx={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 85 : 82} cy={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 24 : 31} r="2.2" fill="#0B0B0D" />
                    )}
                    <circle cx={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 78 : 74} cy={cursedAnimal === 'camel' || cursedAnimal === 'horse' ? 20 : 27} r="2" fill="#0B0B0D" />
                    {/* Walking Animated Legs */}
                    <motion.path
                      animate={{
                        d: [
                          'M32 54 L28 70 M40 54 L44 70 M54 54 L50 70 M62 54 L66 70',
                          'M32 54 L36 70 M40 54 L36 70 M54 54 L58 70 M62 54 L58 70',
                        ],
                      }}
                      transition={{ duration: 0.25, repeat: Infinity }}
                      stroke="#0B0B0D"
                      strokeWidth={cursedAnimal === 'elephant' ? 6 : 4.2}
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
            ) : pickedVehicle === 'car' ? (
              <svg width="215" height="96" viewBox="-15 0 215 96" fill="none">
                <defs>
                  <linearGradient id="headlightBeam" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="teslaGas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#9C2FF1" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#9C2FF1" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <polygon
                  points="156,42 204,26 204,64 156,50"
                  fill="url(#headlightBeam)"
                />
                <circle cx="156" cy="46" r="4" fill="#FEF08A" />

                {!isDropped && (
                  <g>
                    <motion.path
                      d="M36 66 Q46 88 56 66 Z"
                      fill="url(#teslaGas)"
                      animate={{ scaleY: [0.85, 1.35, 0.9], opacity: [0.75, 1, 0.75] }}
                      transition={{ duration: 0.22, repeat: Infinity }}
                      style={{ transformOrigin: '46px 66px' }}
                    />
                    <motion.path
                      d="M116 66 Q126 88 136 66 Z"
                      fill="url(#teslaGas)"
                      animate={{ scaleY: [1.25, 0.85, 1.25], opacity: [0.8, 1, 0.8] }}
                      transition={{ duration: 0.22, repeat: Infinity }}
                      style={{ transformOrigin: '126px 66px' }}
                    />
                    <motion.path
                      d="M14 48 L-12 43 L-6 50 L-14 55 L14 54 Z"
                      fill="#38BDF8"
                      fillOpacity="0.75"
                      animate={{ scaleX: [0.7, 1.25, 0.75], opacity: [0.5, 0.95, 0.5] }}
                      transition={{ duration: 0.18, repeat: Infinity }}
                      style={{ transformOrigin: '14px 51px' }}
                    />
                  </g>
                )}

                <ellipse cx="88" cy="84" rx="68" ry="6" fill="#0B0B0D" fillOpacity="0.16" />

                <circle cx="88" cy="24" r="9.5" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                <rect x="82" y="21" width="12" height="4.5" rx="1.5" fill="#0B0B0D" />
                <path d="M78 34 C78 29, 98 29, 98 37 H78 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.4" />

                <path
                  d="M16 54 L28 36 L60 22 L114 22 L144 36 L160 44 L158 58 L16 58 Z"
                  fill="#FFFFFF"
                  stroke="#0B0B0D"
                  strokeWidth="2.4"
                />
                <path d="M62 26 L110 26 L130 37 L50 37 Z" fill="#F5EEFF" fillOpacity="0.68" stroke="#0B0B0D" strokeWidth="1.6" />
                <line x1="140" y1="40" x2="158" y2="44" stroke="#9C2FF1" strokeWidth="3.5" strokeLinecap="round" />

                <motion.g
                  animate={!isDropped ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 0.35, repeat: !isDropped ? Infinity : 0, ease: 'linear' }}
                  style={{ transformOrigin: '46px 60px' }}
                >
                  <circle cx="46" cy="60" r="11" fill="#0B0B0D" />
                  <circle cx="46" cy="60" r="4.5" fill="#FBBF24" />
                  <line x1="38" y1="60" x2="54" y2="60" stroke="#FBBF24" strokeWidth="1.4" />
                </motion.g>
                <motion.g
                  animate={!isDropped ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 0.35, repeat: !isDropped ? Infinity : 0, ease: 'linear' }}
                  style={{ transformOrigin: '128px 60px' }}
                >
                  <circle cx="128" cy="60" r="11" fill="#0B0B0D" />
                  <circle cx="128" cy="60" r="4.5" fill="#FBBF24" />
                  <line x1="120" y1="60" x2="136" y2="60" stroke="#FBBF24" strokeWidth="1.4" />
                </motion.g>
              </svg>
            ) : (
              <svg width="220" height="114" viewBox="0 0 220 114" fill="none">
                <path d="M56 96 H148 M76 80 L70 96 M128 80 L134 96" stroke="#0B0B0D" strokeWidth="3.2" strokeLinecap="round" />

                <path d="M14 54 L86 62 L86 72 L16 62 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                <path d="M12 42 L22 54 L12 64 Z" fill="#0B0B0D" />
                <motion.g
                  animate={!isDropped ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 0.22, repeat: !isDropped ? Infinity : 0, ease: 'linear' }}
                  style={{ transformOrigin: '14px 54px' }}
                >
                  <line x1="14" y1="40" x2="14" y2="68" stroke="#9C2FF1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="0" y1="54" x2="28" y2="54" stroke="#0B0B0D" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="14" cy="54" r="3.5" fill="#FBBF24" />
                </motion.g>

                <path
                  d="M70 66 C70 42, 90 32, 126 32 C152 32, 170 48, 168 68 C166 82, 142 84, 102 84 C78 84, 70 78, 70 66 Z"
                  fill="#FFFFFF"
                  stroke="#0B0B0D"
                  strokeWidth="2.4"
                />
                <circle cx="140" cy="50" r="8.5" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="1.8" />
                <rect x="135" y="47.5" width="10" height="4" rx="1.5" fill="#0B0B0D" />
                <path
                  d="M120 38 C142 38, 162 48, 162 66 L120 66 Z"
                  fill="#F5EEFF"
                  fillOpacity="0.65"
                  stroke="#0B0B0D"
                  strokeWidth="1.8"
                />
                <rect x="86" y="52" width="24" height="8" rx="4" fill="#9C2FF1" />
                {!isDropped && (
                  <motion.circle
                    cx="82"
                    cy="82"
                    r="3"
                    fill="#EF4444"
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                  />
                )}

                <rect x="112" y="18" width="8" height="15" fill="#0B0B0D" />
                {!isDropped && (
                  <ellipse cx="116" cy="18" rx="92" ry="6" fill="#9C2FF1" fillOpacity="0.14" />
                )}
                <motion.line
                  x1="24"
                  y1="18"
                  x2="208"
                  y2="18"
                  stroke="#0B0B0D"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  animate={!isDropped ? { scaleX: [1, 0.1, 1] } : { scaleX: 1 }}
                  transition={{ duration: 0.14, repeat: !isDropped ? Infinity : 0, ease: 'linear' }}
                  style={{ transformOrigin: '116px 18px' }}
                />
              </svg>
            )}
          </div>

          {/* ================= CAPTURED GIRL INSIDE NET HANGING UNDER/BEHIND VEHICLE ================= */}
          {girlState.captured && (
            <motion.div
              initial={{ scale: 0.4, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1, rotate: [-4, 4, -4] }}
              transition={{
                scale: { type: 'spring', stiffness: 260, damping: 18 },
                rotate: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
              }}
              style={{
                left: pickedVehicle === 'helicopter' ? 68 : activeFacing === 1 ? -46 : 192,
                top: pickedVehicle === 'helicopter' ? 92 : 8,
              }}
              className="absolute pointer-events-none"
            >
              <svg width="70" height="86" viewBox="0 0 70 86" fill="none">
                {/* Rope connecting Net to Vehicle */}
                <line x1="35" y1="0" x2="35" y2="16" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
                {/* Girl inside Net */}
                <g transform="translate(11, 14)">
                  <path d="M11 22 C11 6, 37 6, 37 22 L39 46 L9 46 Z" fill="#0B0B0D" />
                  <circle cx="24" cy="20" r="10.5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="1.6" />
                  <circle cx="20.5" cy="19.5" r="1.4" fill="#0B0B0D" />
                  <circle cx="27.5" cy="19.5" r="1.4" fill="#0B0B0D" />
                  <circle cx="24" cy="24.5" r="2.2" fill="#EF4444" />
                  <path d="M16 32 C16 29, 32 29, 32 36 L34 62 L14 62 Z" fill="#9C2FF1" />
                </g>
                {/* Capture Net Mesh ("வலை") Wrapping Around Her */}
                <ellipse cx="35" cy="48" rx="24" ry="30" fill="#9C2FF1" fillOpacity="0.16" stroke="#F59E0B" strokeWidth="2.4" />
                <path
                  d="M16 32 L54 64 M14 48 L52 72 M22 22 L56 46 M54 32 L16 64 M56 48 L18 72 M48 22 L14 46"
                  stroke="#9C2FF1"
                  strokeWidth="1.6"
                  strokeDasharray="3 2"
                />
              </svg>
              <div className="-mt-2 text-center">
                <span className="inline-block rounded-full bg-[#0B0B0D] text-[#FBBF24] px-2 py-0.5 text-[9px] font-extrabold border border-[#F59E0B]">
                  Captured! 🕸️
                </span>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* ================= MOBILE LEFT SIDE D-PAD CONSOLE ================= */}
      <div className="pointer-events-auto sm:hidden fixed left-3 bottom-20 grid grid-cols-3 gap-1 rounded-2xl border border-[#E9E9EC] bg-white/90 backdrop-blur-md p-1.5 shadow-xl">
        <div />
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowup');
          }}
          onPointerUp={() => keysRef.current.delete('arrowup')}
          onPointerLeave={() => keysRef.current.delete('arrowup')}
          className="p-2 rounded-xl bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Console Up"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowleft');
          }}
          onPointerUp={() => keysRef.current.delete('arrowleft')}
          onPointerLeave={() => keysRef.current.delete('arrowleft')}
          className="p-2 rounded-xl bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Console Left"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="w-8 h-8 rounded-xl bg-[#F5EEFF] flex items-center justify-center text-[9px] font-extrabold text-[#9C2FF1]">
          JOY
        </div>
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowright');
          }}
          onPointerUp={() => keysRef.current.delete('arrowright')}
          onPointerLeave={() => keysRef.current.delete('arrowright')}
          className="p-2 rounded-xl bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Console Right"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowdown');
          }}
          onPointerUp={() => keysRef.current.delete('arrowdown')}
          onPointerLeave={() => keysRef.current.delete('arrowdown')}
          className="p-2 rounded-xl bg-[#F7F7F9] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Console Down"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
        <div />
      </div>

      {/* ================= MOBILE RIGHT SIDE FIRE & CAPTURE BUTTONS ================= */}
      {!cursedAnimal && !isDropped && (
        <div className="pointer-events-auto sm:hidden fixed right-3 bottom-24 flex flex-col items-center gap-2">
          {canCapture && (
            <button
              type="button"
              onClick={handleCaptureGirl}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-[#9C2FF1] to-[#6D28D9] text-white shadow-xl border-2 border-white flex flex-col items-center justify-center animate-bounce"
              aria-label="Capture Girl in Net"
            >
              <span className="text-base leading-none">🕸️</span>
              <span className="text-[8.5px] font-extrabold uppercase tracking-wider mt-0.5">
                Capture
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={handleFire}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-[#F97316] to-[#EF4444] text-white shadow-xl border-2 border-white flex flex-col items-center justify-center active:scale-90 transition-transform"
            aria-label="Fire Weapon"
          >
            <Flame className="w-5 h-5" />
            <span className="text-[9px] font-extrabold uppercase tracking-wider">Fire</span>
          </button>
        </div>
      )}

      {/* ================= THIRUVALLUVAR CURSE & REDEMPTION DIALOGUE ================= */}
      {cursedAnimal && curseDialogOpen && (
        <div className="pointer-events-auto fixed inset-x-4 top-20 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg z-[60] rounded-3xl border-2 border-[#F59E0B] bg-white p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-[#FEF3C7] text-[#92400E] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                திருவள்ளுவர் சாபம்!
              </span>
              <h3 className="mt-2 font-display text-lg font-extrabold text-[#0B0B0D]">
                நீ{' '}
                {cursedAnimal === 'snake'
                  ? 'பாம்பாக (Snake 🐍)'
                  : cursedAnimal === 'dog'
                  ? 'நாயாக (Dog 🐕)'
                  : cursedAnimal === 'bear'
                  ? 'கரடியாக (Bear 🐻)'
                  : cursedAnimal === 'elephant'
                  ? 'யானையாக (Elephant 🐘)'
                  : cursedAnimal === 'kangaroo'
                  ? 'கங்காருவாக (Kangaroo 🦘)'
                  : cursedAnimal === 'camel'
                  ? 'ஒட்டகமாக (Camel 🐪)'
                  : cursedAnimal === 'horse'
                  ? 'குதிரையாக (Horse 🐎)'
                  : 'பன்றியாக (Pig 🐖)'}{' '}
                மாறிவிட்டாய்!
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setCurseDialogOpen(false)}
              className="p-1.5 rounded-full bg-[#F7F7F9] text-[#0B0B0D]"
              aria-label="Close Dialogue"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!askedCurseHelp ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-[#352673] font-medium leading-relaxed">
                &ldquo;என்னைத் தாக்கவோ பிடிக்கவோ நினைத்தாயா? சாபம்! நீ இந்த அப்ளிகேஷனில் மிருகமாகவே சுற்றித் திரிவாய்!&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setAskedCurseHelp(true)}
                className="w-full rounded-2xl bg-[#9C2FF1] hover:bg-[#841EE0] text-white px-4 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-colors"
              >
                🙏 &ldquo;ஐயா! இந்த சாபத்திலிருந்து எப்படி வெளியே வருவது?&rdquo; (Ask Valluvar)
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-[#0B0B0D] font-medium leading-relaxed bg-[#F5EEFF] rounded-2xl p-3 border border-[#9C2FF1]/25">
                <strong>வள்ளுவர்:</strong> &ldquo;நீ எதற்காக இந்த அப்ளிகேஷனுக்குள் வந்தாய்? ஒரு{' '}
                <strong>App உருவாக்கவோ</strong>, <strong>Internship-க்கோ</strong>, அல்லது{' '}
                <strong>Course கற்கவோ</strong> வந்திருப்பாய் அல்லவா? முதலில் போய் அந்த வேலையைச் செய்து முடி (Form Submit செய்)! அதை முடித்ததும் உனக்கு{' '}
                <strong>சாப விமோசனம்</strong> கிடைக்கும்!&rdquo;
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurseDialogOpen(false);
                    navigate('/academy');
                  }}
                  className="rounded-xl bg-[#0B0B0D] text-white px-3 py-2 text-xs font-bold hover:opacity-90"
                >
                  🎓 Course (/academy)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurseDialogOpen(false);
                    navigate('/careers');
                  }}
                  className="rounded-xl bg-[#0B0B0D] text-white px-3 py-2 text-xs font-bold hover:opacity-90"
                >
                  💼 Internship (/careers)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurseDialogOpen(false);
                    navigate('/contact');
                  }}
                  className="rounded-xl bg-[#9C2FF1] text-white px-3 py-2 text-xs font-bold hover:bg-[#841EE0]"
                >
                  🚀 Build App (/contact)
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCurseDialogOpen(false)}
                className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] text-[#0B0B0D] px-3 py-2 text-xs font-bold"
              >
                மிருகமாகச் சுற்றிப் பார்க்க (Roam App)
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= BOTTOM GLOBAL HUD BAR ================= */}
      <div className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#E9E9EC] bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-2xl max-w-[96vw]">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9C2FF1] mr-1">
          {cursedAnimal
            ? `Cursed: ${cursedAnimal}`
            : pickedVehicle === 'car'
            ? 'Flying Tesla'
            : 'Heli Mode'}
        </span>

        {cursedAnimal && (
          <>
            <button
              type="button"
              onClick={() => setAutoHunt((h) => !h)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                autoHunt
                  ? 'bg-[#F59E0B] text-[#0B0B0D]'
                  : 'bg-[#F7F7F9] text-[#0B0B0D] border border-[#E9E9EC]'
              }`}
            >
              {autoHunt ? 'Hunting Food 🔍' : 'Search & Eat'}
            </button>
            <button
              type="button"
              onClick={handleAnimalVoice}
              className="rounded-full bg-[#9C2FF1] text-white px-3 py-1.5 text-[11px] font-bold"
            >
              Voice (V)
            </button>
            <button
              type="button"
              onClick={() => setCurseDialogOpen(true)}
              className="rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] px-3 py-1.5 text-[11px] font-bold"
            >
              சாப விமோசனம்?
            </button>
          </>
        )}

        {/* Desktop Arrows */}
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowleft');
          }}
          onPointerUp={() => keysRef.current.delete('arrowleft')}
          onPointerLeave={() => keysRef.current.delete('arrowleft')}
          className="hidden sm:inline-flex p-2 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowup');
          }}
          onPointerUp={() => keysRef.current.delete('arrowup')}
          onPointerLeave={() => keysRef.current.delete('arrowup')}
          className="hidden sm:inline-flex p-2 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Move Up"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowdown');
          }}
          onPointerUp={() => keysRef.current.delete('arrowdown')}
          onPointerLeave={() => keysRef.current.delete('arrowdown')}
          className="hidden sm:inline-flex p-2 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Move Down"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onPointerDown={() => {
            if (isDropped) boardVehicle();
            setAutoCruise(false);
            keysRef.current.add('arrowright');
          }}
          onPointerUp={() => keysRef.current.delete('arrowright')}
          onPointerLeave={() => keysRef.current.delete('arrowright')}
          className="hidden sm:inline-flex p-2 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D]"
          aria-label="Move Right"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        {/* Desktop Fire & Capture Buttons */}
        {!cursedAnimal && !isDropped && (
          <button
            type="button"
            onClick={handleFire}
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F97316] to-[#EF4444] hover:opacity-95 text-white px-3 py-1.5 text-[11px] font-bold shadow-sm"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fire (F)</span>
          </button>
        )}

        {canCapture && (
          <button
            type="button"
            onClick={handleCaptureGirl}
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] text-white px-3 py-1.5 text-[11px] font-bold shadow-md animate-bounce"
          >
            <span>🕸️ Capture (C)</span>
          </button>
        )}

        {!cursedAnimal && girlState.captured && (
          <button
            type="button"
            onClick={handleReleaseGirl}
            className="inline-flex items-center gap-1 rounded-full bg-[#F5EEFF] hover:bg-[#E9D5FF] text-[#352673] border border-[#9C2FF1]/40 px-3 py-1.5 text-[11px] font-bold"
          >
            <span>Release</span>
          </button>
        )}

        {!cursedAnimal && (isDropped ? (
          <button
            type="button"
            onClick={() => {
              if (droppedDocPos && droppedDocPos.pathname !== location.pathname) {
                setVehPos((p) => ({ ...p, x: 240, y: 220 }));
              }
              boardVehicle();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[#9C2FF1] text-white px-3 py-1.5 text-[11px] font-bold"
          >
            <Play className="w-3 h-3" />
            <span>{hideDroppedOnOtherPage ? 'Recall' : 'Board'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleDropHere}
            className="inline-flex items-center gap-1 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] border border-[#E9E9EC] text-[#0B0B0D] px-3 py-1.5 text-[11px] font-bold"
          >
            <MapPin className="w-3 h-3 text-[#9C2FF1]" />
            <span>Drop</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            if (isDropped) boardVehicle();
            setAutoCruise((c) => !c);
          }}
          className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
            autoCruise && !isDropped
              ? 'bg-[#9C2FF1] text-white'
              : 'bg-[#F7F7F9] text-[#0B0B0D] border border-[#E9E9EC]'
          }`}
        >
          {autoCruise && !isDropped ? 'Auto ON' : 'Manual'}
        </button>

        <button
          type="button"
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 rounded-full bg-[#F7F7F9] hover:bg-[#F5EEFF] text-[#0B0B0D]"
          aria-label={soundEnabled ? 'Mute Vehicle Sound' : 'Enable Vehicle Sound'}
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[#9C2FF1]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#6B6870]" />
          )}
        </button>

        <button
          type="button"
          onClick={exitVehicle}
          className="inline-flex items-center gap-1 rounded-full bg-[#0B0B0D] text-white px-3 py-1.5 text-[11px] font-bold"
        >
          <X className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      </div>
    </div>
  );
};
