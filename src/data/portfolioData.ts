export interface NavChannel {
  id: string;
  channel: string;
  label: string;
}

export const NAV_CHANNELS: NavChannel[] = [
  { id: 'systems', channel: '01', label: 'Systems' },
  { id: 'driver', channel: '02', label: 'DRIVER' },
  { id: 'power-unit', channel: '03', label: 'Power unit' },
  { id: 'race-cars', channel: '04', label: 'Race cars' },
  { id: 'play', channel: '05', label: 'Play' },
  { id: 'team-radio', channel: '06', label: 'Team Radio' },
];

export interface HeroStat {
  label: string;
  value: string;
  numericValue: number;
  padZero: boolean;
  caption: string;
}

export const HERO_STATS: HeroStat[] = [
  {
    label: 'RACE CARS',
    value: '05',
    numericValue: 5,
    padZero: true,
    caption: 'SELECTED PROJECTS',
  },
  {
    label: 'POLE POSITIONS',
    value: '01',
    numericValue: 1,
    padZero: true,
    caption: 'COMPETE. LEARN. WIN.',
  },
  {
    label: 'GRADUATION',
    value: '2030',
    numericValue: 2030,
    padZero: false,
    caption: 'B.Tech CSE',
  },
];

export interface CoreSkill {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  isBoldTitle?: boolean;
}

export const CORE_SKILLS: CoreSkill[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    subtitle: 'End-to-end type safety from database schema to 120Hz UI.',
    icon: '/assets/icon-code.svg',
  },
  {
    id: 'projects',
    title: 'Building fully working projects',
    subtitle: 'Production-oriented delivery from first commit to live deployment.',
    icon: '/assets/icon-server.svg',
  },
  {
    id: 'appui',
    title: 'App & UI Engineering',
    subtitle: 'Responsive component systems, accessibility, and fluid interaction.',
    icon: '/assets/icon-phone.svg',
  },
  {
    id: 'tooling',
    title: 'Git & Developer Tooling',
    subtitle: 'Clean branching workflows, CI pipelines, and fast iteration cycles.',
    icon: '/assets/icon-network.svg',
  },
  {
    id: 'languages',
    title: 'Core Programming Languages',
    subtitle: 'C, C++, Javascript, Python',
    icon: '/assets/icon-eye.svg',
    isBoldTitle: true,
  },
  {
    id: 'dsa',
    title: 'DSA and Problem Solving',
    subtitle: 'Algorithmic efficiency, competitive contests, and complexity tuning.',
    icon: '/assets/icon-code.svg',
  },
];

export interface VehicleMetric {
  id: string;
  label: string;
  valueText: string;
  numericValue: number;
  unit: string;
  fillPercent: number;
}

export const VEHICLE_METRICS: VehicleMetric[] = [
  {
    id: 'wind-speed',
    label: 'WIND SPEED',
    valueText: '96.4%',
    numericValue: 96.4,
    unit: '%',
    fillPercent: 96.94,
  },
  {
    id: 'rear-wing',
    label: 'REAR WING ANGLE',
    valueText: '10 °',
    numericValue: 10,
    unit: ' °',
    fillPercent: 14.08,
  },
  {
    id: 'streamline',
    label: 'STREAMLINE DENSITY',
    valueText: '97.5%',
    numericValue: 97.5,
    unit: '%',
    fillPercent: 98.05,
  },
];

export type CredentialCategory = 'ALL' | 'PARTICIPATED' | 'WON' | 'CERTS';

export interface TrophyEntry {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  imageSrc?: string;
}

export interface TrophyDeckCard {
  id: Exclude<CredentialCategory, 'ALL'>;
  shortLabel: string;
  modalTitle: string;
  accentColor: string;
  borderTint: string;
  spriteLeft: string;
  spriteTop: string;
  spriteWidth: string;
  spriteHeight: string;
  entries: TrophyEntry[];
}

