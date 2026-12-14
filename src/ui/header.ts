import { CHAPTERS, type ChapterSectionId } from '../config/chapters';
import { PROFILE } from '../data/portfolio';
import type { NavSectionId } from '../scroll/chapters';
import { downloadIcon, nauticalStarIcon, socialIcon } from './icons';

export interface HeaderOptions {
  readonly onNavigateNav?: (navId: NavSectionId) => void;
}

export interface HeaderHandle {
  readonly element: HTMLElement;
  readonly setActiveNav: (navId: NavSectionId) => void;
  readonly closeMobileDrawer: () => void;
  readonly dispose: () => void;
}

export function createHeader(options: HeaderOptions = {}): HeaderHandle {
  const { onNavigateNav } = options;

  // Soft feather scrim only (pointer-events-none wrapper)
  const header = document.createElement('header');
  header.id = 'site-header';
  header.className =
    'atlas-header pointer-events-none fixed top-0 right-0 left-0 z-30 h-16 px-4 pt-3 sm:px-6 lg:px-10';

  const headerInner = document.createElement('div');
  headerInner.className =
    'atlas-header-content mx-auto flex max-w-[1440px] items-center justify-between gap-3';

  // Top-left: plain unboxed compass glyph + Outfit medium wordmark
  const brandLink = document.createElement('a');
  brandLink.href = `#${CHAPTERS[0].sectionId}`;
  brandLink.className =
    'hero-copy-shadow ink-primary tactile-press pointer-events-auto inline-flex min-h-10 shrink-0 items-center gap-2 font-sans text-sm font-medium tracking-wide whitespace-nowrap transition-opacity hover:opacity-85 sm:text-base';
  brandLink.append(nauticalStarIcon('accent-warm-text h-4 w-4 shrink-0'));
  const brandSpan = document.createElement('span');
  brandSpan.textContent = PROFILE.brandTag;
  brandLink.append(brandSpan);
  brandLink.addEventListener('click', (e) => {
    if (onNavigateNav) {
      e.preventDefault();
      onNavigateNav(CHAPTERS[0].sectionId);
    }
  });

  // Top-right: dark glass pill group (GitHub + LinkedIn icons + Resume visible across all viewports)
  const rightPillGroup = document.createElement('div');
  rightPillGroup.className =
    'surface-pill pointer-events-auto inline-flex items-center gap-1 rounded-full p-1 shadow-md';

  for (const s of PROFILE.socials) {
    const iconLink = document.createElement('a');
    iconLink.href = s.href;
    iconLink.target = '_blank';
    iconLink.rel = 'noopener noreferrer';
    iconLink.setAttribute('aria-label', `${s.label} profile`);
    iconLink.title = s.label;
    iconLink.className =
      'ink-secondary tactile-press inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-white/8 hover:text-[#F4F0E6] sm:h-8 sm:w-8';
    iconLink.append(socialIcon(s.id, 'h-3.5 w-3.5 sm:h-4 sm:w-4'));
    rightPillGroup.append(iconLink);
  }

  const divider = document.createElement('span');
  divider.setAttribute('aria-hidden', 'true');
  divider.className = 'mx-0.5 h-3.5 w-px bg-[rgba(244,240,230,0.14)] sm:h-4';
  rightPillGroup.append(divider);

  const resumeLink = document.createElement('a');
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.target = '_blank';
  resumeLink.rel = 'noopener noreferrer';
  resumeLink.className =
    'ink-primary tactile-press inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 font-sans text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/8 hover:text-[#E2B96F] sm:h-8 sm:gap-1.5 sm:px-3 sm:text-sm';
  resumeLink.append(
    downloadIcon('accent-warm-text h-3.5 w-3.5 shrink-0'),
    document.createTextNode('Resume'),
  );

  rightPillGroup.append(resumeLink);
  headerInner.append(brandLink, rightPillGroup);
  header.append(headerInner);

  // Subtle backdrop step past scrollY > 48 while keeping Resume & socials permanently accessible
  let isScrolled = false;
  let scrollRafPending = false;

  const setScrolled = (next: boolean): void => {
    if (isScrolled === next) return;
    isScrolled = next;
    document.documentElement.classList.toggle('header-scrolled', next);
  };

  const syncHeaderFromScroll = (): void => {
    scrollRafPending = false;
    setScrolled(window.scrollY > 48);
  };

  const handleScroll = (): void => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(syncHeaderFromScroll);
    }
  };

  syncHeaderFromScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  return {
    element: header,
    setActiveNav(_navId: ChapterSectionId): void {
      // Chapter navigation lives in the bottom Log Pose bar
    },
    closeMobileDrawer(): void {
      // Managed directly by bottom mobile voyage sheet
    },
    dispose(): void {
      window.removeEventListener('scroll', handleScroll);
      document.documentElement.classList.remove('header-scrolled');
    },
  };
}
