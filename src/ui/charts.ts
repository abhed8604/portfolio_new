import type { ChartKind } from '../data/portfolio';

const SVG_NS = 'http://www.w3.org/2000/svg';
let chartUidCounter = 0;

// Shared 3-role cartographic palette (+ muted coral strictly for negative churn risk)
const PALETTE = {
  bg: '#070B12',
  slate: '#5E6B80',
  slateSoft: 'rgba(94, 107, 128, 0.16)',
  cyan: '#78C4E6',
  cyanSoft: 'rgba(120, 196, 230, 0.16)',
  brass: '#E2B96F',
  brassSoft: 'rgba(226, 185, 111, 0.14)',
  risk: '#D97A8A',
  riskSoft: 'rgba(217, 122, 138, 0.14)',
  ink: '#F4F0E6',
  inkMuted: '#C4BEB2',
  gridDot: 'rgba(244, 240, 230, 0.04)',
} as const;

export interface ChartSvgOptions {
  readonly compact?: boolean;
}

function el(
  tag: string,
  attrs: Record<string, string>,
  text?: string,
): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, v);
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function addBaseGrid(svg: SVGSVGElement, w: number, h: number): void {
  chartUidCounter += 1;
  const pid = `chart-grid-${chartUidCounter}`;
  const defs = el('defs', {});
  const pattern = el('pattern', {
    id: pid,
    width: '24',
    height: '24',
    patternUnits: 'userSpaceOnUse',
  });
  pattern.append(
    el('circle', {
      cx: '12',
      cy: '12',
      r: '1',
      fill: PALETTE.gridDot,
    }),
  );
  defs.append(pattern);
  svg.append(defs);
  svg.append(
    el('rect', {
      x: '0',
      y: '0',
      width: String(w),
      height: String(h),
      fill: PALETTE.bg,
    }),
  );
  svg.append(
    el('rect', {
      x: '0',
      y: '0',
      width: String(w),
      height: String(h),
      fill: `url(#${pid})`,
    }),
  );
}

function addPlateHeader(
  svg: SVGSVGElement,
  title: string,
  scopeBadge: string,
): void {
  svg.append(
    el(
      'text',
      {
        x: '16',
        y: '22',
        fill: PALETTE.brass,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
        'font-weight': '600',
        'letter-spacing': '0.07em',
      },
      title,
    ),
  );

  svg.append(
    el('rect', {
      x: '524',
      y: '10',
      width: '100',
      height: '18',
      rx: '4',
      fill: 'rgba(244, 240, 230, 0.04)',
      stroke: 'rgba(226, 185, 111, 0.25)',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '574',
        y: '22',
        'text-anchor': 'middle',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '10',
        'letter-spacing': '0.06em',
      },
      scopeBadge,
    ),
  );
}

function addFooterReadout(
  svg: SVGSVGElement,
  leftLegend: string,
  defaultRightReadout: string,
): SVGElement {
  svg.append(
    el(
      'text',
      {
        x: '16',
        y: '186',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
      },
      leftLegend,
    ),
  );

  const readout = el(
    'text',
    {
      x: '624',
      y: '186',
      'text-anchor': 'end',
      fill: PALETTE.brass,
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
    },
    defaultRightReadout,
  );
  svg.append(readout);
  return readout;
}

function buildMedallionFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);
  addPlateHeader(svg, 'MEDALLION ARCHITECTURE · T-SQL + SCD TYPE 2', '78.8K ROWS');

  const defaultReadout = 'Gold Star Schema · 40% faster BI';
  const readout = addFooterReadout(
    svg,
    'Slate: Raw   ·   Cyan: Transform   ·   Brass: Gold Views',
    defaultReadout,
  );

  // Connecting animated dashed arrows between Bronze -> Silver -> Gold
  svg.append(
    el('path', {
      d: 'M188 102 L222 102 M408 102 L442 102',
      stroke: PALETTE.brass,
      'stroke-width': '1.6',
      'stroke-dasharray': '5 4',
      class: 'svg-flow-dash',
    }),
  );
  svg.append(el('polygon', { points: '220,97 230,102 220,107', fill: PALETTE.cyan }));
  svg.append(el('polygon', { points: '440,97 450,102 440,107', fill: PALETTE.brass }));

  const tiers: readonly {
    x: number;
    title: string;
    accent: string;
    bg: string;
    line1: string;
    line2: string;
    note: string;
  }[] = [
    {
      x: 16,
      title: 'BRONZE · RAW',
      accent: PALETTE.slate,
      bg: PALETTE.slateSoft,
      line1: 'ERP + CRM CSVs',
      line2: 'BULK INSERT staging',
      note: 'Raw: 18,484 cust + 60,398+ sales',
    },
    {
      x: 234,
      title: 'SILVER · CLEANED',
      accent: PALETTE.cyan,
      bg: PALETTE.cyanSoft,
      line1: 'T-SQL Stored Procs',
      line2: 'SCD Type 2 history',
      note: 'Silver: Key & SKU validation gates',
    },
    {
      x: 452,
      title: 'GOLD · STAR SCHEMA',
      accent: PALETTE.brass,
      bg: PALETTE.brassSoft,
      line1: 'fact_sales + 2 dims',
      line2: 'Power BI · 15+ KPIs',
      note: 'Gold: 40% lower query latency',
    },
  ];

  for (const t of tiers) {
    const group = el('g', { style: 'cursor: pointer' });
    const rect = el('rect', {
      x: String(t.x),
      y: '40',
      width: '172',
      height: '122',
      rx: '8',
      fill: t.bg,
      stroke: t.accent,
      'stroke-opacity': '0.58',
      'stroke-width': '1.2',
    });
    group.append(rect);
    group.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '64',
          fill: t.accent,
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '11',
          'font-weight': '600',
        },
        t.title,
      ),
    );
    group.append(
      el('line', {
        x1: String(t.x + 14),
        y1: '75',
        x2: String(t.x + 158),
        y2: '75',
        stroke: t.accent,
        'stroke-opacity': '0.26',
      }),
    );
    group.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '105',
          fill: PALETTE.ink,
          'font-family': 'Outfit, sans-serif',
          'font-size': '14',
          'font-weight': '600',
        },
        t.line1,
      ),
    );
    group.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '132',
          fill: PALETTE.inkMuted,
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '11.5',
        },
        t.line2,
      ),
    );

    group.addEventListener('mouseenter', () => {
      rect.setAttribute('stroke', PALETTE.brass);
      rect.setAttribute('stroke-opacity', '0.95');
      readout.textContent = t.note;
    });
    group.addEventListener('mouseleave', () => {
      rect.setAttribute('stroke', t.accent);
      rect.setAttribute('stroke-opacity', '0.58');
      readout.textContent = defaultReadout;
    });

    svg.append(group);
  }
}

function buildMedallionCompact(svg: SVGSVGElement): void {
  addBaseGrid(svg, 360, 102);
  svg.append(
    el('path', {
      d: 'M106 51 L124 51 M232 51 L250 51',
      stroke: PALETTE.brass,
      'stroke-width': '1.8',
      'stroke-dasharray': '3 3',
      class: 'svg-flow-dash',
    }),
  );
  svg.append(el('polygon', { points: '122,46 130,51 122,56', fill: PALETTE.cyan }));
  svg.append(el('polygon', { points: '248,46 256,51 248,56', fill: PALETTE.brass }));

  const cols: readonly { x: number; tag: string; sub: string; color: string }[] = [
    { x: 12, tag: 'BRONZE', sub: 'Raw CSVs', color: PALETTE.slate },
    { x: 132, tag: 'SILVER', sub: 'T-SQL SCD2', color: PALETTE.cyan },
    { x: 258, tag: 'GOLD', sub: 'Star Schema', color: PALETTE.brass },
  ];

  for (const c of cols) {
    svg.append(
      el('rect', {
        x: String(c.x),
        y: '15',
        width: '92',
        height: '72',
        rx: '8',
        fill: 'rgba(255,255,255,0.03)',
        stroke: c.color,
        'stroke-opacity': '0.62',
      }),
    );
    svg.append(
      el(
        'text',
        {
          x: String(c.x + 46),
          y: '43',
          'text-anchor': 'middle',
          fill: c.color,
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '13',
          'font-weight': '600',
        },
        c.tag,
      ),
    );
    svg.append(
      el(
        'text',
        {
          x: String(c.x + 46),
          y: '68',
          'text-anchor': 'middle',
          fill: PALETTE.ink,
          'font-family': 'Outfit, sans-serif',
          'font-size': '12.5',
        },
        c.sub,
      ),
    );
  }
}

function buildChurnFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);
  addPlateHeader(svg, 'CONTRACT CHURN & RANDOM FOREST ROC', 'N = 7,032');

  const defaultReadout = '74.9% Recall · 0.633 F1';
  const readout = addFooterReadout(
    svg,
    'χ² = 1179.55, p < 0.001 · Welch t · ANOVA',
    defaultReadout,
  );

  // Left half: Contract Churn Contrast
  svg.append(
    el(
      'text',
      {
        x: '16',
        y: '52',
        fill: PALETTE.ink,
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      'Month-to-Month',
    ),
  );
  svg.append(
    el('rect', {
      x: '16',
      y: '60',
      width: '256',
      height: '20',
      rx: '5',
      fill: 'rgba(255,255,255,0.05)',
    }),
  );
  const riskBar = el('rect', {
    x: '16',
    y: '60',
    width: '194',
    height: '20',
    rx: '5',
    fill: PALETTE.risk,
    class: 'svg-bar-grow',
  });
  svg.append(riskBar);
  svg.append(
    el(
      'text',
      {
        x: '218',
        y: '74.5',
        fill: PALETTE.ink,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11.5',
        'font-weight': '600',
      },
      '42.7%',
    ),
  );

  svg.append(
    el(
      'text',
      {
        x: '16',
        y: '108',
        fill: PALETTE.ink,
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      'Two-Year Contract',
    ),
  );
  svg.append(
    el('rect', {
      x: '16',
      y: '116',
      width: '256',
      height: '20',
      rx: '5',
      fill: 'rgba(255,255,255,0.05)',
    }),
  );
  const safeBar = el('rect', {
    x: '16',
    y: '116',
    width: '16',
    height: '20',
    rx: '4',
    fill: PALETTE.cyan,
    class: 'svg-bar-grow',
  });
  svg.append(safeBar);
  svg.append(
    el(
      'text',
      {
        x: '42',
        y: '130.5',
        fill: PALETTE.cyan,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11.5',
        'font-weight': '600',
      },
      '2.8%',
    ),
  );

  svg.append(
    el(
      'text',
      {
        x: '16',
        y: '158',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
      },
      '15.3x contract churn ratio',
    ),
  );

  svg.append(
    el('line', {
      x1: '308',
      y1: '36',
      x2: '308',
      y2: '164',
      stroke: 'rgba(226, 185, 111, 0.22)',
      'stroke-dasharray': '3 3',
    }),
  );

  // Right half: Labeled Random Forest ROC Axes
  svg.append(
    el(
      'text',
      {
        x: '364',
        y: '48',
        fill: PALETTE.cyan,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
        'font-weight': '600',
      },
      'ILLUSTRATIVE ROC · 0.837 AUC',
    ),
  );

  svg.append(
    el('rect', {
      x: '364',
      y: '56',
      width: '256',
      height: '96',
      fill: 'rgba(255,255,255,0.02)',
      stroke: 'rgba(226, 185, 111, 0.24)',
    }),
  );
  svg.append(
    el('line', {
      x1: '364',
      y1: '152',
      x2: '620',
      y2: '56',
      stroke: PALETTE.slate,
      'stroke-opacity': '0.65',
      'stroke-dasharray': '4 4',
    }),
  );
  svg.append(
    el('path', {
      d: 'M364 152 C372 92, 412 64, 496 59 L620 56 L620 152 Z',
      fill: PALETTE.cyanSoft,
    }),
  );
  const rocCurve = el('path', {
    d: 'M364 152 C372 92, 412 64, 496 59 L620 56',
    fill: 'none',
    stroke: PALETTE.cyan,
    'stroke-width': '2.4',
    style: '--dash-len: 320',
    class: 'svg-line-draw',
  });
  svg.append(rocCurve);

  const opDot = el('circle', {
    cx: '422',
    cy: '80',
    r: '5',
    fill: PALETTE.brass,
    stroke: PALETTE.bg,
    'stroke-width': '1.6',
    class: 'svg-dot-pop',
    style: 'cursor: pointer',
  });
  svg.append(opDot);

  opDot.addEventListener('mouseenter', () => {
    opDot.setAttribute('r', '6.5');
    readout.textContent = 'Operating pt: 74.9% Recall · 0.633 F1';
  });
  opDot.addEventListener('mouseleave', () => {
    opDot.setAttribute('r', '5');
    readout.textContent = defaultReadout;
  });

  svg.append(
    el(
      'text',
      {
        x: '356',
        y: '64',
        'text-anchor': 'end',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '10.5',
      },
      '1.0',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '356',
        y: '154',
        'text-anchor': 'end',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '10.5',
      },
      '0',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '336',
        y: '108',
        'text-anchor': 'middle',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '10.5',
      },
      'TPR',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '492',
        y: '166',
        'text-anchor': 'middle',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '10.5',
      },
      'FPR  (0.0 → 1.0)',
    ),
  );
}

