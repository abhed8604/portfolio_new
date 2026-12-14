import { CHAPTERS, type ChapterSectionId } from '../config/chapters';
import type { ClimateIndex, DotMatrixEngine } from '../graphics/engine';

export type NavSectionId = ChapterSectionId;

export interface ScrollChapterController {
  readonly getActiveChapter: () => ClimateIndex;
  readonly getActiveNavId: () => NavSectionId;
  readonly getScrollProgress: () => number;
  readonly getNeedleAngleDeg: () => number;
  readonly scrollToChapter: (chapter: ClimateIndex) => void;
  readonly scrollToSection: (sectionId: NavSectionId) => void;
  readonly setActive: (enabled: boolean) => void;
  readonly refresh: () => void;
  readonly dispose: () => void;
}

export interface ChapterControllerOptions {
  readonly sections: readonly HTMLElement[];
  readonly headerEl?: HTMLElement | null;
  readonly observeTarget?: HTMLElement | null;
  readonly engine: DotMatrixEngine;
  readonly onChapterChange?: (chapter: ClimateIndex, navId: NavSectionId) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function getDocumentOffsetTop(el: HTMLElement | null | undefined): number {
  if (!el) return 0;
  return el.getBoundingClientRect().top + window.scrollY;
}

export function createChapterController(
  options: ChapterControllerOptions,
): ScrollChapterController {
  const { sections, headerEl, observeTarget, engine, onChapterChange } = options;

  let sec1Top = 100;
  let sec2Top = 200;
  let sec3Top = 300;
  let sec4Top = 400;

  let trans0Start = 50;
  let trans0End = 100;
  let trans1Start = 150;
  let trans1End = 200;
  let trans2Start = 250;
  let trans2End = 300;
  let trans3Start = 350;
  let trans3End = 400;

  let docHeight = 1;
  let maxScroll = 1;

  let targetY = window.scrollY;
  let smoothY = window.scrollY;
  let velocity = 0;
  let activeChapter: ClimateIndex = 0;
  let activeNavId: NavSectionId = CHAPTERS[0].sectionId;
  let scrollProgress = 0;
  let needleAngleDeg = -36;
  let rafId: number | null = null;
  let lastTs = 0;
  let controllerActive = true;
  let disposed = false;

  // Scalar scratch variables — zero heap allocations inside requestAnimationFrame
  let evalPrimary: ClimateIndex = 0;
  let evalSecondary: ClimateIndex = 0;
  let evalBlend = 0;
  let evalDominant: ClimateIndex = 0;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
  let pointerListenerActive = false;

  function measure(): void {
    const vh = Math.max(1, window.innerHeight);
    docHeight = Math.max(vh, document.documentElement.scrollHeight);
    maxScroll = Math.max(1, docHeight - vh);

    sec1Top = Math.max(120, getDocumentOffsetTop(sections[1]));
    sec2Top = Math.max(sec1Top + 120, getDocumentOffsetTop(sections[2]));
    sec3Top = Math.max(sec2Top + 120, getDocumentOffsetTop(sections[3]));
    sec4Top = Math.max(sec3Top + 120, getDocumentOffsetTop(sections[4]));

    // Wide atmospheric crossfade window (~340px) while active UI chapter snaps at midpoint
    const lead = Math.min(vh * 0.28, 240);
    const tail = Math.min(vh * 0.12, 100);
    const maxProbe = maxScroll + vh * 0.52;

    trans0Start = Math.max(vh * 0.42, sec1Top - lead);
    trans0End = Math.min(maxProbe - 36, Math.max(trans0Start + 32, sec1Top + tail));

    trans1Start = Math.max(trans0End + 16, sec2Top - lead);
    trans1End = Math.min(maxProbe - 24, Math.max(trans1Start + 32, sec2Top + tail));

    trans2Start = Math.max(trans1End + 16, sec3Top - lead);
    trans2End = Math.min(maxProbe - 12, Math.max(trans2Start + 32, sec3Top + tail));

    trans3Start = Math.max(trans2End + 16, sec4Top - lead);
    trans3End = Math.min(maxProbe, Math.max(trans3Start + 32, sec4Top + tail));

    const firstSec = sections[0];
    if (window.innerWidth >= 1024 && firstSec) {
      const railRect = firstSec.getBoundingClientRect();
      if (railRect.width > 0) {
        engine.setContentEdgeX(railRect.right / Math.max(1, window.innerWidth));
      }
    } else {
      engine.setContentEdgeX(0);
    }
  }

  function resolveDominantChapter(y: number): ClimateIndex {
    if (y <= 24) {
      return 0;
    }
    const vh = Math.max(1, window.innerHeight);
    if (y + vh >= docHeight - 32) {
      return 4;
    }
    const probeY = y + vh * 0.52;
    if (probeY >= (trans3Start + trans3End) * 0.5) return 4;
    if (probeY >= (trans2Start + trans2End) * 0.5) return 3;
    if (probeY >= (trans1Start + trans1End) * 0.5) return 2;
    if (probeY >= (trans0Start + trans0End) * 0.5) return 1;
    return 0;
  }

  function evaluateClimateProbe(y: number): void {
    if (y <= 24) {
      evalPrimary = 0;
      evalSecondary = 0;
      evalBlend = 0;
      return;
    }

    const vh = Math.max(1, window.innerHeight);
    if (y + vh >= docHeight - 32) {
      evalPrimary = 4;
      evalSecondary = 4;
      evalBlend = 0;
      return;
    }

    const probeY = y + vh * 0.52;
    if (probeY <= trans0Start) {
      evalPrimary = 0;
      evalSecondary = 0;
      evalBlend = 0;
    } else if (probeY < trans0End) {
      evalPrimary = 0;
      evalSecondary = 1;
      evalBlend = smootherstep(trans0Start, trans0End, probeY);
    } else if (probeY <= trans1Start) {
      evalPrimary = 1;
      evalSecondary = 1;
      evalBlend = 0;
    } else if (probeY < trans1End) {
      evalPrimary = 1;
      evalSecondary = 2;
      evalBlend = smootherstep(trans1Start, trans1End, probeY);
    } else if (probeY <= trans2Start) {
      evalPrimary = 2;
      evalSecondary = 2;
      evalBlend = 0;
    } else if (probeY < trans2End) {
      evalPrimary = 2;
      evalSecondary = 3;
      evalBlend = smootherstep(trans2Start, trans2End, probeY);
    } else if (probeY <= trans3Start) {
      evalPrimary = 3;
      evalSecondary = 3;
      evalBlend = 0;
    } else if (probeY < trans3End) {
      evalPrimary = 3;
      evalSecondary = 4;
      evalBlend = smootherstep(trans3Start, trans3End, probeY);
    } else {
      evalPrimary = 4;
      evalSecondary = 4;
      evalBlend = 0;
    }
  }

  function applyState(y: number, vel: number): void {
    if (!controllerActive) {
      return;
    }

    scrollProgress = clamp(y / maxScroll, 0, 1);
    evaluateClimateProbe(y);
    evalDominant = resolveDominantChapter(targetY);

    const vh = Math.max(1, window.innerHeight);
    const probeY = y + vh * 0.52;
    let localProgress = 0.5;
    if (evalDominant === 0) {
      localProgress = clamp(probeY / Math.max(1, trans0Start), 0, 1);
    } else if (evalDominant === 1) {
      localProgress = clamp((probeY - trans0End) / Math.max(1, trans1Start - trans0End), 0, 1);
    } else if (evalDominant === 2) {
      localProgress = clamp((probeY - trans1End) / Math.max(1, trans2Start - trans1End), 0, 1);
    } else if (evalDominant === 3) {
      localProgress = clamp((probeY - trans2End) / Math.max(1, trans3Start - trans2End), 0, 1);
    } else {
      localProgress = clamp((probeY - trans3End) / Math.max(1, maxScroll + vh - trans3End), 0, 1);
    }

    const continuousChapter = evalPrimary + evalBlend;
    const baseHeading = continuousChapter * 72;
    const scrollKick = clamp(vel * 0.18, -14, 14);
    needleAngleDeg = baseHeading + scrollKick;

    engine.setScrollProgress(scrollProgress);
    engine.setScrollVelocity(clamp(vel * 0.04, -1.2, 1.2));
    engine.setChapterLocalProgress(localProgress);
    engine.setClimateState(evalPrimary, evalSecondary, evalBlend);

    const nextNavId = CHAPTERS[evalDominant].sectionId;
    if (evalDominant !== activeChapter || nextNavId !== activeNavId) {
      activeChapter = evalDominant;
      activeNavId = nextNavId;
      document.documentElement.dataset.chapter =
        activeChapter === 0
          ? '0'
          : activeChapter === 1
            ? '1'
            : activeChapter === 2
              ? '2'
              : activeChapter === 3
                ? '3'
                : '4';
      onChapterChange?.(activeChapter, activeNavId);
    }
  }

  function scheduleTick(): void {
    if (rafId !== null || disposed || !controllerActive) {
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  const step = (now: number): void => {
    rafId = null;
    if (disposed || !controllerActive) {
      return;
    }

    const dt = lastTs === 0 ? 1 / 60 : Math.min(0.1, Math.max(0, (now - lastTs) * 0.001));
    lastTs = now;

    if (reducedMotionQuery.matches) {
      smoothY = targetY;
      velocity = 0;
      lastTs = 0;
      applyState(smoothY, 0);
      return;
    }

    const diff = targetY - smoothY;
    const prevY = smoothY;
    const alpha = 1 - Math.exp(-8.5 * Math.min(dt, 0.05));
    smoothY += diff * alpha;
    velocity = smoothY - prevY;

    if (Math.abs(diff) <= 0.25 && Math.abs(velocity) <= 0.05) {
      smoothY = targetY;
      velocity = 0;
      lastTs = 0;
      applyState(smoothY, 0);
      return;
    }

    applyState(smoothY, velocity);
    scheduleTick();
  };

  const handleScroll = (): void => {
    if (!controllerActive) {
      return;
    }
    targetY = window.scrollY;
    if (targetY <= 24 || reducedMotionQuery.matches) {
      smoothY = targetY;
      velocity = 0;
      lastTs = 0;
      applyState(smoothY, 0);
      return;
    }
    scheduleTick();
  };

  const handlePointerMove = (event: PointerEvent): void => {
    if (coarsePointerQuery.matches) {
      return;
    }
    const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (1 - event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    engine.setPointer(nx, ny);
  };

  const syncPointerMode = (): void => {
    if (coarsePointerQuery.matches) {
      if (pointerListenerActive) {
        window.removeEventListener('pointermove', handlePointerMove);
        pointerListenerActive = false;
      }
      engine.setPointer(0, 0);
    } else if (!pointerListenerActive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      pointerListenerActive = true;
    }
  };

  const handleResize = (): void => {
    if (!controllerActive) return;
    measure();
    targetY = window.scrollY;
    smoothY = targetY;
    lastTs = 0;
    applyState(smoothY, 0);
  };

  const handleWindowLoad = (): void => {
    if (!controllerActive) return;
    measure();
    targetY = window.scrollY;
    smoothY = targetY;
    applyState(smoothY, 0);
  };

  const scrollToSection = (sectionId: NavSectionId): void => {
    const idx = CHAPTERS.findIndex((c) => c.sectionId === sectionId);
    const targetEl = idx >= 0 ? sections[idx] : document.getElementById(sectionId);
    if (!targetEl) return;

    const vh = Math.max(1, window.innerHeight);
    // Use actual top chrome clearance (~54px) rather than full 96px feather scrim box
    const topBarClearance = headerEl ? Math.min(58, Math.max(48, headerEl.firstElementChild?.getBoundingClientRect().height ?? 54)) : 54;
    const dockClearance = 84;
    const safeH = Math.max(180, vh - topBarClearance - dockClearance);

    const rect = targetEl.getBoundingClientRect();
    const elTop = rect.top + window.scrollY;
    const elH = rect.height;

    const rawY =
      elH <= safeH
        ? elTop - topBarClearance - (safeH - elH) / 2
        : elTop - topBarClearance - 8;

    const scrollLimit = Math.max(0, document.documentElement.scrollHeight - vh);
    const destY = clamp(rawY, 0, scrollLimit);

    if (window.location.hash !== `#${sectionId}`) {
      history.replaceState(null, '', `#${sectionId}`);
    }

    window.scrollTo({
      top: destY,
      behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
    });
  };

  const resizeObserver = new ResizeObserver(() => {
    if (!controllerActive) return;
    measure();
    targetY = window.scrollY;
    applyState(smoothY, 0);
  });

  document.documentElement.dataset.chapter = '0';
  measure();
  applyState(smoothY, 0);
  syncPointerMode();

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (disposed || !controllerActive) return;
      measure();
      targetY = window.scrollY;
      smoothY = targetY;
      applyState(smoothY, 0);
    });
  }

  resizeObserver.observe(observeTarget ?? document.body);
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('load', handleWindowLoad, { passive: true });
  coarsePointerQuery.addEventListener('change', syncPointerMode);

  return {
    getActiveChapter: () => activeChapter,
    getActiveNavId: () => activeNavId,
    getScrollProgress: () => scrollProgress,
    getNeedleAngleDeg: () => needleAngleDeg,
    scrollToChapter(chapter: ClimateIndex): void {
      const cfg = CHAPTERS[chapter];
      if (cfg) {
        scrollToSection(cfg.sectionId);
      }
    },
    scrollToSection,
    setActive(enabled: boolean): void {
      controllerActive = enabled;
      if (!enabled && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (enabled) {
        measure();
        targetY = window.scrollY;
        smoothY = targetY;
        velocity = 0;
        lastTs = 0;
        applyState(smoothY, 0);
      }
    },
    refresh(): void {
      measure();
      targetY = window.scrollY;
      smoothY = targetY;
      applyState(smoothY, 0);
    },
    dispose(): void {
      if (disposed) {
        return;
      }
      disposed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleWindowLoad);
      coarsePointerQuery.removeEventListener('change', syncPointerMode);
      if (pointerListenerActive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    },
  };
}
