import { CHAPTERS } from '../config/chapters';
import { PROFILE } from '../data/portfolio';
import type { ClimateIndex } from '../graphics/engine';
import {
  arrowLeftIcon,
  chevronUpIcon,
  createSvg,
  downloadIcon,
  horizonEyeIcon,
  pauseIcon,
  playIcon,
} from './icons';

export interface DockOptions {
  readonly mainEl: HTMLElement;
  readonly headerEl?: HTMLElement;
  readonly initialMotion: boolean;
  readonly onChapterSelect: (chapter: ClimateIndex) => void;
  readonly onToggleMotion: () => void;
  readonly onToggleSceneView?: (active: boolean) => void;
}

export interface DockHandle {
  readonly scrimEl: HTMLElement;
  readonly dockEl: HTMLElement;
  readonly needleEl: SVGSVGElement;
  readonly mobileNeedleEl: SVGSVGElement;
  readonly setActiveChapter: (chapter: ClimateIndex) => void;
  readonly setMotionState: (enabled: boolean) => void;
  readonly setVisible: (visible: boolean) => void;
  readonly exitSceneView: () => void;
  readonly dispose: () => void;
}

function createCompassDial(sizeClass: string): {
  wrap: HTMLSpanElement;
  needle: SVGSVGElement;
} {
  const wrap = document.createElement('span');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.className =
    `relative flex shrink-0 items-center justify-center rounded-full border border-[rgba(226,185,111,0.42)] bg-[rgba(7,11,18,0.90)] ${sizeClass}`;

  const bezelRing = createSvg(
    '0 0 24 24',
    'pointer-events-none absolute inset-0 h-full w-full text-[rgba(226,185,111,0.48)]',
    [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10', 'stroke-width': '0.9' } },
      { tag: 'line', attrs: { x1: '12', y1: '2', x2: '12', y2: '4' } },
      { tag: 'line', attrs: { x1: '12', y1: '20', x2: '12', y2: '22' } },
      { tag: 'line', attrs: { x1: '2', y1: '12', x2: '4', y2: '12' } },
      { tag: 'line', attrs: { x1: '20', y1: '12', x2: '22', y2: '12' } },
    ],
  );

  const needle = createSvg(
    '0 0 24 24',
    'accent-warm-text log-pose-needle relative h-3.5 w-3.5',
    [
      {
        tag: 'polygon',
        attrs: {
          points: '12 3.5 14 12 12 20.5 10 12 12 3.5',
          fill: 'currentColor',
          'fill-opacity': '0.32',
        },
      },
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1.5', fill: 'currentColor' } },
    ],
  );

  wrap.append(bezelRing, needle);
  return { wrap, needle };
}