export const TROPHY_DECK_CARDS: TrophyDeckCard[] = [
  {
    id: 'PARTICIPATED',
    shortLabel: 'PARTICIPATED',
    modalTitle: 'COMPETITIONS PARTICIPATED',
    accentColor: '#ec6a6c',
    borderTint: 'rgba(236, 106, 108, 0.24)',
    spriteLeft: '-408.89%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
    entries: [
      {
        id: 'seva-innovation',
        title: 'Seva Innovation Challenge',
        subtitle: 'Indian Government Initiative',
        meta: 'NATIONAL',
      },
      {
        id: 'last-man-standing',
        title: 'Last Man Standing',
        subtitle: 'Elevate · TantraFiesta (IIIT Nagpur)',
        meta: '2026',
      },
    ],
  },
  {
    id: 'WON',
    shortLabel: 'WON',
    modalTitle: 'COMPETITIONS WON',
    accentColor: '#f26061',
    borderTint: 'rgba(242, 96, 97, 0.24)',
    spriteLeft: '-53.33%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
    entries: [
      {
        id: 'demodays-win',
        title: 'CampusVoice — Demo Days',
        subtitle: 'Organized by CRISPR · 1st Place',
        meta: '1ST PLACE',
      },
    ],
  },
  {
    id: 'CERTS',
    shortLabel: 'CERTIFICATES',
    modalTitle: 'VERIFIED CERTIFICATES',
    accentColor: '#e3a04b',
    borderTint: 'rgba(227, 160, 75, 0.24)',
    spriteLeft: '-290.37%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
    entries: [
      {
        id: 'tantrafiesta-2026',
        title: 'TantraFiesta 2026 — Last Man Standing',
        subtitle: 'Certificate of Participation · IIIT Nagpur',
        meta: 'OCT 2026',
        imageSrc: '/assets/certificates/tantrafiesta-2026.png',
      },
      {
        id: 'codechef-500-difficulty',
        title: 'CodeChef — 500 Difficulty Rating',
        subtitle: 'Certificate of Completion · ID: 2d3eb2f',
        meta: 'DEC 2026',
        imageSrc: '/assets/certificates/codechef-500-difficulty.webp',
      },
    ],
  },
];

export interface SpecSheetRow {
  label: string;
  value: string;
  isRed?: boolean;
  href?: string;
}

export const SPEC_SHEET_ROWS: SpecSheetRow[] = [
  { label: 'ROLE TARGET', value: 'Full-Stack & AI Software Engineer' },
  { label: 'EDUCATION', value: 'B.Tech CSE (2026 – 2030)' },
  { label: 'AVAILABILITY', value: 'Internships & Full-Time' },
  { label: 'PROGRAMMING LANGUAGE', value: 'C · C++ · Javascript · Python' },
  { label: 'TOOLS', value: 'Git & GitHub · Vercel · Supabase' },
  {
    label: 'LIVE FLAGSHIP',
    value: 'campus-voice-phi.vercel.app',
    isRed: true,
    href: 'https://campus-voice-phi.vercel.app',
  },
  { label: 'LOCATION', value: 'Nagpur, India' },
];

export interface TechBayCard {
  id: string;
  name?: string;
  role?: string;
  description?: string;
  totalBars: number;
  activeBars: number;
  isBlankBay?: boolean;
}

export const TECH_STACK_ROW_1: TechBayCard[] = [
  {
    id: 'c',
    name: 'C',
    role: 'ENGINE // CORE COMPUTE',
    description:
      'Foundational programming, stream handling, and fast execution without runtime bloat.',
    totalBars: 8,
    activeBars: 5,
  },
  {
    id: 'cpp',
    name: 'C++',
    role: 'ENGINE // DSA & LOGIC',
    description:
      'Core algorithmic execution, memory management, and deep competitive problem-solving.',
    totalBars: 8,
    activeBars: 5,
  },
  {
    id: 'python',
    name: 'PYTHON',
    role: 'COMPUTE // AI & SCRIPTS',
    description:
      'Scripting, AI/ML fundamentals, data workflows, and local assistant tooling.',
    totalBars: 8,
    activeBars: 4,
  },
  {
    id: 'javascript',
    name: 'JAVASCRIPT',
    role: 'RUNTIME // CLIENT LOGIC',
    description:
      'Event-driven UI state, async APIs, and clean modular scripts in the browser.',
    totalBars: 8,
    activeBars: 4,
  },
  {
    id: 'html-css',
    name: 'HTML & CSS',
    role: 'AERO // UI FOUNDATION',
    description:
      'Clean document structure, component styling, and high-contrast visual hierarchy.',
    totalBars: 8,
    activeBars: 4,
  },
];

