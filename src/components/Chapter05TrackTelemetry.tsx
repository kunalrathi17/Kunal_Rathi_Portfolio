import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { F1_TRACKS, type F1Track } from '../data/tracksData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';
import { LapCelebration, type LapCelebrationEvent } from './LapCelebration';
import { raceAudio } from '../utils/raceAudio';

/* Real 10-step speed ladder: linear +10 m/s (+36 km/h) per gear from G4 onward so speed leaps visibly on DRS */
const STEP_TARGETS_KMH = [54, 86, 118, 144, 180, 216, 252, 288, 324, 360] as const;
const TRAIL_SAMPLES = 22;
const APEX_RATIOS = [0.32, 0.61, 0.88] as const;
const CURVATURE_SAMPLES = 120;

function formatRealSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  if (safe >= 60) {
    const mins = Math.floor(safe / 60);
    const rem = safe - mins * 60;
    return `${mins}m ${rem.toFixed(2).padStart(5, '0')}s`;
  }
  return `${safe.toFixed(2)}s`;
}

export function Chapter05TrackTelemetry() {
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const [selectedTrackId, setSelectedTrackId] = useState<string>('silverstone');
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const selectedIndex = Math.max(
    0,
    F1_TRACKS.findIndex((t) => t.id === selectedTrackId)
  );
  const selectedTrack: F1Track = F1_TRACKS[selectedIndex] ?? F1_TRACKS[0];

  const [engineOn, setEngineOn] = useState(false);
  const [drsOpen, setDrsOpen] = useState(false);
  const [speedStep, setSpeedStep] = useState<number>(4); // Starts at G4 per telemetry spec
  const [steerState, setSteerState] = useState<'idle' | 'forward' | 'reverse'>('idle');
  const [liveKmh, setLiveKmh] = useState(0);
  const [lapMeters, setLapMeters] = useState(0);
  const [lapClock, setLapClock] = useState('0.00s');
  const [lapCount, setLapCount] = useState(1);
  const [activeSector, setActiveSector] = useState<number>(1);
  const [apexCoords, setApexCoords] = useState<Array<{ x: number; y: number }>>([]);
  const [startLine, setStartLine] = useState({ x1: 196, y1: 122, x2: 201, y2: 144 });
  const [celebration, setCelebration] = useState<LapCelebrationEvent | null>(null);

  const trackScaleMetersRef = useRef<number>(selectedTrack.scaleMeters);
  useEffect(() => {
    trackScaleMetersRef.current = selectedTrack.scaleMeters;
  }, [selectedTrack.scaleMeters]);

  const trackPathRef = useRef<SVGPathElement | null>(null);
  const carGroupRef = useRef<SVGGElement | null>(null);
  const trailGlowRef = useRef<SVGPathElement | null>(null);
  const trailPathRef = useRef<SVGPathElement | null>(null);
  const trailGradRef = useRef<SVGLinearGradientElement | null>(null);

  const progressRef = useRef<number>(0);
  const distanceCoveredRef = useRef<number>(0);
  const completedLapsRef = useRef<number>(0);
  const realLapSecRef = useRef<number>(0);
  const peakLapSpeedRef = useRef<number>(0);
  const totalLenRef = useRef<number>(1820);
  const curvatureRef = useRef<number[]>([]);
  const velocityPxRef = useRef<number>(0);
  const simKmhRef = useRef<number>(0);
  const targetDirRef = useRef<number>(0);
  const holdStartRef = useRef<number>(0);
  const holdActiveRef = useRef<boolean>(false);
  const playSectionVisibleRef = useRef<boolean>(true);

  const engineOnRef = useRef<boolean>(engineOn);
  const drsOpenRef = useRef<boolean>(drsOpen);
  const speedStepRef = useRef<number>(speedStep);

  useEffect(() => {
    engineOnRef.current = engineOn;
  }, [engineOn]);

  useEffect(() => {
    drsOpenRef.current = drsOpen;
  }, [drsOpen]);

  useEffect(() => {
    speedStepRef.current = speedStep;
  }, [speedStep]);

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

    carGroup.setAttribute(
      'transform',
      `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`
    );

    if (trailPath) {
      const speedRatio = Math.min(Math.abs(simKmhRef.current) / 360, 1);
      const trailSpan = engineOnRef.current
        ? 58 + speedRatio * 290 + (drsOpenRef.current ? 85 : 0)
        : 135;
      const isReversing = velocityPxRef.current < -8;
      const pts: string[] = [];
      let startX = pt.x;
      let startY = pt.y;
      let endX = pt.x;
      let endY = pt.y;

      for (let i = 0; i <= TRAIL_SAMPLES; i++) {
        const ratio = i / TRAIL_SAMPLES;
        const d = isReversing
          ? (wrapped + trailSpan * (1 - ratio)) % len
          : ((wrapped - trailSpan * (1 - ratio)) % len + len) % len;
        const p = path.getPointAtLength(d);
        if (i === 0) {
          startX = p.x;
          startY = p.y;
        }
        if (i === TRAIL_SAMPLES) {
          endX = p.x;
          endY = p.y;
        }
        pts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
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

  /* Initialize car start pose, start/finish line, apex nodes, and corner curvature speed profile whenever a track SVG path mounts */
  const onTrackPathMount = useCallback(
    (path: SVGPathElement | null) => {
      trackPathRef.current = path;
      if (!path) return;

      const len = path.getTotalLength();
      totalLenRef.current = len;
      progressRef.current = 0;

      /* Compute perpendicular start/finish line at progress = 0 */
      const p0 = path.getPointAtLength(0);
      const pAhead = path.getPointAtLength(Math.min(4, len));
      const dx = pAhead.x - p0.x;
      const dy = pAhead.y - p0.y;
      const mag = Math.hypot(dx, dy) || 1;
      const nx = -dy / mag;
      const ny = dx / mag;
      setStartLine({
        x1: p0.x - nx * 11,
        y1: p0.y - ny * 11,
        x2: p0.x + nx * 11,
        y2: p0.y + ny * 11,
      });

      /* Compute corner braking penalties (tight turns shed speed smoothly; straights hit 100%) */
      const profile: number[] = [];
      const delta = 14;
      for (let i = 0; i < CURVATURE_SAMPLES; i++) {
        const s = (i / CURVATURE_SAMPLES) * len;
        const pPrev = path.getPointAtLength((s - delta + len) % len);
        const pCur = path.getPointAtLength(s);
        const pNext = path.getPointAtLength((s + delta) % len);
        const a1 = Math.atan2(pCur.y - pPrev.y, pCur.x - pPrev.x);
        const a2 = Math.atan2(pNext.y - pCur.y, pNext.x - pCur.x);
        let dAng = Math.abs(a2 - a1);
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        /* Tight corner braking realism: straightaways 100%, sharp corners slow to ~58% */
        const penalty = Math.max(0.58, Math.min(1.0, 1.0 - dAng * 0.48));
        profile.push(penalty);
      }
      curvatureRef.current = profile;

      setApexCoords(
        APEX_RATIOS.map((r) => {
          const p = path.getPointAtLength(len * r);
          return { x: p.x, y: p.y };
        })
      );

      updateCarPose(0);
    },
    [updateCarPose]
  );

  const handleSelectTrack = useCallback(
    (trackId: string) => {
      if (trackId === selectedTrackId) return;
      const nextIdx = F1_TRACKS.findIndex((t) => t.id === trackId);
      const curIdx = F1_TRACKS.findIndex((t) => t.id === selectedTrackId);
      setSlideDir(nextIdx >= curIdx ? 1 : -1);
      raceAudio.unlock().then(() => raceAudio.playTelemetryClick());
      progressRef.current = 0;
      distanceCoveredRef.current = 0;
      completedLapsRef.current = 0;
      realLapSecRef.current = 0;
      peakLapSpeedRef.current = 0;
      simKmhRef.current = engineOnRef.current ? 72 : 0;
      setLapMeters(0);
      setLapClock('0.00s');
      setLapCount(1);
      setActiveSector(1);
      setCelebration(null);
      setSelectedTrackId(trackId);
    },
    [selectedTrackId]
  );

  /* Stop the Silverstone Track Car immediately when scrolling out of #play */
  useEffect(() => {
    const section = loopRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      ([entry]) => {
        const activeNow = entry.isIntersecting;
        playSectionVisibleRef.current = activeNow;
        if (!activeNow) {
          engineOnRef.current = false;
          drsOpenRef.current = false;
          targetDirRef.current = 0;
          velocityPxRef.current = 0;
          simKmhRef.current = 0;
          setEngineOn(false);
          setDrsOpen(false);
          setSteerState('idle');
          setLiveKmh(0);
          setSpeedStep(4);
          raceAudio.updateEngineTelemetry(false, 0, 4, false);
        }
      },
      { rootMargin: '0px', threshold: 0.08 }
    );

    io.observe(section);
    return () => {
      io.disconnect();
      raceAudio.updateEngineTelemetry(false, 0, 4, false);
    };
  }, [loopRef]);

  /* Realistic Curvature + Speed-Step + Real Wall-Clock Seconds Physics Loop */
  useEffect(() => {
    if (!engineOn && Math.abs(velocityPxRef.current) < 1) {
      setLiveKmh(0);
      raceAudio.updateEngineTelemetry(false, 0, speedStepRef.current, drsOpenRef.current);
      return;
    }

    let raf = 0;
    let lastTime = performance.now();
    let hudTicker = 0;

    const tick = (now: number) => {
      if (!playSectionVisibleRef.current) {
        velocityPxRef.current = 0;
        simKmhRef.current = 0;
        setLiveKmh(0);
        raceAudio.updateEngineTelemetry(false, 0, 4, false);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const len = totalLenRef.current || 1820;
      const wrapped = ((progressRef.current % len) + len) % len;
      const sampleIdx = Math.floor((wrapped / len) * CURVATURE_SAMPLES) % CURVATURE_SAMPLES;
      const cornerFactor = curvatureRef.current[sampleIdx] ?? 1.0;

      const stepIdx = Math.max(0, Math.min(9, speedStepRef.current - 1));
      const baseTargetKmh = STEP_TARGETS_KMH[stepIdx];
      const maxReverseKmh = 128;

      let targetKmh = 0;
      if (engineOnRef.current) {
        if (targetDirRef.current > 0) {
          targetKmh = baseTargetKmh * (drsOpenRef.current ? Math.max(cornerFactor, 0.78) : cornerFactor);
        } else if (targetDirRef.current < 0) {
          targetKmh = -maxReverseKmh * 0.75;
        } else {
          targetKmh = 0;
        }
      }

      /* Snappy throttle response so pressing DRS visibly punches speed forward right away */
      const diffKmh = targetKmh - simKmhRef.current;
      const accelKmhRate =
        diffKmh > 0
          ? 360
          : targetKmh === 0
            ? 140
            : 320;
      simKmhRef.current +=
        Math.sign(diffKmh) * Math.min(Math.abs(diffKmh), accelKmhRate * dt);

      /* First-principles physics integration: Δd(m) = v(m/s) * dt -> Δpx = Δd(m) * (trackLenPx / trackScaleMeters) */
      const trackMeters = trackScaleMetersRef.current || 589.1;
      const speedMps = simKmhRef.current / 3.6;
      const deltaMeters = speedMps * dt;
      const pxPerMeter = len / trackMeters;
      const deltaDist = deltaMeters * pxPerMeter;
      velocityPxRef.current = speedMps * pxPerMeter;

      if (Math.abs(deltaDist) > 0.05) {
        progressRef.current += deltaDist;

        if (deltaDist > 0) {
          distanceCoveredRef.current += deltaDist;
          /* Real wall-clock active driving seconds (100% matches real physical T = D / v_avg) */
          realLapSecRef.current += dt;
        }
        updateCarPose(progressRef.current);
      }

      hudTicker += dt;
      if (hudTicker >= 0.05) {
        hudTicker = 0;
        const kmh = Math.round(Math.abs(simKmhRef.current));
        setLiveKmh(kmh);
        raceAudio.updateEngineTelemetry(
          engineOnRef.current || kmh > 3,
          kmh,
          speedStepRef.current,
          drsOpenRef.current
        );
        if (kmh > peakLapSpeedRef.current) {
          peakLapSpeedRef.current = kmh;
        }

        const lapPxProgress = distanceCoveredRef.current % len;
        setLapMeters(Math.round((lapPxProgress / len) * trackMeters));
        const formattedClock = formatRealSeconds(realLapSecRef.current);
        setLapClock(formattedClock);

        const nextRatio = wrapped / len;
        setActiveSector(nextRatio < 0.34 ? 1 : nextRatio < 0.67 ? 2 : 3);

        const finishedCount = Math.floor(distanceCoveredRef.current / len);
        if (finishedCount > completedLapsRef.current) {
          completedLapsRef.current = finishedCount;
          const lapFormatted = formatRealSeconds(realLapSecRef.current);
          realLapSecRef.current = 0;
          raceAudio.playLapCelebration();
          setCelebration({
            id: now,
            lapNumber: finishedCount,
            lapTimeFormatted: lapFormatted,
            topSpeedKmh: Math.max(peakLapSpeedRef.current, kmh, 180),
          });
          peakLapSpeedRef.current = kmh;
        }
        setLapCount(finishedCount + 1);
      }

      const keepRunning =
        engineOnRef.current || Math.abs(simKmhRef.current) > 0.8;
      if (keepRunning) {
        raf = requestAnimationFrame(tick);
      } else {
        velocityPxRef.current = 0;
        simKmhRef.current = 0;
        setLiveKmh(0);
        raceAudio.updateEngineTelemetry(false, 0, speedStepRef.current, drsOpenRef.current);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engineOn, steerState, drsOpen, speedStep, updateCarPose]);

  const handleToggleEngine = useCallback(() => {
    setEngineOn((prev) => {
      const next = !prev;
      if (next) {
        /* Always start cleanly at G4 (Step 4) */
        speedStepRef.current = 4;
        setSpeedStep(4);
        setDrsOpen(false);
        targetDirRef.current = 1;
        setSteerState('forward');
        raceAudio.unlock().then(() => raceAudio.playEngineIgnition());
      } else {
        targetDirRef.current = 0;
        setDrsOpen(false);
        setSteerState('idle');
        setSpeedStep(4);
        raceAudio.playTelemetryClick();
        raceAudio.updateEngineTelemetry(false, 0, 4, false);
      }
      return next;
    });
  }, []);

  const handleDirectionPointerDown = (dir: 'forward' | 'reverse') => {
    holdStartRef.current = performance.now();
    holdActiveRef.current = true;
    const wasOff = !engineOnRef.current;
    raceAudio.unlock().then(() => {
      if (wasOff) raceAudio.playEngineIgnition();
      else raceAudio.playGearShift(dir === 'forward' ? 'up' : 'down', speedStepRef.current);
    });
    setEngineOn((wasOn) => {
      if (!wasOn) {
        speedStepRef.current = 4;
        setSpeedStep(4);
      }
      return true;
    });
    if (dir === 'reverse') setDrsOpen(false);
    targetDirRef.current = dir === 'forward' ? 1 : -1;
    setSteerState(dir);
  };

  const handleDirectionPointerUp = (dir: 'forward' | 'reverse') => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    const heldMs = performance.now() - holdStartRef.current;
    if (heldMs >= 220) {
      targetDirRef.current = 0;
      setSteerState('idle');
    } else if (steerState === dir && Math.abs(simKmhRef.current) > 25) {
      targetDirRef.current = dir === 'forward' ? 1 : -1;
    }
  };

  const selectSpeedStep = useCallback((nextStep: number) => {
    const prevStep = speedStepRef.current;
    const clamped = Math.max(1, Math.min(10, nextStep));
    speedStepRef.current = clamped;
    setSpeedStep(clamped);
    setDrsOpen(clamped >= 5);
    setEngineOn(true);
    if (targetDirRef.current <= 0) {
      targetDirRef.current = 1;
      setSteerState('forward');
    }
    raceAudio.unlock().then(() => {
      raceAudio.playGearShift(clamped >= prevStep ? 'up' : 'down', clamped);
    });
  }, []);

  const handleStepSpeed = useCallback(
    (delta: -1 | 1) => {
      selectSpeedStep(speedStepRef.current + delta);
    },
    [selectSpeedStep]
  );

  /* Pressing DRS starts at G4 if off, or steps up +1 each press (G4 -> G5 -> ... -> G10) */
  const handleToggleDrs = useCallback(() => {
    if (!engineOnRef.current) {
      speedStepRef.current = 4;
      setSpeedStep(4);
      setEngineOn(true);
      setDrsOpen(true);
      raceAudio.unlock().then(() => {
        raceAudio.playEngineIgnition();
        raceAudio.playDrsToggle(true);
      });
    } else {
      const nextStep = Math.min(10, speedStepRef.current + 1);
      speedStepRef.current = nextStep;
      setSpeedStep(nextStep);
      setDrsOpen(true);
      raceAudio.unlock().then(() => {
        raceAudio.playDrsToggle(true);
        raceAudio.playGearShift('up', nextStep);
      });
    }
    targetDirRef.current = 1;
    setSteerState('forward');
  }, []);

  /* Keyboard shortcuts while section is visible */
  useEffect(() => {
    if (!inView) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        e.preventDefault();
        const wasOff = !engineOnRef.current;
        setEngineOn(true);
        targetDirRef.current = 1;
        setSteerState('forward');
        raceAudio.unlock().then(() => {
          if (wasOff) raceAudio.playEngineIgnition();
        });
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        const wasOff = !engineOnRef.current;
        setEngineOn(true);
        setDrsOpen(false);
        targetDirRef.current = -1;
        setSteerState('reverse');
        raceAudio.unlock().then(() => {
          if (wasOff) raceAudio.playEngineIgnition();
          else raceAudio.playGearShift('down', speedStepRef.current);
        });
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleToggleDrs();
      } else if (e.key === '+' || e.key === '=' || e.key === ']') {
        e.preventDefault();
        handleStepSpeed(1);
      } else if (e.key === '-' || e.key === '_' || e.key === '[') {
        e.preventDefault();
        handleStepSpeed(-1);
      } else if (e.key >= '1' && e.key <= '9') {
        selectSpeedStep(Number(e.key));
      } else if (e.key === '0') {
        selectSpeedStep(10);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inView, handleToggleDrs, handleStepSpeed, selectSpeedStep]);

  const targetStepKmh = STEP_TARGETS_KMH[Math.max(0, Math.min(9, speedStep - 1))];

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

        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-9 sm:gap-[16px] sm:px-10 sm:py-14 lg:pl-[129px] lg:pr-[65px] lg:pt-[66px] lg:pb-[100px]">
          {/* Telemetry Header */}
          <div
            className="flex w-full flex-col items-start gap-2.5 sm:gap-[16px]"
            data-node-id="59:59"
          >
            <TelemetryReveal yOffset={10}>
              <p
                className="font-mono text-[12px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
                data-node-id="59:60"
              >
                PLay the Game · {selectedTrack.gpTitle}
              </p>
            </TelemetryReveal>

            <div
              className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:justify-start sm:gap-[24px]"
              data-node-id="59:61"
            >
              <TelemetryText
                text="Track telemetry"
                className="font-syne text-[30px] font-bold leading-[1.12] text-[#f4efe6] sm:text-[40px] lg:text-[43px] lg:leading-[49px]"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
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
                  className="font-mono text-[10.5px] font-normal leading-[14px] whitespace-nowrap text-[#fff5ee] tabular-nums sm:text-[11px]"
                  data-node-id="59:65"
                >
                  {engineOn
                    ? `${liveKmh} KM/H (${(liveKmh / 3.6).toFixed(1)} M/S) · ${lapClock}`
                    : `${selectedTrack.badgeLabel} · ${selectedTrack.scaleMeters}M (1:10)`}
                </p>
              </motion.div>
            </div>

            <TelemetryReveal delay={0.12} yOffset={8}>
              <p
                className="font-mono text-[10.5px] font-normal leading-[15px] text-[#beb6a8] sm:text-[12px] sm:leading-[16px]"
                data-node-id="59:66"
              >
                {engineOn
                  ? `TRACK MATRIX // SECTOR 0${activeSector} ACTIVE · LAP 0${lapCount} · GEAR ${speedStep}/10 · ${
                      drsOpen ? 'DRS FLAP OPEN' : 'STANDARD AERO'
                    }`
                  : `TRACK MATRIX // 3 APEX NODES · ${selectedTrack.turningDensity} · TELEMETRY: ACTIVE`}
              </p>
            </TelemetryReveal>
          </div>

          {/* Circuit Map + Drive Controls */}
          <div
            className="mt-1 flex w-full flex-col items-center gap-4 sm:mt-2 sm:gap-[28px] lg:flex-row lg:items-center"
            data-node-id="59:67"
          >
            {/* Interactive Clickable Circuit Map + Bottom Circuit Slider */}
            <TelemetryReveal delay={0.1} className="flex w-full flex-1 flex-col gap-3">
              <div
                role="button"
                tabIndex={0}
                aria-label={`Interactive ${selectedTrack.name} GP Circuit Map — click to start or toggle DRS`}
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
                <AnimatePresence mode="wait" custom={slideDir}>
                  <motion.svg
                    key={selectedTrack.id}
                    custom={slideDir}
                    viewBox="0 0 842 448"
                    initial={
                      shouldReduce
                        ? { opacity: 0 }
                        : { opacity: 0, x: slideDir * 28, scale: 0.96 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      shouldReduce
                        ? { opacity: 0 }
                        : { opacity: 0, x: -slideDir * 28, scale: 0.96 }
                    }
                    transition={{ duration: 0.28, ease: TELEMETRY_EASE }}
                    className="pointer-events-none absolute inset-0 size-full overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        ref={trailGradRef}
                        id="carTrailGrad"
                        gradientUnits="userSpaceOnUse"
                        x1="150"
                        y1="132"
                        x2="198.51"
                        y2="132.84"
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

                    {/* Optional Apex Guides & Timing Sector Rays */}
                    {selectedTrack.guideArcsPath && (
                      <path
                        d={selectedTrack.guideArcsPath}
                        fill="none"
                        stroke="#92302D"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.73"
                      />
                    )}
                    {selectedTrack.guideRaysPath && (
                      <path
                        d={selectedTrack.guideRaysPath}
                        fill="none"
                        stroke="#777071"
                        strokeWidth="1"
                        opacity="0.35"
                      />
                    )}

                    {/* Optional Pit Lane & Timing Ruler Ticks */}
                    {selectedTrack.pitPath && (
                      <path
                        d={selectedTrack.pitPath}
                        fill="none"
                        stroke="#A6312C"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                    {selectedTrack.pitTicksPath && (
                      <path
                        d={selectedTrack.pitTicksPath}
                        fill="none"
                        stroke="#92322F"
                        strokeWidth="0.95"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Dual-layer Crimson Track Glow (animated draw-in on track switch) */}
                    <motion.path
                      d={selectedTrack.path}
                      fill="none"
                      stroke="#D5201E"
                      strokeWidth="26"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={shouldReduce ? undefined : { pathLength: 0.12, opacity: 0.04 }}
                      animate={{ pathLength: 1, opacity: 0.16 }}
                      transition={{ duration: 0.55, ease: TELEMETRY_EASE }}
                    />
                    <motion.path
                      d={selectedTrack.path}
                      fill="none"
                      stroke="#D5201E"
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={shouldReduce ? undefined : { pathLength: 0.12, opacity: 0.08 }}
                      animate={{ pathLength: 1, opacity: 0.28 }}
                      transition={{ duration: 0.55, ease: TELEMETRY_EASE }}
                    />

                    {/* Circuit Outer Crimson Rail + Dark Asphalt + Center Dashed Racing Line */}
                    <motion.path
                      d={selectedTrack.path}
                      fill="none"
                      stroke="#A32624"
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={shouldReduce ? undefined : { pathLength: 0.15 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, ease: TELEMETRY_EASE }}
                    />
                    <motion.path
                      d={selectedTrack.path}
                      fill="none"
                      stroke="#231011"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={shouldReduce ? undefined : { pathLength: 0.15 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, ease: TELEMETRY_EASE }}
                    />
                    <path
                      ref={onTrackPathMount}
                      d={selectedTrack.path}
                      fill="none"
                      stroke="#E4433A"
                      strokeWidth="1.35"
                      strokeDasharray="4.5 5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Dynamic Start/Finish Line Marker */}
                    <line
                      x1={startLine.x1}
                      y1={startLine.y1}
                      x2={startLine.x2}
                      y2={startLine.y2}
                      stroke="#F4EFE6"
                      strokeWidth="2.4"
                      strokeDasharray="2.5 2.5"
                      opacity="0.88"
                    />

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
                            opacity={isCurrent ? 1 : 0.7}
                          />
                        </g>
                      );
                    })}

                    {/* Dynamic Dual-Pass Vector Velocity Trail */}
                    <path
                      ref={trailGlowRef}
                      d="M 165 125 L 198.51 132.84"
                      fill="none"
                      stroke={drsOpen ? '#ff595e' : '#c8102e'}
                      strokeOpacity={drsOpen ? 0.24 : 0.18}
                      strokeWidth={drsOpen ? 28 : 23}
                      strokeLinecap="round"
                    />
                    <path
                      ref={trailPathRef}
                      d="M 165 125 L 198.51 132.84"
                      fill="none"
                      stroke="url(#carTrailGrad)"
                      strokeWidth={drsOpen ? 15 : 12}
                      strokeLinecap="round"
                    />

                    {/* Animated Car 01 SVG Sprite */}
                    <g ref={carGroupRef} transform="translate(198.51, 132.84)">
                      {drsOpen && (
                        <rect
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
                  </motion.svg>
                </AnimatePresence>

                {/* CAR 01 Live Circuit Annotation */}
                <div
                  className="pointer-events-none absolute left-[64%] top-[64%] sm:left-[73%] sm:top-[66%]"
                  data-node-id="59:97"
                >
                  <p
                    className="font-mono text-[8.5px] font-normal leading-[12px] whitespace-nowrap text-[#beb6a8] sm:text-[10px] sm:leading-[13px]"
                    data-node-id="59:98"
                  >
                    {engineOn ? `CAR 01 · ${liveKmh} KM/H` : selectedTrack.badgeLabel}
                  </p>
                </div>
              </div>

              {/* Bottom Circuit Slider Dock */}
              <div className="w-full max-w-[842px] rounded-[10px] border border-[#342225] bg-[#121216]/95 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:px-4 sm:py-3">
                <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px]">
                  <div className="flex items-center gap-2 text-[#beb6a8]">
                    <span className="font-bold tracking-[0.06em] text-[#f45b56]">
                      CIRCUIT SLIDER
                    </span>
                    <span className="text-[#5e5652]">//</span>
                    <span className="tabular-nums text-[#f4efe6]">
                      {String(selectedIndex + 1).padStart(2, '0')} / {F1_TRACKS.length}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedTrack.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="flex items-center gap-2 truncate"
                    >
                      <span className="font-bold tracking-[0.06em] text-[#ff5d58]">
                        {selectedTrack.countryCode}
                      </span>
                      <span className="truncate font-semibold text-[#f4efe6]">
                        {selectedTrack.name.toUpperCase()}
                      </span>
                      <span className="hidden text-[#7c746c] sm:inline">
                        · {selectedTrack.turningDensity}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    aria-label="Previous circuit"
                    onClick={() => {
                      const prevIdx =
                        (selectedIndex - 1 + F1_TRACKS.length) % F1_TRACKS.length;
                      handleSelectTrack(F1_TRACKS[prevIdx].id);
                    }}
                    className="telemetry-btn flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#3b3436] bg-[#1a1a20] font-mono text-[14px] text-[#f4efe6] hover:border-[#e23e38] hover:text-[#ff5d58]"
                  >
                    ‹
                  </button>

                  <div className="relative flex flex-1 flex-col gap-1.5">
                    <div className="relative flex h-[18px] items-center">
                      {/* Track groove */}
                      <div className="h-[4px] w-full overflow-hidden rounded-full bg-[#24161a]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#a32624] via-[#e23e38] to-[#ff5d58] transition-all duration-200"
                          style={{
                            width: `${(selectedIndex / (F1_TRACKS.length - 1)) * 100}%`,
                          }}
                        />
                      </div>
                      {/* Range input */}
                      <input
                        type="range"
                        min={0}
                        max={F1_TRACKS.length - 1}
                        step={1}
                        value={selectedIndex}
                        aria-label="Slide to select Formula 1 circuit"
                        onChange={(e) => {
                          const idx = Number(e.target.value);
                          const target = F1_TRACKS[idx];
                          if (target) handleSelectTrack(target.id);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent accent-[#e23e38] [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#f4efe6] [&::-moz-range-thumb]:bg-[#e23e38] [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#f4efe6] [&::-webkit-slider-thumb]:bg-[#e23e38] [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(226,62,56,0.75)]"
                      />
                    </div>

                    {/* 10 Step Tick Nodes */}
                    <div className="flex items-center justify-between px-[5px]">
                      {F1_TRACKS.map((track, idx) => {
                        const active = idx === selectedIndex;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            title={`${track.name} (${track.countryCode})`}
                            aria-label={`Select ${track.name}`}
                            onClick={() => handleSelectTrack(track.id)}
                            className={`h-[4px] cursor-pointer rounded-full transition-all duration-200 ${
                              active
                                ? 'w-3.5 bg-[#ff5d58] shadow-[0_0_6px_rgba(255,93,88,0.8)]'
                                : 'w-1.5 bg-[#3b2c30] hover:bg-[#8c4143]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Next circuit"
                    onClick={() => {
                      const nextIdx = (selectedIndex + 1) % F1_TRACKS.length;
                      handleSelectTrack(F1_TRACKS[nextIdx].id);
                    }}
                    className="telemetry-btn flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#3b3436] bg-[#1a1a20] font-mono text-[14px] text-[#f4efe6] hover:border-[#e23e38] hover:text-[#ff5d58]"
                  >
                    ›
                  </button>
                </div>
              </div>
            </TelemetryReveal>

            {/* Drive Controls Panel (Compact 2-row dock on mobile, full card on desktop) */}
            <TelemetryReveal delay={0.18} className="w-full max-w-[390px] shrink-0 lg:max-w-[376px]">
              <div
                className="flex w-full flex-col gap-3 rounded-[10px] border-[1.5px] border-[#d03c36] bg-[#121216] p-3.5 drop-shadow-[0_0_13.5px_rgba(220,45,39,0.25)] sm:gap-[14px] sm:p-[24px]"
                data-node-id="59:100"
              >
                {/* Header */}
                <div className="flex items-center justify-between" data-node-id="59:101">
                  <p
                    className="font-mono text-[12px] font-normal leading-[16px] text-[#f45b56] sm:text-[13px]"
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
                      {engineOn ? `LIVE · ${lapClock}` : 'ENGINE READY'}
                    </p>
                  </div>
                </div>

                {/* Top Grid on Mobile: Ignition + Steer side by side cleanly */}
                <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-1 lg:gap-[14px]">
                  {/* Start Car */}
                  <div className="flex flex-col gap-1.5 sm:gap-[9px]" data-node-id="59:106">
                    <p
                      className="font-mono text-[10.5px] font-normal leading-[14px] text-[#f4efe6] sm:text-[12px] sm:leading-[16px]"
                      data-node-id="59:107"
                    >
                      START CAR
                    </p>
                    <motion.button
                      type="button"
                      onClick={handleToggleEngine}
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={engineOn}
                      className={`telemetry-btn flex h-[42px] w-full cursor-pointer items-center gap-[8px] rounded-[7px] border-[1.2px] px-2.5 text-left drop-shadow-[0_0_5.5px_rgba(215,43,37,0.3)] sm:h-[45px] sm:w-fit sm:gap-[10px] sm:px-[12px] ${
                        engineOn
                          ? 'border-[#53d68c] bg-gradient-to-r from-[#17392d] to-[#11261e]'
                          : 'border-[#e23e38] bg-gradient-to-r from-[#491817] to-[#2e1316] hover:from-[#5d1d1c]'
                      }`}
                      data-node-id="59:109"
                    >
                      <img
                        alt=""
                        decoding="async"
                        className="size-[18px] shrink-0 sm:size-[20px]"
                        src="/assets/icon-power.svg"
                      />
                      <div className="min-w-0 flex-1 font-mono">
                        <p className="truncate text-[11px] leading-[14px] text-[#f4efe6] sm:text-[12px] sm:leading-[15px]">
                          {engineOn ? 'STOP CAR' : 'START CAR'}
                        </p>
                        <p className="truncate text-[9px] leading-[11px] text-[#beb6a8] sm:text-[10px] sm:leading-[12px]">
                          {engineOn ? 'ENGINE RUNNING' : 'IGNITION'}
                        </p>
                      </div>
                    </motion.button>
                  </div>

                  {/* Move / Steer */}
                  <div className="flex flex-col gap-1.5 sm:gap-[10px]" data-node-id="59:118">
                    <p
                      className="font-mono text-[10.5px] font-normal leading-[14px] text-[#f4efe6] sm:text-[12px] sm:leading-[16px]"
                      data-node-id="59:119"
                    >
                      MOVE / STEER
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-[14px]" data-node-id="59:120">
                      <button
                        type="button"
                        onPointerDown={() => handleDirectionPointerDown('reverse')}
                        onPointerUp={() => handleDirectionPointerUp('reverse')}
                        onPointerLeave={() => {
                          if (holdActiveRef.current) handleDirectionPointerUp('reverse');
                        }}
                        className={`telemetry-btn flex h-[42px] cursor-pointer items-center justify-center rounded-[6px] border px-2 font-mono text-[9.5px] leading-[11px] transition-colors sm:h-[40px] sm:px-[10px] ${
                          steerState === 'reverse'
                            ? 'border-[#e23e38] bg-[#3b181b] text-[#f4efe6]'
                            : 'border-[#3b3436] bg-[#1a1a20] text-[#beb6a8] hover:border-[#d03c36] hover:text-[#f4efe6]'
                        }`}
                        data-node-id="59:128"
                      >
                        REV
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => handleDirectionPointerDown('forward')}
                        onPointerUp={() => handleDirectionPointerUp('forward')}
                        onPointerLeave={() => {
                          if (holdActiveRef.current) handleDirectionPointerUp('forward');
                        }}
                        className={`telemetry-btn flex h-[42px] cursor-pointer items-center justify-center rounded-[6px] border px-2 font-mono text-[9.5px] leading-[11px] transition-colors sm:h-[40px] sm:px-[11px] ${
                          steerState === 'forward'
                            ? 'border-[#e23e38] bg-[#3b181b] text-[#f4efe6]'
                            : 'border-[#3b3436] bg-[#1a1a20] text-[#beb6a8] hover:border-[#d03c36] hover:text-[#f4efe6]'
                        }`}
                        data-node-id="59:121"
                      >
                        DRIVE
                      </button>
                    </div>
                  </div>
                </div>

                <div className="h-px w-full bg-[#34292c]" data-node-id="59:134" />

                {/* Granular 10-Step Speed Control + DRS Boost */}
                <div className="flex flex-col gap-2 sm:gap-[10px]" data-node-id="59:135">
                  <div className="flex items-center justify-between">
                    <p
                      className="font-mono text-[10.5px] font-normal leading-[14px] text-[#f4efe6] sm:text-[12px] sm:leading-[16px]"
                      data-node-id="59:136"
                    >
                      SPEED STEPS (1–10)
                    </p>
                    <span className="font-mono text-[10px] tabular-nums text-[#ff666b]">
                      STEP {speedStep}/10 · {targetStepKmh} KM/H
                    </span>
                  </div>

                  {/* Stepper Controls (- / +) beside DRS Button */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-[6px] border border-[#3b3436] bg-[#1a1a20] p-1">
                      <button
                        type="button"
                        onClick={() => handleStepSpeed(-1)}
                        disabled={speedStep <= 1}
                        aria-label="Decrease speed step"
                        className="telemetry-btn flex size-[34px] cursor-pointer items-center justify-center rounded-[4px] border border-[#343139] bg-[#121216] font-mono text-[15px] font-bold text-[#f4efe6] hover:border-[#e23e38] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="min-w-[44px] text-center font-mono text-[11px] font-bold tabular-nums text-[#f4efe6]">
                        G{speedStep}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStepSpeed(1)}
                        disabled={speedStep >= 10}
                        aria-label="Increase speed step"
                        className="telemetry-btn flex size-[34px] cursor-pointer items-center justify-center rounded-[4px] border border-[#343139] bg-[#121216] font-mono text-[15px] font-bold text-[#f4efe6] hover:border-[#53d68c] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <motion.button
                      type="button"
                      onClick={handleToggleDrs}
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={drsOpen}
                      className={`telemetry-btn flex h-[44px] flex-1 cursor-pointer items-center justify-center gap-[8px] rounded-[5px] border-[1.2px] px-3 text-left transition-[border-color,background-color,box-shadow] duration-200 ${
                        drsOpen
                          ? 'border-[#53d68c] bg-gradient-to-r from-[#17392d] to-[#0f261e] shadow-[0_0_14px_rgba(83,214,140,0.4)]'
                          : 'border-[#e23e38] bg-gradient-to-r from-[#491817] to-[#2e1316] drop-shadow-[0_0_5.5px_rgba(215,43,37,0.3)] hover:from-[#5d1d1c]'
                      }`}
                      data-node-id="59:137"
                    >
                      <img
                        alt=""
                        decoding="async"
                        className="size-[18px] shrink-0"
                        src="/assets/icon-boost-chevrons.svg"
                      />
                  <div className="font-mono">
                        <p className="text-[11.5px] font-bold leading-[14px] text-[#f4efe6]">
                          {speedStep >= 10
                            ? 'DRS · MAX'
                            : drsOpen
                              ? `DRS · STEP +`
                              : 'DRS'}
                        </p>
                        <p className="text-[9.5px] leading-[11px] text-[#beb6a8]">
                          {speedStep >= 10
                            ? '360 KM/H (100 M/S)'
                            : `TAP BOOST G${speedStep}->G${speedStep + 1}`}
                        </p>
                      </div>
                    </motion.button>
                  </div>

                  {/* Real-Time Lap Distance Progress Bar */}
                  <div className="flex flex-col gap-1 pt-0.5">
                    <div className="flex items-center justify-between font-mono text-[9.5px] tabular-nums text-[#beb6a8]">
                      <span>LAP DISTANCE PROGRESS</span>
                      <span className="text-[#f4efe6]">
                        {lapMeters}m / {Math.round(selectedTrack.scaleMeters)}m
                      </span>
                    </div>
                    <div className="h-[4px] w-full overflow-hidden rounded-full bg-[#24161a]">
                      <div
                        className="h-full w-full origin-left bg-gradient-to-r from-[#c8102e] via-[#ff474c] to-[#53d68c]"
                        style={{
                          transform: `scaleX(${Math.min(1, lapMeters / selectedTrack.scaleMeters)})`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Interactive Clickable 10-Step Speed LED Meter */}
                  <div className="flex items-center gap-[8px] pt-0.5" data-node-id="59:145">
                    <div
                      className="flex h-[18px] flex-1 items-center justify-between gap-[2px] rounded-[5px] border border-[#73302d] bg-[#200e11] px-[4px]"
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
                        const stepNum = idx + 1;
                        const lit = stepNum <= speedStep;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => selectSpeedStep(stepNum)}
                            aria-label={`Set speed step ${stepNum}`}
                            className="h-[8px] flex-1 cursor-pointer rounded-[1.5px] transition-colors duration-150"
                            style={{
                              backgroundColor: lit ? activeColor : '#351819',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <p className="hidden font-mono text-[9px] text-[#beb6a8]/75 sm:block">
                    KEYS: [W/↑] DRIVE · [S/↓] REV · [+/-] SPEED STEP · [D] DRS
                  </p>
                </div>
              </div>
            </TelemetryReveal>
          </div>
        </div>
      </section>
    </>
  );
}
