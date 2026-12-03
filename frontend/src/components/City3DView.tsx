import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CITY_BUILDINGS,
  CITY_WORLD,
  CityCitizen,
  CityVehicleType,
  PlayerCostume,
} from '../data/cityData';

interface City3DViewProps {
  player: {
    x: number;
    y: number;
    angle: number;
    vehicle: CityVehicleType;
    moving: boolean;
  };
  playerCostume?: PlayerCostume;
  parkedVehicles: Array<{ type: string; x: number; y: number }>;
  citizens: CityCitizen[];
  policeCars: Array<{ id: string; x: number; y: number; angle: number }>;
  wantedStars: number;
  shots: Array<{ id: number; x: number; y: number }>;
  cashDrops: Array<{ id: number; x: number; y: number }>;
  isSittingAtMeeting?: boolean;
  throwingMango?: boolean;
}

const SCALE = 0.1;

function to3D(x: number, y: number): [number, number] {
  return [(x - CITY_WORLD.width / 2) * SCALE, (y - CITY_WORLD.height / 2) * SCALE];
}

function makeSignTexture(text: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

interface HumanRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

function buildHumanRig(
  shirtColor: string,
  variant: 'boy' | 'girl' | 'paatti' | 'gangster' | 'appuser',
  costume: 'veshti' | 'saree' | 'tshirt' | 'pantshirt' = 'pantshirt'
): HumanRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#FDE6D8' });
  const clothMat = new THREE.MeshStandardMaterial({ color: shirtColor });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1E293B' });

  // Head + Clear 3D Face on +Z
  const headGroup = new THREE.Group();
  headGroup.position.y = variant === 'paatti' ? 2.2 : 2.38;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 14), skinMat);
  headGroup.add(head);

  // Eyes (White Sclera + Dark Pupils)
  const whiteMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0B0B0D' });
  [-0.15, 0.15].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), whiteMat);
    sclera.position.set(ex, 0.06, 0.39);
    headGroup.add(sclera);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    pupil.position.set(ex, 0.06, 0.44);
    headGroup.add(pupil);
  });

  // Smile / Nose
  const smile = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.05, 0.06),
    new THREE.MeshBasicMaterial({ color: '#B91C1C' })
  );
  smile.position.set(0, -0.14, 0.42);
  headGroup.add(smile);

  if (variant === 'paatti') {
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#E5E7EB' })
    );
    bun.position.set(0, 0.22, -0.34);
    headGroup.add(bun);
  } else if (variant === 'girl') {
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.36), darkMat);
    hair.position.set(0, -0.1, -0.26);
    headGroup.add(hair);
  } else if (variant === 'gangster') {
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.24), eyeMat);
    shades.position.set(0, 0.06, 0.38);
    headGroup.add(shades);
  } else {
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), darkMat);
    hairCap.position.y = 0.05;
    headGroup.add(hairCap);
  }
  group.add(headGroup);

  // Torso (Saree Pallu or Shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.02, 0.48), clothMat);
  torso.position.y = 1.44;
  torso.rotation.x = variant === 'paatti' ? 0.2 : 0;
  torso.castShadow = true;
  group.add(torso);

  if (costume === 'saree' || variant === 'girl' || variant === 'paatti') {
    const pallu = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.06, 0.08),
      new THREE.MeshStandardMaterial({ color: '#F59E0B' })
    );
    pallu.position.set(0, 1.44, 0.23);
    pallu.rotation.z = 0.45;
    group.add(pallu);
  }

  // Articulated Arms (Pivot at shoulder y = 1.85) + Wristwatch on T-Shirt/Pant-Shirt
  const makeArm = (ax: number, withWatch = false) => {
    const pivot = new THREE.Group();
    pivot.position.set(ax, 1.85, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.22), skinMat);
    arm.position.y = -0.38;
    pivot.add(arm);
    if (withWatch) {
      const watch = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.1, 0.26),
        new THREE.MeshStandardMaterial({ color: '#F59E0B', metalness: 0.6 })
      );
      watch.position.y = -0.68;
      pivot.add(watch);
    }
    group.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-0.56, costume === 'tshirt' || costume === 'pantshirt');
  const rightArm = makeArm(0.56);

  if (variant === 'paatti') {
    const cane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.45, 6),
      new THREE.MeshStandardMaterial({ color: '#78350F' })
    );
    cane.position.set(0, -0.85, 0.35);
    rightArm.add(cane);
  }

  // Articulated Legs (Veshti with Gold Border / Saree Skirt / Pants)
  const veshtiMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF' });
  const makeLeg = (lx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.92, 0);
    const isVeshti = costume === 'veshti';
    const isSaree = costume === 'saree' || variant === 'girl' || variant === 'paatti';
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(isVeshti || isSaree ? 0.36 : 0.28, 0.92, 0.32),
      isVeshti ? veshtiMat : isSaree ? clothMat : darkMat
    );
    leg.position.y = -0.46;
    pivot.add(leg);
    if (isVeshti || isSaree) {
      const border = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.1, 0.34),
        new THREE.MeshStandardMaterial({ color: '#F59E0B' })
      );
      border.position.y = -0.85;
      pivot.add(border);
    }
    group.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

