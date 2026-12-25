import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { DRAMATIC_EASE, TELEMETRY_EASE } from './MotionPrimitives';

type IntroPhase = 'lights' | 'name' | 'monogram' | 'slit' | 'garage' | 'done';

interface GarageIntroOverlayProps {
  onGarageEnter: () => void;
  onComplete: () => void;
}

export function GarageIntroOverlay({
  onGarageEnter,
  onComplete,
}: GarageIntroOverlayProps) {
  const shouldReduce = useReducedMotion();
  const [litCount, setLitCount] = useState(0);
  const [lightsOut, setLightsOut] = useState(false);
  const [phase, setPhase] = useState<IntroPhase>(shouldReduce ? 'done' : 'lights');

  useEffect(() => {
    if (shouldReduce) {
      onGarageEnter();
      onComplete();
      return;
    }

    /* Pre-decode WebP assets during race lights so reveals and scrolling have 0ms decode hitch */
    const preloadAssets = [
      '/assets/hero-f1-car.webp',
      '/assets/f1-logo.webp',
      '/assets/kunal-portrait.webp',
      '/assets/f1-chassis-blueprint.webp',
      '/assets/trophy-deck-sprite.webp',
      '/assets/footer-f1-track.webp',
    ];
    for (const src of preloadAssets) {
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = src;
      if (typeof preload.decode === 'function') {
        preload.decode().catch(() => {});
      }
    }

    const timers: number[] = [];

    /* 0.00s - 1.85s: 5 Red Race Lights Ignition */
    timers.push(window.setTimeout(() => setLitCount(1), 160));
    timers.push(window.setTimeout(() => setLitCount(2), 480));
    timers.push(window.setTimeout(() => setLitCount(3), 800));
    timers.push(window.setTimeout(() => setLitCount(4), 1120));
    timers.push(window.setTimeout(() => setLitCount(5), 1440));

    /* 1.82s: LIGHTS OUT -> Kinetic Name Reveal */
    timers.push(
      window.setTimeout(() => {
        setLightsOut(true);
        setPhase('name');
      }, 1820)
    );

    /* 2.48s: Collapse Name -> KR17 Monogram */
    timers.push(window.setTimeout(() => setPhase('monogram'), 2480));

    /* 2.86s: Horizontal Light Slit Slices Across Screen */
    timers.push(window.setTimeout(() => setPhase('slit'), 2860));

    /* 3.16s: Garage Door Opens Smoothly + Hero Content Enters Simultaneously (ZERO dead gap!) */
    timers.push(
      window.setTimeout(() => {
        setPhase('garage');
        onGarageEnter();
      }, 3160)
    );

    /* 3.85s: Overlay unmounts cleanly */
    timers.push(
      window.setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 3850)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [shouldReduce, onGarageEnter, onComplete]);

  const handleSkip = () => {
    setPhase('done');
    onGarageEnter();
    onComplete();
  };

  if (phase === 'done') return null;

  return (
    <motion.div
      key="garage-intro-overlay"
      initial={{ opacity: 1 }}
      animate={phase === 'garage' ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.62, ease: DRAMATIC_EASE }}
      className={`fixed inset-0 z-[90] flex items-center justify-center overflow-hidden ${
        phase === 'garage' ? 'pointer-events-none' : ''
      }`}
      aria-label="F1 Garage Entrance Intro"
    >
      {/* Solid Backdrop split into smooth top/bottom opening wings on 'slit' & 'garage' (GPU clipPath/scaleY only, zero blur!) */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={
          phase === 'slit'
            ? { scaleY: 0.985 }
            : phase === 'garage'
              ? { scaleY: 0 }
              : { scaleY: 1 }
        }
        transition={{ duration: phase === 'garage' ? 0.62 : 0.3, ease: DRAMATIC_EASE }}
        className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[#09090b] will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        initial={{ scaleY: 1 }}
        animate={
          phase === 'slit'
            ? { scaleY: 0.985 }
            : phase === 'garage'
              ? { scaleY: 0 }
              : { scaleY: 1 }
        }
        transition={{ duration: phase === 'garage' ? 0.62 : 0.3, ease: DRAMATIC_EASE }}
        className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-[#09090b] will-change-transform"
      />

      {/* Razor-thin Horizontal Light Slit Beam (pure transform scaleX + opacity, zero main-thread paint!) */}
      {(phase === 'slit' || phase === 'garage') && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0.95 }}
          animate={
            phase === 'slit'
              ? { scaleX: 1, opacity: 1 }
              : { scaleX: 1.05, opacity: 0 }
          }
          transition={{ duration: 0.34, ease: DRAMATIC_EASE }}
          className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#f4efe6] to-transparent will-change-transform"
        />
      )}

      {/* Corner Telemetry Micro-Labels */}
      <motion.span
        animate={{ opacity: phase === 'garage' ? 0 : 0.6 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute left-6 top-6 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#beb6a8] sm:left-10 sm:top-8"
      >
        CAR NO. 17 // TELEMETRY
      </motion.span>
      <motion.span
        animate={{ opacity: phase === 'garage' ? 0 : 0.6 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute right-6 top-6 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#beb6a8] sm:right-10 sm:top-8"
      >
        IIIT NAGPUR · GRID P1
      </motion.span>
      <motion.span
        animate={{ opacity: phase === 'garage' ? 0 : 0.6 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute bottom-6 left-6 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[#beb6a8] sm:bottom-8 sm:left-10"
      >
        {phase === 'lights'
          ? `IGNITION SEQUENCE // ${litCount}/5`
          : 'GARAGE ACCESS GRANTED'}
      </motion.span>

      {/* Phase 1: F1 5-Red Starting Lights Gantry */}
      {phase === 'lights' && (
        <motion.div
          key="race-lights"
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.24, ease: TELEMETRY_EASE }}
          className="relative z-10 flex flex-col items-center gap-6 px-4"
        >
          <div className="flex items-center gap-3 rounded-[16px] border border-[#f2ede51a] bg-[#121216] px-5 py-4 sm:gap-5 sm:px-8 sm:py-5">
            {[1, 2, 3, 4, 5].map((num) => {
              const isLit = !lightsOut && litCount >= num;
              return (
                <div
                  key={num}
                  className="flex flex-col items-center gap-2 rounded-[10px] border border-[#2c2a31] bg-[#09090b] px-2.5 py-2.5 sm:px-3.5 sm:py-3"
                >
                  <span
                    className={`size-3 rounded-full transition-[background-color,box-shadow] duration-120 sm:size-3.5 ${
                      isLit
                        ? 'bg-[#ff474c] shadow-[0_0_12px_#ff474c]'
                        : 'bg-[#2a1519]'
                    }`}
                  />
                  <span
                    className={`size-7 rounded-full border transition-[background-color,border-color,box-shadow] duration-120 sm:size-10 ${
                      isLit
                        ? 'border-[#ff8a8e] bg-gradient-to-b from-[#ff595e] to-[#c8102e] shadow-[0_0_24px_rgba(255,71,76,0.9)]'
                        : 'border-[#2c2225] bg-[#171214]'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#beb6a8]">
            {litCount < 5 ? 'HOLD CLUTCH · RPM BUILDING' : 'ALL LIGHTS ARMED'}
          </p>
        </motion.div>
      )}

      {/* Phase 2 & 3: Zero-Blur Pure GPU Kinetic Name ("KUNAL RATHI") -> KR17 Monogram */}
      {(phase === 'name' || phase === 'monogram' || phase === 'slit' || phase === 'garage') && (
        <div className="pointer-events-none relative z-20 flex items-center justify-center px-4">
          {phase === 'name' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, ease: DRAMATIC_EASE }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.28, ease: TELEMETRY_EASE }}
                className="h-[1.5px] w-28 origin-center bg-gradient-to-r from-transparent via-[#ff474c] to-transparent"
              />
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4">
                {['KUNAL', 'RATHI'].map((word, wIdx) => (
                  <span key={word} className="inline-flex overflow-hidden">
                    <motion.span
                      initial={{ y: wIdx === 0 ? '100%' : '-100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.34,
                        delay: wIdx * 0.08,
                        ease: DRAMATIC_EASE,
                      }}
                      className="inline-block font-syne text-[34px] font-extrabold tracking-[0.06em] text-[#f4efe6] will-change-transform sm:text-[56px] lg:text-[68px]"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.14, ease: TELEMETRY_EASE }}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#ff474c] sm:text-[12px]"
              >
                LIGHTS OUT · ENTERING GARAGE 17
              </motion.p>
            </motion.div>
          )}

          {(phase === 'monogram' || phase === 'slit' || phase === 'garage') && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0.6 }}
              animate={
                phase === 'monogram'
                  ? { scale: 1.12, opacity: 1 }
                  : phase === 'slit'
                    ? { scale: 1.25, opacity: 1 }
                    : { scale: 2.1, opacity: 0 }
              }
              transition={{
                duration: phase === 'garage' ? 0.5 : 0.3,
                ease: DRAMATIC_EASE,
              }}
              className="flex items-start justify-center font-syne font-extrabold text-[#f4efe6] will-change-transform"
            >
              <motion.span
                initial={{ y: 6, scale: 1 }}
                animate={{ y: -14, scale: 0.48 }}
                transition={{ duration: 0.28, ease: DRAMATIC_EASE }}
                className="origin-top-right text-[42px] leading-none text-[#ff474c] sm:text-[56px]"
              >
                KR
              </motion.span>
              <span className="text-[64px] leading-none tracking-tight sm:text-[88px]">
                17
              </span>
            </motion.div>
          )}
        </div>
      )}

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="telemetry-btn fixed bottom-6 right-6 z-30 cursor-pointer rounded-full border border-[#f2ede526] bg-[#121216]/85 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f4efe6] sm:bottom-8 sm:right-10"
      >
        Skip Intro →
      </button>
    </motion.div>
  );
}