export function createDock(options: DockOptions): DockHandle {
  const {
    mainEl,
    headerEl,
    initialMotion,
    onChapterSelect,
    onToggleMotion,
    onToggleSceneView,
  } = options;

  // Soft 76px bottom gradient fade keeping ocean transition serene behind capsule
  const scrimEl = document.createElement('div');
  scrimEl.setAttribute('aria-hidden', 'true');
  scrimEl.className =
    'dock-bottom-scrim pointer-events-none fixed right-0 bottom-0 left-0 z-10 h-[76px]';

  const dockEl = document.createElement('aside');
  dockEl.setAttribute('aria-label', 'Log Pose voyage controls');
  dockEl.className =
    'dock-safe-area log-pose-container pointer-events-none fixed right-3 left-3 z-30 flex flex-col items-center gap-2 sm:right-6 sm:left-6';

  // Auto-fading Scene View hint pill
  const sceneHint = document.createElement('p');
  sceneHint.hidden = true;
  sceneHint.setAttribute('role', 'status');
  sceneHint.setAttribute('aria-live', 'polite');
  sceneHint.className =
    'scene-hint-pill pointer-events-none rounded-full border border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.92)] px-3.5 py-1 font-mono text-xs text-[#E7E3D8] shadow-lg';
  sceneHint.textContent = '← / → switch islands · Esc to return';

  // =========================================================================
  // DESKTOP (>= 768px): Unified Centered Dark-Ink Log Pose Capsule
  // =========================================================================
  const desktopCapsule = document.createElement('div');
  desktopCapsule.className =
    'log-pose-bar pointer-events-auto hidden h-12 max-w-full items-center gap-2 rounded-full border border-[rgba(244,240,230,0.12)] bg-[rgba(9,13,21,0.94)] px-3 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)] md:flex';

  const desktopDial = createCompassDial('h-6 w-6');
  const desktopSeaTitle = document.createElement('span');
  desktopSeaTitle.className =
    'font-display ink-primary min-w-[138px] text-[17px] leading-none font-medium italic tracking-wide whitespace-nowrap';
  desktopSeaTitle.textContent = CHAPTERS[0].dockTitle;

  const divider1 = document.createElement('span');
  divider1.setAttribute('aria-hidden', 'true');
  divider1.className = 'h-4 w-px shrink-0 bg-[rgba(244,240,230,0.14)]';

  const chapterNav = document.createElement('nav');
  chapterNav.setAttribute('aria-label', 'Voyage chapters');
  chapterNav.className = 'flex items-center gap-0.5 lg:gap-1';

  const desktopTabButtons: HTMLButtonElement[] = [];
  const desktopTabDots: HTMLSpanElement[] = [];
  const desktopTabLabels: HTMLSpanElement[] = [];

  CHAPTERS.forEach((chapter, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/6 lg:px-2.5';
    btn.addEventListener('click', () => {
      onChapterSelect(idx as ClimateIndex);
    });

    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    dot.className = 'h-1.5 w-1.5 rotate-45 transition-all duration-200';

    const label = document.createElement('span');
    label.textContent = chapter.navLabel;

    btn.append(dot, label);
    chapterNav.append(btn);
    desktopTabButtons.push(btn);
    desktopTabDots.push(dot);
    desktopTabLabels.push(label);
  });

  const divider2 = document.createElement('span');
  divider2.setAttribute('aria-hidden', 'true');
  divider2.className = 'h-4 w-px shrink-0 bg-[rgba(244,240,230,0.14)]';

  const desktopActions = document.createElement('div');
  desktopActions.className = 'flex shrink-0 items-center gap-1';

  const desktopMotionBtn = document.createElement('button');
  desktopMotionBtn.type = 'button';
  desktopMotionBtn.className =
    'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
  desktopMotionBtn.addEventListener('click', onToggleMotion);

  const desktopSceneBtn = document.createElement('button');
  desktopSceneBtn.type = 'button';

  desktopActions.append(desktopMotionBtn, desktopSceneBtn);
  desktopCapsule.append(
    desktopDial.wrap,
    desktopSeaTitle,
    divider1,
    chapterNav,
    divider2,
    desktopActions,
  );

  // =========================================================================
  // MOBILE (< 768px): Single Big Floating Bubble + Expandable Upward Sheet
  // =========================================================================
  const mobileBubble = document.createElement('div');
  mobileBubble.className =
    'log-pose-bar pointer-events-auto flex h-14 w-full max-w-[420px] items-center justify-between gap-2 rounded-full border border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.95)] px-3 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)] md:hidden';

  const mobileSheetTrigger = document.createElement('button');
  mobileSheetTrigger.type = 'button';
  mobileSheetTrigger.id = 'mobile-voyage-trigger';
  mobileSheetTrigger.setAttribute('aria-expanded', 'false');
  mobileSheetTrigger.setAttribute('aria-controls', 'mobile-voyage-sheet');
  mobileSheetTrigger.setAttribute('aria-label', 'Open chapter navigation and resume');
  mobileSheetTrigger.className =
    'flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-full px-1 text-left transition-colors hover:bg-white/5';

  const mobileDial = createCompassDial('h-6 w-6');
  const mobileTitleCol = document.createElement('div');
  mobileTitleCol.className = 'min-w-0 flex-1';

  const mobileTitleRow = document.createElement('div');
  mobileTitleRow.className = 'flex items-center gap-1 max-[359px]:hidden';

  const mobileSeaTitle = document.createElement('span');
  mobileSeaTitle.className =
    'font-display ink-primary truncate text-[17px] leading-none font-medium italic tracking-wide';
  mobileSeaTitle.textContent = CHAPTERS[0].dockTitle;

  const sheetChevron = chevronUpIcon('h-3.5 w-3.5 shrink-0 text-[#C4BEB2] transition-transform duration-200');
  mobileTitleRow.append(mobileSeaTitle, sheetChevron);

  // 5-segment chapter progress indicator directly beneath active sea title (collapsing to 5 diamonds < 360px)
  const segmentRow = document.createElement('div');
  segmentRow.setAttribute('aria-hidden', 'true');
  segmentRow.className = 'mt-1.5 flex items-center gap-1 pr-2 max-[359px]:mt-0 max-[359px]:justify-between max-[359px]:pr-1';
  const mobileSegments: HTMLSpanElement[] = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const seg = document.createElement('span');
    seg.className = 'h-[3px] flex-1 rounded-full transition-all duration-200 max-[359px]:h-2 max-[359px]:w-2 max-[359px]:flex-none max-[359px]:rotate-45 max-[359px]:rounded-none';
    segmentRow.append(seg);
    mobileSegments.push(seg);
  }

  mobileTitleCol.append(mobileTitleRow, segmentRow);
  mobileSheetTrigger.append(mobileDial.wrap, mobileTitleCol);

  const mobileActions = document.createElement('div');
  mobileActions.className = 'flex shrink-0 items-center gap-0.5';

  const mobileMotionBtn = document.createElement('button');
  mobileMotionBtn.type = 'button';
  mobileMotionBtn.className =
    'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
  mobileMotionBtn.addEventListener('click', onToggleMotion);

  const mobileSceneBtn = document.createElement('button');
  mobileSceneBtn.type = 'button';

  mobileActions.append(mobileMotionBtn, mobileSceneBtn);
  mobileBubble.append(mobileSheetTrigger, mobileActions);

  // Expandable Upward Dark-Ink Sheet (Mobile Only)
  const mobileSheet = document.createElement('div');
  mobileSheet.id = 'mobile-voyage-sheet';
  mobileSheet.setAttribute('role', 'dialog');
  mobileSheet.setAttribute('aria-modal', 'true');
  mobileSheet.setAttribute('aria-label', 'Voyage chapters and resume');
  mobileSheet.hidden = true;
  mobileSheet.className =
    'pointer-events-auto fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2 rounded-2xl border border-[rgba(244,240,230,0.16)] bg-[#090D15] p-3 shadow-2xl md:hidden';

  const sheetList = document.createElement('ul');
  sheetList.className = 'space-y-1';

  const mobileSheetButtons: HTMLButtonElement[] = [];
  const mobileSheetDots: HTMLSpanElement[] = [];

  CHAPTERS.forEach((chapter, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors hover:bg-white/6';
    btn.addEventListener('click', () => {
      setSheetOpen(false);
      onChapterSelect(idx as ClimateIndex);
    });

    const leftPart = document.createElement('span');
    leftPart.className = 'flex items-center gap-2.5 font-medium';
    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    dot.className = 'h-2 w-2 rotate-45 transition-all';
    const text = document.createElement('span');
    text.textContent = `${chapter.chapterLabel} · ${chapter.navLabel}`;
    leftPart.append(dot, text);

    const rightPart = document.createElement('span');
    rightPart.className = 'font-display ink-secondary text-base italic';
    rightPart.textContent = chapter.islandName;

    btn.append(leftPart, rightPart);
    li.append(btn);
    sheetList.append(li);
    mobileSheetButtons.push(btn);
    mobileSheetDots.push(dot);
  });

  const sheetResumeWrap = document.createElement('div');
  sheetResumeWrap.className = 'mt-2 border-t border-[rgba(244,240,230,0.12)] pt-2';
  const sheetResume = document.createElement('a');
  sheetResume.href = PROFILE.resumeUrl;
  sheetResume.target = '_blank';
  sheetResume.rel = 'noopener noreferrer';
  sheetResume.className =
    'accent-text flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold hover:bg-white/6';
  const resumeLeft = document.createElement('span');
  resumeLeft.className = 'inline-flex items-center gap-2';
  resumeLeft.append(downloadIcon('h-4 w-4 shrink-0'), document.createTextNode('Download Resume'));
  const resumeExt = document.createElement('span');
  resumeExt.className = 'ink-secondary font-mono text-xs';
  resumeExt.textContent = 'PDF ↗';
  sheetResume.append(resumeLeft, resumeExt);
  sheetResume.addEventListener('click', () => setSheetOpen(false));
  sheetResumeWrap.append(sheetResume);

  mobileSheet.append(sheetList, sheetResumeWrap);

  let sheetOpen = false;
  function setSheetOpen(open: boolean, restoreFocus = false): void {
    if (sheetOpen === open) return;
    sheetOpen = open;
    mobileSheet.hidden = !open;
    mobileSheetTrigger.setAttribute('aria-expanded', String(open));
    sheetChevron.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
    if (!sceneViewActive) {
      mainEl.inert = open;
      if (headerEl) headerEl.inert = open;
    }
    if (open) {
      mobileSheetButtons[currentChapter]?.focus();
    } else if (restoreFocus) {
      mobileSheetTrigger.focus();
    }
  }

  mobileSheetTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    setSheetOpen(!sheetOpen);
  });

  // =========================================================================
  // Sync States (Motion + Scene View + Idle Fade + Chapter Highlight)
  // =========================================================================
  const syncMotionButtons = (enabled: boolean): void => {
    const label = enabled ? 'Pause ocean animation' : 'Resume ocean animation';
    for (const btn of [desktopMotionBtn, mobileMotionBtn]) {
      btn.setAttribute('aria-pressed', String(!enabled));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', enabled ? 'Pause Sea' : 'Play Sea');
      btn.replaceChildren(enabled ? pauseIcon('h-4 w-4') : playIcon('h-4 w-4'));
    }
  };
  syncMotionButtons(initialMotion);

  let sceneViewActive = false;
  let currentChapter: ClimateIndex = 0;
  let sceneIdleTimer: number | null = null;
  let sceneHintTimer: number | null = null;

  const clearSceneTimers = (): void => {
    if (sceneIdleTimer !== null) {
      window.clearTimeout(sceneIdleTimer);
      sceneIdleTimer = null;
    }
    if (sceneHintTimer !== null) {
      window.clearTimeout(sceneHintTimer);
      sceneHintTimer = null;
    }
  };

  const bumpSceneActivity = (): void => {
    if (!sceneViewActive) return;
    document.documentElement.classList.remove('scene-chrome-idle');
    if (sceneIdleTimer !== null) {
      window.clearTimeout(sceneIdleTimer);
    }
    sceneIdleTimer = window.setTimeout(() => {
      if (sceneViewActive) {
        document.documentElement.classList.add('scene-chrome-idle');
      }
    }, 2000);
  };

  const syncSceneButtons = (active: boolean): void => {
    desktopSceneBtn.setAttribute('aria-pressed', String(active));
    mobileSceneBtn.setAttribute('aria-pressed', String(active));

    if (active) {
      desktopSceneBtn.setAttribute('aria-label', 'Back to Portfolio');
      desktopSceneBtn.setAttribute('title', 'Back to Portfolio (Esc)');
      desktopSceneBtn.className =
        'ink-primary inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/18';
      desktopSceneBtn.replaceChildren(
        arrowLeftIcon('h-3.5 w-3.5 shrink-0'),
        document.createTextNode('Back to Portfolio'),
      );

      mobileSceneBtn.setAttribute('aria-label', 'Back to Portfolio');
      mobileSceneBtn.setAttribute('title', 'Back to Portfolio');
      mobileSceneBtn.className =
        'ink-primary inline-flex h-11 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-3 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/18';
      mobileSceneBtn.replaceChildren(
        arrowLeftIcon('h-3.5 w-3.5 shrink-0'),
        document.createTextNode('Back to Portfolio'),
      );
    } else {
      desktopSceneBtn.setAttribute('aria-label', 'Enter unobstructed Scene View');
      desktopSceneBtn.setAttribute('title', 'Scene View');
      desktopSceneBtn.className =
        'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
      desktopSceneBtn.replaceChildren(horizonEyeIcon('h-4 w-4'));

      mobileSceneBtn.setAttribute('aria-label', 'Enter unobstructed Scene View');
      mobileSceneBtn.setAttribute('title', 'Scene View');
      mobileSceneBtn.className =
        'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
      mobileSceneBtn.replaceChildren(horizonEyeIcon('h-4 w-4'));
    }
  };

  const setSceneView = (active: boolean): void => {
    sceneViewActive = active;
    if (active && sheetOpen) {
      setSheetOpen(false);
    }
    document.documentElement.classList.toggle('horizon-view', active);
    mainEl.inert = active;
    if (headerEl) headerEl.inert = false;
    syncSceneButtons(active);
    onToggleSceneView?.(active);

    clearSceneTimers();
    if (active) {
      sceneHint.hidden = false;
      sceneHintTimer = window.setTimeout(() => {
        sceneHint.hidden = true;
        sceneHintTimer = null;
      }, 3600);
      bumpSceneActivity();
    } else {
      sceneHint.hidden = true;
      document.documentElement.classList.remove('scene-chrome-idle');
    }
  };

  syncSceneButtons(false);
  desktopSceneBtn.addEventListener('click', () => setSceneView(!sceneViewActive));
  mobileSceneBtn.addEventListener('click', () => setSceneView(!sceneViewActive));

  const setActiveChapter = (chapter: ClimateIndex): void => {
    currentChapter = chapter;
    desktopSeaTitle.textContent = CHAPTERS[chapter].dockTitle;
    mobileSeaTitle.textContent = CHAPTERS[chapter].dockTitle;

    // Desktop chapter tabs: strictly 1 active state at a time
    desktopTabButtons.forEach((btn, idx) => {
      const isCurrent = idx === chapter;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'location');
        btn.className =
          'ink-primary inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/8 px-2 text-xs font-semibold whitespace-nowrap transition-colors lg:px-2.5';
        desktopTabDots[idx].className =
          'accent-dot h-1.5 w-1.5 rotate-45 shadow-[0_0_8px_var(--accent)] transition-all duration-200';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'ink-secondary inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/6 hover:text-[#F4F0E6] lg:px-2.5';
        desktopTabDots[idx].className =
          'h-1.5 w-1.5 rotate-45 border border-[rgba(244,240,230,0.32)] bg-transparent transition-all duration-200';
      }
    });

    // Mobile 5-segment bar + sheet items (collapsing to 5 crisp diamonds below 360px)
    mobileSegments.forEach((seg, idx) => {
      if (idx === chapter) {
        seg.className =
          'accent-dot h-[3px] flex-1 rounded-full transition-all duration-200 max-[359px]:h-2 max-[359px]:w-2 max-[359px]:flex-none max-[359px]:rotate-45 max-[359px]:rounded-none max-[359px]:shadow-[0_0_8px_var(--accent)]';
      } else {
        seg.className =
          'h-[3px] flex-1 rounded-full bg-[rgba(244,240,230,0.18)] transition-all duration-200 max-[359px]:h-2 max-[359px]:w-2 max-[359px]:flex-none max-[359px]:rotate-45 max-[359px]:rounded-none';
      }
    });

    mobileSheetButtons.forEach((btn, idx) => {
      const isCurrent = idx === chapter;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'location');
        btn.className =
          'ink-primary flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-[rgba(244,240,230,0.16)] bg-white/8 px-3.5 py-2 text-left text-sm transition-colors';
        mobileSheetDots[idx].className = 'accent-dot h-2 w-2 rotate-45';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'ink-secondary flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors hover:bg-white/6 hover:text-[#F4F0E6]';
        mobileSheetDots[idx].className =
          'h-2 w-2 rotate-45 border border-[rgba(226,185,111,0.45)] bg-transparent';
      }
    });
  };

  const handleDocumentClick = (event: MouseEvent): void => {
    if (!sheetOpen) return;
    const target = event.target as Node | null;
    if (target && !mobileSheet.contains(target) && !mobileSheetTrigger.contains(target)) {
      setSheetOpen(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      if (sheetOpen) {
        setSheetOpen(false, true);
        return;
      }
      if (sceneViewActive) {
        setSceneView(false);
        desktopSceneBtn.focus();
        return;
      }
    }

    if (sceneViewActive) {
      bumpSceneActivity();
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = ((currentChapter + delta + CHAPTERS.length) % CHAPTERS.length) as ClimateIndex;
        onChapterSelect(nextIdx);
      }
    }
  };

  const handleScenePointerActivity = (): void => {
    if (sceneViewActive) {
      bumpSceneActivity();
    }
  };

  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('pointermove', handleScenePointerActivity, { passive: true });
  window.addEventListener('touchstart', handleScenePointerActivity, { passive: true });

  dockEl.append(sceneHint, mobileSheet, desktopCapsule, mobileBubble);
  setActiveChapter(0);

  return {
    scrimEl,
    dockEl,
    needleEl: desktopDial.needle,
    mobileNeedleEl: mobileDial.needle,
    setActiveChapter,
    setMotionState: syncMotionButtons,
    setVisible(visible: boolean): void {
      scrimEl.hidden = !visible;
      dockEl.hidden = !visible;
      if (!visible && sheetOpen) {
        setSheetOpen(false);
      }
    },
    exitSceneView(): void {
      if (sceneViewActive) {
        setSceneView(false);
      }
    },
    dispose(): void {
      clearSceneTimers();
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handleScenePointerActivity);
      window.removeEventListener('touchstart', handleScenePointerActivity);
      document.documentElement.classList.remove('horizon-view', 'scene-chrome-idle');
      mainEl.inert = false;
      if (headerEl) headerEl.inert = false;
    },
  };
}
