import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CIRCUIT_TRACK_PATH } from '../data/portfolioData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';
import { LapCelebration, type LapCelebrationEvent } from './LapCelebration';

/* Initial arc distance along CIRCUIT_TRACK_PATH placing Car 01 at (368.79, 239.062) */
const INITIAL_ARC_OFFSET = 235.2;
const TRAIL_SAMPLES = 22;
const APEX_RATIOS = [0.22, 0.52, 0.82] as const;

export function Chapter05TrackTelemetry() {
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const [engineOn, setEngineOn] = useState(false);
  const [drsOpen, setDrsOpen] = useState(false);
  const [speedLevel, setSpeedLevel] = useState(6); // Matches 6 lit segments in Figma default
  const [steerState, setSteerState] = useState<'idle' | 'forward' | 'reverse'>('idle');
  const [liveKmh, setLiveKmh] = useState(0);
  const [lapCount, setLapCount] = useState(1);
  const [activeSector, setActiveSector] = useState<number>(1);
  const [apexCoords, setApexCoords] = useState<Array<{ x: number; y: number }>>([]);
  const [celebration, setCelebration] = useState<LapCelebrationEvent | null>(null);

  const trackPathRef = useRef<SVGPathElement | null>(null);
  const carGroupRef = useRef<SVGGElement | null>(null);
  const drsGlowRef = useRef<SVGRectElement | null>(null);
  const trailGlowRef = useRef<SVGPathElement | null>(null);
  const trailPathRef = useRef<SVGPathElement | null>(null);
  const trailGradRef = useRef<SVGLinearGradientElement | null>(null);

  const progressRef = useRef<number>(INITIAL_ARC_OFFSET);
  const distanceCoveredRef = useRef<number>(0);
  const completedLapsRef = useRef<number>(0);
  const lapStartTimeRef = useRef<number>(0);
  const peakLapSpeedRef = useRef<number>(0);
  const totalLenRef = useRef<number>(1700);
  const velocityRef = useRef<number>(0); // px/sec along track spline (+ forward, - reverse)
  const targetDirRef = useRef<number>(0); // 1 = drive forward, -1 = reverse, 0 = idle
  const holdStartRef = useRef<number>(0);
  const holdActiveRef = useRef<boolean>(false);

  const engineOnRef = useRef<boolean>(engineOn);
  const drsOpenRef = useRef<boolean>(drsOpen);
  const speedLevelRef = useRef<number>(speedLevel);

  useEffect(() => {
    engineOnRef.current = engineOn;
  }, [engineOn]);

  useEffect(() => {
    drsOpenRef.current = drsOpen;
  }, [drsOpen]);

  useEffect(() => {
    speedLevelRef.current = speedLevel;
  }, [speedLevel]);

  const updateCarPose = useCallback((distance: number) => {
    const path = trackPathRef.current;
    const carGroup = carGroupRef.current;
    const trailPath = trailPathRef.current;
    if (!path || !carGroup) return;

    const len = path.getTotalLength();
    totalLenRef.current = len;
    const wrapped = ((distance % len) + len) % len;
    const pt = path.getPointAtLength(wrapped);
    const ahead = path.getPointAtLength((wrapped + 4) % len);
    const angleDeg = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;

    const cx = 66.09375 + pt.x;
    const cy = 73.125 + pt.y;
    carGroup.setAttribute(
      'transform',
      `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`
    );

    if (trailPath) {
      const speedRatio = Math.min(Math.abs(velocityRef.current) / 480, 1);
      const trailSpan = engineOnRef.current
        ? 110 + speedRatio * 180 + (drsOpenRef.current ? 75 : 0)
        : 225;
      const isReversing = velocityRef.current < -10;
      const pts: string[] = [];
      let startX = cx;
      let startY = cy;
      let endX = cx;
      let endY = cy;

      for (let i = 0; i <= TRAIL_SAMPLES; i++) {
        const ratio = i / TRAIL_SAMPLES;
        const d = isReversing
          ? (wrapped + trailSpan * (1 - ratio)) % len
          : ((wrapped - trailSpan * (1 - ratio)) % len + len) % len;
        const p = path.getPointAtLength(d);
        const px = 66.09375 + p.x;
        const py = 73.125 + p.y;
        if (i === 0) {
          startX = px;
          startY = py;
        }
        if (i === TRAIL_SAMPLES) {
          endX = px;
          endY = py;
        }
        pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(2)} ${py.toFixed(2)}`);
      }
      const pathD = pts.join(' ');
      trailPath.setAttribute('d', pathD);
      if (trailGlowRef.current) {
        trailGlowRef.current.setAttribute('d', pathD);
      }
      if (trailGradRef.current) {
        trailGradRef.current.setAttribute('x1', startX.toFixed(2));
        trailGradRef.current.setAttribute('y1', startY.toFixed(2));
        trailGradRef.current.setAttribute('x2', endX.toFixed(2));
        trailGradRef.current.setAttribute('y2', endY.toFixed(2));
      }
    }
  }, []);

  /* Initialize exact Figma resting position + compute the 3 Apex Node coordinates */
  useEffect(() => {
    updateCarPose(INITIAL_ARC_OFFSET);
    const path = trackPathRef.current;
    if (path) {
      const len = path.getTotalLength();
      totalLenRef.current = len;
      setApexCoords(
        APEX_RATIOS.map((r) => {
          const p = path.getPointAtLength(len * r);
          return { x: 66.09375 + p.x, y: 73.125 + p.y };
        })
      );
    }
  }, [updateCarPose]);

  /* True F1 Momentum + DRS Physics Loop */
  useEffect(() => {
    if (!engineOn && Math.abs(velocityRef.current) < 1) {
      setLiveKmh(0);
      setSpeedLevel(6);
      return;
    }

    let raf = 0;
    let lastTime = performance.now();
    let hudTicker = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const maxForwardSpeed = drsOpenRef.current ? 495 : 325;
      const maxReverseSpeed = -185;

      let targetVel = 0;
      if (engineOnRef.current) {
        if (targetDirRef.current > 0) {
          targetVel = maxForwardSpeed;
        } else if (targetDirRef.current < 0) {
          targetVel = maxReverseSpeed;
        } else {
          targetVel = drsOpenRef.current ? 495 : 0;
        }
      }

      /* Smooth acceleration vs braking vs aerodynamic coasting */
      const accelRate =
        targetVel !== 0
          ? drsOpenRef.current
            ? 420
            : 270
          : 150;
      const diff = targetVel - velocityRef.current;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), accelRate * dt);
      velocityRef.current += step;

      if (Math.abs(velocityRef.current) > 0.5) {
        if (lapStartTimeRef.current === 0) {
          lapStartTimeRef.current = now;
        }
        const deltaDist = velocityRef.current * dt;
        progressRef.current += deltaDist;
        if (deltaDist > 0) {
          distanceCoveredRef.current += deltaDist;
        }
        updateCarPose(progressRef.current);
      }

      hudTicker += dt;
      if (hudTicker >= 0.09) {
        hudTicker = 0;
        const speedNorm = Math.min(Math.abs(velocityRef.current) / 495, 1);
        const kmh = Math.round(speedNorm * 342);
        setLiveKmh(kmh);
        if (kmh > peakLapSpeedRef.current) {
          peakLapSpeedRef.current = kmh;
        }

        /* Map speed smoothly to the 10-segment telemetry meter (idle shows 6 when parked) */
        if (Math.abs(velocityRef.current) < 4 && !drsOpenRef.current) {
          setSpeedLevel(6);
        } else {
          const bars = Math.max(1, Math.min(10, Math.round(speedNorm * 10)));
          setSpeedLevel(bars);
        }

        const len = totalLenRef.current || 1700;
        const wrapped = ((progressRef.current % len) + len) % len;
        const ratio = wrapped / len;
        const nextSector = ratio < 0.34 ? 1 : ratio < 0.67 ? 2 : 3;
        setActiveSector(nextSector);

        const finishedCount = Math.floor(distanceCoveredRef.current / len);
        if (finishedCount > completedLapsRef.current) {
          completedLapsRef.current = finishedCount;
          const elapsedSec = Math.max(
            2.1,
            (now - (lapStartTimeRef.current || now)) / 1000
          ).toFixed(2);
          lapStartTimeRef.current = now;
          setCelebration({
            id: now,
            lapNumber: finishedCount,
            lapTimeSec: elapsedSec,
            topSpeedKmh: Math.max(peakLapSpeedRef.current, kmh, 240),
          });
          peakLapSpeedRef.current = kmh;
        }
        setLapCount(finishedCount + 1);
      }

      const keepRunning =
        engineOnRef.current || Math.abs(velocityRef.current) > 0.8;
      if (keepRunning) {
        raf = requestAnimationFrame(tick);
      } else {
        velocityRef.current = 0;
        setLiveKmh(0);
        setSpeedLevel(6);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engineOn, steerState, drsOpen, updateCarPose]);

  const handleToggleEngine = useCallback(() => {
    setEngineOn((prev) => {
      const next = !prev;
      if (next) {
        /* Start Car ignites and engages smooth warm-up cruise if idle */
        targetDirRef.current = 1;
        setSteerState('forward');
      } else {
        targetDirRef.current = 0;
        setDrsOpen(false);
        setSteerState('idle');
      }
      return next;
    });
  }, []);

  const handleDirectionPointerDown = (dir: 'forward' | 'reverse') => {
    holdStartRef.current = performance.now();
    holdActiveRef.current = true;
    setEngineOn(true);
    if (dir === 'reverse') setDrsOpen(false);
    targetDirRef.current = dir === 'forward' ? 1 : -1;
    setSteerState(dir);
  };

  const handleDirectionPointerUp = (dir: 'forward' | 'reverse') => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    const heldMs = performance.now() - holdStartRef.current;

    /* Quick click (<220ms): toggle cruise in that direction; long hold (>220ms): coast on release */
    if (heldMs >= 220) {
      targetDirRef.current = 0;
      setSteerState('idle');
    } else if (steerState === dir && Math.abs(velocityRef.current) > 35) {
      /* Already cruising in same dir before this tap? Keep cruising smoothly */
      targetDirRef.current = dir === 'forward' ? 1 : -1;
    }
  };

  const handleToggleDrs = useCallback(() => {
    setEngineOn(true);
    setDrsOpen((prev) => {
      const next = !prev;
      targetDirRef.current = 1;
      setSteerState('forward');
      return next;
    });
  }, []);

  /* Keyboard shortcuts while section is visible */
  useEffect(() => {
    if (!inView) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        e.preventDefault();
        setEngineOn(true);
        targetDirRef.current = 1;
        setSteerState('forward');
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        setEngineOn(true);
        setDrsOpen(false);
        targetDirRef.current = -1;
        setSteerState('reverse');
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleToggleDrs();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'w' ||
        e.key === 'W' ||
        e.key === 'ArrowUp' ||
        e.key === 's' ||
        e.key === 'S' ||
        e.key === 'ArrowDown'
      ) {
        if (!drsOpenRef.current) {
          targetDirRef.current = 0;
          setSteerState('idle');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [inView, handleToggleDrs]);

  return (
    <>
      <LapCelebration event={celebration} onDismiss={() => setCelebration(null)} />
      <section
        id="play"
        ref={loopRef}
        data-offscreen={!inView ? 'true' : 'false'}
        className="relative w-full overflow-hidden bg-[#0a0a0b]"
        data-node-id="5:81"
      >
      {/* Ambient Red Glows */}
      <div
        aria-hidden="true"
        className={`loop-anim pointer-events-none absolute left-[-239px] top-[411px] h-[652px] w-[705px] ${
          shouldReduce ? '' : 'animate-ambient-drift'
        }`}
        data-node-id="59:57"
      >
        <img
          alt=""
          decoding="async"
          className="size-full max-w-none"
          src="/assets/telemetry-ambient-lower-left.svg"
        />
      </div>
      <div
        aria-hidden="true"
        className={`loop-anim pointer-events-none absolute right-[-280px] top-[-215px] h-[650px] w-[690px] ${
          shouldReduce ? '' : 'animate-ambient-drift'
        }`}
        data-node-id="59:58"
      >
        <img
          alt=""
          decoding="async"
          className="size-full max-w-none"
          src="/assets/telemetry-ambient-upper-right.svg"
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-[16px] px-5 py-14 sm:px-10 lg:pl-[129px] lg:pr-[65px] lg:pt-[66px] lg:pb-[100px]">
        {/* Telemetry Header */}
        <div
          className="flex w-full flex-col items-start gap-[16px]"
          data-node-id="59:59"
        >
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="59:60"
            >
              PLay the Game
            </p>
          </TelemetryReveal>

          <div
            className="flex flex-wrap items-center gap-4 sm:gap-[24px]"
            data-node-id="59:61"
          >
            <TelemetryText
              text="Track telemetry"
              className="font-syne text-[34px] font-bold leading-[1.12] text-[#f4efe6] sm:text-[40px] lg:text-[43px] lg:leading-[49px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: 0.14, ease: TELEMETRY_EASE }}
              className={`flex h-[26px] items-center gap-[8px] rounded-[13px] border px-[10px] transition-colors ${
                drsOpen
                  ? 'border-[#53d68c] bg-gradient-to-r from-[#166246] to-[#0f3d2d] drop-shadow-[0_0_9px_rgba(83,214,140,0.45)]'
                  : 'border-[#f54845] bg-gradient-to-r from-[#e62f29] to-[#b01b1f] drop-shadow-[0_0_7.5px_rgba(238,45,40,0.47)]'
              }`}
              data-node-id="59:63"
            >
              <img
                alt=""
                decoding="async"
                className="loop-anim animate-telemetry-pulse size-[6px]"
                src="/assets/telemetry-live-indicator.svg"
              />
              <p
                className="font-mono text-[11px] font-normal leading-[14px] whitespace-nowrap text-[#fff5ee] tabular-nums"
                data-node-id="59:65"
              >
                {engineOn
                  ? `${liveKmh} KM/H // LAP 0${lapCount}${drsOpen ? ' · DRS' : ''}`
                  : `LIVE STINT // TELEMETRY`}
              </p>
            </motion.div>
          </div>

          <TelemetryReveal delay={0.12} yOffset={8}>
            <p
              className="font-mono text-[11.5px] font-normal leading-[16px] text-[#beb6a8] sm:text-[12px]"
              data-node-id="59:66"
            >
              {engineOn
                ? `TRACK MATRIX // SECTOR 0${activeSector} ACTIVE · GEAR ${speedLevel}/10 · ${
                    drsOpen ? 'DRS FLAP OPEN' : 'STANDARD AERO'
                  }`
                : `TRACK MATRIX // 3 APEX NODES CONNECTED - TELEMETRY: ACTIVE`}
            </p>
          </TelemetryReveal>
        </div>

        {/* Circuit Map + Drive Controls */}
        <div
          className="mt-2 flex w-full flex-col items-center gap-[28px] lg:flex-row lg:items-center"
          data-node-id="59:67"
        >
          {/* Interactive Clickable Circuit Map */}
          <TelemetryReveal delay={0.1} className="w-full flex-1">
            <div
              role="button"
              tabIndex={0}
              aria-label="Interactive F1 Circuit Map — click to start or toggle DRS"
              onClick={() => (engineOn ? handleToggleDrs() : handleToggleEngine())}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  engineOn ? handleToggleDrs() : handleToggleEngine();
                }
              }}
              className="relative aspect-[842/448] w-full max-w-[842px] cursor-pointer select-none"
              data-node-id="59:68"
            >
              {/* Red bloom on circuit rails */}
              <img
                alt=""
                aria-hidden="true"
                decoding="async"
                className="pointer-events-none absolute left-[7.85%] top-[16.32%] h-[62.15%] w-[69.73%]"
                src="/assets/track-red-bloom.svg"
              />
              {/* Circuit rails and dashed racing line */}
              <img
                alt="Formula 1 circuit layout"
                decoding="async"
                className="pointer-events-none absolute left-[7.85%] top-[16.32%] h-[62.15%] w-[69.73%]"
                src="/assets/track-rails-dashed.svg"
              />
              {/* Apex guides and timing marks */}
              <img
                alt=""
                aria-hidden="true"
                decoding="async"
                className="pointer-events-none absolute left-[7.01%] top-[13.97%] h-[66.70%] w-[73.99%]"
                src="/assets/track-apex-guides.svg"
              />
              {/* Pit lane and tick marks */}
              <img
                alt=""
                aria-hidden="true"
                decoding="async"
                className="pointer-events-none absolute left-[24.47%] top-[37.67%] h-[32.02%] w-[36.83%]"
                src="/assets/track-pit-lane.svg"
              />

              {/* Dynamic Spline Overlay: 3 Apex Checkpoints + Velocity Trail + Car 01 */}
              <svg
                viewBox="0 0 842 448"
                className="pointer-events-none absolute inset-0 size-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    ref={trailGradRef}
                    id="carTrailGrad"
                    gradientUnits="userSpaceOnUse"
                    x1="210"
                    y1="312.19"
                    x2="434.88"
                    y2="312.19"
                  >
                    <stop offset="0%" stopColor="#811311" stopOpacity="0" />
                    <stop
                      offset="46%"
                      stopColor={drsOpen ? '#ff474c' : '#a42020'}
                      stopOpacity={drsOpen ? 0.52 : 0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor={drsOpen ? '#ff7c76' : '#ff4740'}
                      stopOpacity="0.98"
                    />
                  </linearGradient>
                </defs>

                {/* Invisible reference spline matching Figma track-rails-dashed.svg */}
                <g transform="translate(66.09375, 73.125)">
                  <path ref={trackPathRef} d={CIRCUIT_TRACK_PATH} fill="none" stroke="none" />
                </g>

                {/* 3 Live Apex Sector Nodes */}
                {apexCoords.map((pt, idx) => {
                  const sectorNum = idx + 1;
                  const isCurrent = engineOn && activeSector === sectorNum;
                  return (
                    <g key={sectorNum} transform={`translate(${pt.x}, ${pt.y})`}>
                      <circle
                        r={isCurrent ? 10 : 6}
                        fill={isCurrent ? 'rgba(83,214,140,0.22)' : 'rgba(200,16,46,0.16)'}
                      />
                      <circle
                        r={3.2}
                        fill={isCurrent ? '#53d68c' : '#ff474c'}
                        opacity={isCurrent ? 1 : 0.65}
                      />
                    </g>
                  );
                })}

                {/* Dynamic Dual-Pass Vector Velocity Trail (zero SVG Gaussian filter overhead) */}
                <path
                  ref={trailGlowRef}
                  d="M 168.75 312.18 L 405.7 312.18"
                  fill="none"
                  stroke={drsOpen ? '#ff595e' : '#c8102e'}
                  strokeOpacity={drsOpen ? 0.24 : 0.18}
                  strokeWidth={drsOpen ? 30 : 25}
                  strokeLinecap="round"
                />
                <path
                  ref={trailPathRef}
                  d="M 168.75 312.18 L 405.7 312.18"
                  fill="none"
                  stroke="url(#carTrailGrad)"
                  strokeWidth={drsOpen ? 16 : 13}
                  strokeLinecap="round"
                />

                {/* Animated Car 01 SVG Sprite centered at its wheelbase */}
                <g ref={carGroupRef} transform="translate(434.88, 312.19)">
                  {drsOpen && (
                    <rect
                      ref={drsGlowRef}
                      x="-54"
                      y="-18"
                      width="16"
                      height="36"
                      rx="6"
                      fill="#53d68c"
                      opacity="0.32"
                    />
                  )}
                  <image
                    href="/assets/track-car-01.svg"
                    x="-48"
                    y="-22"
                    width="96"
                    height="44"
                  />
                </g>
              </svg>

              {/* CAR 01 Telemetry Annotation */}
              <div
                className="pointer-events-none absolute left-[76.66%] top-[67.64%]"
                data-node-id="59:97"
              >
                <p
                  className="font-mono text-[9px] font-normal leading-[13px] text-[#beb6a8] sm:text-[10px]"
                  data-node-id="59:98"
                >
                  {engineOn ? `CAR 01 · ${liveKmh} KM/H` : 'CAR 01'}
                </p>
              </div>
            </div>
          </TelemetryReveal>

          {/* Drive Controls Panel */}
          <TelemetryReveal delay={0.18} className="w-full max-w-[376px] shrink-0">
            <div
              className="flex w-full flex-col gap-[14px] rounded-[10px] border-[1.5px] border-[#d03c36] bg-[#121216] p-[24px] drop-shadow-[0_0_13.5px_rgba(220,45,39,0.25)]"
              data-node-id="59:100"
            >
              {/* Header */}
              <div
                className="flex items-center justify-between"
                data-node-id="59:101"
              >
                <p
                  className="font-mono text-[13px] font-normal leading-[16px] text-[#f45b56]"
                  data-node-id="59:102"
                >
                  DRIVE CONTROLS
                </p>
                <div className="flex items-center gap-[6px]" data-node-id="59:103">
                  {engineOn ? (
                    <span className="loop-anim animate-telemetry-pulse size-[6px] rounded-full bg-[#53d68c] shadow-[0_0_8px_#53d68c]" />
                  ) : (
                    <img
                      alt=""
                      decoding="async"
                      className="loop-anim animate-telemetry-pulse size-[6px]"
                      src="/assets/icon-engine-ready.svg"
                    />
                  )}
                  <p
                    className={`font-mono text-[10px] font-normal leading-[14px] ${
                      engineOn ? 'text-[#53d68c]' : 'text-[#f45b56]'
                    }`}
                    data-node-id="59:105"
                  >
                    {engineOn ? 'ENGINE LIVE' : 'ENGINE READY'}
                  </p>
                </div>
              </div>

              {/* Start Car */}
              <div className="flex flex-col gap-[9px]" data-node-id="59:106">
                <p
                  className="font-mono text-[12px] font-normal leading-[16px] text-[#f4efe6]"
                  data-node-id="59:107"
                >
                  START CAR
                </p>
                <motion.button
                  type="button"
                  onClick={handleToggleEngine}
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={engineOn}
                  className={`telemetry-btn flex h-[45px] w-fit cursor-pointer items-center gap-[10px] rounded-[7px] border-[1.2px] px-[12px] text-left drop-shadow-[0_0_5.5px_rgba(215,43,37,0.3)] ${
                    engineOn
                      ? 'border-[#53d68c] bg-gradient-to-r from-[#17392d] to-[#11261e]'
                      : 'border-[#e23e38] bg-gradient-to-r from-[#491817] to-[#2e1316] hover:from-[#5d1d1c]'
                  }`}
                  data-node-id="59:109"
                >
                  <img
                    alt=""
                    decoding="async"
                    className="size-[20px] shrink-0"
                    src="/assets/icon-power.svg"
                  />
                  <div className="flex flex-col gap-[2px] font-mono">
                    <p className="text-[12px] leading-[15px] text-[#f4efe6]">
                      {engineOn ? 'STOP CAR' : 'START CAR'}
                    </p>
                    <p className="text-[10px] leading-[12px] text-[#beb6a8]">
                      {engineOn ? 'ENGINE RUNNING' : 'ENGINE IGNITION'}
                    </p>
                  </div>
                </motion.button>
              </div>

              <div className="h-px w-full bg-[#34292c]" data-node-id="59:117" />

              {/* Move / Steer */}
              <div className="flex flex-col gap-[10px]" data-node-id="59:118">
                <p
                  className="font-mono text-[12px] font-normal leading-[16px] text-[#f4efe6]"
                  data-node-id="59:119"
                >
                  MOVE / STEER
                </p>
                <div className="flex items-center gap-[16px]" data-node-id="59:120">
                  <button
                    type="button"
                    onPointerDown={() => handleDirectionPointerDown('reverse')}
                    onPointerUp={() => handleDirectionPointerUp('reverse')}
                    onPointerLeave={() => {
                      if (holdActiveRef.current) handleDirectionPointerUp('reverse');
                    }}
                    className={`telemetry-btn flex h-[40px] cursor-pointer items-center justify-center rounded-[6px] border px-[10px] font-mono text-[9.5px] leading-[11px] transition-colors ${
                      steerState === 'reverse'
                        ? 'border-[#e23e38] bg-[#3b181b] text-[#f4efe6]'
                        : 'border-[#3b3436] bg-[#1a1a20] text-[#beb6a8] hover:border-[#d03c36] hover:text-[#f4efe6]'
                    }`}
                    data-node-id="59:128"
                  >
                    REVERSE
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => handleDirectionPointerDown('forward')}
                    onPointerUp={() => handleDirectionPointerUp('forward')}
                    onPointerLeave={() => {
                      if (holdActiveRef.current) handleDirectionPointerUp('forward');
                    }}
                    className={`telemetry-btn flex h-[40px] cursor-pointer items-center justify-center rounded-[6px] border px-[11px] font-mono text-[9.5px] leading-[11px] transition-colors ${
                      steerState === 'forward'
                        ? 'border-[#e23e38] bg-[#3b181b] text-[#f4efe6]'
                        : 'border-[#3b3436] bg-[#1a1a20] text-[#beb6a8] hover:border-[#d03c36] hover:text-[#f4efe6]'
                    }`}
                    data-node-id="59:121"
                  >
                    FORWARD
                  </button>
                </div>
              </div>

              <div className="h-px w-full bg-[#34292c]" data-node-id="59:134" />

              {/* Speed Control -> Renamed to DRS */}
              <div className="flex flex-col gap-[8px]" data-node-id="59:135">
                <p
                  className="font-mono text-[12px] font-normal leading-[16px] text-[#f4efe6]"
                  data-node-id="59:136"
                >
                  SPEED CONTROL
                </p>

                <motion.button
                  type="button"
                  onClick={handleToggleDrs}
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={drsOpen}
                  className={`telemetry-btn flex h-[45px] w-fit cursor-pointer items-center gap-[10px] rounded-[5px] border-[1.2px] px-[12px] text-left transition-[border-color,background-color,box-shadow] duration-200 ${
                    drsOpen
                      ? 'border-[#53d68c] bg-gradient-to-r from-[#17392d] to-[#0f261e] shadow-[0_0_14px_rgba(83,214,140,0.4)]'
                      : 'border-[#e23e38] bg-gradient-to-r from-[#491817] to-[#2e1316] drop-shadow-[0_0_5.5px_rgba(215,43,37,0.3)] hover:from-[#5d1d1c]'
                  }`}
                  data-node-id="59:137"
                >
                  <img
                    alt=""
                    decoding="async"
                    className="size-[20px] shrink-0"
                    src="/assets/icon-boost-chevrons.svg"
                  />
                  <div className="flex flex-col gap-[2px] font-mono">
                    <p className="text-[12px] font-bold leading-[15px] text-[#f4efe6]">
                      {drsOpen ? 'DRS · OPEN' : 'DRS'}
                    </p>
                    <p className="text-[10px] leading-[12px] text-[#beb6a8]">
                      {drsOpen ? 'MAX VELOCITY BOOST' : 'ACTIVATE / BOOST'}
                    </p>
                  </div>
                </motion.button>

                {/* 10-Segment Acceleration LED Meter */}
                <div className="flex items-center gap-[8px] pt-1" data-node-id="59:145">
                  <div
                    className="flex h-[11px] items-center gap-[2px] rounded-[5px] border border-[#73302d] bg-[#200e11] px-[3px]"
                    data-node-id="59:146"
                  >
                    {[
                      '#602120',
                      '#782522',
                      '#9e2d2a',
                      '#bc302d',
                      '#dc3833',
                      '#ff4742',
                      '#ff5d47',
                      '#ff734f',
                      '#53d68c',
                      '#7bf0ab',
                    ].map((activeColor, idx) => {
                      const lit = idx < speedLevel;
                      return (
                        <span
                          key={idx}
                          className="h-[5px] w-[11px] rounded-[1px] transition-colors duration-150 sm:w-[13px]"
                          style={{
                            backgroundColor: lit
                              ? activeColor
                              : idx === 6
                                ? '#492020'
                                : idx === 7
                                  ? '#3f1c1b'
                                  : idx === 8
                                    ? '#391918'
                                    : '#351819',
                          }}
                        />
                      );
                    })}
                  </div>
                  <p
                    className={`font-mono text-[10px] font-normal leading-[12px] whitespace-nowrap ${
                      drsOpen ? 'text-[#53d68c]' : 'text-[#beb6a8]'
                    }`}
                    data-node-id="59:157"
                  >
                    + DRS
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-[#34292c]" data-node-id="59:159" />

              <p className="font-mono text-[9.5px] leading-tight text-[#beb6a8]/75">
                KEYS: [W/↑] DRIVE · [S/↓] REV · [D] DRS · CLICK TRACK
              </p>
            </div>
          </TelemetryReveal>
        </div>
      </div>
    </section>
    </>
  );
}
