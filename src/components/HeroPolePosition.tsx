import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { HERO_STATS } from '../data/portfolioData';
import {
  CountUpMetric,
  DRAMATIC_EASE,
  SpotlightSurface,
  TELEMETRY_EASE,
  useOffscreenPause,
} from './MotionPrimitives';

interface HeroPolePositionProps {
  introReady?: boolean;
}

export function HeroPolePosition({ introReady = true }: HeroPolePositionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { ref: loopRef, inView } = useOffscreenPause<HTMLDivElement>();
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const carScrollY = useTransform(scrollYProgress, [0, 1], ['0px', '64px']);
  const carScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const contentScrollY = useTransform(scrollYProgress, [0, 1], ['0px', '-24px']);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const carMouseX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const carMouseY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx * -18);
    mouseY.set(ny * -10);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-[#09090b]"
      data-node-id="4:19"
    >
      <div
        ref={loopRef}
        data-offscreen={!inView ? 'true' : 'false'}
        className="relative mx-auto w-full max-w-[1440px] sm:min-h-[580px] lg:h-[760px]"
      >
        {/* Full-bleed Hero F1 Car with Mouse Parallax + Scroll Depth */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={
            shouldReduce
              ? undefined
              : {
                  y: carScrollY,
                  scale: carScrollScale,
                  x: carMouseX,
                }
          }
          data-node-id="4:20"
        >
          <motion.img
            alt="Carbon black Formula 1 race car in dark studio lighting"
            decoding="async"
            loading="eager"
            fetchPriority="high"
            initial={{ opacity: 0.9, scale: 1.14 }}
            animate={introReady ? { opacity: 1, scale: 1 } : { opacity: 0.9, scale: 1.14 }}
            transition={{ duration: 0.72, ease: DRAMATIC_EASE }}
            style={shouldReduce ? undefined : { y: carMouseY }}
            className="size-full object-cover object-[72%_25%] will-change-transform lg:object-center"
            src="/assets/hero-f1-car.webp"
          />
        </motion.div>

        {/* Subtle Pit-Lane Crimson Telemetry Sweep Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
        >
          <motion.div
            className="loop-anim absolute left-[-20%] top-[44%] h-[1px] w-[55%] bg-gradient-to-r from-transparent via-[#ff474c]/55 to-transparent"
            animate={shouldReduce || !inView ? undefined : { x: ['0%', '220%'] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'linear', repeatDelay: 2.2 }}
          />
          <motion.div
            className="loop-anim absolute left-[-25%] top-[68%] h-[1px] w-[40%] bg-gradient-to-r from-transparent via-[#c8102e]/65 to-transparent"
            animate={shouldReduce || !inView ? undefined : { x: ['0%', '260%'] }}
            transition={{
              duration: 4.4,
              delay: 1.8,
              repeat: Infinity,
              ease: 'linear',
              repeatDelay: 3.1,
            }}
          />
        </div>

        {/* Left Editorial Legibility Scrim */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090bf5] via-[#09090ba6] via-55% to-[#09090b26] max-lg:bg-gradient-to-t max-lg:from-[#09090b] max-lg:via-[#09090bd9] max-lg:to-[#09090b45]"
          data-node-id="4:21"
        />

        {/* Hero Foreground Editorial Content */}
        <motion.div
          style={shouldReduce ? undefined : { y: contentScrollY }}
          className="relative z-10 flex flex-col items-start gap-3 px-4 pb-7 pt-6 sm:gap-[20px] sm:px-10 sm:pb-16 sm:pt-16 lg:pl-[112px] lg:pt-[88px]"
          data-node-id="4:22"
        >
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={introReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
            transition={{ duration: 0.5, delay: 0.05, ease: TELEMETRY_EASE }}
            className="flex items-center gap-2"
          >
            <span className="loop-anim animate-telemetry-pulse inline-block h-[6px] w-[6px] rounded-full bg-[#c8102e] shadow-[0_0_8px_#ff474c]" />
            <p
              className="font-mono text-[11.5px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="4:23"
            >
              Software Engineer | Car No. 17
            </p>
          </motion.div>

          {/* Main Display Headline */}
          <h1
            className="font-syne text-[38px] font-bold leading-[1.04] text-[#f4efe6] sm:text-[60px] lg:text-[72px] lg:leading-normal"
            data-node-id="4:24"
          >
            {['Kunal', 'Rathi'].map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ opacity: 0, y: '0.5em' }}
                  animate={
                    introReady
                      ? { opacity: 1, y: '0em' }
                      : { opacity: 0, y: '0.5em' }
                  }
                  transition={{
                    duration: 0.52,
                    delay: 0.05 + idx * 0.07,
                    ease: DRAMATIC_EASE,
                  }}
                >
                  {word}
                  {idx === 0 ? '\u00A0' : ''}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Instrument Serif Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={
              introReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={{ duration: 0.48, delay: 0.14, ease: TELEMETRY_EASE }}
            className="max-w-[540px] font-serif text-[21px] italic leading-[28px] text-[#f4efe6] sm:text-[30px] sm:leading-[42px]"
            data-node-id="4:25"
          >
            <span>Building&ensp;</span>
            <span className="inline-block text-[#c8102e]">·</span>
            <span>&ensp;Learning&ensp;</span>
            <span className="inline-block text-[#c8102e]">·</span>
            <span>&ensp;Evolving</span>
          </motion.p>

          {/* Editorial Bio Copy */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.5, delay: 0.25, ease: TELEMETRY_EASE }}
            className="max-w-[440px] font-sans text-[13px] font-normal leading-relaxed text-[#beb6a8] sm:text-[14px]"
            data-node-id="4:26"
          >
            CSE undergrad at IIIT Nagpur building thoughtful software, solving hard problems, and
            turning ideas into clean execution.
          </motion.p>

          {/* Action Buttons: Clean 2-col row on mobile, compact pills on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.45, delay: 0.32, ease: TELEMETRY_EASE }}
            className="grid w-full grid-cols-2 gap-2.5 pt-1 sm:flex sm:w-auto sm:items-start sm:gap-[12px] sm:pt-0"
            data-node-id="4:27"
          >
            <motion.button
              type="button"
              onClick={() => scrollTo('race-cars')}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
              className="telemetry-btn group flex cursor-pointer items-center justify-center rounded-full bg-[#f4efe6] px-4 py-2.5 hover:shadow-[0_6px_22px_rgba(244,239,230,0.22)] sm:px-[20px] sm:py-[10px]"
              data-node-id="4:28"
            >
              <span
                className="font-sans text-[12.5px] font-medium leading-normal whitespace-nowrap text-[#09090b] sm:text-[13px]"
                data-node-id="4:29"
              >
                Explore work{' '}
                <span className="inline-block transition-transform duration-200 group-hover:translate-y-0.5">
                  ↓
                </span>
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => scrollTo('play')}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
              className="telemetry-btn flex cursor-pointer items-center justify-center rounded-full border border-[#f2ede514] bg-[#121216] px-4 py-2.5 hover:border-[#c8102e]/70 hover:shadow-[0_6px_24px_rgba(200,16,46,0.25)] sm:px-[20px] sm:py-[10px]"
              data-node-id="4:30"
            >
              <span
                className="font-sans text-[12.5px] font-medium leading-normal whitespace-nowrap text-[#f4efe6] sm:text-[13px]"
                data-node-id="4:31"
              >
                Race 🎮
              </span>
            </motion.button>
          </motion.div>

          {/* 3 Telemetry StatCards: Balanced 2+1 mobile bento (no truncation/overlap), 3-col bento on tablet/desktop */}
          <div
            className="grid w-full grid-cols-2 gap-2.5 pt-2 sm:max-w-[584px] sm:grid-cols-3 sm:gap-[16px] sm:pt-[28px]"
            data-node-id="4:32"
          >
            {HERO_STATS.map((stat, idx) => {
              const isMobileWideStrip = idx === 2;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={
                    introReady
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 18, scale: 0.97 }
                  }
                  transition={{
                    duration: 0.5,
                    delay: 0.38 + idx * 0.08,
                    ease: TELEMETRY_EASE,
                  }}
                  className={isMobileWideStrip ? 'col-span-2 sm:col-span-1' : 'min-w-0'}
                >
                  <SpotlightSurface
                    className={`hover-lift-card flex rounded-[10px] border border-[#f2ede526] transition-colors duration-200 hover:border-[#c8102e]/65 sm:h-auto sm:min-h-[108px] sm:flex-col sm:items-stretch sm:justify-start sm:gap-[4px] sm:rounded-[12px] sm:p-[16px] ${
                      isMobileWideStrip
                        ? 'min-h-[64px] flex-row items-center justify-between px-3.5 py-2.5'
                        : 'min-h-[86px] flex-col justify-between p-3'
                    }`}
                    style={{
                      backgroundImage:
                        'linear-gradient(43.65deg, rgba(200, 16, 46, 0) 3.97%, rgba(200, 16, 46, 0) 40.48%, rgba(200, 16, 46, 0.24) 83.33%), linear-gradient(90deg, rgb(18, 18, 22) 0%, rgb(18, 18, 22) 100%)',
                    }}
                  >
                    {isMobileWideStrip ? (
                      <>
                        <div className="relative z-10 flex flex-col gap-0.5 sm:gap-[4px]">
                          <p className="font-sans text-[9.5px] font-semibold uppercase leading-[12px] tracking-[0.8px] text-[#beb6a8] sm:text-[10px] sm:leading-[14px] sm:tracking-[1px]">
                            {stat.label}
                          </p>
                          <p className="font-mono text-[10.5px] font-medium leading-[13px] text-[#c8102e] sm:hidden">
                            {stat.caption}
                          </p>
                        </div>
                        <p className="relative z-10 font-syne text-[26px] font-bold leading-[28px] tracking-[-0.02em] text-[#f4efe6] sm:text-[36px] sm:leading-[38px]">
                          <CountUpMetric
                            value={stat.numericValue}
                            padZero={stat.padZero}
                            durationMs={1050 + idx * 140}
                            delayMs={680 + idx * 90}
                            ready={introReady}
                          />
                        </p>
                        <p className="relative z-10 hidden font-mono text-[10.5px] font-medium leading-[14px] text-[#c8102e] sm:block md:text-[11px]">
                          {stat.caption}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="relative z-10 font-sans text-[9.5px] font-semibold uppercase leading-[12px] tracking-[0.8px] text-[#beb6a8] sm:text-[10px] sm:leading-[14px] sm:tracking-[1px]">
                          {stat.label}
                        </p>
                        <p className="relative z-10 font-syne text-[26px] font-bold leading-[28px] tracking-[-0.02em] text-[#f4efe6] sm:text-[36px] sm:leading-[38px]">
                          <CountUpMetric
                            value={stat.numericValue}
                            padZero={stat.padZero}
                            durationMs={1050 + idx * 140}
                            delayMs={680 + idx * 90}
                            ready={introReady}
                          />
                        </p>
                        <p className="relative z-10 font-mono text-[9px] font-bold leading-[13px] text-[#c8102e] min-[380px]:text-[9.5px] sm:text-[10.5px] sm:leading-[14px] md:text-[11px]">
                          {stat.caption}
                        </p>
                      </>
                    )}
                  </SpotlightSurface>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