export const TECH_STACK_ROW_2: TechBayCard[] = [
  {
    id: 'react-tailwind',
    name: 'React & Tailwind',
    role: 'COCKPIT // UI & STYLING',
    description:
      'Builds reusable, stateful UI components with fast, consistent styling—without switching files or writing repetitive CSS.',
    totalBars: 5,
    activeBars: 3,
  },
  {
    id: 'git-github',
    name: 'GIT & GITHUB',
    role: 'VERSIONING // TEAM TELEMETRY',
    description:
      'Collaborative branching, distributed version control, and regression-free deployment pipelines.',
    totalBars: 8,
    activeBars: 5,
  },
  {
    id: 'vercel',
    name: 'VERCEL',
    role: 'INFRA // EDGE DEPLOYMENT',
    description:
      'Continuous delivery, instantaneous global CDN caching, and automated preview builds.',
    totalBars: 8,
    activeBars: 4,
  },
  {
    id: 'supabase',
    name: 'SUPABASE',
    role: 'DATA // CLOUD BACKEND',
    description:
      'Real-time database triggers, secure authentication, and instant API orchestration.',
    totalBars: 8,
    activeBars: 4,
  },
];

export interface ProjectCaseStudy {
  award?: string;
  flow: Array<{ step: string; label: string; detail: string }>;
  specifics: Array<{ label: string; detail: string }>;
  demoNote?: string;
}

export interface ProjectItem {
  pos: string;
  title: string;
  summary: string;
  status: string;
  stack: string[];
  telemetryNote: string;
  liveUrl?: string;
  repoUrl?: string;
  caseStudy?: ProjectCaseStudy;
}

export const PROJECTS: ProjectItem[] = [
  {
    pos: '1',
    title: 'CampusVoice',
    summary:
      'Demo Days 1st-place campus grievance platform using Gemini embeddings to group duplicate reports—and letting students undo a wrong AI match.',
    status: '1st Place · Demo Days',
    stack: ['React', 'TypeScript', 'Vite', 'Supabase', 'Gemini Embeddings'],
    telemetryNote:
      'When the AI groups two unrelated reports (0.85 similarity threshold), the original student can detach their child report by clearing its parent reference, then confirm or reopen after repair.',
    liveUrl: 'https://campus-voice-phi.vercel.app',
    repoUrl: 'https://github.com/kunalrathi17/Campus-Voice',
    caseStudy: {
      award: '1ST PLACE / DEMO DAYS · TEAM PROJECT',
      flow: [
        { step: '01', label: 'SUBMIT', detail: '“Block B cooler has no water.”' },
        { step: '02', label: 'MATCH', detail: 'App groups it with a Block A report.' },
        { step: '03', label: 'CORRECT', detail: 'Student spots the wrong block and separates it.' },
      ],
      specifics: [
        {
          label: 'Matching',
          detail: 'Client requests a similarity match with a 0.85 threshold (matching setting; false-match accuracy still to be measured).',
        },
        {
          label: 'Correction',
          detail: 'Author can detach a child report by clearing its parent reference so it becomes independent again, then confirm repair or reopen.',
        },
        {
          label: 'Ownership',
          detail: 'Team project built for Demo Days; live site opens on Google sign-in (redacted issue queue recommended for first demo frame).',
        },
      ],
    },
  },
  {
    pos: '2',
    title: 'PulseGrid',
    liveUrl: 'https://pulsegrid-umber.vercel.app/',
    summary:
      'AI-powered civic issue-intelligence platform with closed-loop citizen verification and clustering.',
    status: 'Production',
    stack: ['React', 'AI Clustering', 'Supabase', 'Geospatial Telemetry'],
    telemetryNote:
      'Geo-indexed citizen reports routed through duplicate-detection pipelines and verified on closure.',
    repoUrl: 'https://github.com/kunalrathi17/pulsegrid',
  },
  {
    pos: '3',
    title: 'LinkVault',
    summary:
      'A single-file bookmark manager with local storage and search across five fields.',
    status: 'Built',
    stack: ['HTML5', 'JavaScript', 'LocalStorage', 'No Build Step'],
    telemetryNote:
      'Single HTML file with inline JavaScript substring search across title, URL, description, tag, and category, persisted in device-local storage.',
    repoUrl: 'https://github.com/kunalrathi17/LinkVault',
  },
  {
    pos: '4',
    title: 'F1  Paddock - Portfolio',
    summary: 'A complete portfolio website based on Formula 1 theme',
    status: 'Live',
    stack: ['React 19', 'Motion', 'Tailwind CSS v4', 'SVG Telemetry'],
    telemetryNote:
      'Interactive race-control dossier featuring live wind-tunnel streamlines and a spline-driven track telemetry simulator.',
    liveUrl: 'https://kunalrathiportfolio.vercel.app/',
    repoUrl: 'https://github.com/kunalrathi17/Kunal_Rathi_Portfolio',
  },
  {
    pos: '5',
    title: 'E-Summit Website',
    liveUrl: 'https://esummit.iiitn.in/team',
    summary:
      'Contributed as a Web & App Team member to build and ship IIIT Nagpur’s official E-Summit event website.',
    status: 'Live',
    stack: ['React', 'Tailwind CSS', 'Vercel Edge', 'Team Collaboration'],
    telemetryNote:
      'Collaborated within the E-Summit Web & App Team on responsive UI components, smooth transitions, and production deployment.',
  },
];

