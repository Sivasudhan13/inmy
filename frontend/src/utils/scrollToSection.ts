import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

export function scrollToSection(sectionId: string) {
  const cleanId = sectionId.replace(/^#/, '');
  if (cleanId === 'home' || cleanId === 'top') {
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }

  const target = document.getElementById(cleanId);
  if (!target) return;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset: -72, duration: 1.1 });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}
