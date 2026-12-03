export interface SocialLink {
  readonly id: 'github' | 'linkedin' | 'x';
  readonly label: string;
  readonly href: string;
}

export interface ProjectEntry {
  readonly title: string;
  readonly metricBadge: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly coverImage: string;
  readonly coverAlt: string;
  readonly liveUrl: string;
  readonly repoUrl: string;
}

export interface ExperienceEntry {
  readonly company: string;
  readonly role: string;
  readonly dates: string;
  readonly location: string;
  readonly bullets: readonly [string, string];
}

export interface ProfileData {
  readonly name: string;
  readonly brandTag: string;
  readonly role: string;
  readonly status: string;
  readonly headline: string;
  readonly bio: string;
  readonly email: string;
  readonly resumeUrl: string;
  readonly formspreeEndpoint: string;
  readonly socials: readonly SocialLink[];
  readonly stack: readonly string[];
}

export const PROFILE: ProfileData = {
  name: 'Devon Sato', // TODO: REPLACE
  brandTag: 'DEVON SATO // LOG', // TODO: REPLACE
  role: 'Frontend & Creative Engineer',
  status: 'AVAILABLE FOR ROLES // [REPLACE CITY]', // TODO: REPLACE
  headline:
    'Building fast interfaces, custom WebGL pipelines, and dependable web software.',
  bio: 'I architect low-latency web applications, custom GLSL rendering pipelines, and accessible design systems from first principles. Over the last five years I have shipped production geospatial viewers, collaborative editors, and maritime telemetry tools.',
  email: 'hello@example.com', // TODO: REPLACE
  resumeUrl: '/resume.pdf', // TODO: REPLACE — place PDF in public/resume.pdf
  formspreeEndpoint: '', // TODO: REPLACE with Formspree URL to enable direct POST
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/abhed8604', // TODO: REPLACE
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/example', // TODO: REPLACE
    },
    {
      id: 'x',
      label: 'X',
      href: 'https://x.com/example', // TODO: REPLACE
    },
  ],
  stack: [
    'TypeScript',
    'WebGL2 / GLSL',
    'React',
    'Node.js',
    'PostgreSQL',
    'Tailwind CSS',
  ],
} as const;

export const PROJECTS: readonly ProjectEntry[] = [
  {
    title: 'CurrentMap',
    metricBadge: '[PLACEHOLDER: 12k monthly views]', // TODO: REPLACE
    summary:
      'Real-time WebGL2 ocean current & bathymetry explorer streaming vector flow fields smoothly in the browser.',
    tags: ['TypeScript', 'WebGL2', 'GLSL', 'GeoJSON'],
    coverImage: '/assets/project-1.png',
    coverAlt: 'Glowing cyan and amber bathymetric ocean current contour chart',
    liveUrl: 'https://example.com/currentmap', // TODO: REPLACE
    repoUrl: 'https://github.com/example/currentmap', // TODO: REPLACE
  },
  {
    title: 'LoomGraph',
    metricBadge: '[PLACEHOLDER: <18ms sync]', // TODO: REPLACE
    summary:
      'Collaborative node-graph notebook built with CRDT state synchronization and custom canvas rendering.',
    tags: ['TypeScript', 'CRDTs', 'Canvas 2D', 'WebSockets'],
    coverImage: '/assets/project-2.png',
    coverAlt: 'Luminous celestial constellation of geometric nodes and connecting arcs',
    liveUrl: 'https://example.com/loomgraph', // TODO: REPLACE
    repoUrl: 'https://github.com/example/loomgraph', // TODO: REPLACE
  },
  {
    title: 'WaveBench',
    metricBadge: '[PLACEHOLDER: Open Source]', // TODO: REPLACE
    summary:
      'Browser modular synthesizer pairing AudioWorklet DSP with reactive shader visualizations.',
    tags: ['AudioWorklet', 'WebGL2', 'TypeScript', 'DSP'],
    coverImage: '/assets/project-3.png',
    coverAlt: 'Bioluminescent teal and soft gold harmonic waves across dark water',
    liveUrl: 'https://example.com/wavebench', // TODO: REPLACE
    repoUrl: 'https://github.com/example/wavebench', // TODO: REPLACE
  },
  {
    title: 'BerthDesk',
    metricBadge: '[PLACEHOLDER: Internal Tool]', // TODO: REPLACE
    summary:
      'High-contrast port scheduling and telemetry interface built for low-bandwidth maritime terminals.',
    tags: ['React', 'PostgreSQL', 'Node.js', 'Tailwind CSS'],
    coverImage: '/assets/project-4.png',
    coverAlt: 'Isometric coastal lighthouse beacon casting concentric glowing radar rings',
    liveUrl: 'https://example.com/berthdesk', // TODO: REPLACE
    repoUrl: 'https://github.com/example/berthdesk', // TODO: REPLACE
  },
] as const;

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    company: 'Harborline Systems',
    role: 'Senior Frontend Engineer',
    dates: '2024 — Present', // TODO: REPLACE
    location: 'Seattle, WA', // TODO: REPLACE
    bullets: [
      'Rebuilt the live vessel routing viewport on a custom WebGL2 tile renderer, cutting frame times from 34ms to 6ms on integrated GPUs.',
      'Designed an offline-first terminal scheduling table supporting 8,000+ daily berth updates with optimistic sync and zero layout shift.',
    ],
  },
  {
    company: 'Alder & Co. Digital',
    role: 'Creative Software Engineer',
    dates: '2022 — 2024', // TODO: REPLACE
    location: 'Portland, OR', // TODO: REPLACE
    bullets: [
      'Delivered interactive product launches and data-driven editorial stories in TypeScript and GLSL while holding 98+ Lighthouse performance.',
      'Built a shared accessible component library and automated visual regression suite adopted across 14 client web applications.',
    ],
  },
  {
    company: 'Tidewater Software',
    role: 'Frontend Developer',
    dates: '2020 — 2022', // TODO: REPLACE
    location: 'San Diego, CA', // TODO: REPLACE
    bullets: [
      'Implemented real-time buoy telemetry dashboards in React and WebSockets with strict reconnect backoff and 4 Hz DOM throttling.',
      'Reduced initial JavaScript bundle weight by 48% through route-level code splitting and replacing heavy chart dependencies.',
    ],
  },
] as const;