export interface ContactChannel {
  id: string;
  category: string;
  name: string;
  address: string;
  href: string;
  copyValue?: string;
  iconBg: string;
  iconSrc: string;
  isGithubCrop?: boolean;
  isFeatured?: boolean;
  arrowSrc: string;
  external?: boolean;
}

export const CONTACT_CHANNELS_ROW_1: ContactChannel[] = [
  {
    id: 'email',
    category: 'PRIMARY COMM // ENVELOPE',
    name: 'EMAIL',
    address: 'kunalrathi0143@gmail.com',
    href: 'mailto:kunalrathi0143@gmail.com',
    copyValue: 'kunalrathi0143@gmail.com',
    iconBg: '#292e3b',
    iconSrc: '/assets/brand-email.svg',
    arrowSrc: '/assets/icon-outbound-arrow.svg',
  },
  {
    id: 'linkedin',
    category: 'PADDOCK NETWORK // PROFESSIONAL',
    name: 'LINKEDIN',
    address: 'linkedin.com/in/kunalrathi0143',
    href: 'https://www.linkedin.com/in/kunalrathi0143',
    iconBg: '#2768ac',
    iconSrc: '/assets/brand-linkedin.svg',
    arrowSrc: '/assets/icon-outbound-arrow.svg',
    external: true,
  },
  {
    id: 'github',
    category: 'GARAGE & REPOS // SOURCE CODE',
    name: 'GITHUB',
    address: 'github.com/kunalrathi17',
    href: 'https://github.com/kunalrathi17',
    iconBg: 'transparent',
    iconSrc: '/assets/brand-github.svg',
    isGithubCrop: true,
    arrowSrc: '/assets/icon-outbound-arrow.svg',
    external: true,
  },
];

export const CONTACT_CHANNELS_ROW_2: ContactChannel[] = [
  {
    id: 'codechef',
    category: 'QUALIFYING // CP PROFILE',
    name: 'CodeChef',
    address: 'codechef.com/users/lostpointer04',
    href: 'https://www.codechef.com/users/lostpointer04',
    iconBg: '#192032',
    iconSrc: '/assets/brand-codechef.svg',
    arrowSrc: '/assets/icon-outbound-arrow-alt.svg',
    external: true,
  },
  {
    id: 'instagram',
    category: 'PADDOCK LIFE // SOCIAL',
    name: 'INSTAGRAM',
    address: 'instagram.com/kunal._.rathi',
    href: 'https://www.instagram.com/kunal._.rathi',
    iconBg: 'linear-gradient(180deg, #a744ad 0%, #dc386e 53%, #ef6858 100%)',
    iconSrc: '/assets/brand-instagram.svg',
    arrowSrc: '/assets/icon-outbound-arrow.svg',
    external: true,
  },
];

