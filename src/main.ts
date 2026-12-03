import './styles/main.css';
import { DotMatrixEngine, type ClimateIndex } from './graphics/engine';
import { createChapterController, type ScrollChapterController } from './scroll/chapters';
import { renderPortfolio } from './ui/renderPortfolio';

function enableWebglFallback(canvas: HTMLCanvasElement): void {
  canvas.hidden = true;
  document.body.classList.add('webgl-fallback');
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

  const ui = renderPortfolio({
    root,
    initialMotion: motionEnabled,
    onChapterSelect(chapter: ClimateIndex) {
      chapters?.scrollToChapter(chapter);
    },
    onToggleMotion() {
      motionEnabled = !motionEnabled;
      engine?.setMotionEnabled(motionEnabled);
      ui.setMotionState(motionEnabled);
      if (engine) {
        ui.updateTelemetry(engine.getTelemetry());
      }
    },
  });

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

  motionEnabled = engine.getTelemetry().motionEnabled;
  ui.setMotionState(motionEnabled);

  chapters = createChapterController({
    sections: ui.sections,
    engine,
    onChapterChange: ui.setActiveChapter,
  });

  const supportsCssScrollTimeline = CSS.supports('animation-timeline', 'scroll()');
  const syncHudAndIndicators = () => {
    if (!engine || document.hidden) {
      return;
    }
    ui.updateTelemetry(engine.getTelemetry());
    if (chapters) {
      const needleAngle = chapters.getNeedleAngleDeg();
      ui.needleEl.style.transform = `rotate(${needleAngle.toFixed(1)}deg)`;
      if (!supportsCssScrollTimeline) {
        ui.progressBarEl.style.transform = `scaleX(${chapters.getScrollProgress().toFixed(4)})`;
      }
    }
  };

  syncHudAndIndicators();

  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    motionEnabled = !event.matches;
    ui.setMotionState(motionEnabled);
    syncHudAndIndicators();
  };
  reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

  // Throttle HUD telemetry and indicator DOM writes strictly to 4 Hz (250ms)
  const telemetryInterval = window.setInterval(syncHudAndIndicators, 250);

  window.addEventListener(
    'pagehide',
    () => {
      window.clearTimeout(veilSafetyTimer);
      window.clearInterval(telemetryInterval);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      chapters?.dispose();
      engine?.dispose();
    },
    { once: true },
  );
}

void bootstrap();
