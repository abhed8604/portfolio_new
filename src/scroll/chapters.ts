import type { ClimateIndex, DotMatrixEngine } from '../graphics/engine';
import { TUNING } from '../graphics/tuning';

export interface ScrollChapterController {
  readonly getActiveChapter: () => ClimateIndex;
  readonly getScrollProgress: () => number;
  readonly getNeedleAngleDeg: () => number;
  readonly scrollToChapter: (chapter: ClimateIndex) => void;
  readonly refresh: () => void;
  readonly dispose: () => void;
}

export interface ChapterControllerOptions {
  readonly sections: readonly HTMLElement[];
  readonly engine: DotMatrixEngine;
  readonly onChapterChange?: (chapter: ClimateIndex) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function createChapterController(
  options: ChapterControllerOptions,
): ScrollChapterController {
  const { sections, engine, onChapterChange } = options;

  let anchor0 = 0;
  let anchor1 = 1;
  let anchor2 = 2;
  let anchor3 = 3;
  let maxScroll = 1;
  let targetY = window.scrollY;
  let smoothY = window.scrollY;
  let velocity = 0;
  let activeChapter: ClimateIndex = 0;
  let scrollProgress = 0;
  let needleAngleDeg = -36;
  let rafId: number | null = null;
  let lastTs = 0;
  let disposed = false;

  // Scalar scratch variables to avoid object allocations inside rAF
  let evalPrimary: ClimateIndex = 0;
  let evalSecondary: ClimateIndex = 0;
  let evalBlend = 0;
  let evalDominant: ClimateIndex = 0;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
  let pointerListenerActive = false;

  function measure(): void {
    const vh = Math.max(1, window.innerHeight);
    maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    anchor0 = 0;
    anchor1 = clamp(
      (sections[1]?.offsetTop ?? vh) - vh * 0.32,
      1,
      Math.max(2, maxScroll - 2),
    );
    anchor2 = clamp(
      (sections[2]?.offsetTop ?? vh * 2) - vh * 0.32,
      anchor1 + 1,
      Math.max(anchor1 + 1, maxScroll - 1),
    );
    anchor3 = clamp(
      (sections[3]?.offsetTop ?? vh * 3) - vh * 0.38,
      anchor2 + 1,
      Math.max(anchor2 + 1, maxScroll),
    );
  }

  function evaluateSpan(y: number, start: number, end: number, index: ClimateIndex): void {
    const u = clamp((y - start) / Math.max(1, end - start), 0, 1);
    const blend = smootherstep(0.20, 0.80, u);
    evalPrimary = index;
    evalSecondary = (index + 1) as ClimateIndex;
    evalBlend = blend;
    evalDominant = blend >= 0.5 ? evalSecondary : evalPrimary;
  }

  function applyState(y: number, vel: number): void {
    scrollProgress = clamp(y / maxScroll, 0, 1);

    if (y <= anchor0) {
      evalPrimary = 0;
      evalSecondary = 0;
      evalBlend = 0;
      evalDominant = 0;
    } else if (y >= anchor3) {
      evalPrimary = 3;
      evalSecondary = 3;
      evalBlend = 0;
      evalDominant = 3;
    } else if (y <= anchor1) {
      evaluateSpan(y, anchor0, anchor1, 0);
    } else if (y <= anchor2) {
      evaluateSpan(y, anchor1, anchor2, 1);
    } else {
      evaluateSpan(y, anchor2, anchor3, 2);
    }

    const continuousChapter = evalPrimary + evalBlend;
    const baseHeading = (continuousChapter - 1.5) * 24;
    const scrollKick = clamp(vel * 0.32, -28, 28);
    needleAngleDeg = clamp(baseHeading + scrollKick, -68, 68);

    engine.setScrollProgress(scrollProgress);
    engine.setClimateState(evalPrimary, evalSecondary, evalBlend);

    if (evalDominant !== activeChapter) {
      activeChapter = evalDominant;
      document.documentElement.dataset.chapter =
        activeChapter === 0 ? '0' : activeChapter === 1 ? '1' : activeChapter === 2 ? '2' : '3';
      onChapterChange?.(activeChapter);
    }
  }

  function scheduleTick(): void {
    if (rafId !== null || disposed) {
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  const step = (now: number): void => {
    rafId = null;
    if (disposed) {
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
    const alpha = 1 - Math.pow(1 - TUNING.scrollDamping, dt * 60);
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
    targetY = window.scrollY;
    if (reducedMotionQuery.matches) {
      smoothY = targetY;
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
    measure();
    targetY = window.scrollY;
    smoothY = targetY;
    lastTs = 0;
    applyState(smoothY, 0);
  };

  const resizeObserver = new ResizeObserver(() => {
    measure();
    applyState(smoothY, 0);
  });

  document.documentElement.dataset.chapter = '0';
  measure();
  applyState(smoothY, 0);
  syncPointerMode();

  resizeObserver.observe(document.body);
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });
  coarsePointerQuery.addEventListener('change', syncPointerMode);

  return {
    getActiveChapter: () => activeChapter,
    getScrollProgress: () => scrollProgress,
    getNeedleAngleDeg: () => needleAngleDeg,
    scrollToChapter(chapter: ClimateIndex): void {
      const targetSection = sections[chapter];
      if (!targetSection) {
        return;
      }
      const behavior: ScrollBehavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
      targetSection.scrollIntoView({ behavior, block: 'start' });
    },
    refresh(): void {
      measure();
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
      coarsePointerQuery.removeEventListener('change', syncPointerMode);
      if (pointerListenerActive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    },
  };
}