/* Exact heights & opacity classes from Figma Radio Waveform (65 bars) */
export const RADIO_WAVEFORM_BARS: Array<{ h: number; bright: boolean }> = [
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 4, bright: false },
  { h: 8, bright: true },
  { h: 16, bright: true },
  { h: 26, bright: true },
  { h: 36, bright: true },
  { h: 24, bright: true },
  { h: 16, bright: true },
  { h: 9, bright: true },
  { h: 4, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 4, bright: false },
  { h: 8, bright: true },
  { h: 16, bright: true },
  { h: 26, bright: true },
  { h: 42, bright: true },
  { h: 33, bright: true },
  { h: 21, bright: true },
  { h: 14, bright: true },
  { h: 8, bright: true },
  { h: 6, bright: true },
  { h: 5, bright: false },
  { h: 4, bright: false },
  { h: 6, bright: true },
  { h: 11, bright: true },
  { h: 15, bright: true },
  { h: 18, bright: true },
  { h: 10, bright: true },
  { h: 7, bright: true },
  { h: 9, bright: true },
  { h: 16, bright: true },
  { h: 24, bright: true },
  { h: 17, bright: true },
  { h: 10, bright: true },
  { h: 5, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
  { h: 4, bright: false },
  { h: 10, bright: true },
  { h: 17, bright: true },
  { h: 21, bright: true },
  { h: 15, bright: true },
  { h: 11, bright: true },
  { h: 9, bright: true },
  { h: 9, bright: true },
  { h: 7, bright: true },
  { h: 6, bright: true },
  { h: 4, bright: false },
  { h: 5, bright: false },
  { h: 10, bright: true },
  { h: 16, bright: true },
  { h: 12, bright: true },
  { h: 8, bright: true },
  { h: 4, bright: false },
  { h: 3, bright: false },
  { h: 3, bright: false },
];

/* Official Silverstone GP Circuit (Northamptonshire, Britain — 5.891 km clockwise) fitted inside 842x448 */
export const SILVERSTONE_LENGTH_METERS = 5891;

