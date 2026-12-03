export function scrollToSection(idOrSelector: string) {
  const cleanId = idOrSelector.replace(/^#/, '');
  const target = document.getElementById(cleanId);
  if (!target) return;

  const headerOffset = 64;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);
  window.scrollTo({ top, behavior: 'smooth' });
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
