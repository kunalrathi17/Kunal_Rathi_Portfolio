import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CIRCUIT_TRACK_PATH } from '../data/portfolioData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

/* Initial arc distance along CIRCUIT_TRACK_PATH placing Car 01 at (368.79, 239.062) */
const INITIAL_ARC_OFFSET = 235.2;
const TRAIL_SAMPLES = 18;

export function Chapter05TrackTelemetry() {
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const [engineOn, setEngineOn] = useState(false);
  const [speedLevel, setSpeedLevel] = useState(6); // Matches 6 lit segments in Figma
  const [steerState, setSteerState] = useState<'idle' | 'forward' | 'reverse'>('idle');
  const [liveKmh, setLiveKmh] = useState(0);

  const trackPathRef = useRef<SVGPathElement | null>(null);
  const carGroupRef = useRef<SVGGElement | null>(null);
  const trailPathRef = useRef<SVGPathElement | null>(null);
  const trailGradRef = useRef<SVGLinearGradientElement | null>(null);

  const progressRef = useRef<number>(INITIAL_ARC_OFFSET);
  const totalLenRef = useRef<number>(1700);
  const driveDirRef = useRef<number>(0); // 1 = forward, -1 = reverse, 0 = idle
  const speedLevelRef = useRef<number>(speedLevel);
  const engineOnRef = useRef<boolean>(engineOn);

  useEffect(() => {
    speedLevelRef.current = speedLevel;
  }, [speedLevel]);

  useEffect(() => {
    engineOnRef.current = engineOn;
  }, [engineOn]);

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

    /* Map path coordinates (587.109x278.438 at +66.094, +73.125) to 842x448 canvas */
    const cx = 66.09375 + pt.x;
    const cy = 73.125 + pt.y;
    carGroup.setAttribute(
      'transform',
      `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`
    );

    if (trailPath) {
      const trailSpan = engineOnRef.current
        ? 145 + speedLevelRef.current * 14
        : 225;
      const pts: string[] = [];
      let startX = cx;
      let startY = cy;
      let endX = cx;
      let endY = cy;
      for (let i = 0; i <= TRAIL_SAMPLES; i++) {
        const ratio = i / TRAIL_SAMPLES;
        const d =
          driveDirRef.current < 0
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
      trailPath.setAttribute('d', pts.join(' '));
      if (trailGradRef.current) {
        trailGradRef.current.setAttribute('x1', startX.toFixed(2));
        trailGradRef.current.setAttribute('y1', startY.toFixed(2));
        trailGradRef.current.setAttribute('x2', endX.toFixed(2));
        trailGradRef.current.setAttribute('y2', endY.toFixed(2));
      }
    }
  }, []);

  /* Initialize exact Figma resting position on mount */
  useEffect(() => {
    updateCarPose(INITIAL_ARC_OFFSET);
  }, [updateCarPose]);

  /* Continuous GPU-smooth RAF driving loop while engine is running or steering */
  useEffect(() => {
    if (!engineOn && steerState === 'idle') {
      setLiveKmh(0);
      return;
    }

    let raf = 0;
    let lastTime = performance.now();
    let kmhTicker = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const baseSpeed = 95 + speedLevelRef.current * 36;
      const dir =
        driveDirRef.current !== 0
          ? driveDirRef.current
          : engineOnRef.current
            ? 1
            : 0;

      if (dir !== 0) {
        progressRef.current += dir * baseSpeed * dt;
        updateCarPose(progressRef.current);

        kmhTicker += dt;
        if (kmhTicker > 0.12) {
          kmhTicker = 0;
          const simulatedKmh = Math.round(
            (driveDirRef.current < 0 ? 78 : 112 + speedLevelRef.current * 22) +
              Math.sin(now / 180) * 4
          );
          setLiveKmh(simulatedKmh);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engineOn, steerState, updateCarPose]);

  const startDirection = useCallback((dir: 'forward' | 'reverse') => {
    setEngineOn(true);
    setSteerState(dir);
    driveDirRef.current = dir === 'forward' ? 1 : -1;
  }, []);

  const stopDirection = useCallback(() => {
    setSteerState('idle');
    driveDirRef.current = engineOnRef.current ? 1 : 0;
  }, []);

  const handleToggleEngine = () => {
    setEngineOn((prev) => {
      const next = !prev;
      driveDirRef.current = next ? 1 : 0;
      if (!next) setSteerState('idle');
      return next;
    });
  };

  const handleIncreaseSpeed = () => {
    setEngineOn(true);
    setSpeedLevel((prev) => (prev >= 10 ? 4 : prev + 1));
  };

  /* Keyboard steering support when user interacts with telemetry section */
  useEffect(() => {
    if (!inView) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        if (engineOnRef.current) {
          e.preventDefault();
          startDirection('forward');
        }
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        if (engineOnRef.current) {
          e.preventDefault();
          startDirection('reverse');
        }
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
        if (engineOnRef.current) stopDirection();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [inView, startDirection, stopDirection]);

  return (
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
              className="flex h-[26px] items-center gap-[8px] rounded-[13px] border border-[#f54845] bg-gradient-to-r from-[#e62f29] to-[#b01b1f] px-[10px] drop-shadow-[0_0_7.5px_rgba(238,45,40,0.47)]"
              data-node-id="59:63"
            >
              <img
                alt=""
                decoding="async"
                className="loop-anim animate-telemetry-pulse size-[6px]"
                src="/assets/telemetry-live-indicator.svg"
              />
              <p
                className="font-mono text-[11px] font-normal leading-[14px] whitespace-nowrap text-[#fff5ee]"
                data-node-id="59:65"
              >
                {engineOn
                  ? `LIVE STINT // ${liveKmh} KM/H`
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
                ? `TRACK MATRIX // CAR 01 ON CIRCUIT · GEAR ${speedLevel}/10 · TELEMETRY: LIVE`
                : `TRACK MATRIX // 3 APEX NODES CONNECTED - TELEMETRY: ACTIVE`}
            </p>
          </TelemetryReveal>
        </div>

        {/* Circuit Map + Drive Controls */}
        <div
          className="mt-2 flex w-full flex-col items-center gap-[28px] lg:flex-row lg:items-center"
          data-node-id="59:67"
        >
          {/* Circuit Map (aspect-locked 842:448 canvas so all Figma vector coordinates scale cleanly) */}
          <TelemetryReveal delay={0.1} className="w-full flex-1">
            <div
              className="relative aspect-[842/448] w-full max-w-[842px]"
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

              {/* Dynamic Spline Overlay: Velocity Trail + Car 01 */}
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
                    <stop offset="46%" stopColor="#a42020" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#ff4740" stopOpacity="0.95" />
                  </linearGradient>
                  <filter id="carTrailGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Invisible reference spline matching Figma track-rails-dashed.svg */}
                <g transform="translate(66.09375, 73.125)">
                  <path ref={trackPathRef} d={CIRCUIT_TRACK_PATH} fill="none" stroke="none" />
                </g>

                {/* Dynamic Curved Velocity Trail */}
                <path
                  ref={trailPathRef}
                  d="M 168.75 312.18 L 405.7 312.18"
                  fill="none"
                  stroke="url(#carTrailGrad)"
                  strokeWidth={engineOn ? 14 : 16}
                  strokeLinecap="round"
                  filter="url(#carTrailGlow)"
                />

                {/* Animated Car 01 SVG Sprite centered at its wheelbase */}
                <g ref={carGroupRef} transform="translate(434.88, 312.19)">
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
                  CAR 01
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
                      ? 'border-[#ff666b] bg-gradient-to-r from-[#881c20] to-[#491817]'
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
                    onPointerDown={() => startDirection('reverse')}
                    onPointerUp={stopDirection}
                    onPointerLeave={stopDirection}
                    onClick={() => startDirection('reverse')}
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
                    onPointerDown={() => startDirection('forward')}
                    onPointerUp={stopDirection}
                    onPointerLeave={stopDirection}
                    onClick={() => startDirection('forward')}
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

              {/* Speed Controls */}
              <div className="flex flex-col gap-[8px]" data-node-id="59:135">
                <p
                  className="font-mono text-[12px] font-normal leading-[16px] text-[#f4efe6]"
                  data-node-id="59:136"
                >
                  SPEED CONTROL
                </p>

                <motion.button
                  type="button"
                  onClick={handleIncreaseSpeed}
                  whileTap={{ scale: 0.97 }}
                  className="telemetry-btn flex h-[45px] w-fit cursor-pointer items-center gap-[10px] rounded-[5px] border-[1.2px] border-[#e23e38] bg-gradient-to-r from-[#491817] to-[#2e1316] px-[12px] text-left drop-shadow-[0_0_5.5px_rgba(215,43,37,0.3)] hover:from-[#5d1d1c]"
                  data-node-id="59:137"
                >
                  <img
                    alt=""
                    decoding="async"
                    className="size-[20px] shrink-0"
                    src="/assets/icon-boost-chevrons.svg"
                  />
                  <div className="flex flex-col gap-[2px] font-mono">
                    <p className="text-[12px] leading-[15px] text-[#f4efe6]">
                      INCREASE SPEED
                    </p>
                    <p className="text-[10px] leading-[12px] text-[#beb6a8]">
                      ACCELERATE / BOOST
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
                      '#ff885e',
                      '#ffaba0',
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
                    className="font-mono text-[10px] font-normal leading-[12px] whitespace-nowrap text-[#beb6a8]"
                    data-node-id="59:157"
                  >
                    + ACCELERATE
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-[#34292c]" data-node-id="59:159" />
            </div>
          </TelemetryReveal>
        </div>
      </div>
    </section>
  );
}
