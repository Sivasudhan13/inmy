import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Car,
  CornerDownLeft,
  Flame,
  GraduationCap,
  Home,
  MessageSquare,
  Navigation,
  Send,
  Star,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  CITY_BUILDINGS,
  CITY_WORLD,
  CityBuilding,
  CityCitizen,
  CityVehicleType,
  INITIAL_CITIZENS,
  POLITICAL_PARTIES,
  PlayerCostume,
  PoliticalParty,
  ShopItem,
} from '../data/cityData';
import { createSignalAudio, SignalAudioEngine } from '../utils/signalAudio';
import { City3DView } from '../components/City3DView';
import { BuildingInteriorScene } from '../components/BuildingInteriorScene';

interface ChatMessage {
  id: number;
  sender: string;
  text: string;
  isMe?: boolean;
  tone?: 'citizen' | 'gangster' | 'peer' | 'me';
}

interface ParkedVehicleSpot {
  type: Exclude<CityVehicleType, 'walk'>;
  label: string;
  x: number;
  y: number;
}

const INITIAL_VEHICLES: ParkedVehicleSpot[] = [
  { type: 'bike', label: 'Street Bike', x: 505, y: 615 },
  { type: 'auto', label: 'TN Auto-Rickshaw', x: 390, y: 615 },
  { type: 'car', label: 'INMY Sports Car', x: 430, y: 660 },
  { type: 'helicopter', label: 'INMY Chopper', x: 255, y: 650 },
  { type: 'boat', label: 'Ocean Speed Boat', x: 1610, y: 615 },
];

