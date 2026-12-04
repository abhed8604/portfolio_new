import type { ChartKind } from '../data/portfolio';

const SVG_NS = 'http://www.w3.org/2000/svg';
let chartUidCounter = 0;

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
      fill: 'rgba(226, 185, 111, 0.14)',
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
      fill: '#070B12',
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

function buildMedallionFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '22',
        fill: '#E2B96F',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'letter-spacing': '0.06em',
      },
      'MEDALLION ARCHITECTURE · T-SQL + SCD TYPE 2',
    ),
  );

  // Connecting dashed arrows between Bronze -> Silver -> Gold
  svg.append(
    el('path', {
      d: 'M190 102 L224 102 M404 102 L438 102',
      stroke: '#E2B96F',
      'stroke-width': '1.6',
      'stroke-dasharray': '4 3',
    }),
  );
  svg.append(el('polygon', { points: '222,97 232,102 222,107', fill: '#E2B96F' }));
  svg.append(el('polygon', { points: '436,97 446,102 436,107', fill: '#7CD3F7' }));

  const tiers: readonly {
    x: number;
    title: string;
    accent: string;
    bg: string;
    line1: string;
    line2: string;
  }[] = [
    {
      x: 20,
      title: 'BRONZE · RAW',
      accent: '#E89D6C',
      bg: 'rgba(232, 157, 108, 0.08)',
      line1: 'ERP + CRM CSVs',
      line2: '78,882+ rows',
    },
    {
      x: 234,
      title: 'SILVER · CLEANED',
      accent: '#7CD3F7',
      bg: 'rgba(124, 211, 247, 0.08)',
      line1: 'T-SQL Stored Procs',
      line2: 'SCD Type 2 history',
    },
    {
      x: 448,
      title: 'GOLD · STAR SCHEMA',
      accent: '#73E2A7',
      bg: 'rgba(115, 226, 167, 0.10)',
      line1: 'fact_sales + 2 dims',
      line2: 'Power BI · 15+ KPIs',
    },
  ];

  for (const t of tiers) {
    svg.append(
      el('rect', {
        x: String(t.x),
        y: '40',
        width: '170',
        height: '122',
        rx: '8',
        fill: t.bg,
        stroke: t.accent,
        'stroke-opacity': '0.52',
      }),
    );
    svg.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '64',
          fill: t.accent,
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '12',
          'font-weight': '600',
        },
        t.title,
      ),
    );
    svg.append(
      el('line', {
        x1: String(t.x + 14),
        y1: '76',
        x2: String(t.x + 156),
        y2: '76',
        stroke: t.accent,
        'stroke-opacity': '0.26',
      }),
    );
    svg.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '106',
          fill: '#F4F0E6',
          'font-family': 'Outfit, sans-serif',
          'font-size': '14',
          'font-weight': '600',
        },
        t.line1,
      ),
    );
    svg.append(
      el(
        'text',
        {
          x: String(t.x + 14),
          y: '134',
          fill: '#C4BEB2',
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '12',
        },
        t.line2,
      ),
    );
  }

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '184',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'Tables: dim_customers (18,484)  ·  dim_products  ·  fact_sales (60,398+)',
    ),
  );
}

function buildMedallionCompact(svg: SVGSVGElement): void {
  addBaseGrid(svg, 360, 102);
  svg.append(
    el('path', {
      d: 'M106 51 L124 51 M232 51 L250 51',
      stroke: '#E2B96F',
      'stroke-width': '1.8',
      'stroke-dasharray': '3 3',
    }),
  );
  svg.append(el('polygon', { points: '122,46 130,51 122,56', fill: '#E2B96F' }));
  svg.append(el('polygon', { points: '248,46 256,51 248,56', fill: '#7CD3F7' }));

  const cols: readonly { x: number; tag: string; sub: string; color: string }[] = [
    { x: 12, tag: 'BRONZE', sub: 'Raw CSVs', color: '#E89D6C' },
    { x: 132, tag: 'SILVER', sub: 'T-SQL SCD2', color: '#7CD3F7' },
    { x: 258, tag: 'GOLD', sub: 'Star Schema', color: '#73E2A7' },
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
        'stroke-opacity': '0.58',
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
          'font-size': '14',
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
          fill: '#F4F0E6',
          'font-family': 'Outfit, sans-serif',
          'font-size': '13',
        },
        c.sub,
      ),
    );
  }
}

function buildChurnFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '22',
        fill: '#E2B96F',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'CONTRACT CHURN (N = 7,032)',
    ),
  );

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '54',
        fill: '#F4F0E6',
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      'Month-to-Month',
    ),
  );
  svg.append(
    el('rect', {
      x: '20',
      y: '62',
      width: '252',
      height: '20',
      rx: '5',
      fill: 'rgba(255,255,255,0.06)',
    }),
  );
  svg.append(
    el('rect', {
      x: '20',
      y: '62',
      width: '192',
      height: '20',
      rx: '5',
      fill: '#F4A4B4',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '220',
        y: '77',
        fill: '#F4F0E6',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '600',
      },
      '42.7%',
    ),
  );

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '110',
        fill: '#F4F0E6',
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      'Two-Year Contract',
    ),
  );
  svg.append(
    el('rect', {
      x: '20',
      y: '118',
      width: '252',
      height: '20',
      rx: '5',
      fill: 'rgba(255,255,255,0.06)',
    }),
  );
  svg.append(
    el('rect', {
      x: '20',
      y: '118',
      width: '16',
      height: '20',
      rx: '4',
      fill: '#73E2A7',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '46',
        y: '133',
        fill: '#73E2A7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '600',
      },
      '2.8%',
    ),
  );

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '166',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'χ² = 1179.55, p < 0.001',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '186',
        fill: '#E2B96F',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'Welch t · ANOVA · Tukey HSD',
    ),
  );

  svg.append(
    el('line', {
      x1: '316',
      y1: '16',
      x2: '316',
      y2: '186',
      stroke: 'rgba(226, 185, 111, 0.22)',
      'stroke-dasharray': '3 3',
    }),
  );

  // Right half: Labeled Random Forest ROC Axes
  svg.append(
    el(
      'text',
      {
        x: '348',
        y: '22',
        fill: '#7CD3F7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '600',
      },
      'ROC CURVE · 0.837 AUC',
    ),
  );

  svg.append(
    el('rect', {
      x: '378',
      y: '36',
      width: '232',
      height: '116',
      fill: 'rgba(255,255,255,0.02)',
      stroke: 'rgba(226, 185, 111, 0.28)',
    }),
  );
  svg.append(
    el('line', {
      x1: '378',
      y1: '152',
      x2: '610',
      y2: '36',
      stroke: 'rgba(196, 190, 178, 0.42)',
      'stroke-dasharray': '4 4',
    }),
  );
  svg.append(
    el('path', {
      d: 'M378 152 C386 80, 424 46, 502 40 L610 36 L610 152 Z',
      fill: 'rgba(124, 211, 247, 0.16)',
    }),
  );
  svg.append(
    el('path', {
      d: 'M378 152 C386 80, 424 46, 502 40 L610 36',
      fill: 'none',
      stroke: '#7CD3F7',
      'stroke-width': '2.5',
    }),
  );
  svg.append(
    el('circle', {
      cx: '434',
      cy: '64',
      r: '4.5',
      fill: '#73E2A7',
      stroke: '#070B12',
      'stroke-width': '1.5',
    }),
  );

  svg.append(
    el(
      'text',
      {
        x: '368',
        y: '44',
        'text-anchor': 'end',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      '1.0',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '368',
        y: '154',
        'text-anchor': 'end',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      '0',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '350',
        y: '98',
        'text-anchor': 'middle',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'TPR',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '494',
        y: '170',
        'text-anchor': 'middle',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'FPR  (0.0 → 1.0)',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '378',
        y: '188',
        fill: '#73E2A7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      '74.9% Recall  ·  0.633 F1',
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
        fill: '#F4F0E6',
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      'Monthly 42.7%',
    ),
  );
  svg.append(el('rect', { x: '14', y: '34', width: '148', height: '13', rx: '4', fill: '#F4A4B4' }));

  svg.append(
    el(
      'text',
      {
        x: '14',
        y: '68',
        fill: '#73E2A7',
        'font-family': 'Outfit, sans-serif',
        'font-size': '13',
      },
      '2-Year 2.8%',
    ),
  );
  svg.append(el('rect', { x: '14', y: '76', width: '16', height: '13', rx: '3', fill: '#73E2A7' }));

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
      stroke: 'rgba(196, 190, 178, 0.4)',
      'stroke-dasharray': '3 3',
    }),
  );
  svg.append(
    el('path', {
      d: 'M204 86 C210 40, 236 20, 286 16 L342 14 L342 86 Z',
      fill: 'rgba(124, 211, 247, 0.16)',
    }),
  );
  svg.append(
    el('path', {
      d: 'M204 86 C210 40, 236 20, 286 16 L342 14',
      fill: 'none',
      stroke: '#7CD3F7',
      'stroke-width': '2.4',
    }),
  );
  svg.append(
    el(
      'text',
      {
        x: '273',
        y: '99',
        'text-anchor': 'middle',
        fill: '#7CD3F7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'TPR vs FPR',
    ),
  );
}