export const SILVERSTONE_TRACK_PATH =
  'M198.51 132.84C218.35 137.46 286.60 153.91 309.13 159.34C331.66 164.77 327.87 163.56 333.71 165.42C339.55 167.27 341.31 167.90 344.16 170.50C347.00 173.10 349.26 178.03 350.79 180.99C352.31 183.95 351.93 183.57 353.30 188.24C354.67 192.91 357.26 203.30 359.01 209.02C360.75 214.74 362.25 219.11 363.78 222.54C365.31 225.98 366.65 227.45 368.19 229.64C369.73 231.84 371.18 233.94 373.01 235.73C374.84 237.52 369.82 235.26 379.19 240.37C388.55 245.49 419.55 260.83 429.18 266.42C438.81 272.01 436.10 271.24 436.97 273.92C437.83 276.60 438.30 278.13 434.37 282.49C430.44 286.85 417.43 295.91 413.38 300.07C409.34 304.22 409.88 305.14 410.09 307.42C410.31 309.70 412.63 312.53 414.69 313.76C416.75 315.00 419.63 314.76 422.45 314.83C425.26 314.90 428.78 314.41 431.59 314.19C434.40 313.97 435.65 314.14 439.28 313.50C442.91 312.87 448.72 311.90 453.36 310.39C457.99 308.88 463.96 306.76 467.07 304.42C470.18 302.08 460.99 328.32 471.99 296.34C483.00 264.37 522.76 144.96 533.11 112.56C543.46 80.17 534.82 105.81 534.09 101.97C533.37 98.14 530.63 92.45 528.75 89.54C526.86 86.63 525.23 85.50 522.78 84.53C520.33 83.56 519.31 82.69 514.05 83.73C508.79 84.77 496.72 89.76 491.23 90.74C485.74 91.72 484.07 91.27 481.11 89.63C478.16 88.00 474.80 84.37 473.51 80.94C472.22 77.51 472.55 72.31 473.39 69.06C474.22 65.80 476.19 63.26 478.51 61.42C480.84 59.59 484.42 58.62 487.34 58.05C490.26 57.48 487.78 57.68 496.03 58.00C504.29 58.32 528.62 59.22 536.89 59.98C545.17 60.73 542.94 61.62 545.69 62.53C548.43 63.43 550.45 64.15 553.38 65.41C556.31 66.67 560.44 68.59 563.26 70.07C566.09 71.56 568.02 72.56 570.32 74.32C572.62 76.09 575.08 78.64 577.07 80.66C579.06 82.68 580.05 83.22 582.28 86.43C584.51 89.65 584.76 89.98 590.45 99.95C596.13 109.93 607.38 130.10 616.39 146.28C625.40 162.46 639.21 186.97 644.49 197.03C649.78 207.10 647.37 203.68 648.10 206.67C648.84 209.65 649.63 211.13 648.92 214.95C648.22 218.76 645.70 225.97 643.88 229.55C642.07 233.12 640.35 234.08 638.03 236.40C635.71 238.71 633.65 240.40 629.96 243.42C626.27 246.44 620.52 250.82 615.89 254.51C611.25 258.20 607.12 262.05 602.14 265.57C597.16 269.09 590.41 272.98 585.99 275.63C581.57 278.28 581.62 278.33 575.62 281.48C569.62 284.63 557.94 290.60 549.98 294.54C542.01 298.47 532.91 302.54 527.83 305.10C522.74 307.66 521.99 307.94 519.48 309.90C516.97 311.86 515.33 313.82 512.78 316.87C510.22 319.93 506.48 325.43 504.15 328.25C501.83 331.07 501.58 332.29 498.82 333.80C496.05 335.30 494.05 336.43 487.58 337.27C481.11 338.12 466.22 337.99 460.00 338.86C453.78 339.74 452.89 341.17 450.24 342.52C447.58 343.86 447.20 342.84 444.05 346.92C440.89 351.00 435.32 362.36 431.31 367.01C427.30 371.65 424.51 373.69 419.99 374.78C415.46 375.88 408.14 374.57 404.18 373.59C400.22 372.61 399.15 370.85 396.21 368.91C393.27 366.97 389.42 364.01 386.55 361.95C383.68 359.89 381.46 357.94 378.98 356.55C376.50 355.17 374.97 354.37 371.64 353.63C368.32 352.89 365.68 352.69 359.05 352.12C352.43 351.55 360.91 352.46 331.91 350.20C302.91 347.95 216.56 341.62 185.05 338.61C153.54 335.59 151.68 333.62 142.87 332.14C134.06 330.67 135.93 331.36 132.19 329.76C128.46 328.15 123.41 325.51 120.45 322.51C117.48 319.51 115.64 315.64 114.41 311.76C113.18 307.87 112.37 303.34 113.08 299.18C113.78 295.03 115.76 291.11 118.62 286.82C121.48 282.52 126.91 277.55 130.23 273.42C133.55 269.29 136.12 265.77 138.52 262.05C140.93 258.33 143.04 254.12 144.66 251.09C146.27 248.07 147.03 246.39 148.20 243.88C149.36 241.38 150.17 239.60 151.64 236.04C153.11 232.48 153.53 230.07 157.02 222.52C160.50 214.98 170.50 197.38 172.56 190.78C174.62 184.17 171.87 185.06 169.38 182.87C166.90 180.69 160.17 179.97 157.64 177.67C155.10 175.37 154.09 172.25 154.18 169.06C154.27 165.86 156.83 161.49 158.19 158.49C159.54 155.48 160.78 153.32 162.33 151.01C163.87 148.70 165.66 146.59 167.47 144.62C169.29 142.64 171.14 140.98 173.23 139.16C175.32 137.33 177.21 134.93 180.03 133.67C182.84 132.42 187.05 131.77 190.13 131.63C193.21 131.49 178.68 128.22 198.51 132.84Z';