function buildChurnCompact(svg: SVGSVGElement): void {
  addBaseGrid(svg, 360, 102);

  svg.append(
    el(
      'text',
      {
        x: '14',
        y: '26',
        fill: PALETTE.ink,
        'font-family': 'Outfit, sans-serif',
        'font-size': '12.5',
      },
      'Monthly 42.7%',
    ),
  );
  svg.append(
    el('rect', {
      x: '14',
      y: '34',
      width: '148',
      height: '13',
      rx: '4',
      fill: PALETTE.risk,
      class: 'svg-bar-grow',
    }),
  );

  svg.append(
    el(
      'text',
      {
        x: '14',
        y: '68',
        fill: PALETTE.cyan,
        'font-family': 'Outfit, sans-serif',
        'font-size': '12.5',
      },
      '2-Year 2.8%',
    ),
  );
  svg.append(
    el('rect', {
      x: '14',
      y: '76',
      width: '16',
      height: '13',
      rx: '3',
      fill: PALETTE.cyan,
      class: 'svg-bar-grow',
    }),
  );

  svg.append(
    el('rect', {
      x: '204',
      y: '14',
      width: '138',
      height: '72',
      fill: 'rgba(255,255,255,0.02)',
      stroke: 'rgba(226, 185, 111, 0.28)',
    }),
  );
  svg.append(
    el('line', {
      x1: '204',
      y1: '86',
      x2: '342',
      y2: '14',
      stroke: PALETTE.slate,
      'stroke-opacity': '0.65',
      'stroke-dasharray': '3 3',
    }),
  );
  svg.append(
    el('path', {
      d: 'M204 86 C210 40, 236 20, 286 16 L342 14 L342 86 Z',
      fill: PALETTE.cyanSoft,
    }),
  );
  svg.append(
    el('path', {
      d: 'M204 86 C210 40, 236 20, 286 16 L342 14',
      fill: 'none',
      stroke: PALETTE.cyan,
      'stroke-width': '2.4',
      style: '--dash-len: 200',
      class: 'svg-line-draw',
    }),
  );
  svg.append(
    el('circle', {
      cx: '234',
      cy: '32',
      r: '3.5',
      fill: PALETTE.brass,
      stroke: PALETTE.bg,
      'stroke-width': '1.2',
      class: 'svg-dot-pop',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '273',
        y: '99',
        'text-anchor': 'middle',
        fill: PALETTE.cyan,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
      },
      'ROC · 0.837 AUC',
    ),
  );
}

function buildInventoryFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);
  addPlateHeader(svg, 'WEEKLY PROFIT DENSITY · PULP 25-SEG LP', '5,000 WEEKS');

  const defaultReadout = 'Caps: $6,000 · 350 sq. ft.';
  const readout = addFooterReadout(
    svg,
    'Slate Dashed: Heuristic   ·   Cyan Solid: PuLP LP',
    defaultReadout,
  );

  // Baseline axis at y = 158
  svg.append(
    el('line', {
      x1: '32',
      y1: '158',
      x2: '608',
      y2: '158',
      stroke: 'rgba(226, 185, 111, 0.28)',
    }),
  );

  // Brass +9.9% Mean Shift Vector strictly above peaks
  svg.append(
    el('line', {
      x1: '246',
      y1: '56',
      x2: '394',
      y2: '56',
      stroke: PALETTE.brass,
      'stroke-width': '1.8',
      style: '--dash-len: 160',
      class: 'svg-line-draw',
    }),
  );
  svg.append(
    el('polygon', {
      points: '390,51 400,56 390,61',
      fill: PALETTE.brass,
      class: 'svg-dot-pop',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '323',
        y: '46',
        'text-anchor': 'middle',
        fill: PALETTE.brass,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11.5',
        'font-weight': '600',
      },
      '+9.9% Mean ($30K+/yr)',
    ),
  );

  // Baseline heuristic distribution
  svg.append(
    el('path', {
      d: 'M64 158 C136 154, 182 88, 246 86 C310 84, 356 152, 444 158 Z',
      fill: PALETTE.slateSoft,
      stroke: PALETTE.slate,
      'stroke-width': '1.6',
      'stroke-dasharray': '4 3',
    }),
  );

  // 25-segment PuLP LP optimized distribution
  const lpCurve = el('path', {
    d: 'M186 158 C264 154, 318 72, 398 70 C478 68, 524 148, 586 158 Z',
    fill: PALETTE.cyanSoft,
    stroke: PALETTE.cyan,
    'stroke-width': '2.4',
    style: 'cursor: pointer',
  });
  svg.append(lpCurve);

  lpCurve.addEventListener('mouseenter', () => {
    lpCurve.setAttribute('stroke', PALETTE.brass);
    readout.textContent = 'LP Peak: +7.3% P5 · 65.8% Service';
  });
  lpCurve.addEventListener('mouseleave', () => {
    lpCurve.setAttribute('stroke', PALETTE.cyan);
    readout.textContent = defaultReadout;
  });
}

function buildInventoryCompact(svg: SVGSVGElement): void {
  addBaseGrid(svg, 360, 102);

  svg.append(
    el('line', {
      x1: '18',
      y1: '82',
      x2: '342',
      y2: '82',
      stroke: 'rgba(226, 185, 111, 0.30)',
    }),
  );

  svg.append(
    el('line', {
      x1: '126',
      y1: '23',
      x2: '226',
      y2: '23',
      stroke: PALETTE.brass,
      'stroke-width': '1.8',
    }),
  );
  svg.append(el('polygon', { points: '222,18 232,23 222,28', fill: PALETTE.brass }));
  svg.append(
    el(
      'text',
      {
        x: '176',
        y: '15',
        'text-anchor': 'middle',
        fill: PALETTE.brass,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11.5',
        'font-weight': '600',
      },
      '+9.9% Mean Profit',
    ),
  );

  svg.append(
    el('path', {
      d: 'M24 82 C66 78, 92 40, 126 38 C160 36, 188 76, 240 82 Z',
      fill: PALETTE.slateSoft,
      stroke: PALETTE.slate,
      'stroke-width': '1.6',
      'stroke-dasharray': '4 3',
    }),
  );

  svg.append(
    el('path', {
      d: 'M102 82 C148 78, 180 34, 230 32 C280 30, 308 74, 336 82 Z',
      fill: PALETTE.cyanSoft,
      stroke: PALETTE.cyan,
      'stroke-width': '2.4',
    }),
  );

  svg.append(
    el(
      'text',
      {
        x: '180',
        y: '98',
        'text-anchor': 'middle',
        fill: PALETTE.inkMuted,
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
      },
      'Heuristic vs 25-Seg PuLP LP',
    ),
  );
}

export function createProjectChartSvg(
  kind: ChartKind,
  alt: string,
  options: ChartSvgOptions = {},
): SVGSVGElement {
  const compact = options.compact === true;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', compact ? '0 0 360 102' : '0 0 640 198');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', alt);
  svg.setAttribute('class', 'block h-auto w-full');

  if (kind === 'medallion') {
    if (compact) buildMedallionCompact(svg);
    else buildMedallionFull(svg);
  } else if (kind === 'churn') {
    if (compact) buildChurnCompact(svg);
    else buildChurnFull(svg);
  } else {
    if (compact) buildInventoryCompact(svg);
    else buildInventoryFull(svg);
  }
  return svg;
}
