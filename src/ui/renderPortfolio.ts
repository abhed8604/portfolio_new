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
  readonly setActiveChapter: (chapter: ClimateIndex, navId?: NavSectionId) => void;
  readonly setMotionState: (enabled: boolean) => void;
  readonly setVoyageVisible: (visible: boolean) => void;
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
  document.documentElement.classList.remove('horizon-view', 'header-hidden', 'scene-chrome-idle');

  // 2px fixed voyage progress hairline along very top viewport edge across all screens
  const progressBarEl = document.createElement('div');
  progressBarEl.setAttribute('aria-hidden', 'true');
  progressBarEl.className =
    'accent-progress pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left scale-x-0';
  root.append(progressBarEl);

  const main = document.createElement('main');
  main.id = 'main-content';
  main.className =
    'portfolio-track relative z-10 mx-auto w-full max-w-[580px] px-4 pb-24 sm:px-6 sm:pb-24 lg:mx-0 lg:ml-[5.5vw] lg:max-w-[580px] lg:px-0';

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
  root.append(main);

  const dock = createDock({
    mainEl: main,
    headerEl: header.element,
    initialMotion,
    onChapterSelect,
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
    dispose(): void {
      header.dispose();
      contact.dispose();
      dock.dispose();
    },
  };
}