function buildCarMesh(bodyColor: string, isPolice = false): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.9, 4.9),
    new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.25, metalness: 0.35 })
  );
  body.position.y = 0.7;
  body.castShadow = true;
  g.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.85, 2.5),
    new THREE.MeshStandardMaterial({
      color: isPolice ? '#FFFFFF' : '#1E293B',
      roughness: 0.15,
      metalness: 0.5,
    })
  );
  cabin.position.set(0, 1.45, -0.2);
  g.add(cabin);

  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0B0B0D', roughness: 0.9 });
  [
    [-1.25, 0.42, 1.45],
    [1.25, 0.42, 1.45],
    [-1.25, 0.42, -1.45],
    [1.25, 0.42, -1.45],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    g.add(w);
  });

  const headMat = new THREE.MeshBasicMaterial({ color: '#FEF08A' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#EF4444' });
  [-0.8, 0.8].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.12), headMat);
    hl.position.set(lx, 0.72, 2.48);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.12), tailMat);
    tl.position.set(lx, 0.72, -2.48);
    g.add(tl);
  });

  if (isPolice) {
    const siren = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.28, 0.45),
      new THREE.MeshBasicMaterial({ color: '#EF4444' })
    );
    siren.position.set(0, 2.02, -0.2);
    g.add(siren);
  }
  return g;
}

function buildBikeMesh(color = '#9C2FF1'): THREE.Group {
  const g = new THREE.Group();
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0B0B0D' });
  [1.15, -1.15].forEach((wz) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.22, 12), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.48, wz);
    g.add(w);
  });
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.55, 2.2),
    new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.3 })
  );
  frame.position.set(0, 0.85, 0);
  g.add(frame);
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.12, 0.16),
    new THREE.MeshStandardMaterial({ color: '#CBD5E1' })
  );
  handle.position.set(0, 1.32, 0.85);
  g.add(handle);
  return g;
}

function buildHelicopterMesh(): { group: THREE.Group; mainRotor: THREE.Mesh; tailRotor: THREE.Mesh } {
  const group = new THREE.Group();
  const fuse = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.7, 4.8),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 })
  );
  fuse.position.y = 1.5;
  fuse.castShadow = true;
  group.add(fuse);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.1, 1.8),
    new THREE.MeshStandardMaterial({ color: '#93C5FD', roughness: 0.15, metalness: 0.4 })
  );
  glass.position.set(0, 1.55, 1.9);
  group.add(glass);

  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.65, 3.8),
    new THREE.MeshStandardMaterial({ color: '#9C2FF1' })
  );
  tail.position.set(0, 1.75, -3.9);
  group.add(tail);

  [-1.05, 1.05].forEach((sx) => {
    const skid = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, 4.2),
      new THREE.MeshStandardMaterial({ color: '#0B0B0D' })
    );
    skid.position.set(sx, 0.2, 0);
    group.add(skid);
  });

  const mainRotor = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 0.42),
    new THREE.MeshStandardMaterial({ color: '#0B0B0D' })
  );
  mainRotor.position.set(0, 2.65, 0);
  group.add(mainRotor);

  const tailRotor = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 1.9, 0.25),
    new THREE.MeshStandardMaterial({ color: '#F59E0B' })
  );
  tailRotor.position.set(0.4, 1.9, -5.6);
  group.add(tailRotor);

  return { group, mainRotor, tailRotor };
}

function buildAutoMesh(): THREE.Group {
  const g = new THREE.Group();
  // Classic Tamil Nadu Yellow & Black Auto-Rickshaw
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.95, 2.7),
    new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 })
  );
  body.position.set(0, 0.72, 0);
  g.add(body);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.85, 2.2),
    new THREE.MeshStandardMaterial({ color: '#0B0B0D', roughness: 0.75 })
  );
  canopy.position.set(0, 1.55, -0.15);
  g.add(canopy);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.55, 0.12),
    new THREE.MeshStandardMaterial({ color: '#BAE6FD', roughness: 0.1, metalness: 0.4 })
  );
  windshield.position.set(0, 1.45, 0.98);
  g.add(windshield);

  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#FEF08A' })
  );
  headlight.position.set(0, 0.75, 1.38);
  g.add(headlight);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827' });
  [
    [0, 0.32, 1.1],
    [-0.85, 0.32, -0.85],
    [0.85, 0.32, -0.85],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    g.add(w);
  });
  return g;
}

function buildTNBusMesh(): THREE.Group {
  const g = new THREE.Group();
  // Iconic TNSTC Red & White Town Bus
  const lower = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.6, 8.6),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.4 })
  );
  lower.position.set(0, 1.15, 0);
  g.add(lower);

  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(3.15, 1.4, 8.5),
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.35 })
  );
  upper.position.set(0, 2.55, 0);
  g.add(upper);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.22, 8.6),
    new THREE.MeshStandardMaterial({ color: '#DC2626' })
  );
  roof.position.set(0, 3.35, 0);
  g.add(roof);

  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 1.0, 0.15),
    new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.1 })
  );
  frontGlass.position.set(0, 2.5, 4.3);
  g.add(frontGlass);

  const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.35, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0B0B0D' });
  [
    [-1.55, 0.55, 2.6],
    [1.55, 0.55, 2.6],
    [-1.55, 0.55, -2.6],
    [1.55, 0.55, -2.6],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    g.add(w);
  });
  return g;
}

function buildBoatMesh(): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.95, 5.8),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 })
  );
  hull.position.y = 0.5;
  g.add(hull);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.9, 2.2),
    new THREE.MeshStandardMaterial({ color: '#9C2FF1' })
  );
  cabin.position.set(0, 1.25, -0.3);
  g.add(cabin);
  return g;
}

function buildCargoShipMesh(hullColor: string): THREE.Group {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.6, 22),
    new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.5 })
  );
  hull.position.y = 1.1;
  g.add(hull);

  // Bridge Tower + Smokestack
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 4.2, 4.5),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF' })
  );
  bridge.position.set(0, 4.2, -7.2);
  g.add(bridge);
  const stack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.85, 2.6, 10),
    new THREE.MeshStandardMaterial({ color: '#EF4444' })
  );
  stack.position.set(0, 7.2, -7.8);
  g.add(stack);

  // Colorful Shipping Containers on Deck
  const cColors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#9C2FF1'];
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col += 2) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.1, 4.2),
        new THREE.MeshStandardMaterial({
          color: cColors[(Math.abs(row + col) + 2) % cColors.length],
        })
      );
      box.position.set(col * 1.45, 3.4, row * 4.8 + 2.2);
      g.add(box);
    }
  }
  return g;
}

