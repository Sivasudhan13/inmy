import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createSignalAudio, SignalAudioEngine } from '../utils/signalAudio';

export type VehicleKind = 'car' | 'helicopter';
export type CursedAnimal =
  | 'snake'
  | 'dog'
  | 'bear'
  | 'elephant'
  | 'kangaroo'
  | 'camel'
  | 'horse'
  | 'pig';

interface VehicleCruiserContextValue {
  pickedVehicle: VehicleKind | null;
  cursedAnimal: CursedAnimal | null;
  isDropped: boolean;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  pickVehicle: (kind: VehicleKind) => void;
  dropVehicle: () => void;
  boardVehicle: () => void;
  exitVehicle: () => void;
  triggerCurse: (animal?: CursedAnimal) => void;
  redeemCurse: () => void;
  audioEngine: SignalAudioEngine | null;
}

const VehicleCruiserContext = createContext<VehicleCruiserContextValue | null>(null);

export const VehicleCruiserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [pickedVehicle, setPickedVehicle] = useState<VehicleKind | null>(null);
  const [cursedAnimal, setCursedAnimal] = useState<CursedAnimal | null>(null);
  const [isDropped, setIsDropped] = useState(false);
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const audioRef = useRef<SignalAudioEngine | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = createSignalAudio();
  }

  useEffect(() => {
    const unlockOnce = () => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnce, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      audioRef.current?.stopVehicleLoop();
    };
  }, []);

  const setSoundEnabled = useCallback((v: boolean) => {
    setSoundEnabledState(v);
    soundRef.current = v;
    if (v) {
      audioRef.current?.unlock();
    } else {
      audioRef.current?.stopVehicleLoop();
    }
  }, []);

  const pickVehicle = useCallback((kind: VehicleKind) => {
    audioRef.current?.unlock();
    setPickedVehicle(kind);
    setIsDropped(false);
    if (soundRef.current) {
      audioRef.current?.playVehicleStart(kind);
      audioRef.current?.startVehicleLoop(kind);
    }
  }, []);

  const dropVehicle = useCallback(() => {
    setIsDropped(true);
    audioRef.current?.stopVehicleLoop();
  }, []);

  const boardVehicle = useCallback(() => {
    setIsDropped(false);
    if (pickedVehicle && soundRef.current) {
      audioRef.current?.unlock();
      audioRef.current?.playVehicleStart(pickedVehicle);
      audioRef.current?.startVehicleLoop(pickedVehicle);
    }
  }, [pickedVehicle]);

  const exitVehicle = useCallback(() => {
    setPickedVehicle(null);
    setCursedAnimal(null);
    setIsDropped(false);
    audioRef.current?.stopVehicleLoop();
  }, []);

  const triggerCurse = useCallback((animal?: CursedAnimal) => {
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
    audioRef.current?.stopVehicleLoop();
    if (soundRef.current) {
      audioRef.current?.playCurseThunder();
    }
    setCursedAnimal(chosen);
    setIsDropped(false);
  }, []);

  const redeemCurse = useCallback(() => {
    setCursedAnimal(null);
    if (soundRef.current) {
      audioRef.current?.playRedemptionChime();
    }
  }, []);

  // Keep loop synced if soundEnabled is toggled while flying/driving
  useEffect(() => {
    if (!pickedVehicle || isDropped || cursedAnimal) {
      audioRef.current?.stopVehicleLoop();
      return;
    }
    if (soundEnabled) {
      audioRef.current?.startVehicleLoop(pickedVehicle);
    } else {
      audioRef.current?.stopVehicleLoop();
    }
  }, [pickedVehicle, isDropped, cursedAnimal, soundEnabled]);

  return (
    <VehicleCruiserContext.Provider
      value={{
        pickedVehicle,
        cursedAnimal,
        isDropped,
        soundEnabled,
        setSoundEnabled,
        pickVehicle,
        dropVehicle,
        boardVehicle,
        exitVehicle,
        triggerCurse,
        redeemCurse,
        audioEngine: audioRef.current,
      }}
    >
      {children}
    </VehicleCruiserContext.Provider>
  );
};

export function useVehicleCruiser() {
  const ctx = useContext(VehicleCruiserContext);
  if (!ctx) {
    throw new Error('useVehicleCruiser must be used inside VehicleCruiserProvider');
  }
  return ctx;
}
