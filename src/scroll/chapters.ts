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

function getLayoutSafeClearances(): { topSafe: number; bottomSafe: number } {
  const layout = document.documentElement.dataset.layout;
  if (layout === 'mobile-landscape') {
    return { topSafe: 44, bottomSafe: 48 };
  }
  if (layout === 'mobile-portrait' || window.innerWidth < 768) {
    return { topSafe: 60, bottomSafe: 84 };
  }
  return { topSafe: 68, bottomSafe: 80 };
}

export function createChapterController(
  options: ChapterControllerOptions,
): ScrollChapterController {
  const { sections, observeTarget, engine, onChapterChange } = options;

  let anchor0 = 0;
  let anchor1 = 200;
  let anchor2 = 400;
  let anchor3 = 600;
  let anchor4 = 800;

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
  let pinnedChapter: ClimateIndex | null = null;
  let pinClearTimer: number | null = null;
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

  function getTargetScrollY(index: number): number {
    if (index <= 0) return 0;
    const section = sections[index];
    if (!section) return maxScroll;

    const body = section.querySelector<HTMLElement>('[data-chapter-body]') ?? section;
    const bodyRect = body.getBoundingClientRect();
    const bodyTop = window.scrollY + bodyRect.top;
    const bodyH = bodyRect.height;

    const { topSafe, bottomSafe } = getLayoutSafeClearances();
    const vh = Math.max(1, window.innerHeight);
    const safeH = Math.max(140, vh - topSafe - bottomSafe);
    const scrollMax = Math.max(0, document.documentElement.scrollHeight - vh);

    if (index === sections.length - 1) {
      const footerEl = section.querySelector<HTMLElement>('footer');
      const contentBottom = window.scrollY + (footerEl ?? body).getBoundingClientRect().bottom;
      return contentBottom - bodyTop <= safeH
        ? scrollMax
        : Math.min(scrollMax, Math.max(0, Math.round(bodyTop - topSafe - 12)));
    }

    const rawY =
      bodyH <= safeH
        ? bodyTop - topSafe - Math.round((safeH - bodyH) * 0.38)
        : bodyTop - topSafe - 12;

    return Math.max(0, Math.min(scrollMax, Math.round(rawY)));
  }

  function measure(): void {
    const vh = Math.max(1, window.innerHeight);
    docHeight = Math.max(vh, document.documentElement.scrollHeight);
    maxScroll = Math.max(1, docHeight - vh);

    anchor0 = 0;
    anchor1 = Math.max(anchor0 + 24, getTargetScrollY(1));
    anchor2 = Math.max(anchor1 + 24, getTargetScrollY(2));
    anchor3 = Math.max(anchor2 + 24, getTargetScrollY(3));
    anchor4 = Math.max(anchor3 + 24, getTargetScrollY(4));

    const computePair = (a: number, b: number): [number, number] => {
      const mid = (a + b) * 0.5;
      const gap = Math.max(1, b - a);
      const halfBand = Math.min(170, gap * 0.32);
      return [mid - halfBand, mid + halfBand];
    };

    [trans0Start, trans0End] = computePair(anchor0, anchor1);
    [trans1Start, trans1End] = computePair(anchor1, anchor2);
    [trans2Start, trans2End] = computePair(anchor2, anchor3);
    [trans3Start, trans3End] = computePair(anchor3, anchor4);

    const firstSec = sections[0];
    const isSplitLayout =
      window.innerWidth >= 1024 ||
      document.documentElement.dataset.layout === 'mobile-landscape';
    if (isSplitLayout && firstSec) {
      const railRect = firstSec.getBoundingClientRect();
      if (railRect.width > 0) {
        engine.setContentEdgeX(railRect.right / Math.max(1, window.innerWidth));
      }
    } else {
      engine.setContentEdgeX(0);
    }
  }

  function resolveDominantChapter(y: number): ClimateIndex {
    if (y <= 16) {
      return 0;
    }
    if (y >= maxScroll - 24) {
      return 4;
    }
    if (y >= (trans3Start + trans3End) * 0.5) return 4;
    if (y >= (trans2Start + trans2End) * 0.5) return 3;
    if (y >= (trans1Start + trans1End) * 0.5) return 2;
    if (y >= (trans0Start + trans0End) * 0.5) return 1;
    return 0;
  }

  function evaluateClimateProbe(y: number): void {
    if (y <= 16) {
      evalPrimary = 0;
      evalSecondary = 0;
      evalBlend = 0;
      return;
    }

    if (y >= maxScroll - 24) {
      evalPrimary = 4;
      evalSecondary = 4;
      evalBlend = 0;
      return;
    }

    if (y <= trans0Start) {
      evalPrimary = 0;
      evalSecondary = 0;
      evalBlend = 0;
    } else if (y < trans0End) {
      evalPrimary = 0;
      evalSecondary = 1;
      evalBlend = smootherstep(trans0Start, trans0End, y);
    } else if (y <= trans1Start) {
      evalPrimary = 1;
      evalSecondary = 1;
      evalBlend = 0;
    } else if (y < trans1End) {
      evalPrimary = 1;
      evalSecondary = 2;
      evalBlend = smootherstep(trans1Start, trans1End, y);
    } else if (y <= trans2Start) {
      evalPrimary = 2;
      evalSecondary = 2;
      evalBlend = 0;
    } else if (y < trans2End) {
      evalPrimary = 2;
      evalSecondary = 3;
      evalBlend = smootherstep(trans2Start, trans2End, y);
    } else if (y <= trans3Start) {
      evalPrimary = 3;
      evalSecondary = 3;
      evalBlend = 0;
    } else if (y < trans3End) {
      evalPrimary = 3;
      evalSecondary = 4;
      evalBlend = smootherstep(trans3Start, trans3End, y);
    } else {
      evalPrimary = 4;
      evalSecondary = 4;
      evalBlend = 0;
    }
  }

  function syncDockSelection(chapter: ClimateIndex): void {
    const nextNavId = CHAPTERS[chapter].sectionId;
    if (chapter !== activeChapter || nextNavId !== activeNavId) {
      activeChapter = chapter;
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

  function applyState(y: number, vel: number): void {
    if (!controllerActive) {
      return;
    }

    scrollProgress = clamp(y / maxScroll, 0, 1);
    evaluateClimateProbe(y);
    evalDominant = resolveDominantChapter(targetY);

    let localProgress = 0.5;
    if (evalDominant === 0) {
      localProgress = clamp(y / Math.max(1, trans0Start), 0, 1);
    } else if (evalDominant === 1) {
      localProgress = clamp((y - trans0End) / Math.max(1, trans1Start - trans0End), 0, 1);
    } else if (evalDominant === 2) {
      localProgress = clamp((y - trans1End) / Math.max(1, trans2Start - trans1End), 0, 1);
    } else if (evalDominant === 3) {
      localProgress = clamp((y - trans2End) / Math.max(1, trans3Start - trans2End), 0, 1);
    } else {
      localProgress = clamp((y - trans3End) / Math.max(1, maxScroll - trans3End), 0, 1);
    }

    const continuousChapter = evalPrimary + evalBlend;
    const baseHeading = continuousChapter * 72;
    const scrollKick = clamp(vel * 0.18, -14, 14);
    needleAngleDeg = baseHeading + scrollKick;

    engine.setScrollProgress(scrollProgress);
    engine.setScrollVelocity(clamp(vel * 0.04, -1.2, 1.2));
    engine.setChapterLocalProgress(localProgress);
    engine.setClimateState(evalPrimary, evalSecondary, evalBlend);

    if (pinnedChapter === null) {
      syncDockSelection(evalDominant);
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

  const clearPin = (): void => {
    if (pinClearTimer !== null) {
      window.clearTimeout(pinClearTimer);
      pinClearTimer = null;
    }
    if (pinnedChapter !== null) {
      pinnedChapter = null;
      syncDockSelection(resolveDominantChapter(window.scrollY));
    }
  };

  const scrollToSection = (sectionId: NavSectionId): void => {
    const idx = CHAPTERS.findIndex((c) => c.sectionId === sectionId);
    if (idx < 0) return;

    measure();
    const destY = getTargetScrollY(idx);

    pinnedChapter = idx as ClimateIndex;
    syncDockSelection(pinnedChapter);
    if (pinClearTimer !== null) {
      window.clearTimeout(pinClearTimer);
    }
    pinClearTimer = window.setTimeout(clearPin, 650);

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
  window.addEventListener('scrollend', clearPin, { passive: true });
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
      if (pinClearTimer !== null) {
        window.clearTimeout(pinClearTimer);
        pinClearTimer = null;
      }
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', clearPin);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleWindowLoad);
      coarsePointerQuery.removeEventListener('change', syncPointerMode);
      if (pointerListenerActive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    },
  };
}
