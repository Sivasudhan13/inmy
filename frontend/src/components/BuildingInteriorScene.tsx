import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { CityBuilding } from '../data/cityData';

interface BuildingInteriorSceneProps {
  building: CityBuilding;
  playerName: string;
  onEarnCash: (amount: number, banner: string) => void;
  onSpeak: (text: string, pitch?: number) => void;
}

export const BuildingInteriorScene: React.FC<BuildingInteriorSceneProps> = ({
  building,
  playerName,
  onEarnCash,
  onSpeak,
}) => {
  const isCollege = building.category === 'mou' || building.category === 'academy';
  const isItOrStudio =
    building.category === 'it' ||
    building.category === 'hq' ||
    building.category === 'app' ||
    building.category === 'web';

  const mountRef = useRef<HTMLDivElement>(null);

  // 3D Room coordinates: X in [-12, +12], Z in [-10, +10]
  // Entrance door at (0, +8.5), Chetta at (-3.5, +5), Free Seat / Class Seat at (+5.5, -4)
  const [pos, setPos] = useState({ x: 0, z: 7.2, angle: -90, moving: false });
  const posRef = useRef(pos);
  posRef.current = pos;

  const [hasIdCard, setHasIdCard] = useState(isCollege);
  const [chettaMsg, setChettaMsg] = useState<string | null>(
    isCollege
      ? `Welcome ${playerName || 'Student'}! Wear your Campus ID Card & sit in Class!`
      : isItOrStudio
      ? `Vanakkam ${playerName || 'Dev'}! Free computer workstation #4 is ready!`
      : `Vanakkam ${playerName || 'Friend'}! Explore the interior!`
  );
  const [isSitting, setIsSitting] = useState(false);
  const [sessionProgress, setSessionProgress] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);
  const [neonLightsOn, setNeonLightsOn] = useState(true);

  const stateRef = useRef({ pos, hasIdCard, isSitting, neonLightsOn });
  stateRef.current = { pos, hasIdCard, isSitting, neonLightsOn };

  const keysRef = useRef<Set<string>>(new Set());
  const consoleTimersRef = useRef<Record<string, number>>({});

  const chettaPos = { x: -3.5, z: 4.8 };
  const seatPos = { x: 5.5, z: -3.8 };

  const nearChetta = Math.hypot(pos.x - chettaPos.x, pos.z - chettaPos.z) < 4.2;
  const nearSeat =
    (isCollege || isItOrStudio) &&
    Math.hypot(pos.x - seatPos.x, pos.z - seatPos.z) < 4.4;

  const startConsoleKey = useCallback((k: string) => {
    if (consoleTimersRef.current[k]) {
      window.clearTimeout(consoleTimersRef.current[k]);
      delete consoleTimersRef.current[k];
    }
    keysRef.current.add(k);
  }, []);

  const stopConsoleKey = useCallback((k: string) => {
    if (consoleTimersRef.current[k]) {
      window.clearTimeout(consoleTimersRef.current[k]);
    }
    consoleTimersRef.current[k] = window.setTimeout(() => {
      keysRef.current.delete(k);
      delete consoleTimersRef.current[k];
    }, 130);
  }, []);

  const handleTalkChetta = useCallback(() => {
    let msg = `Vanakkam ${playerName || 'Hero'}! Welcome to ${building.name}!`;
    if (isCollege) {
      setHasIdCard(true);
      msg = `Here is your ${building.name} ID Card! Walk up to the Classroom bench!`;
    } else if (isItOrStudio) {
      msg = `Chetta: Workstation #4 is free! Walk over, sit down & start coding!`;
    }
    setChettaMsg(msg);
    onSpeak(msg, 0.9);
  }, [building.name, isCollege, isItOrStudio, playerName, onSpeak]);

  const handleSitAndStart = useCallback(() => {
    if (isSitting || sessionActive) return;
    setPos({ x: seatPos.x, z: seatPos.z + 1.1, angle: -90, moving: false });
    setIsSitting(true);
    setSessionActive(true);
    setSessionProgress(0);
    if (isCollege) {
      onSpeak(`Class started! Today we are learning AI and Full Stack Architecture!`, 0.95);
    } else {
      onSpeak(`Sitting at free workstation! Coding feature now!`, 1.0);
    }
  }, [isSitting, sessionActive, isCollege, onSpeak]);

  useEffect(() => {
    if (!sessionActive) return;
    const iv = window.setInterval(() => {
      setSessionProgress((p) => {
        if (p >= 100) {
          window.clearInterval(iv);
          setSessionActive(false);
          if (isCollege) {
            onEarnCash(200, `🎓 CLASS ATTENDED AT ${building.name}! +$200`);
          } else {
            onEarnCash(300, `💻 WORK COMPLETED AT ${building.name}! +$300`);
          }
          return 100;
        }
        return p + 20;
      });
    }, 550);
    return () => window.clearInterval(iv);
  }, [sessionActive, isCollege, building.name, onEarnCash]);

  // 3D Interior Keyboard Controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        if (isSitting && !sessionActive) setIsSitting(false);
      }
      if (k === 't' && nearChetta) handleTalkChetta();
      if (k === ' ' && nearSeat) {
        e.preventDefault();
        handleSitAndStart();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const clearAll = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', clearAll);
    window.addEventListener('pointercancel', clearAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', clearAll);
      window.removeEventListener('pointercancel', clearAll);
    };
  }, [isSitting, sessionActive, nearChetta, nearSeat, handleTalkChetta, handleSitAndStart]);

  // 60fps 3D Interior Walking Physics
  useEffect(() => {
    let raf = 0;
    const step = () => {
      if (!sessionActive) {
        const keys = keysRef.current;
        const p = posRef.current;
        let turn = 0;
        if (keys.has('arrowleft') || keys.has('a')) turn -= 3.2;
        if (keys.has('arrowright') || keys.has('d')) turn += 3.2;
        let fwd = 0;
        if (keys.has('arrowup') || keys.has('w')) fwd += 0.16;
        if (keys.has('arrowdown') || keys.has('s')) fwd -= 0.12;

        if (fwd !== 0 || turn !== 0) {
          setIsSitting(false);
          const nextAngle = p.angle + turn;
          const rad = (nextAngle * Math.PI) / 180;
          const nx = Math.max(-10.5, Math.min(10.5, p.x + Math.cos(rad) * fwd));
          const nz = Math.max(-8.2, Math.min(8.5, p.z + Math.sin(rad) * fwd));
          setPos({ x: nx, z: nz, angle: nextAngle, moving: fwd !== 0 });
        } else if (p.moving) {
          setPos((prev) => ({ ...prev, moving: false }));
        }
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [sessionActive]);

  // Three.js 3D Architectural Interior Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E2E8F0');

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Interior Warm Architectural Lighting
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#94A3B8', 0.95));
    const ceilLight = new THREE.DirectionalLight('#FFFBEB', 1.15);
    ceilLight.position.set(4, 14, 6);
    ceilLight.castShadow = true;
    scene.add(ceilLight);

    // Polished Marble / Tile Floor + Vibrant Accent Carpet Runner
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 20),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25, metalness: 0.1 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 16.5),
      new THREE.MeshStandardMaterial({ color: building.accent, roughness: 0.85 })
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.02, 0.5);
    scene.add(carpet);

    const grid = new THREE.GridHelper(24, 16, '#CBD5E1', '#E2E8F0');
    grid.position.y = 0.015;
    scene.add(grid);

    // Colorful Indoor Potted Plants in Corners & Near Windows
    const potMat = new THREE.MeshStandardMaterial({ color: building.accent });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#16A34A', roughness: 0.7 });
    [
      [-10.2, -8.2],
      [10.2, -8.2],
      [-10.2, 8.2],
      [10.2, 8.2],
    ].forEach(([px, pz]) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.7, 10), potMat);
      pot.position.set(px, 0.35, pz);
      scene.add(pot);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85), leafMat);
      bush.position.set(px, 1.15, pz);
      scene.add(bush);
    });

    // Colorful Wall Art Posters + Coffee / Refreshment Machine + Server Rack
    const posterColors = ['#EC4899', '#F59E0B', '#10B981', '#3B82F6'];
    [-7.5, 7.5].forEach((px, idx) => {
      const poster = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.8, 0.12),
        new THREE.MeshStandardMaterial({
          color: posterColors[idx % posterColors.length],
          emissive: posterColors[idx % posterColors.length],
          emissiveIntensity: 0.25,
        })
      );
      poster.position.set(px, 3.2, -9.75);
      scene.add(poster);
    });

    // Coffee / Refreshment Station (Right Wall)
    const coffeeMachine = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.2, 1.1),
      new THREE.MeshStandardMaterial({ color: '#0B0B0D', metalness: 0.4 })
    );
    coffeeMachine.position.set(10.6, 1.1, 4.5);
    scene.add(coffeeMachine);
    const coffeeGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.5, 0.1),
      new THREE.MeshBasicMaterial({ color: '#F59E0B' })
    );
    coffeeGlow.position.set(9.88, 1.35, 4.5);
    scene.add(coffeeGlow);

    // Colorful Server / Bookshelf Rack (Left Wall)
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 3.2, 2.6),
      new THREE.MeshStandardMaterial({ color: '#1E293B' })
    );
    rack.position.set(-10.8, 1.6, -1.5);
    scene.add(rack);

    // 4 Architectural Interior Walls + Ceiling + Glass Windows
    const wallMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.6 });
    const addWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      scene.add(m);
    };
    addWall(24, 6.5, 0.4, 0, 3.25, -10); // Back Wall
    addWall(0.4, 6.5, 20, -12, 3.25, 0); // Left Wall
    addWall(0.4, 6.5, 20, 12, 3.25, 0);  // Right Wall
    addWall(24, 6.5, 0.4, 0, 3.25, 10);  // Entrance Wall

    // Glass Windows on Left & Right Walls
    const winMat = new THREE.MeshStandardMaterial({
      color: '#BAE6FD',
      emissive: '#38BDF8',
      emissiveIntensity: 0.22,
      roughness: 0.1,
    });
    [-4, 2].forEach((wz) => {
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 4.2), winMat);
      wL.position.set(-11.75, 3.2, wz);
      scene.add(wL);
      const wR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 4.2), winMat);
      wR.position.set(11.75, 3.2, wz);
      scene.add(wR);
    });

    // Overhead Glowing Ceiling Light Panels + Neon Accent Light
    const neonLight = new THREE.PointLight(building.accent, 1.6, 26);
    neonLight.position.set(0, 5.2, 0);
    scene.add(neonLight);

    [-4, 3].forEach((lz) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.15, 1.4),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
      );
      panel.position.set(0, 6.3, lz);
      scene.add(panel);
    });

    // Front Whiteboard / Smart Display on Back Wall
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 2.8, 0.2),
      new THREE.MeshStandardMaterial({ color: '#0B0B0D', emissive: building.accent, emissiveIntensity: 0.25 })
    );
    board.position.set(0, 3.1, -9.7);
    scene.add(board);

    // Reception Desk + Potted Plants + Chetta ("சேட்ட")
    const recDesk = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.15, 1.2),
      new THREE.MeshStandardMaterial({ color: '#78350F' })
    );
    recDesk.position.set(chettaPos.x, 0.58, chettaPos.z - 1.1);
    scene.add(recDesk);

    const buildPerson = (shirt: string, hasBadge = false) => {
      const g = new THREE.Group();
      const skinMat = new THREE.MeshStandardMaterial({ color: '#FDE6D8' });
      const darkMat = new THREE.MeshStandardMaterial({ color: '#1E293B' });

      // Clear 3D Face
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), skinMat);
      head.position.y = 2.08;
      g.add(head);

      const whiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
      const eyeMat = new THREE.MeshBasicMaterial({ color: '#0B0B0D' });
      [-0.13, 0.13].forEach((ex) => {
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), whiteMat);
        sc.position.set(ex, 2.12, 0.34);
        g.add(sc);
        const pu = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
        pu.position.set(ex, 2.12, 0.38);
        g.add(pu);
      });
      const smile = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.04, 0.05),
        new THREE.MeshBasicMaterial({ color: '#B91C1C' })
      );
      smile.position.set(0, 1.94, 0.36);
      g.add(smile);

      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.39, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        darkMat
      );
      hairCap.position.y = 2.12;
      g.add(hairCap);

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.95, 0.42),
        new THREE.MeshStandardMaterial({ color: shirt })
      );
      body.position.y = 1.25;
      g.add(body);

      const makeLimb = (x: number, y: number, w: number, h: number, mat: THREE.Material) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
        m.position.y = -h / 2;
        pivot.add(m);
        g.add(pivot);
        return pivot;
      };
      const leftArm = makeLimb(-0.5, 1.65, 0.2, 0.78, skinMat);
      const rightArm = makeLimb(0.5, 1.65, 0.2, 0.78, skinMat);
      const leftLeg = makeLimb(-0.2, 0.82, 0.24, 0.82, darkMat);
      const rightLeg = makeLimb(0.2, 0.82, 0.24, 0.82, darkMat);

      if (hasBadge) {
        const badge = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.34, 0.08),
          new THREE.MeshBasicMaterial({ color: '#9C2FF1' })
        );
        badge.position.set(0, 1.35, 0.25);
        g.add(badge);
      }
      return { g, leftArm, rightArm, leftLeg, rightLeg };
    };

    const chettaRig = buildPerson('#F59E0B');
    chettaRig.g.position.set(chettaPos.x, 0, chettaPos.z);
    scene.add(chettaRig.g);

    // Realistic Widescreen Computer Workstations + Keyboards + Mice + RGB CPU Towers
    const typingWorkers: Array<ReturnType<typeof buildPerson>> = [];
    const addWorkstation = (wx: number, wz: number, occupied: boolean, highlight = false) => {
      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.16, 1.5),
        new THREE.MeshStandardMaterial({ color: highlight ? '#9C2FF1' : '#E2E8F0' })
      );
      desk.position.set(wx, 1.0, wz);
      scene.add(desk);

      // Monitor Stand + Widescreen Display
      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.45, 0.18),
        new THREE.MeshStandardMaterial({ color: '#334155' })
      );
      stand.position.set(wx, 1.25, wz - 0.35);
      scene.add(stand);

      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.82, 0.08),
        new THREE.MeshStandardMaterial({
          color: '#0B0B0D',
          emissive: highlight ? '#FBBF24' : '#38BDF8',
          emissiveIntensity: 0.55,
        })
      );
      monitor.position.set(wx, 1.62, wz - 0.35);
      scene.add(monitor);

      // Mechanical Keyboard + Mouse
      const kb = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.34),
        new THREE.MeshStandardMaterial({ color: '#1E293B' })
      );
      kb.position.set(wx - 0.15, 1.11, wz + 0.18);
      scene.add(kb);

      const mouse = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.06, 0.24),
        new THREE.MeshStandardMaterial({ color: '#9C2FF1' })
      );
      mouse.position.set(wx + 0.55, 1.11, wz + 0.18);
      scene.add(mouse);

      // RGB CPU Tower on Right of Desk
      const cpu = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.78, 0.72),
        new THREE.MeshStandardMaterial({ color: '#0B0B0D', emissive: '#9C2FF1', emissiveIntensity: 0.35 })
      );
      cpu.position.set(wx + 1.12, 1.46, wz - 0.1);
      scene.add(cpu);

      const chair = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.6, 0.9),
        new THREE.MeshStandardMaterial({ color: highlight ? '#F59E0B' : '#334155' })
      );
      chair.position.set(wx, 0.45, wz + 1.05);
      scene.add(chair);

      if (occupied) {
        const worker = buildPerson('#9C2FF1');
        worker.g.position.set(wx, 0.25, wz + 1.05);
        worker.g.rotation.y = Math.PI;
        scene.add(worker.g);
        typingWorkers.push(worker);
      }
    };

    addWorkstation(-5.5, -4.2, true);
    addWorkstation(0, -4.2, true);
    addWorkstation(-5.5, 0.4, true);
    // Your Free Seat / Class Seat!
    addWorkstation(seatPos.x, seatPos.z, false, true);

    // Player 3D Avatar inside the Room
    const playerRig = buildPerson('#FBBF24', isCollege);
    scene.add(playerRig.g);

    let camX = 0;
    let camZ = 10;
    let raf = 0;
    let t = 0;

    const renderLoop = () => {
      t += 0.08;
      const s = stateRef.current;
      neonLight.intensity = s.neonLightsOn ? 1.8 : 0.25;
      const rad = (s.pos.angle * Math.PI) / 180;

      playerRig.g.position.set(s.pos.x, s.isSitting ? 0.28 : 0, s.pos.z);
      playerRig.g.rotation.y = -rad + Math.PI / 2;
      if (s.pos.moving && !s.isSitting) {
        const sw = Math.sin(t * 2.4) * 0.6;
        playerRig.leftLeg.rotation.x = sw;
        playerRig.rightLeg.rotation.x = -sw;
        playerRig.leftArm.rotation.x = -sw * 0.7;
        playerRig.rightArm.rotation.x = sw * 0.7;
      } else {
        playerRig.leftLeg.rotation.x = s.isSitting ? -1.1 : 0;
        playerRig.rightLeg.rotation.x = s.isSitting ? -1.1 : 0;
        playerRig.leftArm.rotation.x = s.isSitting ? -0.7 + Math.sin(t * 5) * 0.15 : 0;
        playerRig.rightArm.rotation.x = s.isSitting ? -0.7 + Math.cos(t * 5) * 0.15 : 0;
      }

      // Animate seated workers typing on keyboards!
      typingWorkers.forEach((wk, i) => {
        wk.leftLeg.rotation.x = -1.1;
        wk.rightLeg.rotation.x = -1.1;
        wk.leftArm.rotation.x = -0.75 + Math.sin(t * 4.5 + i) * 0.16;
        wk.rightArm.rotation.x = -0.75 + Math.cos(t * 4.5 + i) * 0.16;
      });

      // 3D GTA Interior Chase Camera
      const targetCamX = Math.max(-10.8, Math.min(10.8, s.pos.x - Math.cos(rad) * 5.2));
      const targetCamZ = Math.max(-8.8, Math.min(9.0, s.pos.z - Math.sin(rad) * 5.2));
      camX += (targetCamX - camX) * 0.14;
      camZ += (targetCamZ - camZ) * 0.14;
      camera.position.set(camX, 3.6, camZ);
      camera.lookAt(s.pos.x + Math.cos(rad) * 4, 1.5, s.pos.z + Math.sin(rad) * 4);

      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(renderLoop);
    };
    raf = window.requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [building.accent, isCollege]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0F172A] select-none">
      {/* True 3D Three.js Full-Screen Interior Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Floating Interior Status & Quick Options */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#E9E9EC] px-3 py-1.5 shadow-lg">
          <span className="text-[11px] font-extrabold text-[#352673] uppercase tracking-wider">
            🎮 3D INMY Interior
          </span>
          {hasIdCard && (
            <span className="rounded-full bg-[#9C2FF1] text-white px-2.5 py-0.5 text-[10px] font-bold">
              🪪 Campus ID Card
            </span>
          )}
          <button
            type="button"
            onClick={() => setNeonLightsOn((n) => !n)}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition-colors ${
              neonLightsOn ? 'bg-[#FBBF24] text-[#0B0B0D]' : 'bg-[#E2E8F0] text-[#475569]'
            }`}
          >
            💡 {neonLightsOn ? 'Neon ON' : 'Neon Dim'}
          </button>
          <button
            type="button"
            onClick={() => {
              onSpeak('Refreshing hot coffee!', 1.05);
              onEarnCash(15, '☕ FRESH COFFEE BREAK! +$15');
            }}
            className="rounded-full bg-[#78350F] text-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-extrabold"
          >
            ☕ Coffee
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {nearChetta && (
            <button
              type="button"
              onClick={handleTalkChetta}
              className="rounded-full bg-[#F59E0B] text-[#0B0B0D] px-3.5 py-1.5 text-xs font-extrabold shadow-xl animate-bounce"
            >
              🗣️ Talk to Chetta (T)
            </button>
          )}
          {nearSeat && !sessionActive && (
            <button
              type="button"
              onClick={handleSitAndStart}
              className="rounded-full bg-[#9C2FF1] text-white px-3.5 py-1.5 text-xs font-extrabold shadow-xl animate-bounce"
            >
              {isCollege ? '🪑 Sit & Attend Class (Space)' : '💺 Sit in Free Seat & Work (Space)'}
            </button>
          )}
          {isSitting && !sessionActive && (
            <button
              type="button"
              onClick={() => setIsSitting(false)}
              className="rounded-full bg-[#0B0B0D] text-white px-3 py-1.5 text-xs font-bold shadow"
            >
              Stand Up
            </button>
          )}
        </div>
      </div>

      {/* Chetta Speech Bubble */}
      {chettaMsg && (
        <div className="absolute top-16 left-3 z-20 max-w-xs rounded-2xl bg-[#FEF3C7]/95 border-2 border-[#F59E0B] px-3.5 py-2 text-xs font-bold text-[#92400E] shadow-xl pointer-events-none">
          <strong>Chetta:</strong> {chettaMsg}
        </div>
      )}

      {/* Coding / Class Progress Overlay */}
      {sessionActive && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 w-80 max-w-[90vw] rounded-2xl bg-white/95 backdrop-blur-md border-2 border-[#9C2FF1] p-3 shadow-2xl">
          <div className="flex justify-between text-xs font-extrabold text-[#352673] mb-1.5">
            <span>
              {isCollege ? '🎓 Attending Class (ID Card Verified)...' : '⌨️ Typing Code at Free Seat...'}
            </span>
            <span>{sessionProgress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#F5EEFF] overflow-hidden">
            <div
              style={{ width: `${sessionProgress}%` }}
              className="h-full bg-[#9C2FF1] transition-all duration-300"
            />
          </div>
        </div>
      )}

      {/* Bottom-Left Reliable Tap + Hold 3D Interior Console */}
      <div className="absolute left-3 bottom-4 z-20 grid grid-cols-3 gap-1 rounded-2xl border border-[#E9E9EC] bg-white/95 backdrop-blur-md p-1.5 shadow-xl touch-none select-none">
        <div />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            startConsoleKey('arrowup');
          }}
          onPointerUp={() => stopConsoleKey('arrowup')}
          onPointerCancel={() => stopConsoleKey('arrowup')}
          className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white touch-none"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            startConsoleKey('arrowleft');
          }}
          onPointerUp={() => stopConsoleKey('arrowleft')}
          onPointerCancel={() => stopConsoleKey('arrowleft')}
          className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white touch-none"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="w-9 h-9 rounded-xl bg-[#F5EEFF] flex items-center justify-center text-[8.5px] font-extrabold text-[#9C2FF1]">
          ROOM
        </div>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            startConsoleKey('arrowright');
          }}
          onPointerUp={() => stopConsoleKey('arrowright')}
          onPointerCancel={() => stopConsoleKey('arrowright')}
          className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white touch-none"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
        <div />
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            startConsoleKey('arrowdown');
          }}
          onPointerUp={() => stopConsoleKey('arrowdown')}
          onPointerCancel={() => stopConsoleKey('arrowdown')}
          className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white touch-none"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
        <div />
      </div>
    </div>
  );
};