function buildInventoryFull(svg: SVGSVGElement): void {
  addBaseGrid(svg, 640, 198);

  svg.append(
    el(
      'text',
      {
        x: '20',
        y: '22',
        fill: '#E2B96F',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'WEEKLY PROFIT DENSITY (5,000 MONTE CARLO WEEKS)',
    ),
  );

  // Baseline axis at y = 160
  svg.append(
    el('line', {
      x1: '40',
      y1: '160',
      x2: '600',
      y2: '160',
      stroke: 'rgba(226, 185, 111, 0.30)',
    }),
  );

  // Callout label strictly anchored above both curve peaks (y = 50) -> NEVER strikes through curves
  svg.append(
    el('line', {
      x1: '246',
      y1: '50',
      x2: '394',
      y2: '50',
      stroke: '#73E2A7',
      'stroke-width': '1.8',
    }),
  );
  svg.append(el('polygon', { points: '390,45 400,50 390,55', fill: '#73E2A7' }));
  svg.append(
    el(
      'text',
      {
        x: '323',
        y: '41',
        'text-anchor': 'middle',
        fill: '#73E2A7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '600',
      },
      '+9.9% Mean ($30K+/yr)',
    ),
  );

  // Baseline heuristic distribution (peak cleanly at x = 246, y = 84)
  svg.append(
    el('path', {
      d: 'M64 160 C136 156, 182 86, 246 84 C310 82, 356 154, 444 160 Z',
      fill: 'rgba(196, 190, 178, 0.14)',
      stroke: 'rgba(196, 190, 178, 0.65)',
      'stroke-width': '1.6',
      'stroke-dasharray': '4 3',
    }),
  );

  // 25-segment PuLP LP optimized distribution (peak cleanly at x = 398, y = 68)
  svg.append(
    el('path', {
      d: 'M186 160 C264 156, 318 70, 398 68 C478 66, 524 150, 586 160 Z',
      fill: 'rgba(124, 211, 247, 0.22)',
      stroke: '#7CD3F7',
      'stroke-width': '2.4',
    }),
  );

  svg.append(
    el(
      'text',
      {
        x: '40',
        y: '184',
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'Dashed: Heuristic   ·   Solid: 25-Seg PuLP LP',
    ),
  );
  svg.append(
    el(
      'text',
      {
        x: '600',
        y: '184',
        'text-anchor': 'end',
        fill: '#E2B96F',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'Caps: $6,000 · 350 sq. ft.',
    ),
  );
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
      stroke: '#73E2A7',
      'stroke-width': '1.8',
    }),
  );
  svg.append(el('polygon', { points: '222,18 232,23 222,28', fill: '#73E2A7' }));
  svg.append(
    el(
      'text',
      {
        x: '176',
        y: '15',
        'text-anchor': 'middle',
        fill: '#73E2A7',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '600',
      },
      '+9.9% Mean Profit',
    ),
  );

  svg.append(
    el('path', {
      d: 'M24 82 C66 78, 92 40, 126 38 C160 36, 188 76, 240 82 Z',
      fill: 'rgba(196, 190, 178, 0.14)',
      stroke: 'rgba(196, 190, 178, 0.65)',
      'stroke-width': '1.6',
      'stroke-dasharray': '4 3',
    }),
  );

  svg.append(
    el('path', {
      d: 'M102 82 C148 78, 180 34, 230 32 C280 30, 308 74, 336 82 Z',
      fill: 'rgba(124, 211, 247, 0.22)',
      stroke: '#7CD3F7',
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
        fill: '#C4BEB2',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
      },
      'Baseline vs 25-Seg PuLP LP',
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
