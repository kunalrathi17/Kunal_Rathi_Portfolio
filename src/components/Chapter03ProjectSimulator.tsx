import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import {
  SpotlightSurface,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';
import {
  ESummitPreview,
  F1PaddockPreview,
  LinkVaultPreview,
  PulseGridPreview,
} from './SimulatorPreviews';

interface Chapter03ProjectSimulatorProps {
  onInspectProject: (project: ProjectItem) => void;
}

interface SimulatorSlideConfig {
  id: string;
  num: string;
  headingTitle: string;
  shortName: string;
  activeSubtitle: string;
  description?: string;
  tag?: string;
  restingCta: string;
  activeCta: string;
  repoSlug: string;
  latencyMs: number;
  statusLabel: string;
  previewNaturalWidth: number;
  previewNaturalHeight: number;
  wellBg: string;
  previewImage?: string;
  previewSrcSet?: string;
  previewSizes?: string;
  previewAlt?: string;
  comingSoon?: boolean;
}

const SLIDES: SimulatorSlideConfig[] = [
  {
    id: 'campusvoice',
    previewImage: '/assets/simulator/campusvoice-preview.webp',
    previewAlt: 'CampusVoice sign-in page with Google sign-in and Android app download',
    num: '01',
    headingTitle: 'CAMPUSVOICE — AI GRIEVANCE PLATFORM',
    shortName: 'CAMPUSVOICE',
    activeSubtitle: 'CAR NO. 01 // REACT · VITE · SUPABASE · GEMINI EMBEDDINGS',
    restingCta: 'VIEW PROJECT',
    activeCta: 'VIEW PROJECT',
    repoSlug: 'CAMPUSVOICE',
    latencyMs: 28,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 344,
    previewNaturalHeight: 241,
    wellBg: 'bg-[#111116]',
  },
  {
    id: 'pulsegrid',
    previewImage: '/assets/simulator/pulsegrid-preview.webp',
    previewAlt: 'PulseGrid team issue queue dashboard',
    num: '02',
    headingTitle: 'PULSEGRID — ISSUE TRACKING PLATFORM',
    shortName: 'PULSEGRID',
    activeSubtitle: 'CAR NO. 02 // SEVA FIRST INNOVATION CHALLENGE',
    restingCta: 'LAUNCH SIMULATION',
    activeCta: 'LAUNCH SIMULATION',
    repoSlug: 'PULSEGRID',
    latencyMs: 42,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 428,
    previewNaturalHeight: 252,
    wellBg: 'bg-[#111116]',
  },
  {
    id: 'linkvault',
    previewImage: '/assets/simulator/linkvault-preview.webp',
    previewAlt: 'LinkVault personal knowledge and link repository dashboard',
    num: '03',
    headingTitle: 'LINKVAULT — PERSONAL RESOURCE VAULT',
    shortName: 'LINKVAULT',
    activeSubtitle: 'CAR NO. 03 // ZERO-LATENCY RESOURCE VAULT',
    restingCta: 'VIEW PROJECT',
    activeCta: 'LAUNCH SIMULATION',
    repoSlug: 'LINKVAULT',
    latencyMs: 14,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 365,
    previewNaturalHeight: 186,
    wellBg: 'bg-[#121217]',
  },
  {
    id: 'f1-paddock',
    previewImage: '/assets/simulator/f1-paddock-preview.webp',
    previewAlt: 'Kunal Rathi F1 Paddock portfolio homepage',
    num: '04',
    headingTitle: 'F1 PADDOCK — PORTFOLIO',
    shortName: 'F1 PADDOCK',
    activeSubtitle: 'CAR NO. 04 // RACE ENGINEER PORTFOLIO SYSTEM',
    description: 'A complete portfolio website based on Formula 1 theme',
    tag: 'CONCEPT',
    restingCta: 'VIEW PROJECT',
    activeCta: 'LAUNCH SIMULATION',
    repoSlug: 'F1-PADDOCK',
    latencyMs: 19,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 352,
    previewNaturalHeight: 219,
    wellBg: 'bg-[#15141b]',
  },
  {
    id: 'e-summit',
    previewImage: '/assets/simulator/esummit-preview-1040.webp',
    previewSrcSet:
      '/assets/simulator/esummit-preview-520.webp 520w, /assets/simulator/esummit-preview-1040.webp 1040w, /assets/simulator/esummit-preview-1560.webp 1560w',
    previewSizes: '(max-width: 640px) 90vw, 520px',
    previewAlt: 'E-Summit 2027 Garage Edition website with an industrial tool board and gears',
    num: '05',
    headingTitle: 'E-SUMMIT WEBSITE',
    shortName: 'E-SUMMIT',
    activeSubtitle: 'CAR NO. 05 // WEB & APP TEAM CONTRIBUTOR',
    description:
      'Contributed as part of the Web & App Team to build and ship IIIT Nagpur’s official E-Summit event website.',
    tag: 'LIVE',
    restingCta: 'VIEW PROJECT',
    activeCta: 'VIEW PROJECT',
    repoSlug: 'E-SUMMIT',
    latencyMs: 22,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 352,
    previewNaturalHeight: 219,
    wellBg: 'bg-[#15141b]',
  },
];

const SLIDE_COUNT = SLIDES.length;
const DWELL_MS = 1000;

function renderSlidePreview(slideId: string, isActive: boolean) {
  switch (slideId) {
    case 'pulsegrid':
      return <PulseGridPreview isActive={isActive} />;
    case 'linkvault':
      return <LinkVaultPreview isActive={isActive} />;
    case 'f1-paddock':
      return <F1PaddockPreview isActive={isActive} />;
    case 'e-summit':
      return <ESummitPreview isActive={isActive} />;
    default:
      return null;
  }
}

export function Chapter03ProjectSimulator({
  onInspectProject,
}: Chapter03ProjectSimulatorProps) {
  const { ref: sectionRef, inView } = useOffscreenPause<HTMLElement>();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shouldReduce = useReducedMotion();

  /* Start centered on 01 // CAMPUSVOICE with 1s auto-advance */
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [shiftNonce, setShiftNonce] = useState<number>(0);
  const [cardHovered, setCardHovered] = useState<boolean>(false);
  const [dragging, setDragging] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const suppressClickUntil = useRef(0);
  const [stageWidth, setStageWidth] = useState<number>(1440);

  /* Track previous signed delta per slide so offscreen wrap repositioning is instant */
  const prevDeltaMapRef = useRef<Record<number, number>>({});

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidth(w);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stepTo = useCallback(
    (nextIdx: number, explicitDir?: 1 | -1) => {
      const wrapped = ((nextIdx % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT;
      if (wrapped === activeIndex) return;

      let dir: 1 | -1 = explicitDir ?? 1;
      if (!explicitDir) {
        let diff = wrapped - activeIndex;
        if (diff > SLIDE_COUNT / 2) diff -= SLIDE_COUNT;
        if (diff < -SLIDE_COUNT / 2) diff += SLIDE_COUNT;
        dir = diff >= 0 ? 1 : -1;
      }

      setDirection(dir);
      setShiftNonce((n) => n + 1);
      setActiveIndex(wrapped);
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    stepTo(activeIndex + 1, 1);
  }, [activeIndex, stepTo]);

  const handlePrev = useCallback(() => {
    stepTo(activeIndex - 1, -1);
  }, [activeIndex, stepTo]);

  /* Continuously advance unless the user is hovering a slider card or dragging. */
  useEffect(() => {
    if (cardHovered || dragging || !pageVisible) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setShiftNonce((n) => n + 1);
      setActiveIndex((prev) => (prev + 1) % SLIDE_COUNT);
    }, DWELL_MS);
    return () => window.clearInterval(id);
  }, [cardHovered, dragging, pageVisible, activeIndex]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setDragging(false);
    suppressClickUntil.current = performance.now() + 350;
    const projected = info.offset.x + info.velocity.x * 0.16;
    if (projected < -55) {
      handleNext();
    } else if (projected > 55) {
      handlePrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const isDesktop = stageWidth >= 1024;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;

  /* Refined, compact card proportions so slides look crisp and never bulky */
  const activeCardW = isDesktop
    ? 520
    : isTablet
      ? Math.min(430, stageWidth - 88)
      : Math.min(352, stageWidth - 32);
  const spreadPx = isDesktop
    ? stageWidth >= 1280
      ? 540
      : Math.round(stageWidth * 0.41)
    : isTablet
      ? Math.round(stageWidth * 0.68)
      : Math.round(stageWidth * 0.96);

  const activeSlide = SLIDES[activeIndex];

  return (
    <section
      id="simulator"
      ref={sectionRef}
      data-offscreen={!inView ? 'true' : 'false'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onClickCapture={(e) => {
        if (performance.now() < suppressClickUntil.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      aria-label="Project Simulator Live Preview Carousel"
      className="relative w-full overflow-x-clip border-t border-[#f2ede514] bg-[#09090b] outline-none"
      data-node-id="69:113"
    >
      {/* Ambient Upper-Right & Lower-Left Crimson Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] overflow-hidden"
      >
        <div
          className="absolute -top-[187px] right-[-43px] h-[500px] w-[520px] rounded-full opacity-90"
          data-node-id="70:102"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(128,18,34,0.22) 0%, rgba(128,18,34,0.09) 45%, rgba(128,18,34,0) 72%)',
          }}
        />
        <div
          className="absolute left-[-215px] top-[460px] h-[440px] w-[540px] rounded-full opacity-90"
          data-node-id="70:103"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(121,18,33,0.24) 0%, rgba(121,18,33,0.10) 45%, rgba(121,18,33,0) 72%)',
          }}
        />
      </div>

      {/* Main Container */}
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col pt-9 pb-10 sm:pt-12 sm:pb-14 lg:pt-[54px] lg:pb-[54px]">
        {/* Header Block */}
        <div
          className="flex flex-col gap-2 px-4 sm:gap-[10px] sm:px-10 lg:px-16 xl:px-[112px]"
          data-node-id="70:104"
        >
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#ff666b] sm:text-[14px]"
              data-node-id="70:106"
            >
              PROJECT SIMULATOR
            </p>
          </TelemetryReveal>

          <TelemetryText
            text="PROJECT PREVIEWS // LIVE SIMULATION"
            className="font-syne text-[32px] font-bold leading-[1.125] text-[#f4efe6] sm:text-[40px] lg:text-[44px] lg:leading-[50px]"
          />

          <TelemetryReveal delay={0.12} yOffset={8}>
            <p
              className="font-mono text-[12.5px] font-normal leading-[19px] text-[#a6b1c0] sm:text-[14px] sm:leading-[20px]"
              data-node-id="70:108"
            >
              Live previews of every machine on the grid
            </p>
          </TelemetryReveal>
        </div>

        {/* 3D Paddock Carousel Stage (overflow-y-visible + generous headroom prevents any border/shadow clip) */}
        <div
          ref={stageRef}
          className="relative mt-4 h-[358px] w-full overflow-x-clip overflow-y-visible sm:mt-5 sm:h-[382px] lg:mt-[22px] lg:h-[430px]"
          data-node-id="70:127"
        >
          {/* Ambient Paddock Stage Under-Glow & Horizon Line behind Cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
          >
            <div className="h-[1px] w-full max-w-[1160px] bg-gradient-to-r from-transparent via-[#c8102e]/30 to-transparent" />
            <motion.div
              key={`glow-${activeIndex}`}
              initial={{ opacity: 0.35, scale: 0.88 }}
              animate={{ opacity: 0.72, scale: 1 }}
              transition={{ duration: 0.55, ease: TELEMETRY_EASE }}
              className="absolute h-[260px] w-[420px] rounded-full sm:w-[540px]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(200,16,46,0.16) 0%, rgba(200,16,46,0.05) 45%, transparent 72%)',
              }}
            />
          </div>

          {/* Crisp Transition-Only Pit-Lane Slipstream Streaks */}
          <AnimatePresence mode="popLayout">
            {shiftNonce > 0 && !shouldReduce && (
              <motion.div
                key={shiftNonce}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[46%] z-[5] h-[30px] overflow-hidden"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.56, ease: TELEMETRY_EASE }}
              >
                <motion.div
                  className="h-[1.5px] w-[38%] rounded-full bg-gradient-to-r from-transparent via-[#ff474c]/85 to-transparent"
                  initial={{
                    x: direction > 0 ? '210%' : '-90%',
                    scaleX: 0.75,
                  }}
                  animate={{
                    x: direction > 0 ? '-110%' : '230%',
                    scaleX: 1.35,
                  }}
                  transition={{ duration: 0.48, ease: TELEMETRY_EASE }}
                />
                <motion.div
                  className="mt-4 h-[1px] w-[26%] rounded-full bg-gradient-to-r from-transparent via-[#f4efe6]/45 to-transparent"
                  initial={{
                    x: direction > 0 ? '240%' : '-120%',
                  }}
                  animate={{
                    x: direction > 0 ? '-120%' : '250%',
                  }}
                  transition={{ duration: 0.44, delay: 0.04, ease: TELEMETRY_EASE }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Draggable / Swipeable 3D Pit-Wall Monitor Rig */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            dragMomentum={false}
            dragTransition={{ bounceStiffness: 360, bounceDamping: 36 }}
            onDragStart={() => setDragging(true)}
            onDragEnd={handleDragEnd}
            style={{ touchAction: 'pan-y', perspective: '1400px' }}
            className="relative z-20 size-full cursor-grab select-none active:cursor-grabbing"
          >
            {SLIDES.map((slide, idx) => {
              let delta = idx - activeIndex;
              if (delta > 2) delta -= SLIDE_COUNT;
              if (delta < -2) delta += SLIDE_COUNT;

              const prevDelta = prevDeltaMapRef.current[idx] ?? delta;
              const isTeleportWrap = Math.abs(delta - prevDelta) > 2;
              prevDeltaMapRef.current[idx] = delta;

              const isActive = delta === 0;
              const cardW = activeCardW;
              const x = delta * spreadPx - cardW / 2;
              const y = isActive ? 8 : Math.abs(delta) === 1 ? 26 : 42;
              const rotateY = shouldReduce ? 0 : delta * -14;
              const scale = isActive ? 1 : Math.abs(delta) === 1 ? 0.9 : 0.82;
              const opacity = isActive
                ? 1
                : Math.abs(delta) === 1
                  ? isDesktop
                    ? 0.68
                    : isTablet
                      ? 0.35
                      : 0
                  : 0;
              const zIndex = isActive ? 30 : Math.abs(delta) === 1 ? 20 : 5;

              const previewWellH = isDesktop ? 250 : 178;
              const availableWellW = cardW - 18;
              const rawScale = Math.min(
                availableWellW / slide.previewNaturalWidth,
                (previewWellH - 16) / slide.previewNaturalHeight
              );
              const previewScale = Math.min(1, Math.max(0.62, rawScale));

              const matchingProject = PROJECTS[idx] ?? PROJECTS[0];

              return (
                <motion.div
                  key={slide.id}
                  data-sim-card="true"
                  initial={false}
                  animate={{
                    x,
                    y,
                    scale,
                    rotateY,
                    opacity,
                  }}
                  whileHover={
                    !isActive && Math.abs(delta) === 1 && !shouldReduce
                      ? { rotateY: delta * -6, scale: 0.93, opacity: 0.88 }
                      : undefined
                  }
                  transition={
                    isTeleportWrap || shouldReduce
                      ? { duration: 0 }
                      : {
                          duration: 0.72,
                          ease: TELEMETRY_EASE,
                          opacity: { duration: 0.32, ease: 'easeOut' },
                        }
                  }
                  onMouseEnter={() => {
                    if (Math.abs(delta) <= 1) setCardHovered(true);
                  }}
                  onMouseLeave={() => setCardHovered(false)}
                  aria-hidden={!isActive}
                  onClick={() => {
                    if (!isActive) stepTo(idx);
                  }}
                  className={`absolute left-1/2 top-0 origin-center ${
                    isActive ? '' : 'cursor-pointer'
                  }`}
                  style={{
                    width: cardW,
                    zIndex,
                    transformStyle: 'preserve-3d',
                    pointerEvents: Math.abs(delta) <= 1 ? 'auto' : 'none',
                  }}
                  data-node-id={isActive ? '70:146' : undefined}
                >
                  <SpotlightSurface
                    glowColor={isActive ? 'rgba(200, 16, 46, 0.16)' : 'rgba(200, 16, 46, 0.04)'}
                    className={`group relative flex w-full flex-col overflow-hidden rounded-[15px] border bg-[#121216] transition-[border-color,box-shadow] duration-300 ${
                      isActive
                        ? 'border-[#c8102e] shadow-[0px_14px_38px_0px_rgba(200,16,46,0.28)]'
                        : 'border-[#2a2a31] hover:border-[#c8102e]/55'
                    }`}
                  >
                    {/* Precision Pit-Wall Corner Reticles on Active Monitor */}
                    {isActive && (
                      <>
                        <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 z-30 size-2 border-l border-t border-[#ff666b]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 z-30 size-2 border-r border-t border-[#ff666b]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 z-30 size-2 border-b border-l border-[#ff666b]/80" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 z-30 size-2 border-b border-r border-[#ff666b]/80" />
                      </>
                    )}

                    {/* Crisp Top Crimson Arrival Accent Line on Spotlight Lock */}
                    {isActive && !shouldReduce && (
                      <motion.span
                        key={`rim-${slide.id}-${shiftNonce}`}
                        aria-hidden="true"
                        initial={{ scaleX: 0, opacity: 0.9 }}
                        animate={{ scaleX: 1, opacity: 0.45 }}
                        transition={{ duration: 0.55, ease: TELEMETRY_EASE }}
                        className="pointer-events-none absolute inset-x-8 top-0 z-30 h-[1.5px] origin-center bg-gradient-to-r from-transparent via-[#ff5068] to-transparent"
                      />
                    )}

                    {/* Diagonal Carbon-Glass Sheen Sweep on Arrival */}
                    {isActive && !shouldReduce && (
                      <motion.div
                        key={`sheen-${slide.id}-${shiftNonce}`}
                        aria-hidden="true"
                        initial={{ x: '-140%', opacity: 0.85 }}
                        animate={{ x: '260%', opacity: 0 }}
                        transition={{ duration: 0.68, ease: TELEMETRY_EASE }}
                        className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#ff5068]/15 to-transparent"
                      />
                    )}

                    {/* Card Header: Sector + Title + Live Telemetry Ping */}
                    <div
                      className={`relative z-10 flex w-full items-center justify-between gap-2 overflow-hidden px-3.5 transition-colors duration-200 sm:px-[18px] ${
                        isActive ? 'bg-[#1d1115] py-2.5 sm:py-[12px]' : 'bg-[#121216] py-2.5 sm:py-[11px]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2 sm:gap-[10px]">
                        <span className="shrink-0 font-mono text-[15px] font-bold leading-none text-[#ff666b] sm:text-[17px]">
                          {slide.num}
                        </span>
                        <p
                          className={`truncate font-sans font-bold leading-[20px] text-[#f8f8fa] ${
                            isActive
                              ? 'text-[14px] sm:text-[16px] sm:leading-[22px]'
                              : 'text-[13px] sm:text-[15px]'
                          }`}
                        >
                          {slide.headingTitle}
                        </p>
                      </div>
                    </div>

                    <div className="h-px w-full bg-[#2a2a31]" />

                    {/* Compact Scaled Browser Preview Well */}
                    <div
                      className={`relative z-10 flex w-full items-start justify-center overflow-hidden ${
                        isActive
                          ? 'bg-gradient-to-b from-[#241017] to-[#141217]'
                          : slide.wellBg
                      }`}
                      style={{ height: previewWellH }}
                    >
                      {slide.comingSoon ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#17131a] via-[#211017] to-[#121216] px-5 text-center">
                          <span className="font-mono text-[10px] tracking-[0.24em] text-[#ff5068]">
                            PROJECT STATUS
                          </span>
                          <span className="font-syne text-[25px] font-bold text-[#f8f8fa]">
                            COMING SOON
                          </span>
                          <span className="font-mono text-[10px] text-[#a7a8b3]">
                            THE NEXT CHAPTER IS ON ITS WAY
                          </span>
                        </div>
                      ) : slide.previewImage ? (
                        isActive ? (
                          <a
                            href={matchingProject.liveUrl ?? matchingProject.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${matchingProject.title} project link`}
                            className="group/preview relative flex h-full w-full items-center justify-center bg-[#0d0d11]"
                          >
                            <img
                              src={inView && Math.abs(delta) <= 1 ? slide.previewImage : undefined}
                              srcSet={inView && Math.abs(delta) <= 1 ? slide.previewSrcSet : undefined}
                              sizes={inView && Math.abs(delta) <= 1 ? slide.previewSizes : undefined}
                              alt={slide.previewAlt ?? `${matchingProject.title} preview`}
                              loading="eager"
                              decoding="async"
                              draggable={false}
                              className="h-full w-full object-contain transition-transform duration-300 group-hover/preview:scale-[1.02]"
                            />
                            <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border border-[#f4efe6]/20 bg-[#09090b]/88 px-2.5 py-1 font-mono text-[9.5px] font-medium text-[#f4efe6] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/preview:opacity-100">
                              OPEN LIVE ↗
                            </span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => stepTo(idx)}
                            aria-label={`Focus ${matchingProject.title}`}
                            className="flex h-full w-full cursor-pointer items-center justify-center bg-[#0d0d11] opacity-80 transition-opacity hover:opacity-100"
                          >
                            <img
                              src={inView && Math.abs(delta) <= 1 ? slide.previewImage : undefined}
                              srcSet={inView && Math.abs(delta) <= 1 ? slide.previewSrcSet : undefined}
                              sizes={inView && Math.abs(delta) <= 1 ? slide.previewSizes : undefined}
                              alt={slide.previewAlt ?? `${matchingProject.title} preview`}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              className="h-full w-full object-contain"
                            />
                          </button>
                        )
                      ) : (
                      <div
                        className="shrink-0 origin-top pt-[12px]"
                        style={{
                          transform: `scale(${previewScale})`,
                          width: slide.previewNaturalWidth,
                          height: slide.previewNaturalHeight,
                        }}
                      >
                        {renderSlidePreview(slide.id, isActive)}
                      </div>
                      )}
                    </div>

                    <div className="h-px w-full bg-[#2a2a31]" />

                    {/* Card Details Footer */}
                    <div className="relative z-10 flex w-full flex-col items-start gap-2 px-3.5 pb-3.5 pt-2.5 sm:px-[18px] sm:pb-[15px] sm:pt-[12px]">
                      <p className="w-full truncate font-mono text-[10px] font-normal leading-[14px] text-[#beb6a8] sm:text-[11px]">
                        {slide.activeSubtitle}
                      </p>

                      {isActive && matchingProject.stack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {matchingProject.stack.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded border border-[#2a2a31] bg-[#0d0d11] px-2 py-0.5 font-mono text-[9.5px] text-[#beb6a8]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div
                        className={`flex flex-wrap items-center gap-2 pt-0.5 transition-opacity duration-200 ${
                          isActive ? 'opacity-100' : 'pointer-events-none opacity-40'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={slide.comingSoon}
                          tabIndex={isActive ? 0 : -1}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (slide.comingSoon) return;
                            if (!isActive) {
                              stepTo(idx);
                            } else {
                              onInspectProject(matchingProject);
                            }
                          }}
                          className={`telemetry-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[11.5px] font-semibold leading-none transition-shadow ${
                            isActive
                              ? 'bg-[#f4efe6] text-[#09090b] hover:shadow-[0_4px_16px_rgba(244,239,230,0.28)]'
                              : 'border border-[#2a2a31] bg-[#1a1a20] text-[#beb6a8]'
                          } ${slide.comingSoon ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
                        >
                          <span>{isActive ? 'Case Study' : 'Select'}</span>
                          {isActive && <span aria-hidden="true">-&gt;</span>}
                        </button>

                        {isActive && matchingProject.liveUrl && (
                          <a
                            href={matchingProject.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="telemetry-btn inline-flex items-center rounded-full border border-[#77363b] bg-[#1a1a20] px-3 py-1.5 font-mono text-[10px] leading-none text-[#f4efe6] hover:border-[#ff666b]"
                          >
                            Live Demo ↗
                          </a>
                        )}
                        {isActive && !slide.comingSoon && matchingProject.repoUrl && (
                          <a
                            href={matchingProject.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`View ${matchingProject.title} GitHub repository`}
                            className="telemetry-btn inline-flex items-center rounded-full border border-[#2a2a31] bg-[#1a1a20] px-3 py-1.5 font-mono text-[10px] leading-none text-[#beb6a8] hover:border-[#ff666b] hover:text-[#f4efe6]"
                          >
                            Code ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightSurface>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Unified Pit-Wall Gear-Selector Control Dock */}
        <div className="mt-4 px-4 sm:mt-5 sm:px-10 lg:px-16 xl:px-[112px]">
          <div
            className="mx-auto flex w-full max-w-[780px] flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#f2ede514] bg-[#121216]/95 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] sm:px-5"
            data-node-id="70:216"
          >
            {/* Left: Active Car Readout */}
            <div className="flex items-center gap-2 font-mono text-[11px] sm:text-[12px]">
              <span className="size-1.5 rounded-full bg-[#ff666b]" />
              <span className="font-bold text-[#ff666b]">{activeSlide.num}</span>
              <span className="text-[#2a2a31]">/</span>
              <span className="text-[#beb6a8]">{`0${SLIDE_COUNT}`}</span>
              <span className="font-semibold text-[#f8f8fa]">{activeSlide.shortName}</span>
            </div>

            {/* Center: Tactile Gear-Selector Paddles */}
            <div className="flex items-center gap-1 rounded-[8px] border border-[#2a2a31] bg-[#09090b] p-1">
              {SLIDES.map((s, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => stepTo(idx)}
                    aria-label={`Jump to project ${s.num}: ${s.shortName}`}
                    aria-current={selected ? 'true' : undefined}
                    className={`relative cursor-pointer rounded-[6px] px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                      selected ? 'text-[#f8f8fa]' : 'text-[#92939e] hover:text-[#f4efe6]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="sim-sector-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-[6px] border border-[#c8102e]/80 bg-[#2a1216]"
                      />
                    )}
                    <span className="relative z-10">{s.num}</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Prev / Next Paddles */}
            <div className="flex items-center gap-2" data-node-id="70:109">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous project slide"
                className="telemetry-btn flex cursor-pointer items-center gap-1 rounded-[7px] border border-[#c8102e]/70 bg-[#211014] px-2.5 py-1.5 font-mono text-[10.5px] text-[#f8f8fa] hover:bg-[#33131b]"
                data-node-id="70:112"
              >
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="size-[14px]"
                  src="/assets/simulator/prev-chevron.svg"
                />
                <span>PREV</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next project slide"
                className="telemetry-btn flex cursor-pointer items-center gap-1 rounded-[7px] border border-[#c8102e]/70 bg-[#211014] px-2.5 py-1.5 font-mono text-[10.5px] text-[#f8f8fa] hover:bg-[#33131b]"
                data-node-id="70:116"
              >
                <span>NEXT</span>
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="size-[14px]"
                  src="/assets/simulator/next-arrow.svg"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
