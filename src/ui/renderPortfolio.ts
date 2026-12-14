import { CHAPTERS } from '../config/chapters';
import type { ClimateIndex } from '../graphics/engine';
import type { NavSectionId } from '../scroll/chapters';
import { createContactSection } from './contact';
import { createDock } from './dock';
import { createHeader } from './header';
import {
  createExperienceSection,
  createHeroSection,
  createProjectsSection,
  createToolkitSection,
} from './sections';

export interface PortfolioUiHandle {
  readonly mainEl: HTMLElement;
  readonly headerEl: HTMLElement;
  readonly sections: readonly HTMLElement[];
  readonly progressBarEl: HTMLElement;
  readonly needleEl: SVGSVGElement;
  readonly mobileNeedleEl: SVGSVGElement;
  readonly isDockHoverActive: () => boolean;
  readonly setActiveChapter: (chapter: ClimateIndex, navId?: NavSectionId) => void;
  readonly setMotionState: (enabled: boolean) => void;
  readonly setVoyageVisible: (visible: boolean) => void;
  readonly markRevealInstant: () => void;
  readonly dispose: () => void;
}

export interface RenderPortfolioOptions {
  readonly root: HTMLElement;
  readonly initialMotion: boolean;
  readonly onChapterSelect: (chapter: ClimateIndex) => void;
  readonly onNavigateNav?: (navId: NavSectionId) => void;
  readonly onToggleMotion: () => void;
  readonly onToggleSceneView?: (active: boolean) => void;
  readonly onOpenLog?: (slug: string) => void;
  readonly onContactSignal?: () => void;
}

export function renderPortfolio(options: RenderPortfolioOptions): PortfolioUiHandle {
  const {
    root,
    initialMotion,
    onChapterSelect,
    onNavigateNav,
    onToggleMotion,
    onToggleSceneView,
    onOpenLog,
    onContactSignal,
  } = options;
  root.innerHTML = '';
  document.documentElement.classList.remove('horizon-view', 'header-scrolled', 'scene-chrome-idle');

  // 2px fixed voyage progress hairline along very top viewport edge across all screens
  const progressBarEl = document.createElement('div');
  progressBarEl.setAttribute('aria-hidden', 'true');
  progressBarEl.className =
    'accent-progress pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left scale-x-0';
  root.append(progressBarEl);

  // Centered 1440px track keeps left rail anchored cleanly on ultra-wide monitors
  const trackOuter = document.createElement('div');
  trackOuter.className = 'track-outer mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10';

  const main = document.createElement('main');
  main.id = 'main-content';
  main.className =
    'portfolio-track relative z-10 mx-auto w-full max-w-[640px] pb-8 lg:mx-0 lg:max-w-[560px]';

  const header = createHeader({
    onNavigateNav,
  });
  root.append(header.element);

  const heroSection = createHeroSection(
    onNavigateNav ? () => onNavigateNav('projects') : undefined,
  );
  const projectsSection = createProjectsSection(onOpenLog);
  const expSection = createExperienceSection();
  const toolkitSection = createToolkitSection(onOpenLog, onNavigateNav);
  const contact = createContactSection({
    onSignalSuccess: onContactSignal,
    onBackToTop: onNavigateNav ? () => onNavigateNav('overview') : undefined,
  });

  main.append(
    heroSection,
    projectsSection,
    expSection,
    toolkitSection,
    contact.element,
  );
  trackOuter.append(main);
  root.append(trackOuter);

  const revealSections = [projectsSection, expSection, toolkitSection, contact.element];
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '240px 0px 240px 0px', threshold: 0.01 },
  );

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const sec of revealSections) sec.classList.add('is-visible');
  } else {
    for (const sec of revealSections) {
      if (sec.getBoundingClientRect().top <= window.innerHeight + 240) {
        sec.classList.add('is-visible');
      } else {
        revealObserver.observe(sec);
      }
    }
  }

  const markRevealInstant = (): void => {
    for (const sec of revealSections) {
      sec.classList.add('reveal-instant', 'is-visible');
      revealObserver.unobserve(sec);
    }
  };

  const dock = createDock({
    mainEl: main,
    headerEl: header.element,
    initialMotion,
    onChapterSelect: (chapter) => {
      markRevealInstant();
      onChapterSelect(chapter);
    },
    onToggleMotion,
    onToggleSceneView,
  });
  root.append(dock.scrimEl, dock.dockEl);

  const setActiveChapter = (chapter: ClimateIndex, navId?: NavSectionId): void => {
    dock.setActiveChapter(chapter);
    const derivedNav = navId ?? CHAPTERS[chapter].sectionId;
    header.setActiveNav(derivedNav);
  };

  setActiveChapter(0, CHAPTERS[0].sectionId);

  return {
    mainEl: main,
    headerEl: header.element,
    sections: [
      heroSection,
      projectsSection,
      expSection,
      toolkitSection,
      contact.element,
    ],
    progressBarEl,
    needleEl: dock.needleEl,
    mobileNeedleEl: dock.mobileNeedleEl,
    isDockHoverActive: dock.isHoverPreviewActive,
    setActiveChapter,
    setMotionState: dock.setMotionState,
    setVoyageVisible(visible: boolean): void {
      if (!visible) {
        dock.exitSceneView();
      }
      header.element.hidden = !visible;
      main.hidden = !visible;
      dock.setVisible(visible);
      progressBarEl.hidden = !visible;
    },
    markRevealInstant,
    dispose(): void {
      revealObserver.disconnect();
      header.dispose();
      contact.dispose();
      dock.dispose();
    },
  };
}
