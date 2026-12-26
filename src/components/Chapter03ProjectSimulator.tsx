import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type PanInfo,
} from 'motion/react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';
import {
  CampusVoicePreview,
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
}

const SLIDES: SimulatorSlideConfig[] = [
  {
    id: 'campusvoice',
    num: '01',
    headingTitle: 'CAMPUSVOICE — AI GRIEVANCE PLATFORM',
    shortName: 'CAMPUSVOICE',
    activeSubtitle: 'CAR NO. 01 // GEMINI EMBEDDINGS + PGVECTOR GRIEVANCE AI',
    restingCta: 'ACTIVE DEMO',
    activeCta: 'ACTIVE DEMO',
    repoSlug: 'CAMPUSVOICE',
    latencyMs: 28,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 344,
    previewNaturalHeight: 241,
    wellBg: 'bg-[#111116]',
  },
  {
    id: 'pulsegrid',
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
    num: '03',
    headingTitle: 'LINKVAULT — PERSONAL RESOURCE VAULT',
    shortName: 'LINKVAULT',
    activeSubtitle: 'CAR NO. 03 // ZERO-DEPENDENCY LOCAL RESOURCE INDEX',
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
    num: '05',
    headingTitle: 'E-SUMMIT WEBSITE',
    shortName: 'E-SUMMIT',
    activeSubtitle: 'CAR NO. 05 // PARALLEL PIPELINE & MIGRATION ENGINE',
    description:
      'Parallelized release pipeline and zero-downtime migration runner cutting 14m builds under 2m.',
    tag: 'WORK',
    restingCta: 'VIEW PROJECT',
    activeCta: 'LAUNCH SIMULATION',
    repoSlug: 'E-SUMMIT',
    latencyMs: 22,
    statusLabel: 'NOMINAL',
    previewNaturalWidth: 352,
    previewNaturalHeight: 219,
    wellBg: 'bg-[#15141b]',
  },
];

const AUTO_PLAY_MS = 4800;
const RAIL_STOPS = [0.16, 0.338, 0.56, 0.78, 1];

