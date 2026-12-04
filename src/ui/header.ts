import { CHAPTERS, type ChapterSectionId } from '../config/chapters';
import { PROFILE } from '../data/portfolio';
import type { NavSectionId } from '../scroll/chapters';
import { downloadIcon, nauticalStarIcon } from './icons';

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

  // Soft 96px feather scrim only (zero boxes, zero hard band, pointer-events-none wrapper)
  const header = document.createElement('header');
  header.className =
    'atlas-header pointer-events-none fixed top-0 right-0 left-0 z-30 h-24 px-4 pt-4 sm:px-6 lg:px-8';

  const headerInner = document.createElement('div');
  headerInner.className =
    'atlas-header-content mx-auto flex max-w-7xl items-center justify-between gap-4';

  // Top-left: plain unboxed compass glyph + Outfit medium wordmark
  const brandLink = document.createElement('a');
  brandLink.href = `#${CHAPTERS[0].sectionId}`;
  brandLink.className =
    'hero-copy-shadow ink-primary pointer-events-auto inline-flex min-h-10 shrink-0 items-center gap-2 font-sans text-sm font-medium tracking-wide whitespace-nowrap transition-opacity hover:opacity-85 sm:text-base';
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

  // Top-right (Desktop >= 768px only): clean unboxed Resume text link + 14px download icon
  const resumeLink = document.createElement('a');
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.target = '_blank';
  resumeLink.rel = 'noopener noreferrer';
  resumeLink.className =
    'hero-copy-shadow ink-primary pointer-events-auto hidden min-h-10 shrink-0 items-center gap-1.5 font-sans text-sm font-medium whitespace-nowrap transition-colors hover:text-[var(--accent)] md:inline-flex';
  resumeLink.append(
    downloadIcon('accent-warm-text h-3.5 w-3.5 shrink-0'),
    document.createTextNode('Resume'),
  );

  headerInner.append(brandLink, resumeLink);
  header.append(headerInner);

  // Subtle auto-hide on downward scroll past the hero; reveals cleanly on scroll-up or keyboard focus
  let lastScrollY = window.scrollY;
  let isHidden = false;
  let scrollRafPending = false;

  const setHidden = (next: boolean): void => {
    if (isHidden === next) return;
    isHidden = next;
    document.documentElement.classList.toggle('header-hidden', next);
  };

  const syncVisibilityFromScroll = (): void => {
    scrollRafPending = false;
    if (document.documentElement.classList.contains('horizon-view')) {
      setHidden(false);
      lastScrollY = window.scrollY;
      return;
    }
    const curY = window.scrollY;
    const heroThreshold = Math.max(180, window.innerHeight * 0.42);
    if (curY <= heroThreshold) {
      setHidden(false);
    } else if (curY > lastScrollY + 6) {
      setHidden(true);
    } else if (curY < lastScrollY - 4) {
      setHidden(false);
    }
    lastScrollY = curY;
  };

  const handleScroll = (): void => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(syncVisibilityFromScroll);
    }
  };

  const handleFocusIn = (): void => {
    setHidden(false);
  };

  syncVisibilityFromScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  header.addEventListener('focusin', handleFocusIn);

  return {
    element: header,
    setActiveNav(_navId: ChapterSectionId): void {
      // Top chrome stays whisper-quiet; chapter navigation lives in the bottom Log Pose bar
    },
    closeMobileDrawer(): void {
      // Managed directly by bottom mobile voyage sheet
    },
    dispose(): void {
      window.removeEventListener('scroll', handleScroll);
      header.removeEventListener('focusin', handleFocusIn);
      document.documentElement.classList.remove('header-hidden');
    },
  };
}