export const SILVERSTONE_PIT_PATH =
  'M190.13 131.63 L215.43 155.29 L322.35 182.94 L348.38 176.01';

export const SILVERSTONE_PIT_TICKS_PATH =
  'M212.80 165.45 L210.92 172.71 M217.26 166.61 L216.06 171.25 M221.71 167.76 L220.51 172.40 M226.17 168.91 L224.96 173.56 M230.62 170.06 L229.42 174.71 M235.08 171.21 L233.87 175.86 M239.53 172.37 L238.33 177.01 M243.99 173.52 L242.78 178.16 M248.44 174.67 L247.24 179.32 M252.90 175.82 L251.69 180.47 M257.35 176.97 L256.15 181.62 M261.81 178.13 L260.60 182.77 M266.26 179.28 L265.06 183.92 M270.72 180.43 L269.51 185.08 M275.17 181.58 L273.97 186.23 M279.62 182.73 L278.42 187.38 M284.08 183.89 L282.88 188.53 M288.53 185.04 L287.33 189.68 M292.99 186.19 L291.79 190.84 M297.44 187.34 L296.24 191.99 M301.90 188.49 L300.70 193.14 M306.35 189.65 L305.15 194.29 M310.81 190.80 L309.61 195.44 M315.26 191.95 L314.06 196.60 M319.72 193.10 L317.84 200.36 M304.45 329.43 L305.70 324.07 M296.95 327.68 L298.20 322.32 M289.45 325.93 L290.70 320.57 M281.94 324.18 L283.19 318.82 M274.44 322.43 L275.69 317.07 M266.94 320.68 L268.19 315.32 M259.44 318.93 L260.68 313.57 M251.93 317.18 L253.18 311.82 M244.43 315.43 L245.68 310.08 M236.93 313.68 L238.18 308.33 M229.42 311.93 L230.67 306.58 M221.92 310.18 L223.17 304.83 M214.42 308.44 L215.67 303.08 M206.92 306.69 L208.16 301.33 M199.41 304.94 L200.66 299.58 M191.91 303.19 L193.16 297.83 M184.41 301.44 L185.66 296.08 M176.90 299.69 L178.15 294.33 M169.40 297.94 L170.65 292.58 M161.90 296.19 L163.15 290.83 M154.39 294.44 L155.64 289.08 M146.89 292.69 L148.14 287.34';

export const SILVERSTONE_GUIDE_ARCS_PATH =
  'M484.05 110.11 L471.79 106.19 L462.31 98.38 L455.67 87.47 L453.42 74.62 L455.37 63.04 L459.76 54.50 L466.28 46.88 L475.73 41.47 L485.63 39.12 L496.77 39.01 M572.11 53.26 L581.89 59.25 L590.59 67.31 L597.89 75.61 L606.95 90.54 L632.99 137.04 L661.31 188.20 L666.55 202.10 L667.92 215.22 L665.86 227.24 L659.87 239.82 M489.25 356.20 L462.64 357.68 L458.80 359.48 L457.25 360.58 L455.73 362.88 L446.90 377.86 L437.31 387.24 L425.97 392.82 L411.82 394.95 L396.88 391.13 L385.74 384.76 M99.79 326.63 L96.06 316.68 L94.22 307.20 L94.23 296.79 L97.31 285.36 L102.85 276.22 L105.96 272.25 L115.42 261.51 L122.56 251.74 L127.88 242.16 L130.96 235.88';

export const SILVERSTONE_GUIDE_RAYS_PATH =
  'M486.67 73.49 L429.76 54.48 M604.16 153.09 L656.58 123.91 M419.82 359.01 L469.07 393.28 M130.24 294.63 L80.45 261.15';

/* Legacy Figma spline retained as fallback reference */
export const CIRCUIT_TRACK_PATH = SILVERSTONE_TRACK_PATH;
