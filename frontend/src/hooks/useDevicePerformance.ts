import { useEffect, useState } from 'react';

export interface PerformanceProfile {
  enableHeavy3D: boolean;
  isTouchDevice: boolean;
  isLowPower: boolean;
}

export function useDevicePerformance(): PerformanceProfile {
  const [profile, setProfile] = useState<PerformanceProfile>(() => {
    if (typeof window === 'undefined') {
      return { enableHeavy3D: true, isTouchDevice: false, isLowPower: false };
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isLowPower = reduced || cores <= 2;
    return {
      enableHeavy3D: !isLowPower,
      isTouchDevice: isTouch,
      isLowPower,
    };
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const reduced = mediaQuery.matches;
      const cores = navigator.hardwareConcurrency || 4;
      const isTouch = window.matchMedia('(pointer: coarse)').matches;
      const isLowPower = reduced || cores <= 2;
      setProfile({
        enableHeavy3D: !isLowPower,
        isTouchDevice: isTouch,
        isLowPower,
      });
    };
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  return profile;
}