export const CityPage: React.FC = () => {
  const navigate = useNavigate();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [vpSize, setVpSize] = useState({ w: 1100, h: 600 });

  // Player state (starts on Coastal Boulevard facing North: Buildings on LEFT, Port & Sea on RIGHT!)
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;
  const [player, setPlayer] = useState({
    x: 1468,
    y: 785,
    facing: 1 as 1 | -1,
    angle: -90,
    moving: false,
    vehicle: 'walk' as CityVehicleType,
    landedBuildingId: null as string | null,
  });
  const playerRef = useRef(player);
  playerRef.current = player;

  const audioRef = useRef<SignalAudioEngine | null>(null);
  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = createSignalAudio();
  }

  const [parkedVehicles, setParkedVehicles] =
    useState<ParkedVehicleSpot[]>(INITIAL_VEHICLES);
  const parkedRef = useRef(parkedVehicles);
  parkedRef.current = parkedVehicles;

  const [citizens, setCitizens] = useState<CityCitizen[]>(INITIAL_CITIZENS);
  const citizensRef = useRef(citizens);
  citizensRef.current = citizens;

  const [activeBuilding, setActiveBuilding] = useState<CityBuilding | null>(null);
  const [interiorPanelOpen, setInteriorPanelOpen] = useState(true);
  const [selectedDeptIdx, setSelectedDeptIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  // Player Name Gate on Entering INMY City
  const [playerName, setPlayerName] = useState(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('inmy_city_name') || '' : ''
  );
  const [nameInput, setNameInput] = useState(playerName);
  const [nameModalOpen, setNameModalOpen] = useState(() =>
    typeof window !== 'undefined' ? !window.localStorage.getItem('inmy_city_name') : false
  );
  const [bumpNotice, setBumpNotice] = useState<string | null>(null);
  const lastBumpRef = useRef(0);

  // GTA HUD & Mechanics State: Cash, Health, Wanted Stars, Speed, Shots, Cash Drops, Police, Missions
  const [cash, setCash] = useState(1000);
  const [health, setHealth] = useState(100);
  const [wantedStars, setWantedStars] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [missionIdx, setMissionIdx] = useState(0);
  const [missionPassedBanner, setMissionPassedBanner] = useState<string | null>(null);
  const [boardingAction, setBoardingAction] = useState<{
    type: CityVehicleType;
    label: string;
  } | null>(null);
  const [inventory, setInventory] = useState<string[]>([]);
  const [workingIt, setWorkingIt] = useState(false);
  const [workProgress, setWorkProgress] = useState(0);
  const [selectedParty, setSelectedParty] = useState<PoliticalParty | null>(null);
  const [electionRunning, setElectionRunning] = useState(false);
  const [electionVotes, setElectionVotes] = useState(0);
  const [cmParty, setCmParty] = useState<PoliticalParty | null>(null);
  const [isSittingAtMeeting, setIsSittingAtMeeting] = useState(false);
  const [sportsBanner, setSportsBanner] = useState<string | null>(null);
  const [playerCostume, setPlayerCostume] = useState<PlayerCostume>('veshti');
  const [throwingMango, setThrowingMango] = useState(false);
  const [shots, setShots] = useState<Array<{ id: number; x: number; y: number; vx: number; vy: number; dist: number }>>([]);
  const [cashDrops, setCashDrops] = useState<Array<{ id: number; x: number; y: number; amount: number }>>([]);
  const [policeCars, setPoliceCars] = useState<Array<{ id: string; x: number; y: number; angle: number }>>([
    { id: 'cop-1', x: 1120, y: 635, angle: 180 },
    { id: 'cop-2', x: 615, y: 240, angle: 90 },
  ]);

  const shotsRef = useRef(shots);
  shotsRef.current = shots;
  const cashDropsRef = useRef(cashDrops);
  cashDropsRef.current = cashDrops;
  const wantedRef = useRef(wantedStars);
  wantedRef.current = wantedStars;
  const lastWantedDecayRef = useRef(Date.now());
  const shotIdRef = useRef(1);

  const MISSIONS = [
    { targetId: 'inmy-academy', label: 'Visit INMY Academy · Courses', reward: 500 },
    { targetId: 'psg-college', label: 'Reach PSG College (MoU) via Sea/Air', reward: 750 },
    { targetId: 'hindusthan-college', label: 'Visit Hindusthan College (MoU)', reward: 1000 },
  ];

  // Voice Chat + BroadcastChannel multiplayer sync
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'INMY City Guide',
      text: 'Welcome to INMY City! Start at INMY Office, grab a Bike, Car, Helicopter, or Boat at the Sea!',
      tone: 'citizen',
    },
  ]);
  const [peerPlayers, setPeerPlayers] = useState<
    Record<string, { x: number; y: number; vehicle: CityVehicleType; name: string }>
  >({});

  const keysRef = useRef<Set<string>>(new Set());
  const consoleTimersRef = useRef<Record<string, number>>({});

  const startConsoleKey = useCallback((k: string) => {
    if (consoleTimersRef.current[k]) {
      window.clearTimeout(consoleTimersRef.current[k]);
      delete consoleTimersRef.current[k];
    }
    keysRef.current.add(k);
  }, []);

  const stopConsoleKey = useCallback((k: string) => {
    // Keep at least a 130ms impulse so even quick clicks move/turn smoothly!
    if (consoleTimersRef.current[k]) {
      window.clearTimeout(consoleTimersRef.current[k]);
    }
    consoleTimersRef.current[k] = window.setTimeout(() => {
      keysRef.current.delete(k);
      delete consoleTimersRef.current[k];
    }, 130);
  }, []);

  useEffect(() => {
    const clearAll = () => {
      keysRef.current.clear();
    };
    window.addEventListener('pointerup', clearAll);
    window.addEventListener('pointercancel', clearAll);
    return () => {
      window.removeEventListener('pointerup', clearAll);
      window.removeEventListener('pointercancel', clearAll);
    };
  }, []);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const myPeerIdRef = useRef(
    (typeof window !== 'undefined' && window.localStorage.getItem('inmy_city_name')) ||
      `Hero-${Math.floor(100 + Math.random() * 899)}`
  );
  const lastNpcSpeakRef = useRef(0);

  const speakText = useCallback((text: string, pitch = 1.0) => {
    if (!soundRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.pitch = pitch;
      u.rate = 0.98;
      u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore
    }
  }, []);

  // Measure viewport for smooth camera centering
  useEffect(() => {
    const update = () => {
      if (!viewportRef.current) return;
      const r = viewportRef.current.getBoundingClientRect();
      setVpSize({ w: r.width, h: r.height });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // BroadcastChannel for live multi-tab City presence & Voice Chat
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    const ch = new BroadcastChannel('inmy_city_live');
    channelRef.current = ch;
    ch.onmessage = (ev) => {
      const data = ev.data;
      if (!data || data.peerId === myPeerIdRef.current) return;
      if (data.type === 'pos') {
        setPeerPlayers((prev) => ({
          ...prev,
          [data.peerId]: {
            x: data.x,
            y: data.y,
            vehicle: data.vehicle,
            name: data.peerId,
          },
        }));
      } else if (data.type === 'chat') {
        setMessages((prev) => [
          ...prev.slice(-24),
          {
            id: Date.now() + Math.random(),
            sender: data.peerId,
            text: data.text,
            tone: 'peer',
          },
        ]);
        speakText(data.text, 1.15);
      }
    };
    return () => ch.close();
  }, [speakText]);

  // Nearby vehicle & nearby building detection
  const nearbyVehicle =
    player.vehicle === 'walk'
      ? parkedVehicles.find(
          (v) => Math.hypot(player.x - v.x, player.y - v.y) < 75
        ) || null
      : null;

  const nearbyBuilding =
    CITY_BUILDINGS.find((b) => {
      const doorX = b.x + b.w / 2;
      const doorY = b.y + b.h + 18;
      const roofX = b.x + b.w / 2;
      const roofY = b.y + b.h / 2;
      if (player.vehicle === 'helicopter') {
        return Math.hypot(player.x - roofX, player.y - roofY) < 125;
      }
      return Math.hypot(player.x - doorX, player.y - doorY) < 105;
    }) || null;

  const handleMountOrExit = useCallback(() => {
    const p = playerRef.current;
    if (p.vehicle === 'walk') {
      const spot = parkedRef.current.find(
        (v) => Math.hypot(p.x - v.x, p.y - v.y) < 75
      );
      if (!spot) return;
      audioRef.current?.unlock();
      setBoardingAction({ type: spot.type, label: spot.label });
      window.setTimeout(() => setBoardingAction(null), 750);
      if (soundRef.current && (spot.type === 'car' || spot.type === 'helicopter')) {
        audioRef.current?.playVehicleStart(spot.type);
        audioRef.current?.startVehicleLoop(spot.type);
      } else if (soundRef.current && spot.type === 'auto') {
        audioRef.current?.playAutoHorn();
        audioRef.current?.playVehicleStart('car');
      } else if (soundRef.current && spot.type === 'bike') {
        audioRef.current?.playVehicleStart('car');
      }
      setParkedVehicles((prev) => prev.filter((v) => v.type !== spot.type));
      setPlayer((prev) => ({
        ...prev,
        x: spot.x,
        y: spot.y,
        vehicle: spot.type,
        landedBuildingId: null,
      }));
    } else {
      audioRef.current?.stopVehicleLoop();
      // If exiting boat, place player safely on dock/shore if in sea
      const exitX = p.vehicle === 'boat' && p.x > CITY_WORLD.seaX - 40 ? CITY_WORLD.seaX - 55 : p.x;
      const label =
        p.vehicle === 'bike'
          ? 'Street Bike'
          : p.vehicle === 'auto'
          ? 'TN Auto-Rickshaw'
          : p.vehicle === 'car'
          ? 'INMY Sports Car'
          : p.vehicle === 'helicopter'
          ? 'INMY Chopper'
          : 'Ocean Speed Boat';
      const parkedType = p.vehicle;
      setParkedVehicles((prev) => [
        ...prev.filter((v) => v.type !== parkedType),
        { type: parkedType, label, x: p.x, y: p.y },
      ]);
      setPlayer((prev) => ({
        ...prev,
        x: exitX,
        vehicle: 'walk',
      }));
    }
  }, []);

  const handleFireWeapon = useCallback(() => {
    if (activeBuilding) return;
    const p = playerRef.current;
    audioRef.current?.unlock();
    if (soundRef.current) {
      audioRef.current?.playWeaponFire(p.vehicle === 'helicopter' ? 'helicopter' : 'car');
    }
    const rad =
      p.vehicle === 'walk'
        ? p.facing === 1
          ? 0
          : Math.PI
        : (p.angle * Math.PI) / 180;
    const id = shotIdRef.current++;
    setShots((prev) => [
      ...prev,
      {
        id,
        x: p.x + Math.cos(rad) * 24,
        y: p.y + Math.sin(rad) * 24,
        vx: Math.cos(rad) * 14,
        vy: Math.sin(rad) * 14,
        dist: 0,
      },
    ]);
  }, [activeBuilding]);

  const handleBuyItem = useCallback(
    (item: ShopItem) => {
      if (cash < item.price) {
        setBumpNotice(`Need $${item.price} for ${item.name}! Earn at IT Park or Missions!`);
        window.setTimeout(() => setBumpNotice(null), 2000);
        return;
      }
      setCash((c) => c - item.price);
      setInventory((prev) => [...prev.slice(-7), `${item.emoji} ${item.name}`]);
      if (item.hpBoost) {
        setHealth((hp) => Math.min(100, hp + item.hpBoost!));
        if (soundRef.current) audioRef.current?.playDrinkWater();
      } else if (soundRef.current) {
        audioRef.current?.playNetCapture();
      }
    },
    [cash]
  );

  const handleStartItWork = useCallback(() => {
    if (workingIt) return;
    setWorkingIt(true);
    setWorkProgress(0);
    let prog = 0;
    const iv = window.setInterval(() => {
      prog += 20;
      setWorkProgress(prog);
      if (prog >= 100) {
        window.clearInterval(iv);
        setWorkingIt(false);
        setCash((c) => c + 300);
        if (soundRef.current) audioRef.current?.playRedemptionChime();
        setMissionPassedBanner('SALARY CREDITED! +$300');
        window.setTimeout(() => setMissionPassedBanner(null), 2400);
      }
    }, 400);
  }, [workingIt]);

  const handleContestElection = useCallback(() => {
    if (!selectedParty || electionRunning) return;
    setElectionRunning(true);
    setElectionVotes(12);
    let v = 12;
    const iv = window.setInterval(() => {
      v += 14;
      setElectionVotes(Math.min(82, v));
      if (v >= 82) {
        window.clearInterval(iv);
        setElectionRunning(false);
        setCmParty(selectedParty);
        setWantedStars(0);
        setCash((c) => c + 2000);
        if (soundRef.current) audioRef.current?.playRedemptionChime();
        speakText(
          `Congratulations! ${playerName || 'Hero'} from ${selectedParty.name} is now CM and PM of INMY City!`,
          1.0
        );
        setMissionPassedBanner(`👑 CM / PM ELECTED (${selectedParty.name})! +$2,000`);
        window.setTimeout(() => setMissionPassedBanner(null), 4000);
      }
    }, 380);
  }, [selectedParty, electionRunning, playerName, speakText]);

  const enterBuilding = useCallback(
    (b: CityBuilding) => {
      setSelectedDeptIdx(0);
      setActiveBuilding(b);
      setWantedStars(0); // Entering a building cools down Wanted level!
      const curMission = MISSIONS[missionIdx];
      if (curMission && curMission.targetId === b.id) {
        setCash((c) => c + curMission.reward);
        if (soundRef.current) audioRef.current?.playRedemptionChime();
        setMissionPassedBanner(`MISSION PASSED! +$${curMission.reward}`);
        setMissionIdx((i) => Math.min(MISSIONS.length - 1, i + 1));
        window.setTimeout(() => setMissionPassedBanner(null), 3500);
      }
    },
    [missionIdx]
  );

  const handleLandOnRooftop = useCallback(() => {
    if (playerRef.current.vehicle !== 'helicopter' || !nearbyBuilding) return;
    setPlayer((prev) => ({
      ...prev,
      x: nearbyBuilding.x + nearbyBuilding.w / 2,
      y: nearbyBuilding.y + nearbyBuilding.h / 2,
      landedBuildingId: nearbyBuilding.id,
    }));
    speakText(`Landed on ${nearbyBuilding.name} helipad`, 0.95);
  }, [nearbyBuilding, speakText]);

  const handleSendChat = useCallback(
    (customText?: string) => {
      const text = (customText ?? chatInput).trim();
      if (!text) return;
      if (!customText) setChatInput('');

      const myMsg: ChatMessage = {
        id: Date.now(),
        sender: playerName || 'You',
        text,
        isMe: true,
        tone: 'me',
      };
      setMessages((prev) => [...prev.slice(-24), myMsg]);
      speakText(text, 0.95);
      channelRef.current?.postMessage({
        type: 'chat',
        peerId: myPeerIdRef.current,
        text,
      });

      // Nearest Citizen or Gangster replies in Voice + Chat!
      const p = playerRef.current;
      let nearest: CityCitizen | null = null;
      let bestDist = Infinity;
      for (const c of citizensRef.current) {
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = c;
        }
      }
      if (nearest) {
        const isFight = /fight|hey|back off|watch|gang|challenge|battle/i.test(text);
        const reply = isFight
          ? `${nearest.name}: Oh you wanna challenge us in INMY City?! Bring it on!`
          : nearest.lines[Math.floor(Math.random() * nearest.lines.length)];
        const senderName = nearest.name;
        const tone = nearest.kind === 'gangster' ? 'gangster' : 'citizen';
        window.setTimeout(() => {
          setMessages((prev) => [
            ...prev.slice(-24),
            { id: Date.now() + 1, sender: senderName, text: reply, tone },
          ]);
          speakText(reply, tone === 'gangster' ? 0.78 : 1.12);
        }, 900);
      }
    },
    [chatInput, speakText]
  );

  useEffect(() => {
    return () => {
      audioRef.current?.stopVehicleLoop();
    };
  }, []);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) {
        e.preventDefault();
      }
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        keysRef.current.add(k);
      }
      if (k === 'e') {
        e.preventDefault();
        handleMountOrExit();
      }
      if (k === 'f') {
        e.preventDefault();
        handleFireWeapon();
      }
      if (k === 'enter' && nearbyBuilding && !activeBuilding) {
        e.preventDefault();
        enterBuilding(nearbyBuilding);
      }
      if (k === 'l' && playerRef.current.vehicle === 'helicopter' && nearbyBuilding) {
        e.preventDefault();
        handleLandOnRooftop();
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
  }, [nearbyBuilding, activeBuilding, handleMountOrExit, handleLandOnRooftop, handleFireWeapon, enterBuilding]);

  // 60fps World Simulation (Player + Living Citizens + Gangsters + Traffic + Superman)
  useEffect(() => {
    let rafId = 0;
    let tick = 0;
    const step = () => {
      tick += 1;
      const keys = keysRef.current;

      if (!activeBuilding && !nameModalOpen) {
        let vx = 0;
        let vy = 0;
        let turnDelta = 0;
        const p = playerRef.current;
        const spd =
          p.vehicle === 'helicopter'
            ? 7.8
            : p.vehicle === 'car'
            ? 6.6
            : p.vehicle === 'bike'
            ? 6.2
            : p.vehicle === 'auto'
            ? 6.0
            : p.vehicle === 'boat'
            ? 5.6
            : 4.0;

        if (viewModeRef.current === '3d') {
          if (keys.has('arrowleft') || keys.has('a')) turnDelta -= 3.2;
          if (keys.has('arrowright') || keys.has('d')) turnDelta += 3.2;
          let fwd = 0;
          if (keys.has('arrowup') || keys.has('w')) fwd += spd;
          if (keys.has('arrowdown') || keys.has('s')) fwd -= spd * 0.7;
          const rad = ((p.angle + turnDelta) * Math.PI) / 180;
          vx = Math.cos(rad) * fwd;
          vy = Math.sin(rad) * fwd;
        } else {
          if (keys.has('arrowleft') || keys.has('a')) vx -= spd;
          if (keys.has('arrowright') || keys.has('d')) vx += spd;
          if (keys.has('arrowup') || keys.has('w')) vy -= spd;
          if (keys.has('arrowdown') || keys.has('s')) vy += spd;
        }

        if (vx !== 0 || vy !== 0 || turnDelta !== 0) {
          setPlayer((prev) => {
            let nx = Math.max(40, Math.min(CITY_WORLD.width - 40, prev.x + vx));
            let ny = Math.max(40, Math.min(CITY_WORLD.height - 40, prev.y + vy));

            // Terrain constraints: Boat stays in sea; On foot can walk onto the Port Pier (x <= 1705, y 555..655)!
            if (prev.vehicle === 'boat') {
              nx = Math.max(CITY_WORLD.seaX - 15, nx);
            } else if (prev.vehicle === 'walk') {
              const onPortPier = ny >= 555 && ny <= 655;
              const maxWalkX = onPortPier ? 1705 : CITY_WORLD.seaX - 15;
              if (nx > maxWalkX) nx = maxWalkX;
            } else if (prev.vehicle === 'bike' || prev.vehicle === 'auto' || prev.vehicle === 'car') {
              if (nx > CITY_WORLD.seaX - 15) {
                nx = CITY_WORLD.seaX - 15;
              }
            }

            // Building Wall Collision ("பில்டிங் பக்கத்துல போனா பில்டிங்கை இடிக்கிற மாதிரி")
            if (prev.vehicle !== 'helicopter') {
              const pad = prev.vehicle === 'walk' ? 12 : 18;
              for (const b of CITY_BUILDINGS) {
                const hitX = nx >= b.x - pad && nx <= b.x + b.w + pad;
                const hitY = ny >= b.y - pad && ny <= b.y + b.h + pad;
                if (hitX && hitY) {
                  nx = prev.x;
                  ny = prev.y;
                  if (Date.now() - lastBumpRef.current > 1400) {
                    lastBumpRef.current = Date.now();
                    if (soundRef.current && prev.vehicle !== 'walk') {
                      audioRef.current?.playHitDamage();
                    }
                    setBumpNotice(`💥 ${b.name} Wall! Walk to Front Door to Enter`);
                    window.setTimeout(() => setBumpNotice(null), 1600);
                  }
                  break;
                }
              }
            }

            const nextAngle =
              viewModeRef.current === '3d'
                ? prev.angle + turnDelta
                : Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
            audioRef.current?.setVehicleSpeed(vx !== 0 || vy !== 0 ? 0.85 : 0.15);
            setSpeedKmh(vx !== 0 || vy !== 0 ? Math.round(spd * 18) : 0);
            return {
              ...prev,
              x: nx,
              y: ny,
              facing: vx !== 0 ? (vx > 0 ? 1 : -1) : prev.facing,
              angle: viewModeRef.current === '2d' && prev.vehicle === 'walk' ? 0 : nextAngle,
              moving: vx !== 0 || vy !== 0,
              landedBuildingId: null,
            };
          });
        } else if (p.moving) {
          audioRef.current?.setVehicleSpeed(0.1);
          setSpeedKmh(0);
          setPlayer((prev) => ({ ...prev, moving: false }));
        }
      }

      // Advance GTA Weapon Shots & Check Gangster Hits -> Cash Drops + Wanted Stars!
      if (shotsRef.current.length > 0) {
        const nextShots: typeof shotsRef.current = [];
        for (const s of shotsRef.current) {
          const sx = s.x + s.vx;
          const sy = s.y + s.vy;
          const sDist = s.dist + Math.hypot(s.vx, s.vy);
          const hitGangster = citizensRef.current.find(
            (c) =>
              (c.kind === 'gangster' || c.kind === 'car') &&
              Math.hypot(c.x - sx, c.y - sy) < 34
          );
          if (hitGangster) {
            if (soundRef.current) audioRef.current?.playHitDamage();
            setWantedStars((w) => Math.min(5, w + 1));
            lastWantedDecayRef.current = Date.now();
            setCashDrops((prev) => [
              ...prev,
              { id: Date.now() + Math.random(), x: hitGangster.x, y: hitGangster.y, amount: 250 },
            ]);
            // Respawn gangster elsewhere
            setCitizens((prev) =>
              prev.map((c) =>
                c.id === hitGangster.id
                  ? { ...c, x: 450 + Math.random() * 800, y: 580 + (Math.random() - 0.5) * 80 }
                  : c
              )
            );
          } else if (sDist < 420) {
            nextShots.push({ ...s, x: sx, y: sy, dist: sDist });
          }
        }
        setShots(nextShots);
      }

      // Collect Cash Drops when walking/driving over them
      if (cashDropsRef.current.length > 0) {
        const p = playerRef.current;
        const collected = cashDropsRef.current.filter(
          (d) => Math.hypot(d.x - p.x, d.y - p.y) < 42
        );
        if (collected.length > 0) {
          const total = collected.reduce((acc, d) => acc + d.amount, 0);
          setCash((c) => c + total);
          setCashDrops((prev) => prev.filter((d) => !collected.includes(d)));
          if (soundRef.current) audioRef.current?.playNetCapture();
        }
      }

      // Police Chase when Wanted Stars >= 1
      if (wantedRef.current >= 1 && !activeBuilding) {
        const p = playerRef.current;
        setPoliceCars((prev) =>
          prev.map((cop) => {
            const dx = p.x - cop.x;
            const dy = p.y - cop.y;
            const dist = Math.hypot(dx, dy) || 1;
            const copSpd = 2.6 + wantedRef.current * 0.45;
            const nx = Math.min(CITY_WORLD.seaX - 25, cop.x + (dx / dist) * copSpd);
            const ny = cop.y + (dy / dist) * copSpd;
            if (dist < 28 && tick % 30 === 0) {
              setHealth((hp) => Math.max(15, hp - 5));
            }
            return {
              ...cop,
              x: nx,
              y: ny,
              angle: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
            };
          })
        );
        if (Date.now() - lastWantedDecayRef.current > 14000) {
          lastWantedDecayRef.current = Date.now();
          setWantedStars((w) => Math.max(0, w - 1));
        }
      }

      // Move living NPCs, Gangsters, Traffic & Superman every frame
      setCitizens((prev) =>
        prev.map((c) => {
          let nx = c.x + c.vx;
          let ny = c.y + c.vy;
          let nvx = c.vx;
          let nvy = c.vy;

          if (c.kind === 'superman') {
            if (nx < 160 || nx > CITY_WORLD.width - 140) nvx = -nvx;
            if (ny < 110 || ny > CITY_WORLD.height - 160) nvy = -nvy;
          } else {
            if (nx < 140 || nx > CITY_WORLD.seaX - 60) nvx = -nvx;
            if (ny < 120 || ny > CITY_WORLD.height - 120) nvy = -nvy;
          }
          return { ...c, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );

      // Broadcast player position every ~12 frames & trigger occasional NPC banter when close
      if (tick % 12 === 0) {
        const p = playerRef.current;
        channelRef.current?.postMessage({
          type: 'pos',
          peerId: myPeerIdRef.current,
          x: p.x,
          y: p.y,
          vehicle: p.vehicle,
        });

        if (Date.now() - lastNpcSpeakRef.current > 11000) {
          const closeNpc = citizensRef.current.find(
            (c) =>
              (c.kind === 'gangster' || c.kind === 'pedestrian') &&
              Math.hypot(c.x - p.x, c.y - p.y) < 110
          );
          if (closeNpc) {
            lastNpcSpeakRef.current = Date.now();
            const line =
              closeNpc.lines[Math.floor(Math.random() * closeNpc.lines.length)];
            setMessages((prev) => [
              ...prev.slice(-24),
              {
                id: Date.now(),
                sender: closeNpc.name,
                text: line,
                tone: closeNpc.kind === 'gangster' ? 'gangster' : 'citizen',
              },
            ]);
            speakText(line, closeNpc.kind === 'gangster' ? 0.8 : 1.1);
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeBuilding, speakText]);

  // Camera offset to keep player centered
  const camX = Math.max(
    0,
    Math.min(CITY_WORLD.width - vpSize.w, player.x - vpSize.w / 2)
  );
  const camY = Math.max(
    0,
    Math.min(CITY_WORLD.height - vpSize.h, player.y - vpSize.h / 2)
  );

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F7F7F9] flex flex-col">
      {/* Top City Control Bar */}
      <div className="bg-white border-b border-[#E9E9EC] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:bg-[#F5EEFF] px-3 py-1.5 text-xs font-bold text-[#0B0B0D]"
          >
            <Home className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>Website</span>
          </button>
          <div>
            <h1 className="font-display text-sm sm:text-base font-extrabold text-[#0B0B0D] leading-tight">
              INMY CITY · Open World
            </h1>
            <p className="text-[11px] text-[#6B6870]">
              Player:{' '}
              <strong className="text-[#0B0B0D]">{playerName || 'Hero'}</strong> · Mode:{' '}
              <strong className="text-[#9C2FF1] uppercase">{player.vehicle}</strong>{' '}
              · Move: WASD / Arrows · Mount: E · Enter: Enter
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setPlayerCostume((c) =>
                c === 'veshti' ? 'tshirt' : c === 'tshirt' ? 'pantshirt' : 'veshti'
              )
            }
            className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] px-3 py-1.5 text-xs font-extrabold"
          >
            <span>
              👕{' '}
              {playerCostume === 'veshti'
                ? 'Veshti & Shirt'
                : playerCostume === 'tshirt'
                ? 'T-Shirt & Watch'
                : 'Pant & Shirt'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
            className="inline-flex items-center gap-1 rounded-full bg-[#0B0B0D] text-[#FBBF24] border border-[#F59E0B] px-3 py-1.5 text-xs font-extrabold"
          >
            <span>{viewMode === '3d' ? '🎮 3D INMY View' : '🗺️ 2D Map View'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1.5 text-xs font-bold text-[#0B0B0D]"
          >
            {soundOn ? (
              <Volume2 className="w-3.5 h-3.5 text-[#9C2FF1]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#6B6870]" />
            )}
            <span>{soundOn ? 'Voice On' : 'Muted'}</span>
          </button>
          <button
            type="button"
            onClick={() => setChatOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] text-white px-3.5 py-1.5 text-xs font-bold"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>City Voice Chat</span>
          </button>
        </div>
      </div>

      {/* Main Interactive City World Viewport */}
      <div
        ref={viewportRef}
        className="relative flex-1 min-h-[540px] overflow-hidden bg-[#ECECEF] select-none"
      >
        {viewMode === '3d' ? (
          <City3DView
            player={player}
            playerCostume={playerCostume}
            parkedVehicles={parkedVehicles}
            citizens={citizens}
            policeCars={policeCars}
            wantedStars={wantedStars}
            shots={shots}
            cashDrops={cashDrops}
            isSittingAtMeeting={isSittingAtMeeting}
            throwingMango={throwingMango}
          />
        ) : (
          /* Camera World Canvas (2D Top-Down) */
          <div
            style={{
              width: CITY_WORLD.width,
              height: CITY_WORLD.height,
              transform: `translate3d(${-camX}px, ${-camY}px, 0)`,
            }}
            className="absolute top-0 left-0 will-change-transform"
          >
          {/* City Grass / Ground Base */}
          <div className="absolute inset-0 bg-[#E8ECE6]" />

          {/* City Asphalt Streets + Crosswalks + Sidewalk Curbs */}
          <div
            style={{ left: 80, top: 610, width: 1475, height: 86 }}
            className="absolute bg-[#1F2937] border-y-[6px] border-[#D1D5DB] shadow-inner"
          >
            <div className="w-full h-0.5 border-t-2 border-dashed border-[#FBBF24] mt-[36px]" />
            {/* Zebra Crosswalks */}
            {[350, 600, 1035, 1450].map((cx) => (
              <div
                key={cx}
                style={{ left: cx - 80 }}
                className="absolute top-1.5 bottom-1.5 w-8 flex flex-col justify-between py-1"
              >
                {[0, 1, 2, 3, 4].map((s) => (
                  <div key={s} className="h-2 bg-white/85 rounded-sm" />
                ))}
              </div>
            ))}
          </div>
          <div
            style={{ left: 120, top: 365, width: 1380, height: 52 }}
            className="absolute bg-[#27272A] border-y-2 border-white/70"
          >
            <div className="w-full h-0.5 border-t-2 border-dashed border-white/60 mt-[22px]" />
          </div>
          <div
            style={{ left: 585, top: 120, width: 64, height: 1060 }}
            className="absolute bg-[#27272A] border-x-2 border-white/70"
          />
          <div
            style={{ left: 1020, top: 120, width: 64, height: 1060 }}
            className="absolute bg-[#27272A] border-x-2 border-white/70"
          />
          <div
            style={{ left: 1435, top: 120, width: 64, height: 1060 }}
            className="absolute bg-[#27272A] border-x-2 border-white/70"
          />

          {/* Sandy Beach & Ocean / Sea ("கடல்") */}
          <div
            style={{ left: CITY_WORLD.seaX - 42, top: 0, width: 46, height: CITY_WORLD.height }}
            className="absolute bg-[#FDE68A]"
          />
          <div
            style={{ left: CITY_WORLD.seaX, top: 0, width: CITY_WORLD.width - CITY_WORLD.seaX, height: CITY_WORLD.height }}
            className="absolute bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#0369A1] overflow-hidden"
          >
            {/* Animated Sea Waves */}
            {[160, 340, 520, 740, 960, 1140].map((wy, idx) => (
              <motion.div
                key={wy}
                animate={{ x: [0, 36, 0] }}
                transition={{ duration: 3.2 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ top: wy, left: 60 + (idx % 2) * 120 }}
                className="absolute w-36 h-1.5 rounded-full bg-white/35"
              />
            ))}
            <div className="absolute top-6 right-8 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-xs font-extrabold text-white tracking-wider uppercase">
              🌊 INMY Sea · Sail Boat or Fly Chopper
            </div>
          </div>

          {/* Realistic Walkable Wooden Port & Pier Boardwalk ("போர்ட்") */}
          <div
            style={{ left: CITY_WORLD.seaX - 55, top: 555, width: 225, height: 98 }}
            className="absolute rounded-r-2xl bg-[#78350F] border-4 border-[#451A03] shadow-2xl overflow-hidden flex flex-col justify-between p-2"
          >
            {/* Wooden Planks Texture */}
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent, transparent 14px, #451A03 14px, #451A03 17px)',
              }}
            />
            <div className="relative flex justify-between px-2">
              {[0, 1, 2, 3, 4].map((p) => (
                <span key={p} className="w-2.5 h-2.5 rounded-full bg-[#D97706] border border-[#451A03]" />
              ))}
            </div>
            <div className="relative text-center text-[11px] font-extrabold tracking-widest uppercase text-[#FEF3C7] drop-shadow">
              ⚓ INMY PORT PIER · WALK TO BOAT
            </div>
            <div className="relative flex justify-between px-2">
              {[0, 1, 2, 3, 4].map((p) => (
                <span key={p} className="w-2.5 h-2.5 rounded-full bg-[#D97706] border border-[#451A03]" />
              ))}
            </div>
          </div>

          {/* Realistic 3D Architectural City Buildings + MoU Colleges */}
          {CITY_BUILDINGS.map((b) => (
            <div
              key={b.id}
              style={{
                left: b.x,
                top: b.y,
                width: b.w,
                height: b.h,
                backgroundColor: b.color,
                borderColor: b.accent,
                boxShadow: '12px 16px 0px rgba(15, 23, 42, 0.28), 0 24px 40px rgba(0,0,0,0.18)',
              }}
              className="absolute rounded-2xl border-2 p-3 flex flex-col justify-between"
            >
              {/* Coastal Island Pad for PSG & Hindusthan */}
              {b.coastal && (
                <div className="-z-10 absolute -inset-6 rounded-3xl bg-[#FEF3C7] border-4 border-[#FDE68A] shadow-xl" />
              )}

              {/* Rooftop Architectural Details (AC Chiller Units & Helipad) */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    style={{ backgroundColor: b.accent }}
                    className="inline-block rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                  >
                    {b.category === 'hq'
                      ? 'INMY HQ'
                      : b.category === 'mou'
                      ? 'MoU Partner'
                      : b.category === 'academy'
                      ? 'Courses'
                      : 'App Studio'}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-extrabold text-[#0B0B0D]">
                    {b.name}
                  </h3>
                  <p className="text-[10px] text-[#6B6870] font-medium">{b.subtitle}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded bg-[#CBD5E1] border border-[#64748B] grid grid-cols-2 gap-0.5 p-0.5" title="Rooftop HVAC">
                    <span className="rounded-full bg-[#475569]" />
                    <span className="rounded-full bg-[#475569]" />
                  </div>
                  {b.hasHelipad && (
                    <div
                      title="Helicopter Landing Pad"
                      className="w-9 h-9 rounded-full bg-[#0B0B0D] text-[#FBBF24] border-2 border-[#F59E0B] flex items-center justify-center text-xs font-extrabold shrink-0 shadow-md"
                    >
                      H
                    </div>
                  )}
                </div>
              </div>

              {/* Glass Curtain-Wall Facade Windows with Sky Reflection */}
              <div className="grid grid-cols-5 gap-1.5 my-2 bg-[#0F172A]/5 p-1.5 rounded-xl border border-[#CBD5E1]">
                {[0, 1, 2, 3, 4].map((wIdx) => (
                  <div
                    key={wIdx}
                    className="h-6 rounded bg-gradient-to-br from-[#DBEAFE] via-[#EFF6FF] to-[#93C5FD]/60 border border-[#94A3B8]/50"
                  />
                ))}
              </div>

              {/* Lit Architectural Lobby Entrance */}
              <div className="flex items-center justify-between pt-1 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                  <span className="text-[10px] font-semibold text-[#475569]">
                    {b.workers.length} working inside
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => enterBuilding(b)}
                  className="rounded-lg bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white px-3 py-1 text-[10px] font-bold shadow transition-colors"
                >
                  Enter Lobby
                </button>
              </div>
            </div>
          ))}

          {/* Parked Vehicles (Realistic GTA-Style Bike, Car, Helicopter, Boat) */}
          {parkedVehicles.map((v) => (
            <div
              key={v.type}
              style={{ left: v.x - 42, top: v.y - 34 }}
              className="absolute flex flex-col items-center pointer-events-none"
            >
              <div className="rounded-full bg-[#0B0B0D]/90 text-[#FBBF24] border border-[#F59E0B] px-2 py-0.5 text-[9px] font-extrabold shadow-sm mb-0.5">
                {v.type === 'bike'
                  ? '🏍️ Bike (E)'
                  : v.type === 'car'
                  ? '🚗 Car (E)'
                  : v.type === 'helicopter'
                  ? '🚁 Chopper (E)'
                  : '⛵ Boat (E)'}
              </div>
              {v.type === 'bike' ? (
                <svg width="64" height="36" viewBox="0 0 74 54" fill="none">
                  <circle cx="16" cy="40" r="10" fill="#0B0B0D" />
                  <circle cx="58" cy="40" r="10" fill="#0B0B0D" />
                  <path d="M16 40 L34 24 L52 24 L58 40" stroke="#9C2FF1" strokeWidth="5" strokeLinecap="round" />
                </svg>
              ) : v.type === 'car' ? (
                <svg width="84" height="42" viewBox="0 0 92 54" fill="none">
                  <path d="M8 34 L18 18 L66 18 L82 30 L82 40 H8 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.6" />
                  <path d="M24 21 H58 L66 29 H20 Z" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.5" />
                  <circle cx="24" cy="42" r="8" fill="#0B0B0D" />
                  <circle cx="68" cy="42" r="8" fill="#0B0B0D" />
                </svg>
              ) : v.type === 'helicopter' ? (
                <svg width="96" height="52" viewBox="0 0 108 68" fill="none">
                  <path d="M12 34 L46 38 L46 44 L12 40 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                  <ellipse cx="64" cy="40" rx="26" ry="14" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                  <line x1="18" y1="18" x2="100" y2="18" stroke="#0B0B0D" strokeWidth="4" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="84" height="44" viewBox="0 0 96 54" fill="none">
                  <path d="M8 30 L88 30 L74 46 H20 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                  <rect x="34" y="18" width="24" height="12" rx="3" fill="#9C2FF1" />
                </svg>
              )}
            </div>
          ))}

          {/* Cash Drops (💵 +$250) */}
          {cashDrops.map((d) => (
            <motion.div
              key={d.id}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              style={{ left: d.x - 16, top: d.y - 16 }}
              className="absolute rounded-full bg-[#16A34A] text-white border-2 border-white px-2 py-0.5 text-[10px] font-extrabold shadow-lg pointer-events-none"
            >
              💵 +${d.amount}
            </motion.div>
          ))}

          {/* Active Blaster Shots */}
          {shots.map((s) => (
            <div
              key={s.id}
              style={{ left: s.x - 5, top: s.y - 5 }}
              className="absolute w-3 h-3 rounded-full bg-[#F97316] ring-2 ring-[#FEF08A] pointer-events-none"
            />
          ))}

          {/* Police Patrol Cars (Active when Wanted Stars >= 1) */}
          {wantedStars >= 1 &&
            policeCars.map((cop) => (
              <div
                key={cop.id}
                style={{
                  transform: `translate3d(${cop.x - 36}px, ${cop.y - 20}px, 0) rotate(${cop.angle}deg)`,
                }}
                className="absolute top-0 left-0 pointer-events-none z-10"
              >
                <svg width="72" height="40" viewBox="0 0 92 54" fill="none">
                  <path d="M8 34 L18 18 L66 18 L82 30 L82 40 H8 Z" fill="#0B0B0D" stroke="#FFFFFF" strokeWidth="2.4" />
                  <rect x="34" y="18" width="24" height="22" fill="#FFFFFF" />
                  <motion.rect
                    x="40"
                    y="12"
                    width="12"
                    height="6"
                    rx="2"
                    animate={{ fill: ['#EF4444', '#3B82F6', '#EF4444'] }}
                    transition={{ duration: 0.3, repeat: Infinity }}
                  />
                  <circle cx="24" cy="42" r="8" fill="#0B0B0D" />
                  <circle cx="68" cy="42" r="8" fill="#0B0B0D" />
                </svg>
              </div>
            ))}

          {/* Living City NPCs: Pedestrians, Gangsters, Traffic Cars/Bikes, Superman */}
          {citizens.map((c) => (
            <div
              key={c.id}
              style={{
                transform: `translate3d(${c.x - 20}px, ${c.y - 24}px, 0)`,
              }}
              className="absolute top-0 left-0 pointer-events-none"
            >
              <div
                className={`mb-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-extrabold shadow-sm ${
                  c.kind === 'gangster'
                    ? 'bg-[#0B0B0D] text-[#FBBF24] border border-[#F59E0B]'
                    : c.kind === 'superman'
                    ? 'bg-[#9C2FF1] text-white'
                    : 'bg-white text-[#0B0B0D] border border-[#D6D6DA]'
                }`}
              >
                {c.kind === 'gangster'
                  ? `🕶️ ${c.name}`
                  : c.kind === 'superman'
                  ? '🦸 Superman'
                  : c.kind === 'car'
                  ? '🚙 Traffic'
                  : c.kind === 'bike'
                  ? '🏍️ Rider'
                  : `🚶 ${c.name}`}
              </div>
              {c.kind === 'car' ? (
                <svg width="66" height="36" viewBox="0 0 92 54" fill="none" className="mx-auto">
                  <path d="M8 34 L18 18 L66 18 L82 30 L82 40 H8 Z" fill={c.color} stroke="#0B0B0D" strokeWidth="2.4" />
                  <circle cx="24" cy="42" r="8" fill="#0B0B0D" />
                  <circle cx="68" cy="42" r="8" fill="#0B0B0D" />
                </svg>
              ) : c.kind === 'bike' ? (
                <svg width="52" height="34" viewBox="0 0 74 54" fill="none" className="mx-auto">
                  <circle cx="16" cy="40" r="10" fill="#0B0B0D" />
                  <circle cx="58" cy="40" r="10" fill="#0B0B0D" />
                  <path d="M16 40 L34 24 L50 24 L58 40" stroke={c.color} strokeWidth="5" strokeLinecap="round" />
                </svg>
              ) : c.kind === 'superman' ? (
                <svg width="56" height="36" viewBox="0 0 64 40" fill="none" className="mx-auto">
                  <path d="M6 16 L34 14 L24 28 Z" fill="#EF4444" />
                  <circle cx="44" cy="14" r="7" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="1.8" />
                  <rect x="24" y="12" width="18" height="10" rx="4" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
                </svg>
              ) : (
                <svg width="34" height="44" viewBox="0 0 40 52" fill="none" className="mx-auto">
                  <circle cx="20" cy="12" r="7.5" fill="#F7F7F9" stroke="#0B0B0D" strokeWidth="1.8" />
                  {c.kind === 'gangster' && <rect x="15" y="10" width="10" height="3.5" rx="1" fill="#0B0B0D" />}
                  <rect x="13" y="21" width="14" height="16" rx="4" fill={c.color} stroke="#0B0B0D" strokeWidth="1.6" />
                  <motion.path
                    animate={{ d: ['M16 37 L12 49 M24 37 L28 49', 'M16 37 L23 49 M24 37 L17 49'] }}
                    transition={{ duration: 0.35, repeat: Infinity }}
                    stroke="#0B0B0D"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          ))}

          {/* Other Real-Time Players (via BroadcastChannel) */}
          {Object.values(peerPlayers).map((peer) => (
            <div
              key={peer.name}
              style={{ transform: `translate3d(${peer.x - 20}px, ${peer.y - 24}px, 0)` }}
              className="absolute top-0 left-0 pointer-events-none"
            >
              <div className="mb-0.5 whitespace-nowrap rounded-full bg-[#10B981] text-white px-2 py-0.5 text-[9.5px] font-extrabold shadow">
                🟢 {peer.name} ({peer.vehicle})
              </div>
              <div className="mx-auto w-7 h-7 rounded-full bg-[#10B981] border-2 border-white shadow-md" />
            </div>
          ))}

          {/* YOU (GTA-Style Rotating Hero / Bike / Car / Helicopter / Boat) */}
          <div
            style={{
              transform: `translate3d(${player.x - 36}px, ${player.y - 32}px, 0) rotate(${
                player.vehicle === 'walk' ? 0 : player.angle
              }deg) scaleX(${
                player.vehicle === 'walk'
                  ? player.facing
                  : Math.abs(player.angle) > 90
                  ? 1
                  : 1
              })`,
              transition: 'transform 90ms linear',
            }}
            className="absolute top-0 left-0 pointer-events-none z-20"
          >
            {player.vehicle === 'walk' && (
              <svg width="56" height="60" viewBox="0 0 56 60" fill="none">
                <circle cx="28" cy="14" r="9" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.2" />
                <rect x="23" y="11.5" width="10" height="4" rx="1.5" fill="#0B0B0D" />
                <rect x="19" y="24" width="18" height="20" rx="5" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
                <motion.path
                  animate={player.moving ? { d: ['M23 44 L17 56 M33 44 L39 56', 'M23 44 L31 56 M33 44 L25 56'] } : { d: 'M23 44 L21 56 M33 44 L35 56' }}
                  transition={{ duration: 0.25, repeat: player.moving ? Infinity : 0 }}
                  stroke="#0B0B0D"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {player.vehicle === 'bike' && (
              <svg width="74" height="54" viewBox="0 0 74 54" fill="none">
                <circle cx="16" cy="40" r="10" fill="#0B0B0D" />
                <circle cx="58" cy="40" r="10" fill="#0B0B0D" />
                <path d="M16 40 L34 24 L50 24 L58 40" stroke="#9C2FF1" strokeWidth="5" strokeLinecap="round" />
                <circle cx="38" cy="12" r="7.5" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                <path d="M31 20 H44 L40 32 H30 Z" fill="#FBBF24" stroke="#0B0B0D" strokeWidth="1.6" />
              </svg>
            )}
            {player.vehicle === 'car' && (
              <svg width="92" height="54" viewBox="0 0 92 54" fill="none">
                <path d="M8 34 L18 18 L66 18 L82 30 L82 40 H8 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                <path d="M24 21 H58 L66 29 H20 Z" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.5" />
                <circle cx="24" cy="42" r="8" fill="#0B0B0D" />
                <circle cx="68" cy="42" r="8" fill="#0B0B0D" />
                <circle cx="84" cy="33" r="3" fill="#FEF08A" />
              </svg>
            )}
            {player.vehicle === 'helicopter' && (
              <svg width="108" height="68" viewBox="0 0 108 68" fill="none">
                <path d="M12 34 L46 38 L46 44 L12 40 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2" />
                <ellipse cx="64" cy="40" rx="26" ry="14" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                <path d="M62 28 C78 28, 86 34, 86 42 H62 Z" fill="#F5EEFF" stroke="#0B0B0D" strokeWidth="1.6" />
                <motion.line
                  x1="14"
                  y1="14"
                  x2="104"
                  y2="14"
                  stroke="#0B0B0D"
                  strokeWidth="4"
                  strokeLinecap="round"
                  animate={{ scaleX: [1, 0.12, 1] }}
                  transition={{ duration: 0.15, repeat: Infinity }}
                  style={{ transformOrigin: '59px 14px' }}
                />
              </svg>
            )}
            {player.vehicle === 'boat' && (
              <svg width="96" height="54" viewBox="0 0 96 54" fill="none">
                <path d="M8 30 L88 30 L74 46 H20 Z" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="2.4" />
                <rect x="34" y="18" width="24" height="12" rx="3" fill="#9C2FF1" />
                <circle cx="46" cy="14" r="6" fill="#FBBF24" stroke="#0B0B0D" strokeWidth="1.6" />
              </svg>
            )}
          </div>
        </div>
        )}

        {/* ================= CLASSIC GTA HUD (TOP-RIGHT: CASH, HEALTH, WANTED STARS, MISSION) ================= */}
        <div className="absolute right-3 top-3 z-30 flex flex-col items-end gap-1.5 pointer-events-none">
          <div className="rounded-2xl bg-[#0B0B0D]/90 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-2xl text-right">
            <div className="font-display text-lg font-black tracking-tight text-[#22C55E] leading-none">
              ${cash.toLocaleString()}
            </div>
            <div className="mt-1.5 flex items-center justify-end gap-2">
              <div className="w-24 h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  style={{ width: `${health}%` }}
                  className="h-full bg-[#22C55E] transition-all"
                />
              </div>
              <span className="text-[10px] font-bold text-white/80">
                {speedKmh > 0 ? `${speedKmh} KM/H` : 'HP'}
              </span>
            </div>
            {/* Wanted Level Stars */}
            <div className="mt-1.5 flex items-center justify-end gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 ${
                    s <= wantedStars
                      ? 'text-[#FBBF24] fill-[#FBBF24] animate-pulse'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#0B0B0D]/85 border border-[#F59E0B]/50 px-3 py-1.5 text-[10.5px] font-bold text-[#FBBF24] shadow-lg max-w-[230px] text-right">
            🎯 {MISSIONS[missionIdx]?.label} (+${MISSIONS[missionIdx]?.reward})
          </div>

          {cmParty && (
            <div
              style={{ borderColor: cmParty.color }}
              className="rounded-xl bg-[#0B0B0D]/90 border-2 px-3 py-1 text-[11px] font-extrabold text-white shadow-lg"
            >
              👑 CM / PM · {cmParty.symbol} {cmParty.tamilName}
            </div>
          )}

          {inventory.length > 0 && (
            <div className="rounded-xl bg-white/95 border border-[#E9E9EC] px-2.5 py-1 text-[10px] font-bold text-[#0B0B0D] shadow max-w-[230px] text-right">
              🎒 {inventory.slice(-3).join(' · ')}
            </div>
          )}
        </div>

        {/* Realistic Vehicle Boarding Action Animation */}
        {boardingAction && (
          <motion.div
            initial={{ scale: 0.75, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            className="absolute inset-x-0 bottom-24 z-40 text-center pointer-events-none"
          >
            <div className="inline-flex items-center gap-3 rounded-2xl bg-[#0B0B0D]/95 border-2 border-[#9C2FF1] px-5 py-3 text-white shadow-2xl">
              <motion.span
                animate={{ x: [0, 8, 0], rotate: [0, -12, 0] }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="text-2xl"
              >
                {boardingAction.type === 'car'
                  ? '🚗'
                  : boardingAction.type === 'bike'
                  ? '🏍️'
                  : boardingAction.type === 'helicopter'
                  ? '🚁'
                  : '⛵'}
              </motion.span>
              <div className="text-left">
                <div className="text-xs font-extrabold text-[#FBBF24] uppercase tracking-wider">
                  Boarding Action
                </div>
                <div className="text-xs font-semibold">
                  {boardingAction.type === 'car'
                    ? 'Opening Door & Hopping Into Sports Car...'
                    : boardingAction.type === 'bike'
                    ? 'Swinging Leg Over Bike & Kickstarting...'
                    : boardingAction.type === 'helicopter'
                    ? 'Climbing into Cockpit & Spooling Rotors...'
                    : 'Leaping onto Speed Boat from Port Pier...'}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* MISSION PASSED! Classic GTA Banner */}
        {missionPassedBanner && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-x-0 top-1/3 z-50 text-center pointer-events-none"
          >
            <div className="inline-block rounded-2xl bg-[#0B0B0D]/95 border-2 border-[#F59E0B] px-8 py-4 shadow-2xl">
              <div className="font-display text-2xl sm:text-4xl font-black text-[#FBBF24] tracking-wide">
                {missionPassedBanner}
              </div>
            </div>
          </motion.div>
        )}

        {/* ================= GTA-STYLE RADAR MINIMAP (TOP-LEFT SIDE) ================= */}
        <div className="absolute left-3 top-3 z-30 w-44 sm:w-48 rounded-2xl border-2 border-[#0B0B0D] bg-[#111827]/90 backdrop-blur-md p-2 shadow-2xl">
          <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-wider text-[#FBBF24] mb-1 px-0.5">
            <span>🗺️ INMY City Map</span>
            <span className="text-white/70">INMY Radar</span>
          </div>
          <svg
            viewBox={`0 0 ${CITY_WORLD.width} ${CITY_WORLD.height}`}
            className="w-full h-24 rounded-xl bg-[#1F2937] border border-white/15"
          >
            {/* Sea on Radar */}
            <rect
              x={CITY_WORLD.seaX}
              y={0}
              width={CITY_WORLD.width - CITY_WORLD.seaX}
              height={CITY_WORLD.height}
              fill="#0284C7"
            />
            {/* Roads on Radar */}
            <rect x={80} y={610} width={1475} height={70} fill="#4B5563" />
            <rect x={120} y={365} width={1380} height={48} fill="#4B5563" />
            <rect x={585} y={120} width={60} height={1060} fill="#4B5563" />
            <rect x={1020} y={120} width={60} height={1060} fill="#4B5563" />
            <rect x={1435} y={120} width={60} height={1060} fill="#4B5563" />

            {/* Party Stage, Kabaddi & Cricket Markers on Radar */}
            <circle cx={520} cy={800} r={28} fill="#9C2FF1" />
            <circle cx={520} cy={1320} r={32} fill="#F97316" />
            <circle cx={1120} cy={1320} r={34} fill="#16A34A" />

            {/* Buildings on Radar */}
            {CITY_BUILDINGS.map((b) => (
              <rect
                key={b.id}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={24}
                fill={b.accent}
                fillOpacity="0.88"
                stroke="#FFFFFF"
                strokeWidth="12"
              />
            ))}

            {/* Parked Vehicles */}
            {parkedVehicles.map((v) => (
              <circle
                key={v.type}
                cx={v.x}
                cy={v.y}
                r={26}
                fill="#FBBF24"
              />
            ))}

            {/* Gangsters & Citizens */}
            {citizens.map((c) => (
              <circle
                key={c.id}
                cx={c.x}
                cy={c.y}
                r={20}
                fill={c.kind === 'gangster' ? '#EF4444' : '#A78BFA'}
              />
            ))}

            {/* Live Player Radar Marker */}
            <circle
              cx={player.x}
              cy={player.y}
              r={44}
              fill="#FFFFFF"
              stroke="#9C2FF1"
              strokeWidth="20"
            />
          </svg>
        </div>

        {/* Context Action Prompts (Mount Vehicle / Land Helicopter / Enter Building) */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-2 z-30">
          {nearbyVehicle && (
            <button
              type="button"
              onClick={handleMountOrExit}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] hover:bg-[#841EE0] text-white px-4 py-2 text-xs font-extrabold shadow-xl border-2 border-white animate-bounce"
            >
              {nearbyVehicle.type === 'boat' ? (
                <Anchor className="w-4 h-4" />
              ) : nearbyVehicle.type === 'helicopter' ? (
                <Navigation className="w-4 h-4" />
              ) : (
                <Car className="w-4 h-4" />
              )}
              <span>Drive / Ride {nearbyVehicle.label} (E)</span>
            </button>
          )}

          {player.vehicle !== 'walk' && (
            <button
              type="button"
              onClick={handleMountOrExit}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0D] text-white px-4 py-2 text-xs font-bold shadow-lg"
            >
              <span>Exit {player.vehicle} (E)</span>
            </button>
          )}

          {player.vehicle === 'helicopter' && nearbyBuilding && (
            <button
              type="button"
              onClick={handleLandOnRooftop}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] text-[#0B0B0D] px-4 py-2 text-xs font-extrabold shadow-lg"
            >
              <span>Land on {nearbyBuilding.name} (L)</span>
            </button>
          )}

          {nearbyBuilding && (
            <button
              type="button"
              onClick={() => enterBuilding(nearbyBuilding)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0B0B0D] border-2 border-[#9C2FF1] px-4 py-2 text-xs font-extrabold shadow-xl"
            >
              <CornerDownLeft className="w-3.5 h-3.5 text-[#9C2FF1]" />
              <span>Enter {nearbyBuilding.name} (Enter)</span>
            </button>
          )}

          {/* Party Meeting Stage, Kabaddi Court & Cricket Match Context Buttons */}
          {Math.hypot(player.x - 520, player.y - 800) < 130 && (
            <button
              type="button"
              onClick={() => {
                if (isSittingAtMeeting) {
                  setIsSittingAtMeeting(false);
                } else {
                  setPlayer((p) => ({ ...p, x: 520, y: 845, angle: -90, vehicle: 'walk' }));
                  setIsSittingAtMeeting(true);
                  speakText('Welcome to the INMY City Party Meeting! Together we build our future!', 0.9);
                  setCash((c) => c + 150);
                  setSportsBanner('🎤 ATTENDING PARTY MEETING! +$150');
                  window.setTimeout(() => setSportsBanner(null), 2800);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#9C2FF1] text-white px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>{isSittingAtMeeting ? 'Stand Up from Meeting' : '🪑 Sit & Watch Party Meeting (+$150)'}</span>
            </button>
          )}

          {/* Dedicated Kabaddi Ground (x: 520, y: 1320) */}
          {Math.hypot(player.x - 520, player.y - 1320) < 140 && (
            <button
              type="button"
              onClick={() => {
                speakText('Kabaddi! Kabaddi! Kabaddi! Super Raid Point!', 1.08);
                if (soundRef.current) audioRef.current?.playNetCapture();
                setCash((c) => c + 250);
                setSportsBanner('🤼 KABADDI SUPER RAID WIN! +$250');
                window.setTimeout(() => setSportsBanner(null), 2800);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] text-white px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>🤼 Join Kabaddi Match (+$250)</span>
            </button>
          )}

          {/* Dedicated Cricket Stadium (x: 1120, y: 1320) */}
          {Math.hypot(player.x - 1120, player.y - 1320) < 150 && (
            <button
              type="button"
              onClick={() => {
                if (soundRef.current) audioRef.current?.playHitDamage();
                speakText('Massive Sixer! What a shot in INMY Cricket Stadium!', 1.05);
                setCash((c) => c + 300);
                setSportsBanner('🏏 CRICKET SIXER HIT! +$300');
                window.setTimeout(() => setSportsBanner(null), 2800);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] text-white px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>🏏 Play Cricket &amp; Hit SIX (+$300)</span>
            </button>
          )}

          {/* Celebrity & Kerala Chenda Melam Drums (x: 340, y: 920) */}
          {Math.hypot(player.x - 340, player.y - 920) < 125 && (
            <button
              type="button"
              onClick={() => {
                if (soundRef.current) audioRef.current?.playChendaDrum();
                speakText('Welcome Celebrity! Kerala Chenda Melam Drums!', 1.02);
                setCash((c) => c + 150);
                setSportsBanner('🥁 KERALA CHENDA MELAM DRUMS! +$150');
                window.setTimeout(() => setSportsBanner(null), 2800);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D97706] text-white px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>🥁 Play Kerala Chenda Drums (+$150)</span>
            </button>
          )}

          {/* Video Cameraman Boy (x: 470, y: 840) */}
          {Math.hypot(player.x - 470, player.y - 840) < 110 && (
            <button
              type="button"
              onClick={() => {
                speakText('Action! Recording INMY City Live Video!', 1.06);
                setCash((c) => c + 50);
                setSportsBanner('🎥 ON LIVE CAMERA! +$50');
                window.setTimeout(() => setSportsBanner(null), 2400);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0EA5E9] text-white px-4 py-2 text-xs font-extrabold shadow-xl"
            >
              <span>🎥 Wave to Cameraman (+$50)</span>
            </button>
          )}

          {/* Throw Stone at Mango Tree (x: 560, y: 980 or x: 980, y: 760) */}
          {(Math.hypot(player.x - 560, player.y - 980) < 125 ||
            Math.hypot(player.x - 980, player.y - 760) < 125) && (
            <button
              type="button"
              onClick={() => {
                setThrowingMango(true);
                if (soundRef.current) audioRef.current?.playStoneMango();
                window.setTimeout(() => setThrowingMango(false), 750);
                setHealth((hp) => Math.min(100, hp + 20));
                setCash((c) => c + 50);
                setSportsBanner('🥭 STONE HIT! FRESH MANGO! +20 HP · +$50');
                window.setTimeout(() => setSportsBanner(null), 2600);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] text-[#0B0B0D] px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>🪨 Throw Stone at Mango (+$50)</span>
            </button>
          )}

          {/* Drinking Water Fountain (x: 480, y: 720) */}
          {Math.hypot(player.x - 480, player.y - 720) < 115 && (
            <button
              type="button"
              onClick={() => {
                if (soundRef.current) audioRef.current?.playDrinkWater();
                setHealth((hp) => Math.min(100, hp + 15));
                setSportsBanner('💧 FRESH WATER! +15 HP');
                window.setTimeout(() => setSportsBanner(null), 2200);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7] text-white px-4 py-2 text-xs font-extrabold shadow-xl"
            >
              <span>💧 Drink Water (+15 HP)</span>
            </button>
          )}

          {/* Tamil Nadu Temple Gopuram Darshan (x: 920, y: 800) */}
          {Math.hypot(player.x - 920, player.y - 800) < 130 && (
            <button
              type="button"
              onClick={() => {
                if (soundRef.current) audioRef.current?.playTempleBell();
                setHealth((hp) => Math.min(100, hp + 30));
                setSportsBanner('🛕 கோவில் தரிசனம்! பிரசாதம் +30 HP');
                window.setTimeout(() => setSportsBanner(null), 2600);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#DC2626] text-white px-4 py-2 text-xs font-extrabold shadow-xl animate-bounce"
            >
              <span>🛕 Ring Temple Bell & Darshan (+30 HP)</span>
            </button>
          )}

          {/* Marina Beach Sundal & Bhajji Stall (x: 1510, y: 790) */}
          {Math.hypot(player.x - 1510, player.y - 790) < 125 && (
            <button
              type="button"
              onClick={() => {
                if (soundRef.current) audioRef.current?.playEatFood('dog');
                setHealth((hp) => Math.min(100, hp + 25));
                setSportsBanner('🏖️ மெரினா சுண்டல் & பஜ்ஜி! +25 HP');
                window.setTimeout(() => setSportsBanner(null), 2600);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] text-white px-4 py-2 text-xs font-extrabold shadow-xl"
            >
              <span>🏖️ Marina Sundal & Bhajji (+25 HP)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              speakText('Vaazhga! Vaazhga! INMY City Vaazhga!', 0.95);
              setSportsBanner('🚩 கட்சி ஊர்வலம்: வாழ்க! வாழ்க!');
              window.setTimeout(() => setSportsBanner(null), 2400);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0D] text-[#FBBF24] border border-[#F59E0B] px-3.5 py-2 text-xs font-extrabold shadow-xl"
          >
            <span>🚩 வாழ்க!</span>
          </button>

          <button
            type="button"
            onClick={handleFireWeapon}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white px-4 py-2 text-xs font-extrabold shadow-xl"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fire (F)</span>
          </button>
        </div>

        {/* Left Side D-Pad Console (Fixed for reliable tap + hold on Mobile & Desktop!) */}
        <div className="absolute left-3 bottom-4 z-30 grid grid-cols-3 gap-1 rounded-2xl border border-[#E9E9EC] bg-white/95 backdrop-blur-md p-1.5 shadow-xl touch-none select-none">
          <div />
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              startConsoleKey('arrowup');
            }}
            onPointerUp={() => stopConsoleKey('arrowup')}
            onPointerCancel={() => stopConsoleKey('arrowup')}
            className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D] touch-none"
            aria-label="Move Forward"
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
            className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D] touch-none"
            aria-label="Turn / Move Left"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-9 h-9 rounded-xl bg-[#F5EEFF] flex items-center justify-center text-[9px] font-extrabold text-[#9C2FF1]">
            INMY
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              startConsoleKey('arrowright');
            }}
            onPointerUp={() => stopConsoleKey('arrowright')}
            onPointerCancel={() => stopConsoleKey('arrowright')}
            className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D] touch-none"
            aria-label="Turn / Move Right"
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
            className="p-2.5 rounded-xl bg-[#F7F7F9] hover:bg-[#F5EEFF] active:bg-[#9C2FF1] active:text-white text-[#0B0B0D] touch-none"
            aria-label="Move Backward"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <div />
        </div>

        {/* Live Voice Chat Panel */}
        {chatOpen && (
          <div className="absolute right-3 bottom-4 z-30 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-[#E9E9EC] bg-white/95 backdrop-blur-md shadow-2xl overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 bg-[#0B0B0D] text-white flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Users className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>INMY City Voice Chat</span>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 h-44 overflow-y-auto space-y-2 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-2.5 py-1.5 ${
                    m.isMe
                      ? 'bg-[#9C2FF1] text-white ml-6'
                      : m.tone === 'gangster'
                      ? 'bg-[#FEF3C7] text-[#92400E] mr-4 border border-[#F59E0B]/40'
                      : 'bg-[#F7F7F9] text-[#0B0B0D] mr-4'
                  }`}
                >
                  <span className="block text-[10px] font-extrabold opacity-80">
                    {m.sender}
                  </span>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>

            <div className="px-2.5 pb-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => handleSendChat('Hey Gangster! Back off!')}
                className="rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] px-2.5 py-1 text-[10px] font-bold"
              >
                ⚔️ Challenge
              </button>
              <button
                type="button"
                onClick={() => handleSendChat('Heading to PSG MoU Campus!')}
                className="rounded-full bg-[#F5EEFF] text-[#9C2FF1] px-2.5 py-1 text-[10px] font-bold"
              >
                👋 Say Hi
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="border-t border-[#E9E9EC] p-2 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type to speak in City..."
                className="flex-1 rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1.5 text-xs focus:outline-none focus:border-[#9C2FF1]"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-[#9C2FF1] text-white"
                aria-label="Send Voice Chat"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* Building Wall Bump Notice */}
        {(bumpNotice || sportsBanner) && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#0B0B0D]/90 text-[#FBBF24] border border-[#F59E0B] px-4 py-1.5 text-xs font-extrabold shadow-xl pointer-events-none">
            {sportsBanner || bumpNotice}
          </div>
        )}

        {/* ================= WELCOME NAME PROMPT ON ENTERING CITY ================= */}
        {nameModalOpen && (
          <div className="absolute inset-0 z-50 bg-[#0B0B0D]/70 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const finalName = nameInput.trim() || 'INMY Hero';
                setPlayerName(finalName);
                myPeerIdRef.current = finalName;
                if (typeof window !== 'undefined') {
                  window.localStorage.setItem('inmy_city_name', finalName);
                }
                setNameModalOpen(false);
                audioRef.current?.unlock();
                speakText(`Welcome to INMY City, ${finalName}!`, 1.05);
              }}
              className="w-full max-w-md rounded-3xl bg-white border-2 border-[#9C2FF1] p-6 shadow-2xl"
            >
              <span className="inline-block rounded-full bg-[#F5EEFF] text-[#9C2FF1] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider">
                Welcome to INMY City
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0B0B0D]">
                Enter Your Name
              </h2>
              <p className="mt-1 text-xs text-[#6B6870]">
                Your name will appear in INMY City Voice Chat and 3D Open World!
              </p>
              <input
                type="text"
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g., Siva, Arjun, Priya..."
                className="mt-4 w-full rounded-xl border border-[#D6D6DA] bg-[#F7F7F9] px-4 py-2.5 text-sm font-semibold text-[#0B0B0D] focus:outline-none focus:border-[#9C2FF1]"
              />
              <button
                type="submit"
                className="mt-4 w-full rounded-xl bg-[#9C2FF1] hover:bg-[#841EE0] text-white py-2.5 text-sm font-extrabold shadow-lg transition-colors"
              >
                🚀 Enter INMY City
              </button>
            </form>
          </div>
        )}

        {/* ================= FULL-SCREEN 3D BUILDING INTERIOR + FLOATING OPTIONS DRAWER ================= */}
        {activeBuilding && (
          <div className="absolute inset-0 z-40 bg-[#0F172A]">
            {/* Full-Screen 3D Interior World */}
            <BuildingInteriorScene
              building={activeBuilding}
              playerName={playerName}
              onSpeak={speakText}
              onEarnCash={(amount, banner) => {
                setCash((c) => c + amount);
                if (soundRef.current) audioRef.current?.playRedemptionChime();
                setMissionPassedBanner(banner);
                window.setTimeout(() => setMissionPassedBanner(null), 2800);
              }}
            />

            {/* Top-Right Building Exit & Options Toggle */}
            <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInteriorPanelOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E9E9EC] text-[#0B0B0D] px-3.5 py-2 text-xs font-extrabold shadow-xl"
              >
                <Building2 className="w-3.5 h-3.5 text-[#9C2FF1]" />
                <span>{interiorPanelOpen ? 'Hide Options' : 'Building Options'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveBuilding(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[#0B0B0D] hover:bg-[#EF4444] text-white px-4 py-2 text-xs font-extrabold shadow-xl transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Exit Building</span>
              </button>
            </div>

            {/* Collapsible Right-Side Floating Building Options Card */}
            {interiorPanelOpen && (
              <div className="absolute right-3 top-14 bottom-4 z-30 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-md border border-[#E9E9EC] shadow-2xl p-4">
                <div className="border-b border-[#E9E9EC] pb-3">
                  <span
                    style={{ backgroundColor: activeBuilding.accent }}
                    className="inline-block rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white"
                  >
                    Inside {activeBuilding.category}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-extrabold text-[#0B0B0D]">
                    {activeBuilding.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B6870]">
                    {activeBuilding.description}
                  </p>
                </div>

                {/* Live Team */}
                <div className="mt-3">
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#6B6870] mb-2">
                    Team Working Inside ({activeBuilding.workers.length})
                  </h3>
                  <div className="space-y-2">
                    {activeBuilding.workers.map((w) => (
                      <div
                        key={w.name}
                        className="rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#0B0B0D]">
                            {w.name}{' '}
                            <span className="text-[10.5px] font-semibold text-[#9C2FF1]">
                              · {w.role}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#6B6870]">{w.task}</div>
                        </div>
                        <span className="text-[10px] font-bold text-[#9C2FF1]">⌨️</span>
                      </div>
                    ))}
                  </div>
                </div>

              {/* Shop Counter (Milk & Tea Kadai / Grand Shopping Mall) */}
              {activeBuilding.shopItems && (
                <div className="mt-6 border-t border-[#E9E9EC] pt-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] mb-3">
                    🛍️ Shop &amp; Buy Items (Cash: ${cash})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeBuilding.shopItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleBuyItem(item)}
                        className="rounded-2xl border border-[#E9E9EC] bg-[#FFFBEB] hover:bg-[#FEF3C7] p-3 flex items-center justify-between text-left transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{item.emoji}</span>
                          <div>
                            <div className="text-xs font-extrabold text-[#0B0B0D]">{item.name}</div>
                            {item.hpBoost && (
                              <div className="text-[10px] font-semibold text-[#16A34A]">
                                +{item.hpBoost} HP Energy
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="rounded-full bg-[#0B0B0D] text-[#FBBF24] px-3 py-1 text-xs font-extrabold">
                          Buy ${item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* IT Company Workstation (Sit & Work at Computer -> Earn $300) */}
              {activeBuilding.category === 'it' && (
                <div className="mt-6 border-t border-[#E9E9EC] pt-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0EA5E9] mb-2">
                    💻 Your IT Workstation
                  </h3>
                  <p className="text-xs text-[#6B6870] mb-3">
                    Sit at the computer desk, write &amp; deploy code, and earn $300 salary!
                  </p>
                  {workingIt ? (
                    <div className="rounded-2xl bg-[#F0F9FF] border border-[#0EA5E9]/40 p-4">
                      <div className="flex justify-between text-xs font-bold text-[#0369A1] mb-1.5">
                        <span>⌨️ Sitting at Desk &amp; Coding...</span>
                        <span>{workProgress}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#BAE6FD] overflow-hidden">
                        <div
                          style={{ width: `${workProgress}%` }}
                          className="h-full bg-[#0EA5E9] transition-all duration-300"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartItWork}
                      className="rounded-xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white px-5 py-2.5 text-xs font-extrabold shadow-md"
                    >
                      💻 Sit at Computer &amp; Work (+$300)
                    </button>
                  )}
                </div>
              )}

              {/* CM / PM Election HQ (Join TTK, TNK, ADNK, BJP & Win!) */}
              {activeBuilding.category === 'election' && (
                <div className="mt-6 border-t border-[#E9E9EC] pt-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F59E0B] mb-2">
                    🏛️ Join a Party &amp; Contest for CM / PM
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                    {POLITICAL_PARTIES.map((party) => {
                      const active = selectedParty?.id === party.id;
                      return (
                        <button
                          key={party.id}
                          type="button"
                          onClick={() => setSelectedParty(party)}
                          style={{
                            borderColor: active ? party.color : '#E9E9EC',
                            backgroundColor: active ? `${party.color}18` : '#F7F7F9',
                          }}
                          className="rounded-2xl border-2 p-3 text-center transition-all"
                        >
                          <div className="text-2xl">{party.symbol}</div>
                          <div className="mt-1 text-xs font-extrabold text-[#0B0B0D]">
                            {party.tamilName}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {electionRunning ? (
                    <div className="rounded-2xl bg-[#FFFBEB] border border-[#F59E0B] p-4">
                      <div className="flex justify-between text-xs font-extrabold text-[#92400E] mb-1.5">
                        <span>🗳️ Counting Votes for {selectedParty?.tamilName}...</span>
                        <span>{electionVotes}%</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#FDE68A] overflow-hidden">
                        <div
                          style={{ width: `${electionVotes}%` }}
                          className="h-full bg-[#F59E0B] transition-all duration-300"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!selectedParty}
                      onClick={handleContestElection}
                      className="rounded-xl bg-[#0B0B0D] disabled:opacity-40 hover:bg-[#9C2FF1] text-[#FBBF24] hover:text-white px-5 py-2.5 text-xs font-extrabold shadow-lg transition-colors"
                    >
                      {cmParty
                        ? `👑 Elected CM / PM (${cmParty.tamilName}) · Re-Contest`
                        : '🗳️ Contest Election & Become CM / PM (+$2,000)'}
                    </button>
                  )}
                </div>
              )}

              {/* Course Departments (Inside INMY Academy Building) */}
              {activeBuilding.departments && (
                <div className="mt-6 border-t border-[#E9E9EC] pt-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#9C2FF1] mb-3 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    <span>Academy Course Departments</span>
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {activeBuilding.departments.map((dept, idx) => (
                      <button
                        key={dept.name}
                        type="button"
                        onClick={() => setSelectedDeptIdx(idx)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          selectedDeptIdx === idx
                            ? 'bg-[#9C2FF1] text-white'
                            : 'bg-[#F5EEFF] text-[#352673] hover:bg-[#E9D5FF]'
                        }`}
                      >
                        {dept.name}
                      </button>
                    ))}
                  </div>
                  {activeBuilding.departments[selectedDeptIdx] && (
                    <div className="rounded-2xl border border-[#9C2FF1]/25 bg-[#F5EEFF] p-4">
                      <h4 className="font-display text-base font-extrabold text-[#0B0B0D]">
                        {activeBuilding.departments[selectedDeptIdx].name}
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-[#352673]">
                        <strong>Stack &amp; Skills:</strong>{' '}
                        {activeBuilding.departments[selectedDeptIdx].focus}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#6B6870]">
                        <strong>Capstone Projects:</strong>{' '}
                        {activeBuilding.departments[selectedDeptIdx].projects}
                      </p>
                    </div>
                  )}
                </div>
              )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