export const City3DView: React.FC<City3DViewProps> = ({
  player,
  playerCostume = 'veshti',
  parkedVehicles,
  citizens,
  policeCars,
  wantedStars,
  shots,
  cashDrops,
  isSittingAtMeeting = false,
  throwingMango = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    player,
    playerCostume,
    parkedVehicles,
    citizens,
    policeCars,
    wantedStars,
    shots,
    cashDrops,
    isSittingAtMeeting,
    throwingMango,
  });
  stateRef.current = {
    player,
    playerCostume,
    parkedVehicles,
    citizens,
    policeCars,
    wantedStars,
    shots,
    cashDrops,
    isSittingAtMeeting,
    throwingMango,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#CBE7FF');
    scene.fog = new THREE.Fog('#CBE7FF', 85, 240);

    const camera = new THREE.PerspectiveCamera(
      58,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      400
    );

    const isMobile = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isMobile;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#FFFFFF', '#64748B', 0.95));
    const sun = new THREE.DirectionalLight('#FFF7ED', 1.3);
    sun.position.set(60, 115, 45);
    sun.castShadow = true;
    scene.add(sun);

    // 1. Land, Beach & Ocean
    const landW = CITY_WORLD.seaX * SCALE;
    const worldH = CITY_WORLD.height * SCALE;
    const land = new THREE.Mesh(
      new THREE.PlaneGeometry(landW, worldH),
      new THREE.MeshStandardMaterial({ color: '#DDE5D7', roughness: 0.9 })
    );
    land.rotation.x = -Math.PI / 2;
    land.position.set((-CITY_WORLD.width / 2) * SCALE + landW / 2, 0, 0);
    land.receiveShadow = true;
    scene.add(land);

    const [seaEdgeX] = to3D(CITY_WORLD.seaX, 0);
    const beach = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, worldH),
      new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.95 })
    );
    beach.rotation.x = -Math.PI / 2;
    beach.position.set(seaEdgeX - 2.2, 0.02, 0);
    scene.add(beach);

    const seaW = (CITY_WORLD.width - CITY_WORLD.seaX) * SCALE + 60;
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(seaW, worldH + 40),
      new THREE.MeshStandardMaterial({ color: '#0284C7', roughness: 0.2, metalness: 0.18 })
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(seaEdgeX + seaW / 2 - 1, -0.15, 0);
    scene.add(sea);

    // 2. Roads
    const roadMat = new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.85 });
    const addRoad = (x: number, y: number, w: number, h: number) => {
      const [rx, rz] = to3D(x + w / 2, y + h / 2);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w * SCALE, 0.14, h * SCALE), roadMat);
      mesh.position.set(rx, 0.05, rz);
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    addRoad(80, 610, 1475, 86);
    addRoad(120, 365, 1380, 52);
    addRoad(585, 120, 64, 1060);
    addRoad(1020, 120, 64, 1060);
    addRoad(1435, 120, 64, 1060);

    // 3. Walkable Port Pier + Coastal Port Logistics Yard (Containers & Crane)
    const [pierX, pierZ] = to3D(CITY_WORLD.seaX + 55, 604);
    const pierDeck = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.45, 9.8),
      new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.8 })
    );
    pierDeck.position.set(pierX, 0.28, pierZ);
    scene.add(pierDeck);

    // Port Logistics Yard (x: 1520, y: 450..540)
    const [logX, logZ] = to3D(1535, 495);
    const containerColors = ['#EF4444', '#3B82F6', '#F59E0B', '#9C2FF1'];
    containerColors.forEach((col, i) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.0, 4.8),
        new THREE.MeshStandardMaterial({ color: col })
      );
      box.position.set(logX + (i % 2) * 3.1, 1.0 + Math.floor(i / 2) * 2.0, logZ);
      scene.add(box);
    });
    // Tall Port Cargo Crane
    const craneMast = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 13, 0.9),
      new THREE.MeshStandardMaterial({ color: '#F59E0B' })
    );
    craneMast.position.set(logX + 4.2, 6.5, logZ - 4);
    scene.add(craneMast);
    const craneArm = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.8, 0.9),
      new THREE.MeshStandardMaterial({ color: '#F59E0B' })
    );
    craneArm.position.set(logX + 7, 12.6, logZ - 4);
    scene.add(craneArm);

    // 4. Large Sailing Ships in the Ocean ("கடல்ல பெரிய பெரிய ஷிப்ஸ்")
    const shipA = buildCargoShipMesh('#1E293B');
    const shipB = buildCargoShipMesh('#B91C1C');
    const [shipAX, shipAZ] = to3D(1960, 450);
    const [shipBX, shipBZ] = to3D(2060, 950);
    shipA.position.set(shipAX, 0, shipAZ);
    shipB.position.set(shipBX, 0, shipBZ);
    shipB.rotation.y = Math.PI;
    scene.add(shipA, shipB);

    // 5. Trees & Plants
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350F' });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#16A34A', roughness: 0.8 });
    const addTree = (wx: number, wy: number, isPalm = false) => {
      const [tx, tz] = to3D(wx, wy);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.38, isPalm ? 5.5 : 3.2, 7),
        trunkMat
      );
      trunk.position.set(tx, isPalm ? 2.75 : 1.6, tz);
      scene.add(trunk);
      const canopy = new THREE.Mesh(
        isPalm ? new THREE.ConeGeometry(2.6, 1.8, 7) : new THREE.DodecahedronGeometry(2.1),
        leafMat
      );
      canopy.position.set(tx, isPalm ? 5.6 : 3.9, tz);
      scene.add(canopy);
    };
    [
      [1520, 220, true],
      [1520, 340, true],
      [1520, 740, true],
      [1520, 920, true],
      [1520, 1080, true],
      [530, 200, false],
      [980, 760, false],
      [1130, 890, false],
    ].forEach(([tx, ty, palm]) => addTree(tx as number, ty as number, Boolean(palm)));

    // 6. Distinct Multi-Color & Multi-Architecture Buildings + Tall Billboard Poles
    CITY_BUILDINGS.forEach((b) => {
      const bw = b.w * SCALE;
      const bd = b.h * SCALE;
      const bh =
        b.archStyle === 'stall'
          ? 8.5
          : b.archStyle === 'tower'
          ? 21
          : b.archStyle === 'dome'
          ? 17
          : 15;
      const [bx, bz] = to3D(b.x + b.w / 2, b.y + b.h / 2);

      if (b.coastal) {
        const island = new THREE.Mesh(
          new THREE.CylinderGeometry(bw * 0.78, bw * 0.85, 0.5, 16),
          new THREE.MeshStandardMaterial({ color: '#FEF3C7' })
        );
        island.position.set(bx, 0.1, bz);
        scene.add(island);
      }

      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.42 })
      );
      bldg.position.set(bx, bh / 2 + 0.3, bz);
      bldg.castShadow = true;
      scene.add(bldg);

      // Architecture Variants
      if (b.archStyle === 'tower') {
        const tier2 = new THREE.Mesh(
          new THREE.BoxGeometry(bw * 0.65, 6, bd * 0.65),
          new THREE.MeshStandardMaterial({ color: b.accent })
        );
        tier2.position.set(bx, bh + 3.2, bz);
        scene.add(tier2);
      } else if (b.archStyle === 'dome') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(Math.min(bw, bd) * 0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: b.accent, metalness: 0.35 })
        );
        dome.position.set(bx, bh + 0.4, bz);
        scene.add(dome);
      } else if (b.archStyle === 'campus') {
        // Heritage College Pillars in Front
        for (let p = -bw * 0.35; p <= bw * 0.35; p += bw * 0.23) {
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.35, bh * 0.85, 10),
            new THREE.MeshStandardMaterial({ color: '#FFFFFF' })
          );
          col.position.set(bx + p, bh * 0.45, bz + bd / 2 + 0.4);
          scene.add(col);
        }
      } else if (b.archStyle === 'stall') {
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(bw + 1.2, 0.4, 3.2),
          new THREE.MeshStandardMaterial({ color: '#EF4444' })
        );
        awning.position.set(bx, bh * 0.65, bz + bd / 2 + 1.2);
        awning.rotation.x = 0.25;
        scene.add(awning);
      }

      // Windows + Glowing Door
      for (let floor = 3.4; floor < bh - 1.5; floor += 3.1) {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(bw + 0.16, 1.3, bd + 0.16),
          new THREE.MeshStandardMaterial({
            color: '#93C5FD',
            emissive: b.accent,
            emissiveIntensity: 0.18,
          })
        );
        band.position.set(bx, floor, bz);
        scene.add(band);
      }

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.2, 0.35),
        new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: b.accent, emissiveIntensity: 0.35 })
      );
      door.position.set(bx, 1.9, bz + bd / 2 + 0.12);
      scene.add(door);

      // Tall Steel Advertisement Banner Pole on Building Side
      const poleX = bx + bw / 2 - 1.2;
      const poleZ = bz + bd / 2 - 1.2;
      const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.75 });
      const mainPole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 9.2, 10), poleMat);
      mainPole.position.set(poleX, bh + 5.2, poleZ);
      scene.add(mainPole);

      const signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(bw * 0.88, 2.85),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(b.name, b.accent), side: THREE.DoubleSide })
      );
      signMesh.position.set(bx + 1.2, bh + 8.1, poleZ + 0.2);
      scene.add(signMesh);
      const signBack = signMesh.clone();
      signBack.position.z = poleZ - 0.2;
      signBack.rotation.y = Math.PI;
      scene.add(signBack);
    });

    // 7. Side Political Meeting Stage ("கட்சி மீட்டிங் மேடை" at x: 520, y: 800)
    const [stageX, stageZ] = to3D(520, 800);
    const stageBase = new THREE.Mesh(
      new THREE.BoxGeometry(11, 1.4, 6),
      new THREE.MeshStandardMaterial({ color: '#78350F' })
    );
    stageBase.position.set(stageX, 0.7, stageZ);
    scene.add(stageBase);
    const stageBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 3.4),
      new THREE.MeshBasicMaterial({
        map: makeSignTexture('PARTY RALLY & MEETING STAGE', '#9C2FF1'),
        side: THREE.DoubleSide,
      })
    );
    stageBanner.position.set(stageX, 3.4, stageZ - 2.6);
    scene.add(stageBanner);
    const speaker = buildHumanRig('#F59E0B', 'boy');
    speaker.group.position.set(stageX, 1.4, stageZ);
    scene.add(speaker.group);
    // Audience Chairs
    for (let cx = -3.6; cx <= 3.6; cx += 2.4) {
      const chair = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.7, 1.1),
        new THREE.MeshStandardMaterial({ color: '#EF4444' })
      );
      chair.position.set(stageX + cx, 0.35, stageZ + 5.2);
      scene.add(chair);
    }

    // 8. Dedicated Open-Ground Kabaddi Arena ("கபடி" at x: 520, y: 1320)
    const [kabX, kabZ] = to3D(520, 1320);
    const kabMat = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.16, 11),
      new THREE.MeshStandardMaterial({ color: '#F97316' })
    );
    kabMat.position.set(kabX, 0.08, kabZ);
    scene.add(kabMat);
    const kabLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.2, 11),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' })
    );
    kabLine.position.set(kabX, 0.12, kabZ);
    scene.add(kabLine);
    const kabPlayers = [
      buildHumanRig('#9C2FF1', 'boy', 'tshirt'),
      buildHumanRig('#9C2FF1', 'boy', 'tshirt'),
      buildHumanRig('#3B82F6', 'boy', 'tshirt'),
      buildHumanRig('#3B82F6', 'boy', 'tshirt'),
    ];
    kabPlayers.forEach((p) => scene.add(p.group));

    // 9. Dedicated Open-Ground Cricket Stadium ("கிரிக்கெட்" at x: 1120, y: 1320)
    const [crkX, crkZ] = to3D(1120, 1320);
    const outfield = new THREE.Mesh(
      new THREE.CylinderGeometry(12.5, 12.5, 0.1, 28),
      new THREE.MeshStandardMaterial({ color: '#16A34A' })
    );
    outfield.position.set(crkX, 0.05, crkZ);
    scene.add(outfield);
    const pitch = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.15, 12),
      new THREE.MeshStandardMaterial({ color: '#D97706' })
    );
    pitch.position.set(crkX, 0.09, crkZ);
    scene.add(pitch);
    const batsman = buildHumanRig('#FFFFFF', 'boy', 'tshirt');
    const bowler = buildHumanRig('#0EA5E9', 'boy', 'tshirt');
    const fielder = buildHumanRig('#EF4444', 'boy', 'tshirt');
    batsman.group.position.set(crkX, 0.15, crkZ + 4.5);
    bowler.group.position.set(crkX, 0.15, crkZ - 4.5);
    fielder.group.position.set(crkX + 6.5, 0.15, crkZ);
    scene.add(batsman.group, bowler.group, fielder.group);
    const cricketBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.32),
      new THREE.MeshStandardMaterial({ color: '#DC2626' })
    );
    scene.add(cricketBall);

    // 10. Tamil Nadu Veshti-Shirt Party Rally ("வாழ்க! வாழ்க!")
    const rallyColors = ['#9C2FF1', '#EF4444', '#16A34A', '#F97316'];
    const rallyRigs = rallyColors.map((col) => {
      const rig = buildHumanRig('#FFFFFF', 'boy', 'veshti');
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.7, 0.08),
        new THREE.MeshBasicMaterial({ color: col })
      );
      flag.position.set(0, 1.15, 0.1);
      rig.rightArm.add(flag);
      scene.add(rig.group);
      return rig;
    });

    // 10B. Celebrity Shop Opening + Kerala Chenda Melam Drummers (x: 340, y: 920)
    const [celX, celZ] = to3D(340, 920);
    const redCarpet = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.06, 9),
      new THREE.MeshStandardMaterial({ color: '#DC2626' })
    );
    redCarpet.position.set(celX, 0.03, celZ);
    scene.add(redCarpet);
    const celeb = buildHumanRig('#F59E0B', 'boy', 'pantshirt');
    celeb.group.position.set(celX, 0, celZ);
    scene.add(celeb.group);

    const drummers = [-2.6, 2.6].map((dx) => {
      const dr = buildHumanRig('#FFFFFF', 'boy', 'veshti');
      const chenda = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.85, 12),
        new THREE.MeshStandardMaterial({ color: '#78350F' })
      );
      chenda.rotation.z = Math.PI / 4;
      chenda.position.set(0, 1.25, 0.45);
      dr.group.add(chenda);
      dr.group.position.set(celX + dx, 0, celZ + 1.4);
      scene.add(dr.group);
      return dr;
    });

    // 10C. Video Cameraman Boy Filming ("ஒரு பையன் வீடியோ எடுத்துட்டு இருக்கான்" at x: 470, y: 840)
    const [camBoyX, camBoyZ] = to3D(470, 840);
    const camBoy = buildHumanRig('#0EA5E9', 'boy', 'tshirt');
    const vidCam = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.42, 0.85),
      new THREE.MeshStandardMaterial({ color: '#0B0B0D' })
    );
    vidCam.position.set(0.35, 1.95, 0.55);
    const recDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.1),
      new THREE.MeshBasicMaterial({ color: '#EF4444' })
    );
    recDot.position.set(0.35, 2.22, 0.65);
    camBoy.group.add(vidCam, recDot);
    camBoy.group.position.set(camBoyX, 0, camBoyZ);
    scene.add(camBoy.group);

    // 10D. Mango Trees with Hanging Mangoes + Stone Throw + Water Fountain
    const mangoSpots = [
      [560, 980],
      [980, 760],
    ];
    mangoSpots.forEach(([mx, my]) => {
      const [tx, tz] = to3D(mx, my);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.6, 8), trunkMat);
      trunk.position.set(tx, 1.8, tz);
      scene.add(trunk);
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6), leafMat);
      canopy.position.set(tx, 4.4, tz);
      scene.add(canopy);
      // Hanging Golden Mangoes
      [
        [-1.1, 3.6, 1.2],
        [1.2, 3.4, 0.9],
        [0.2, 3.8, -1.3],
      ].forEach(([dx, dy, dz]) => {
        const mango = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 8, 8),
          new THREE.MeshStandardMaterial({ color: '#FACC15' })
        );
        mango.position.set(tx + dx, dy, tz + dz);
        scene.add(mango);
      });
    });

    const thrownStone = new THREE.Mesh(
      new THREE.SphereGeometry(0.24),
      new THREE.MeshStandardMaterial({ color: '#64748B' })
    );
    thrownStone.visible = false;
    scene.add(thrownStone);

    // Drinking Water Fountain (x: 480, y: 720)
    const [wtX, wtZ] = to3D(480, 720);
    const waterBasin = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.7, 0.9, 14),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0' })
    );
    waterBasin.position.set(wtX, 0.45, wtZ);
    const waterPool = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.25, 0.2, 14),
      new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#0284C7', emissiveIntensity: 0.35 })
    );
    waterPool.position.set(wtX, 0.92, wtZ);
    scene.add(waterBasin, waterPool);

    // 10E. Tamil Nadu Landmarks: Dravidian Temple Gopuram (x: 920, y: 800)
    const [tmpX, tmpZ] = to3D(920, 800);
    const templeBase = new THREE.Mesh(
      new THREE.BoxGeometry(10, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: '#E7E5E4', roughness: 0.85 })
    );
    templeBase.position.set(tmpX, 1.1, tmpZ);
    scene.add(templeBase);

    const gopuramColors = ['#F59E0B', '#DC2626', '#2563EB', '#16A34A', '#EA580C'];
    gopuramColors.forEach((col, tier) => {
      const w = 7.4 - tier * 1.1;
      const d = 5.4 - tier * 0.8;
      const tierMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.6, d),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
      );
      tierMesh.position.set(tmpX, 2.9 + tier * 1.6, tmpZ);
      scene.add(tierMesh);
    });
    // Golden Kalasams on Gopuram Peak
    [-1.0, 0, 1.0].forEach((kx) => {
      const kalasam = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 1.3, 8),
        new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.7, roughness: 0.2 })
      );
      kalasam.position.set(tmpX + kx, 11.2, tmpZ);
      scene.add(kalasam);
    });
    const templeArch = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.0, 8.2),
      new THREE.MeshStandardMaterial({ color: '#292524' })
    );
    templeArch.position.set(tmpX, 1.0, tmpZ);
    scene.add(templeArch);

    // 10F. Elevated Chennai Metro Viaduct & Train (y: 380)
    const [, metroZ] = to3D(0, 380);
    const metroDeck = new THREE.Mesh(
      new THREE.BoxGeometry(170, 0.9, 4.2),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.8 })
    );
    metroDeck.position.set(-22, 9.5, metroZ);
    scene.add(metroDeck);
    for (let px = -95; px <= 55; px += 25) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.1, 9.5, 10),
        new THREE.MeshStandardMaterial({ color: '#94A3B8' })
      );
      pillar.position.set(px, 4.75, metroZ);
      scene.add(pillar);
    }
    const metroTrain = new THREE.Group();
    const trainBody = new THREE.Mesh(
      new THREE.BoxGeometry(22, 2.2, 2.8),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', metalness: 0.35, roughness: 0.25 })
    );
    const trainStripe = new THREE.Mesh(
      new THREE.BoxGeometry(22.1, 0.55, 2.85),
      new THREE.MeshStandardMaterial({ color: '#0284C7' })
    );
    trainStripe.position.y = -0.35;
    metroTrain.add(trainBody, trainStripe);
    metroTrain.position.set(-20, 11.1, metroZ);
    scene.add(metroTrain);

    // 10G. Marina Red & White Lighthouse (x: 1580, y: 180)
    const [lhX, lhZ] = to3D(1580, 180);
    for (let seg = 0; seg < 6; seg++) {
      const lhSeg = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6 - seg * 0.14, 1.75 - seg * 0.14, 3.2, 10),
        new THREE.MeshStandardMaterial({ color: seg % 2 === 0 ? '#DC2626' : '#FFFFFF' })
      );
      lhSeg.position.set(lhX, 1.6 + seg * 3.2, lhZ);
      scene.add(lhSeg);
    }
    const lhLantern = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 1.6, 10),
      new THREE.MeshBasicMaterial({ color: '#FEF08A' })
    );
    lhLantern.position.set(lhX, 20.6, lhZ);
    scene.add(lhLantern);
    const lighthouseBeam = new THREE.Group();
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 28, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: '#FEF08A', transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.x = 14;
    lighthouseBeam.add(beamCone);
    lighthouseBeam.position.set(lhX, 20.6, lhZ);
    scene.add(lighthouseBeam);

    // 10H. Marina Beach Sundal & Bhajji Stall (x: 1510, y: 790)
    const [sbX, sbZ] = to3D(1510, 790);
    const sbCart = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.3, 2.0),
      new THREE.MeshStandardMaterial({ color: '#B45309' })
    );
    sbCart.position.set(sbX, 0.75, sbZ);
    const sbUmbrella = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: '#EF4444' })
    );
    sbUmbrella.position.set(sbX, 3.4, sbZ);
    const sbPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 2.8, 8),
      new THREE.MeshStandardMaterial({ color: '#E5E7EB' })
    );
    sbPole.position.set(sbX, 2.0, sbZ);
    const sbVendor = buildHumanRig('#16A34A', 'boy', 'veshti');
    sbVendor.group.position.set(sbX - 2.1, 0, sbZ);
    scene.add(sbCart, sbUmbrella, sbPole, sbVendor.group);

    // 10I. TNSTC Town Bus & Parked Auto-Rickshaws
    const tnBus = buildTNBusMesh();
    const [, busZ] = to3D(0, 740);
    tnBus.rotation.y = Math.PI / 2;
    tnBus.position.set(-40, 0, busZ);
    scene.add(tnBus);

    // 11. Multi-Part Player Models (With Switchable Costume!)
    const playerWrapper = new THREE.Group();
    const walkRigVeshti = buildHumanRig('#FFFFFF', 'boy', 'veshti');
    const walkRigTshirt = buildHumanRig('#9C2FF1', 'boy', 'tshirt');
    const walkRigPant = buildHumanRig('#3B82F6', 'boy', 'pantshirt');
    const bikeModel = buildBikeMesh('#9C2FF1');
    const autoModel = buildAutoMesh();
    const carModel = buildCarMesh('#FFFFFF');
    const heliObj = buildHelicopterMesh();
    const boatModel = buildBoatMesh();
    playerWrapper.add(
      walkRigVeshti.group,
      walkRigTshirt.group,
      walkRigPant.group,
      bikeModel,
      autoModel,
      carModel,
      heliObj.group,
      boatModel
    );
    scene.add(playerWrapper);

    // Pre-build articulated Citizen rigs
    const citizenRigs = new Map<string, { obj: THREE.Group; human?: HumanRig }>();
    stateRef.current.citizens.forEach((c) => {
      if (c.kind === 'car') {
        const m = buildCarMesh(c.color);
        citizenRigs.set(c.id, { obj: m });
        scene.add(m);
      } else if (c.kind === 'bike') {
        const m = buildBikeMesh(c.color);
        citizenRigs.set(c.id, { obj: m });
        scene.add(m);
      } else {
        const rig = buildHumanRig(
          c.color,
          c.kind === 'paatti'
            ? 'paatti'
            : c.kind === 'girl'
            ? 'girl'
            : c.kind === 'gangster'
            ? 'gangster'
            : c.kind === 'appuser'
            ? 'appuser'
            : 'boy'
        );
        citizenRigs.set(c.id, { obj: rig.group, human: rig });
        scene.add(rig.group);
      }
    });

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    let camCurrentX = 0;
    let camCurrentZ = 20;
    let rafId = 0;
    let tClock = 0;

    const animate = () => {
      tClock += 0.08;
      const s = stateRef.current;
      const [px, pz] = to3D(s.player.x, s.player.y);
      const rad = (s.player.angle * Math.PI) / 180;

      playerWrapper.position.set(px, s.player.vehicle === 'helicopter' ? 7.0 : 0, pz);
      playerWrapper.rotation.y = -rad + Math.PI / 2;

      walkRigVeshti.group.visible = s.playerCostume === 'veshti';
      walkRigTshirt.group.visible = s.playerCostume === 'tshirt';
      walkRigPant.group.visible = s.playerCostume === 'pantshirt';
      const activeWalkRig =
        s.playerCostume === 'veshti'
          ? walkRigVeshti
          : s.playerCostume === 'tshirt'
          ? walkRigTshirt
          : walkRigPant;

      bikeModel.visible = s.player.vehicle === 'bike';
      autoModel.visible = s.player.vehicle === 'auto';
      carModel.visible = s.player.vehicle === 'car';
      heliObj.group.visible = s.player.vehicle === 'helicopter';
      boatModel.visible = s.player.vehicle === 'boat';

      // Realistic Walking Limb Swing
      if (s.player.vehicle === 'walk' && s.player.moving && !s.isSittingAtMeeting) {
        const swing = Math.sin(tClock * 2.4) * 0.62;
        activeWalkRig.leftLeg.rotation.x = swing;
        activeWalkRig.rightLeg.rotation.x = -swing;
        activeWalkRig.leftArm.rotation.x = -swing * 0.8;
        activeWalkRig.rightArm.rotation.x = swing * 0.8;
      } else {
        activeWalkRig.leftLeg.rotation.x = s.isSittingAtMeeting ? -1.1 : 0;
        activeWalkRig.rightLeg.rotation.x = s.isSittingAtMeeting ? -1.1 : 0;
        activeWalkRig.leftArm.rotation.x = 0;
        activeWalkRig.rightArm.rotation.x = 0;
      }

      if (s.player.vehicle === 'walk') {
        activeWalkRig.group.position.set(0, s.isSittingAtMeeting ? 0.3 : 0, 0);
        activeWalkRig.group.scale.set(1, 1, 1);
      } else if (s.player.vehicle === 'bike') {
        activeWalkRig.group.position.set(0, 0.45, -0.1);
        activeWalkRig.group.scale.set(0.88, 0.88, 0.88);
      } else if (s.player.vehicle === 'auto') {
        activeWalkRig.group.position.set(0, 0.35, -0.05);
        activeWalkRig.group.scale.set(0.82, 0.76, 0.82);
      } else if (s.player.vehicle === 'car') {
        activeWalkRig.group.position.set(0, 0.25, -0.2);
        activeWalkRig.group.scale.set(0.82, 0.72, 0.82);
      } else if (s.player.vehicle === 'helicopter') {
        activeWalkRig.group.position.set(0, 0.5, 1.4);
        activeWalkRig.group.scale.set(0.8, 0.75, 0.8);
      } else {
        activeWalkRig.group.position.set(0, 0.55, 0.2);
        activeWalkRig.group.scale.set(0.88, 0.88, 0.88);
      }

      // Animate Drummers, Cameraman REC & Stone Throw
      drummers.forEach((dr, idx) => {
        dr.leftArm.rotation.x = -0.9 + Math.sin(tClock * 4.5 + idx) * 0.45;
        dr.rightArm.rotation.x = -0.9 + Math.cos(tClock * 4.5 + idx) * 0.45;
      });
      recDot.visible = Math.floor(tClock * 2) % 2 === 0;
      if (s.throwingMango) {
        thrownStone.visible = true;
        const arc = (tClock * 2.5) % 1;
        thrownStone.position.set(px + arc * 2.2, 1.5 + Math.sin(arc * Math.PI) * 3.4, pz - arc * 2.2);
      } else {
        thrownStone.visible = false;
      }

      heliObj.mainRotor.rotation.y += 0.45;
      heliObj.tailRotor.rotation.x += 0.5;

      // Animate Large Sailing Ships in Ocean + TN Metro + TNSTC Bus + Lighthouse
      shipA.position.z = ((tClock * 1.4) % 120) - 60;
      shipB.position.z = 60 - ((tClock * 1.1) % 120);
      metroTrain.position.x = ((tClock * 4.5) % 160) - 95;
      tnBus.position.x = ((tClock * 2.2) % 140) - 90;
      lighthouseBeam.rotation.y = tClock * 0.45;

      // Animate Party Rally Marchers down Main Avenue
      const rallyBaseX = (((tClock * 1.8) % 100) - 50);
      rallyRigs.forEach((rig, idx) => {
        rig.group.position.set(rallyBaseX - idx * 2.2, 0, 1.5);
        rig.group.rotation.y = Math.PI / 2;
        const sw = Math.sin(tClock * 2.4 + idx) * 0.55;
        rig.leftLeg.rotation.x = sw;
        rig.rightLeg.rotation.x = -sw;
        rig.rightArm.rotation.x = -0.8 + Math.sin(tClock * 3 + idx) * 0.25;
      });

      // Animate Kabaddi Players raiding back & forth
      kabPlayers.forEach((kp, idx) => {
        const side = idx < 2 ? -1 : 1;
        kp.group.position.set(
          kabX + side * (2.5 + Math.sin(tClock * 1.6 + idx) * 1.8),
          0.16,
          kabZ + (idx % 2 === 0 ? -2 : 2)
        );
        kp.leftLeg.rotation.x = Math.sin(tClock * 3) * 0.5;
        kp.rightLeg.rotation.x = -Math.sin(tClock * 3) * 0.5;
      });

      // Animate Cricket Bowler, Batsman & Flying Ball
      const ballPhase = (tClock * 0.9) % 4;
      cricketBall.position.set(
        crkX + Math.sin(ballPhase) * 0.6,
        0.5 + Math.abs(Math.sin(ballPhase * Math.PI)) * 1.8,
        crkZ - 4.0 + ballPhase * 2.1
      );
      batsman.rightArm.rotation.x = -1.1 + Math.sin(tClock * 2.2) * 0.8;
      bowler.leftArm.rotation.x = tClock * 2.8;

      // Smooth GTA Chase Camera
      const camDist = s.player.vehicle === 'helicopter' ? 27 : 18;
      const camHeight = s.player.vehicle === 'helicopter' ? 15 : 9.2;
      const targetCamX = px - Math.cos(rad) * camDist;
      const targetCamZ = pz - Math.sin(rad) * camDist;
      camCurrentX += (targetCamX - camCurrentX) * 0.14;
      camCurrentZ += (targetCamZ - camCurrentZ) * 0.14;
      camera.position.set(camCurrentX, camHeight, camCurrentZ);
      camera.lookAt(px + Math.cos(rad) * 12, 2.5, pz + Math.sin(rad) * 12);

      // Update Citizens with Articulated Walking Limbs
      s.citizens.forEach((c) => {
        const entry = citizenRigs.get(c.id);
        if (!entry) return;
        const [cx, cz] = to3D(c.x, c.y);
        entry.obj.position.set(cx, c.kind === 'superman' ? 12.5 : 0, cz);
        const cAngle = Math.atan2(c.vy, c.vx);
        entry.obj.rotation.y = -cAngle + Math.PI / 2;
        if (entry.human && c.kind !== 'superman') {
          const spd = c.kind === 'paatti' ? 1.1 : 2.1;
          const sw = Math.sin(tClock * spd) * 0.52;
          entry.human.leftLeg.rotation.x = sw;
          entry.human.rightLeg.rotation.x = -sw;
          entry.human.leftArm.rotation.x = -sw * 0.7;
          entry.human.rightArm.rotation.x = sw * 0.7;
        }
      });

      while (dynamicGroup.children.length > 0) {
        dynamicGroup.remove(dynamicGroup.children[0]);
      }

      s.parkedVehicles.forEach((v) => {
        const [vx, vz] = to3D(v.x, v.y);
        let m: THREE.Group;
        if (v.type === 'car') m = buildCarMesh('#FFFFFF');
        else if (v.type === 'bike') m = buildBikeMesh('#9C2FF1');
        else if (v.type === 'auto') m = buildAutoMesh();
        else if (v.type === 'boat') m = buildBoatMesh();
        else m = buildHelicopterMesh().group;
        m.position.set(vx, 0, vz);
        dynamicGroup.add(m);
      });

      if (s.wantedStars >= 1) {
        s.policeCars.forEach((cop) => {
          const [cx, cz] = to3D(cop.x, cop.y);
          const m = buildCarMesh('#0B0B0D', true);
          m.position.set(cx, 0, cz);
          m.rotation.y = (-cop.angle * Math.PI) / 180 + Math.PI / 2;
          dynamicGroup.add(m);
        });
      }

      s.shots.forEach((sh) => {
        const [sx, sz] = to3D(sh.x, sh.y);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.45),
          new THREE.MeshBasicMaterial({ color: '#F97316' })
        );
        orb.position.set(sx, 2, sz);
        dynamicGroup.add(orb);
      });

      s.cashDrops.forEach((d) => {
        const [dx, dz] = to3D(d.x, d.y);
        const cashBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.8, 1.4),
          new THREE.MeshStandardMaterial({ color: '#22C55E', emissive: '#16A34A' })
        );
        cashBox.position.set(dx, 1.1, dz);
        cashBox.rotation.y = tClock * 0.5;
        dynamicGroup.add(cashBox);
      });

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />;
};