function renderSlidePreview(slideId: string, isActive: boolean) {
  switch (slideId) {
    case 'campusvoice':
      return <CampusVoicePreview isActive={isActive} />;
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

  /* Start centered on 02 // PULSEGRID (matches Figma layout frame 1:1 on load) */
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [shiftNonce, setShiftNonce] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [stageHovered, setStageHovered] = useState<boolean>(false);
  const [stageWidth, setStageWidth] = useState<number>(1440);

  /* Track previous circular delta per slide to suppress wrap-around flying across center */
  const prevDeltaMapRef = useRef<Record<number, number>>({});

  /* Subtle 3D tilt on active spotlight card */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const activeTiltY = useSpring(pointerX, { stiffness: 260, damping: 24 });
  const activeTiltX = useSpring(pointerY, { stiffness: 260, damping: 24 });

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
      const total = SLIDES.length;
      const wrapped = ((nextIdx % total) + total) % total;
      if (wrapped === activeIndex) return;

      let dir: 1 | -1 = explicitDir ?? 1;
      if (!explicitDir) {
        let diff = wrapped - activeIndex;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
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

  /* Auto-Play only runs when section is in view and not hovered */
  useEffect(() => {
    if (!autoPlay || !inView || stageHovered || shouldReduce) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setShiftNonce((n) => n + 1);
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_PLAY_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, inView, stageHovered, shouldReduce]);

  const handleStageDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -42 || info.velocity.x < -300) {
      handleNext();
    } else if (info.offset.x > 42 || info.velocity.x > 300) {
      handlePrev();
    }
  };

  const handleSectionKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const handleActiveCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduce || stageWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * 5);
    pointerY.set(ny * -3.5);
  };

  const handleActiveCardLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const isDesktopCoverflow = stageWidth >= 1024;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;
  const activeCardW = isDesktopCoverflow
    ? 536
    : isTablet
      ? Math.min(520, stageWidth - 72)
      : Math.min(420, stageWidth - 32);
  const sideCardW = isDesktopCoverflow ? 444 : Math.round(activeCardW * 0.88);
  const spread = isDesktopCoverflow
    ? stageWidth >= 1280
      ? 520
      : Math.round(stageWidth * 0.43)
    : isTablet
      ? Math.round(stageWidth * 0.74)
      : Math.round(stageWidth * 0.98);

  const activeSlide = SLIDES[activeIndex];
  const progressFraction = RAIL_STOPS[activeIndex] ?? (activeIndex + 1) / SLIDES.length;

  return (
    <section
      id="simulator"
      ref={sectionRef}
      data-offscreen={!inView ? 'true' : 'false'}
      tabIndex={0}
      onKeyDown={handleSectionKeyDown}
      aria-label="Project Simulator Live Preview Carousel"
      className="relative w-full overflow-hidden border-t border-[#f2ede514] bg-[#09090b] outline-none"
      data-node-id="69:113"
    >
      {/* Ambient Upper-Right & Lower-Left Crimson Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] overflow-hidden"
      >
        <div
          className="absolute -top-[187px] right-[-43px] h-[530px] w-[560px] rounded-full opacity-95"
          data-node-id="70:102"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(128,18,34,0.24) 0%, rgba(128,18,34,0.1008) 45%, rgba(128,18,34,0) 72%)',
          }}
        />
        <div
          className="absolute left-[-215px] top-[586px] h-[475px] w-[575px] rounded-full opacity-95"
          data-node-id="70:103"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(121,18,33,0.27) 0%, rgba(121,18,33,0.1134) 45%, rgba(121,18,33,0) 72%)',
          }}
        />
      </div>

      {/* Section Container */}
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col pt-9 pb-10 sm:pt-14 sm:pb-16 lg:pt-[88px] lg:pb-[74px]">
        {/* Header Block */}
        <div
          className="flex flex-col gap-2 px-4 sm:gap-[12px] sm:px-10 lg:px-[82px]"
          data-node-id="70:104"
        >
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="70:106"
            >
              PROJECT SIMULATOR
            </p>
          </TelemetryReveal>

          <TelemetryText
            text="PROJECT PREVIEWS // LIVE SIMULATION"
            className="font-syne text-[26px] font-bold leading-[1.12] text-[#f4efe6] sm:text-[38px] lg:text-[44px] lg:leading-normal"
          />

          <TelemetryReveal delay={0.12} yOffset={8}>
            <p
              className="font-roboto-mono text-[12.5px] font-normal leading-[19px] text-[#a6b1c0] sm:text-[14.6px] sm:leading-[21px]"
              data-node-id="70:108"
            >
              Interactive slider showcasing full-stack deployment, AI systems, and interface
              architecture.
            </p>
          </TelemetryReveal>
        </div>

        {/* 3D Paddock Carousel Viewport */}
        <div
          ref={stageRef}
          onMouseEnter={() => setStageHovered(true)}
          onMouseLeave={() => setStageHovered(false)}
          className="relative mt-5 h-[416px] w-full overflow-hidden sm:mt-7 sm:h-[468px] lg:mt-[30px] lg:h-[502px]"
          style={{ perspective: '1600px' }}
          data-node-id="70:127"
        >
          {/* High-Speed Directional Slipstream Streaks on Slide Shift */}
          <AnimatePresence mode="popLayout">
            {shiftNonce > 0 && !shouldReduce && (
              <motion.div
                key={shiftNonce}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.56, ease: TELEMETRY_EASE }}
              >
                {[24, 48, 72].map((topPct, i) => (
                  <motion.div
                    key={topPct}
                    className="absolute left-0 h-[1.5px] w-[42%] rounded-full bg-gradient-to-r from-transparent via-[#ff474c]/85 to-transparent"
                    style={{ top: `${topPct}%` }}
                    initial={{
                      x: direction > 0 ? '180%' : '-80%',
                      scaleX: 0.7,
                    }}
                    animate={{
                      x: direction > 0 ? '-110%' : '210%',
                      scaleX: 1.45,
                    }}
                    transition={{
                      duration: 0.44 + i * 0.06,
                      delay: i * 0.035,
                      ease: TELEMETRY_EASE,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Draggable / Swipeable Coverflow Deck */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.14}
            onDragEnd={handleStageDragEnd}
            style={{ touchAction: 'pan-y', transformStyle: 'preserve-3d' }}
            className="relative size-full cursor-grab select-none active:cursor-grabbing"
          >
            {SLIDES.map((slide, idx) => {
              const total = SLIDES.length;
              let delta = idx - activeIndex;
              if (delta > total / 2) delta -= total;
              if (delta < -total / 2) delta += total;

              const prevDelta = prevDeltaMapRef.current[idx] ?? delta;
              const isTeleportWrap = Math.abs(delta - prevDelta) > 2;
              prevDeltaMapRef.current[idx] = delta;

              const isActive = delta === 0;
              const cardWidth = isActive ? activeCardW : sideCardW;
              const centerOffsetPx = delta * spread;
              const cardLeftFromCenter = centerOffsetPx - cardWidth / 2;

              const rotateY = isDesktopCoverflow
                ? delta * -15
                : isTablet
                  ? delta * -12
                  : delta * -8;
              const scale = isActive
                ? 1
                : Math.abs(delta) === 1
                  ? isDesktopCoverflow
                    ? 0.94
                    : 0.88
                  : 0.78;
              const yOffset = isActive ? 12 : Math.abs(delta) === 1 ? 43 : 66;
              const opacity = isActive
                ? 1
                : Math.abs(delta) === 1
                  ? isDesktopCoverflow
                    ? 0.92
                    : isTablet
                      ? 0.45
                      : 0
                  : 0;
              const zIndex = isActive ? 30 : Math.abs(delta) === 1 ? 20 : 5;

              const previewWellH = isActive
                ? isDesktopCoverflow
                  ? 244
                  : 222
                : isDesktopCoverflow
                  ? 214
                  : 204;
              const availableWellW = cardWidth - 16;
              const rawPreviewScale = Math.min(
                availableWellW / slide.previewNaturalWidth,
                (previewWellH - 18) / slide.previewNaturalHeight
              );
              const previewScale = isDesktopCoverflow && isActive
                ? 1
                : Math.min(1, Math.max(0.68, rawPreviewScale));

              const matchingProject = PROJECTS[idx] ?? PROJECTS[0];

              return (
                <motion.div
                  key={slide.id}
                  initial={false}
                  animate={{
                    x: cardLeftFromCenter,
                    y: yOffset,
                    scale,
                    rotateY: shouldReduce ? 0 : rotateY,
                    opacity,
                  }}
                  transition={
                    isTeleportWrap || shouldReduce
                      ? { duration: 0 }
                      : {
                          x: { type: 'spring', stiffness: 280, damping: 29, mass: 0.85 },
                          y: { type: 'spring', stiffness: 280, damping: 29 },
                          scale: { type: 'spring', stiffness: 300, damping: 28 },
                          rotateY: { type: 'spring', stiffness: 260, damping: 26 },
                          opacity: { duration: 0.28, ease: TELEMETRY_EASE },
                        }
                  }
                  onClick={() => {
                    if (!isActive) {
                      stepTo(idx);
                    }
                  }}
                  onMouseMove={isActive ? handleActiveCardMove : undefined}
                  onMouseLeave={isActive ? handleActiveCardLeave : undefined}
                  className={`absolute left-1/2 top-0 origin-center overflow-hidden rounded-[16px] border bg-[#121216] will-change-transform ${
                    isActive
                      ? 'border-[#c8102e] shadow-[0px_8px_24px_0px_rgba(214,17,47,0.31)]'
                      : 'cursor-pointer border-[#2a2a31] hover:border-[#c8102e]/55'
                  }`}
                  style={{
                    width: cardWidth,
                    zIndex,
                    transformStyle: 'preserve-3d',
                    pointerEvents: Math.abs(delta) <= 1 ? 'auto' : 'none',
                  }}
                  data-node-id={isActive ? '70:146' : undefined}
                >
                  <motion.div
                    style={
                      isActive && !shouldReduce && isDesktopCoverflow
                        ? { rotateY: activeTiltY, rotateX: activeTiltX }
                        : undefined
                    }
                    className="flex w-full flex-col"
                  >
                    {/* Card Header */}
                    <div
                      className={`flex w-full items-center gap-2.5 overflow-hidden px-4 sm:gap-[12px] sm:px-[20px] ${
                        isActive
                          ? 'bg-[#27151a] py-3 sm:py-[16px]'
                          : 'bg-[#121216] py-3 sm:py-[14px]'
                      }`}
                    >
                      <span
                        className="font-bold leading-[28px] text-[#ff5068] sm:text-[25px] sm:leading-[31px]"
                        style={{
                          fontFamily: 'var(--font-roboto-condensed)',
                          fontSize: '23px',
                        }}
                      >
                        {slide.num}
                      </span>
                      <p
                        className={`truncate font-bold leading-[22px] text-[#f8f8fa] ${
                          isActive ? 'text-[16px] sm:text-[19px] sm:leading-[24px]' : 'text-[14.5px] sm:text-[17px]'
                        }`}
                        style={{ fontFamily: 'var(--font-roboto-condensed)' }}
                      >
                        {slide.headingTitle}
                      </p>
                    </div>

                    <div className="h-px w-full bg-[#2a2a31]" />

                    {/* Live Scaled Interactive Browser Preview Well */}
                    <div
                      className={`relative flex w-full items-start justify-center overflow-hidden ${
                        isActive
                          ? 'bg-gradient-to-b from-[#241017] to-[#141217]'
                          : slide.wellBg
                      }`}
                      style={{ height: previewWellH }}
                    >
                      {/* Active Spotlight Ambient Top Rim Sheen */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#ff5068]/70 to-transparent"
                        />
                      )}

                      <div
                        className="shrink-0 origin-top pt-[16px] transition-transform duration-300"
                        style={{
                          transform: `scale(${previewScale})`,
                          width: slide.previewNaturalWidth,
                          height: slide.previewNaturalHeight,
                        }}
                      >
                        {renderSlidePreview(slide.id, isActive)}
                      </div>
                    </div>

                    <div className="h-px w-full bg-[#2a2a31]" />

                    {/* Card Details Footer */}
                    <div className="flex w-full flex-col items-start gap-[8px] px-4 pb-4 pt-3 sm:px-[20px] sm:pb-[16px] sm:pt-[13px]">
                      {isActive && (
                        <p className="line-clamp-1 font-mono text-[11px] font-normal leading-[15px] text-[#f8f8fa] sm:text-[12px]">
                          {slide.activeSubtitle}
                        </p>
                      )}

                      {!isActive && slide.description && (
                        <p className="line-clamp-1 font-sans text-[11px] leading-[14px] text-[#a7a8b3]">
                          {slide.description}
                        </p>
                      )}

                      {slide.tag && !isActive && (
                        <span className="rounded-[4px] bg-[#1a1a20] px-[6px] py-[3px] font-mono text-[9.5px] leading-[12px] text-[#a7a8b3]">
                          {slide.tag}
                        </span>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isActive) {
                              stepTo(idx);
                            } else {
                              onInspectProject(matchingProject);
                            }
                          }}
                          className={`telemetry-btn inline-flex cursor-pointer items-center gap-[8px] rounded-[7px] border px-[11px] py-[7px] font-mono text-[11px] leading-[14px] text-[#f8f8fa] ${
                            isActive
                              ? 'border-[#ec2946] bg-[#c8102e] shadow-[0px_3px_15px_0px_#ce183757] hover:bg-[#dc1436]'
                              : 'border-[#c8102e] bg-[#211014] shadow-[0px_1px_12px_0px_#ce183742]'
                          }`}
                        >
                          <span>{isActive ? slide.activeCta : slide.restingCta}</span>
                          {isActive && (
                            <img
                              alt=""
                              decoding="async"
                              loading="eager"
                              className="size-[16px]"
                              src="/assets/simulator/launch-arrow.svg"
                            />
                          )}
                        </button>

                        {isActive && matchingProject.liveUrl && (
                          <a
                            href={matchingProject.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="telemetry-btn inline-flex items-center rounded-[7px] border border-[#2a2a31] bg-[#1a1a20] px-[10px] py-[7px] font-mono text-[10.5px] leading-[14px] text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f8f8fa]"
                          >
                            LIVE BUILD ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Bottom Telemetry Scrubber & Controls */}
        <div className="mt-5 flex flex-col items-center gap-6 px-4 sm:mt-7 sm:px-10 lg:relative lg:mt-[20px] lg:min-h-[146px] lg:px-[82px]">
          {/* Centered Telemetry Timeline Scrubber (Figma 70:216) */}
          <div
            className="flex w-full max-w-[660px] flex-col gap-[10px]"
            data-node-id="70:216"
          >
            {/* Current Project & Interactive Sector Numbers */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-0 sm:pl-[121px] sm:pr-[4px]">
              <div className="flex items-center gap-[8px] font-mono text-[12px] leading-[15px]">
                <span className="text-[#ff5068]">{`${activeSlide.num} //`}</span>
                <span className="font-medium text-[#f8f8fa]">{activeSlide.shortName}</span>
              </div>

              <div className="flex items-center gap-1 font-mono text-[11px] leading-[14px]">
                {SLIDES.map((s, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => stepTo(idx)}
                      aria-label={`Jump to project ${s.num}: ${s.shortName}`}
                      aria-current={selected ? 'true' : undefined}
                      className={`telemetry-btn cursor-pointer rounded px-1 py-0.5 transition-colors duration-150 ${
                        selected
                          ? 'text-[#f8f8fa]'
                          : 'text-[#92939e] hover:text-[#ff5068]'
                      }`}
                    >
                      [{s.num}]
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 12-Tick Caliper Track + Animated Active Fill + Marker */}
            <div className="relative h-[16px] w-full">
              <div className="absolute inset-x-0 top-[7px] h-[1.5px] bg-[#2a2a31]" />
              <motion.div
                className="absolute left-0 top-[7px] h-[1.5px] w-full origin-left bg-[#c8102e]"
                animate={{ scaleX: progressFraction }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 28,
                }}
              />

              {/* 12 Caliper Ticks */}
              {Array.from({ length: 12 }, (_, tickIdx) => {
                const tickPct = (tickIdx / 11) * 100;
                const lit = tickPct / 100 <= progressFraction + 0.02;
                const isMajor = tickIdx % 2 === 0;
                return (
                  <span
                    key={tickIdx}
                    className={`pointer-events-none absolute w-[1.5px] transition-colors duration-200 ${
                      lit ? 'bg-[#c8102e]' : 'bg-[#2a2a31]'
                    } ${isMajor ? 'top-[2px] h-[12px]' : 'top-[5px] h-[6px]'}`}
                    style={{
                      left:
                        tickIdx === 11
                          ? 'calc(100% - 1.5px)'
                          : `${(tickIdx * 6000) / 660}%`,
                    }}
                  />
                );
              })}

              {/* Animated Red Telemetry Marker (pure GPU transform via full-width carrier) */}
              <motion.div
                className="pointer-events-none absolute left-0 top-[3px] h-[9px] w-full will-change-transform"
                initial={false}
                animate={{ x: `${(progressFraction * 100).toFixed(2)}%` }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 28,
                }}
              >
                <div className="relative -ml-[4.5px] size-[9px]">
                  <img
                    alt=""
                    decoding="async"
                    loading="eager"
                    className="absolute inset-[-122.22%] block max-w-none"
                    src="/assets/simulator/timeline-marker.svg"
                  />
                </div>
              </motion.div>
            </div>

            {/* Bottom Live Telemetry Readout */}
            <p className="truncate font-mono text-[10px] leading-[13px] text-[#a7a8b3] sm:pl-[121px]">
              {`LATENCY: ${activeSlide.latencyMs}ms  //  REPOSITORY: KUNALRATHI17 / ${activeSlide.repoSlug}  //  STATUS: ${activeSlide.statusLabel}`}
            </p>
          </div>

          {/* Right-Aligned Auto-Play & Prev/Next Cluster (Figma 70:109) */}
          <div
            className="flex w-full flex-col items-center gap-[12px] sm:items-end lg:w-auto lg:self-end"
            data-node-id="70:109"
          >
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-[16px]">
              <button
                type="button"
                onClick={() => setAutoPlay((prev) => !prev)}
                aria-pressed={autoPlay}
                className="telemetry-btn cursor-pointer whitespace-nowrap font-mono text-[11px] leading-[14px] text-[#a7a8b3] hover:text-[#f8f8fa]"
                data-node-id="70:111"
              >
                {`[ AUTO-PLAY // `}
                <span className={autoPlay ? 'text-[#ff4f69]' : 'text-[#92939e]'}>
                  {autoPlay ? 'ON' : 'OFF'}
                </span>
                {` ]`}
              </button>

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous project slide"
                className="telemetry-btn flex cursor-pointer items-center gap-[8px] rounded-[7px] border border-[#c8102e] bg-[#211014] px-[11px] py-[7px] font-mono text-[11px] leading-[14px] text-[#f8f8fa] shadow-[0px_1px_12px_0px_#ce183742] hover:bg-[#33131b]"
                data-node-id="70:112"
              >
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="size-[16px]"
                  src="/assets/simulator/prev-chevron.svg"
                />
                <span>PREV</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next project slide"
                className="telemetry-btn flex cursor-pointer items-center gap-[8px] rounded-[7px] border border-[#c8102e] bg-[#211014] px-[11px] py-[7px] font-mono text-[11px] leading-[14px] text-[#f8f8fa] shadow-[0px_1px_12px_0px_#ce183742] hover:bg-[#33131b]"
                data-node-id="70:116"
              >
                <span>NEXT</span>
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="size-[16px]"
                  src="/assets/simulator/next-arrow.svg"
                />
              </button>
            </div>

            {/* Slide Progress Counter & Auto-Play Sweep Segments */}
            <div className="flex items-center gap-[8px]" data-node-id="70:120">
              <span className="font-mono text-[11px] leading-[14px] text-[#a7a8b3]">
                {`${activeSlide.num} / 0${SLIDES.length}`}
              </span>
              {SLIDES.map((s, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => stepTo(idx)}
                    aria-label={`Select project ${s.num}`}
                    className={`relative h-[4px] w-[24px] cursor-pointer overflow-hidden rounded-[2px] ${
                      selected ? 'bg-[#ff5068]/35' : 'bg-[#2a2a31] hover:bg-[#52232c]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        key={`${activeIndex}-${autoPlay ? 'auto' : 'manual'}-${shiftNonce}`}
                        initial={autoPlay && inView && !stageHovered && !shouldReduce ? { scaleX: 0 } : { scaleX: 1 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          autoPlay && inView && !stageHovered && !shouldReduce
                            ? { duration: AUTO_PLAY_MS / 1000, ease: 'linear' }
                            : { duration: 0.2 }
                        }
                        className="absolute inset-0 origin-left rounded-[2px] bg-[#ff5068]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
