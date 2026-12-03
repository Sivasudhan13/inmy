import { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../data/company';

export function useActiveSection(): string {
  const [activeId, setActiveId] = useState<string>('home');

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.id);

    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.32;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPos >= top) {
            current = id;
          }
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return activeId;
}
