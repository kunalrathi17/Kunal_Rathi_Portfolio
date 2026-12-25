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
    value: '06',
    numericValue: 6,
    padZero: true,
    caption: 'ON GITHUB',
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
    title: 'Frontend Devlopmen',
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

export type CredentialCategory = 'ALL' | 'HACKATHONS' | 'CERTS' | 'SHIPPED';

export interface CredentialItem {
  id: string;
  title: string;
  line1: string;
  line2: string;
  category: Exclude<CredentialCategory, 'ALL'>;
  accentColor: string;
  borderTint: string;
  spriteLeft: string;
  spriteTop: string;
  spriteWidth: string;
  spriteHeight: string;
}

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'campusvoice',
    title: 'CAMPUSVOICE · LIVE',
    line1: 'Flagship App · Deploy',
    line2: '2024',
    category: 'SHIPPED',
    accentColor: '#f26061',
    borderTint: 'rgba(242, 96, 97, 0.22)',
    spriteLeft: '-53.33%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
  },
  {
    id: 'nptel',
    title: 'NPTEL · QUANTUM',
    line1: 'Quantum Computing',
    line2: 'Foundations',
    category: 'CERTS',
    accentColor: '#e3a04b',
    borderTint: 'rgba(227, 160, 75, 0.22)',
    spriteLeft: '-290.37%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
  },
  {
    id: 'cp-contests',
    title: 'CP · CONTESTS',
    line1: 'DSA Problem Solving ·',
    line2: 'CodeChef',
    category: 'HACKATHONS',
    accentColor: '#ec6a6c',
    borderTint: 'rgba(236, 106, 108, 0.22)',
    spriteLeft: '-408.89%',
    spriteTop: '-252.38%',
    spriteWidth: '551.85%',
    spriteHeight: '710.71%',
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
  {
    id: 'postgresql-standby',
    totalBars: 8,
    activeBars: 5,
    isBlankBay: true,
  },
];

export interface ProjectItem {
  pos: string;
  title: string;
  summary: string;
  status: string;
  stack: string[];
  telemetryNote: string;
  liveUrl?: string;
  repoUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    pos: '1',
    title: 'CampusVoice',
    summary:
      'University grievance intelligence platform using Gemini AI vector embeddings and Supabase.',
    status: 'Flagship',
    stack: ['Next.js', 'Gemini AI', 'pgvector', 'Supabase', 'TypeScript'],
    telemetryNote:
      'Semantic similarity clustering groups duplicate student issues into actionable administrative tickets with live resolution tracking.',
    liveUrl: 'https://campus-voice-phi.vercel.app',
    repoUrl: 'https://github.com/kunalrathi17',
  },
  {
    pos: '2',
    title: 'PulseGrid',
    summary:
      'AI-powered civic issue-intelligence platform with closed-loop citizen verification and clustering.',
    status: 'Production',
    stack: ['React', 'AI Clustering', 'Supabase', 'Geospatial Telemetry'],
    telemetryNote:
      'Geo-indexed citizen reports routed through duplicate-detection pipelines and verified on closure.',
    repoUrl: 'https://github.com/kunalrathi17',
  },
  {
    pos: '3',
    title: 'LinkVault',
    summary:
      'Zero-dependency personal link and resource vault engineered for instant search.',
    status: 'Ideation',
    stack: ['TypeScript', 'Local Storage Index', 'Keyboard-First UI'],
    telemetryNote:
      'Sub-millisecond fuzzy search over tagged engineering bookmarks with offline persistence.',
    repoUrl: 'https://github.com/kunalrathi17',
  },
  {
    pos: '4',
    title: 'F1  Paddock - Portfolio',
    summary: 'A complete portfolio webiste based on Formula 1 theme',
    status: 'Concept',
    stack: ['React 19', 'Motion', 'Tailwind CSS v4', 'SVG Telemetry'],
    telemetryNote:
      'Interactive race-control dossier featuring live wind-tunnel streamlines and a spline-driven track telemetry simulator.',
    repoUrl: 'https://github.com/kunalrathi17',
  },
  {
    pos: '5',
    title: 'E-Summit Website',
    summary:
      'Parallelized release pipeline and zero-downtime migration runner cutting 14m builds under 2m.',
    status: 'Work',
    stack: ['React', 'CI/CD', 'Vercel Edge', 'Tailwind CSS'],
    telemetryNote:
      'High-throughput campus flagship event site engineered for smooth scroll transitions and rapid asset delivery.',
    repoUrl: 'https://github.com/kunalrathi17',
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

export const CONTACT_CHANNELS_ROW_2: ContactChannel[] = [
  {
    id: 'whatsapp',
    category: 'TEAM RADIO // DIRECT CHANNEL',
    name: 'WHATSAPP',
    address: '+91 92255 27769',
    href: 'https://wa.me/919225527769',
    copyValue: '+91 92255 27769',
    iconBg: '#16755f',
    iconSrc: '/assets/brand-whatsapp.svg',
    arrowSrc: '/assets/icon-outbound-arrow.svg',
    external: true,
  },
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
    id: 'codechef',
    category: 'QUALIFYING // CP PROFILE',
    name: 'CodeChef',
    address: 'codechef.com/users/lostpointer04',
    href: 'https://www.codechef.com/users/lostpointer04',
    iconBg: '#192032',
    iconSrc: '/assets/brand-codechef.svg',
    isFeatured: true,
    arrowSrc: '/assets/icon-outbound-arrow-alt.svg',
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

/* Exact SVG spline path from Figma track-rails-dashed.svg (viewBox 0 0 587.109 278.438) */
export const CIRCUIT_TRACK_PATH =
  'M133.594 239.062H467.578C506.25 239.062 540 220.781 556.172 184.219L565.312 161.719C577.969 131.484 568.125 103.359 543.516 83.6719L471.797 29.5312C443.672 7.73436 419.766 39.375 433.125 63.9844C437.344 71.7187 449.297 80.8594 469.687 99.1406C481.641 109.687 495 123.75 483.75 139.922C474.609 151.875 463.359 150.469 450 144.844L322.031 85.0781C279.844 66.0937 277.734 52.7344 249.609 40.7812C204.609 23.2031 151.172 35.1562 119.531 73.8281L39.375 181.406C21.0938 203.906 19.6875 225.703 42.1875 243.281C53.4375 252.422 68.9062 257.344 85.0781 252.422C106.172 245.391 116.016 239.062 133.594 239.062Z';
