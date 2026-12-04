import './styles/main.css';
import { PROJECTS } from './data/portfolio';
import { CHAPTERS } from './config/chapters';
import { DotMatrixEngine, type ClimateIndex } from './graphics/engine';
import {
  createChapterController,
  type NavSectionId,
  type ScrollChapterController,
} from './scroll/chapters';
import { createCaseStudyView } from './ui/caseStudy';
import { renderPortfolio } from './ui/renderPortfolio';

function enableWebglFallback(canvas: HTMLCanvasElement): void {
  canvas.hidden = true;
  document.body.classList.add('webgl-fallback');
}

function parseLogSlug(hash: string): string | null {
  const match = /^#\/log\/([a-z0-9-]+)$/i.exec(hash.trim());
  return match ? match[1].toLowerCase() : null;
}

function parseSectionHash(hash: string): NavSectionId | null {
  const clean = hash.replace(/^#/, '').trim();
  const hit = CHAPTERS.find((c) => c.sectionId === clean);
  return hit ? hit.sectionId : null;
}

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('sea-canvas');
  const root = document.getElementById('portfolio-root');
  const veil = document.getElementById('startup-veil');
  if (!(canvas instanceof HTMLCanvasElement) || !root) {
    return;
  }

  let veilDismissed = false;
  const dismissVeil = () => {
    if (veilDismissed || !veil) {
      return;
    }
    veilDismissed = true;
    veil.classList.remove('opacity-100');
    veil.classList.add('opacity-0');
    window.setTimeout(() => {
      veil.hidden = true;
    }, 340);
  };

  // 3-second safety timeout guarantees the canvas veil never traps the page
  const veilSafetyTimer = window.setTimeout(dismissVeil, 3000);

  let engine: DotMatrixEngine | null = null;
  let chapters: ScrollChapterController | null = null;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionEnabled = !reducedMotionQuery.matches;

  const caseStudyHost = document.createElement('div');
  caseStudyHost.id = 'case-study-root';
  caseStudyHost.hidden = true;
  root.after(caseStudyHost);

  const navigateToSection = (navId: NavSectionId) => {
    if (parseLogSlug(window.location.hash) !== null) {
      window.location.hash = `#${navId}`;
      window.setTimeout(() => chapters?.scrollToSection(navId), 30);
      return;
    }
    chapters?.scrollToSection(navId);
  };

  const ui = renderPortfolio({
    root,
    initialMotion: motionEnabled,
    onChapterSelect(chapter: ClimateIndex) {
      chapters?.scrollToChapter(chapter);
    },
    onNavigateNav: navigateToSection,
    onToggleMotion() {
      motionEnabled = !motionEnabled;
      engine?.setMotionEnabled(motionEnabled);
      ui.setMotionState(motionEnabled);
    },
    onToggleSceneView(active: boolean) {
      engine?.setUiScrim(active ? 0 : 1);
    },
    onOpenLog(slug: string) {
      window.location.hash = `#/log/${slug}`;
    },
    onContactSignal() {
      engine?.triggerSignalPulse();
    },
  });

  let currentLogSlug: string | null = null;
  let isChartRoomMode = false;

  const syncRoute = (): void => {
    const slug = parseLogSlug(window.location.hash);
    const matchedProject = slug ? PROJECTS.find((p) => p.slug === slug) : undefined;

    if (matchedProject) {
      isChartRoomMode = true;
      ui.setVoyageVisible(false);
      chapters?.setActive(false);
      engine?.setChartRoom(true);

      if (currentLogSlug !== matchedProject.slug) {
        currentLogSlug = matchedProject.slug;
        caseStudyHost.replaceChildren(
          createCaseStudyView({
            project: matchedProject,
            onBackToVoyage() {
              window.location.hash = '#projects';
            },
            onSelectLog(nextSlug: string) {
              window.location.hash = `#/log/${nextSlug}`;
            },
          }),
        );
      }
      caseStudyHost.hidden = false;
      document.title = `${matchedProject.title} — Ship's Log · Abhed Srivastava`;
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    // Main Voyage Route
    const wasInCaseStudy = currentLogSlug !== null;
    currentLogSlug = null;
    isChartRoomMode = false;
    caseStudyHost.hidden = true;
    caseStudyHost.replaceChildren();
    ui.setVoyageVisible(true);
    engine?.setChartRoom(false);
    chapters?.setActive(true);
    document.title = 'Abhed Srivastava — Data Analyst & ML Engineer';

    if (wasInCaseStudy) {
      const targetId = parseSectionHash(window.location.hash);
      if (targetId) {
        window.requestAnimationFrame(() => chapters?.scrollToSection(targetId));
      }
    }
  };

  window.addEventListener('hashchange', syncRoute);
  syncRoute();

  try {
    engine = await DotMatrixEngine.create(canvas, {
      initialClimate: 0,
    });
  } catch (error) {
    console.warn('WebGL2 engine initialization skipped; using CSS fallback:', error);
    enableWebglFallback(canvas);
    window.clearTimeout(veilSafetyTimer);
    dismissVeil();
    return;
  }

  window.clearTimeout(veilSafetyTimer);
  dismissVeil();

  motionEnabled = engine.getState().motionEnabled;
  ui.setMotionState(motionEnabled);
  engine.setChartRoom(isChartRoomMode);

  chapters = createChapterController({
    sections: ui.sections,
    headerEl: ui.headerEl,
    observeTarget: ui.mainEl,
    engine,
    onChapterChange: ui.setActiveChapter,
  });

  if (isChartRoomMode) {
    chapters.setActive(false);
  } else {
    const initialSection = parseSectionHash(window.location.hash);
    if (initialSection && initialSection !== CHAPTERS[0].sectionId) {
      window.requestAnimationFrame(() => chapters?.scrollToSection(initialSection));
    }
  }

  const supportsCssScrollTimeline = CSS.supports('animation-timeline', 'scroll()');
  const syncCompassIndicators = () => {
    if (!engine || document.hidden || !chapters || isChartRoomMode) {
      return;
    }
    const needleAngle = chapters.getNeedleAngleDeg();
    const rot = `rotate(${needleAngle.toFixed(1)}deg)`;
    ui.needleEl.style.transform = rot;
    ui.mobileNeedleEl.style.transform = rot;
    if (!supportsCssScrollTimeline) {
      ui.progressBarEl.style.transform = `scaleX(${chapters.getScrollProgress().toFixed(4)})`;
    }
  };

  syncCompassIndicators();

  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    motionEnabled = !event.matches;
    ui.setMotionState(motionEnabled);
    syncCompassIndicators();
  };
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

  // Throttle Log Pose compass needle DOM updates strictly to 4 Hz (250ms)
  const compassInterval = window.setInterval(syncCompassIndicators, 250);

  window.addEventListener(
    'pagehide',
    () => {
      window.clearTimeout(veilSafetyTimer);
      window.clearInterval(compassInterval);
      window.removeEventListener('hashchange', syncRoute);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      chapters?.dispose();
      engine?.dispose();
      ui.dispose();
    },
    { once: true },
  );
}

void bootstrap();
