import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  DRAMATIC_EASE,
  TELEMETRY_EASE,
  TelemetryReveal,
  useOffscreenPause,
} from './MotionPrimitives';

const QUICK_LINKS = [
  { label: 'GitHub', href: 'https://github.com/kunalrathi17' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kunalrathi0143' },
  { label: 'CodeChef', href: 'https://www.codechef.com/users/lostpointer04' },
];

export function FooterPitWall() {
  const footerRef = useRef<HTMLElement | null>(null);
  const { ref: loopRef, inView } = useOffscreenPause<HTMLDivElement>();
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const wordmarkY = useTransform(scrollYProgress, [0, 1], ['24px', '0px']);
  const wordmarkOpacity = useTransform(scrollYProgress, [0.1, 0.75], [0.3, 1]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-hidden border-t border-[#c8102e]/35 bg-[#09090b]"
      data-node-id="5:149"
    >
      {/* Top Pit-Wall Crimson Telemetry Hairline Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ff474c]/85 to-transparent"
      />

      {/* Subtle Ambient Pit-Lane Horizon Glow & Engineering Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244, 239, 230, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 239, 230, 0.04) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 75%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 75%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[34%] h-[340px] w-[780px] -translate-x-1/2"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(200, 16, 46, 0.16) 0%, rgba(200, 16, 46, 0.05) 45%, transparent 72%)',
        }}
      />

      <div
        ref={loopRef}
        data-offscreen={!inView ? 'true' : 'false'}
        className="relative mx-auto flex max-w-[1440px] flex-col justify-between sm:min-h-[430px] lg:h-[472px]"
      >
        {/* Top Row: Closing Quote + Pit-Wall Status & Contact Coordinates */}
        <div className="relative z-10 flex flex-col justify-between gap-5 px-4 pt-9 sm:gap-7 sm:px-10 sm:pt-12 md:flex-row md:items-start lg:px-[73px] lg:pt-[68px]">
          <TelemetryReveal className="max-w-[560px]">
            <p
              className="font-serif text-[22px] italic leading-snug text-[#f4efe6] sm:text-[26px] lg:text-[28px]"
              data-node-id="5:151"
            >
              {`"Speed comes from clarity, discipline, and respecting every millisecond."`}
            </p>
          </TelemetryReveal>

          <TelemetryReveal
            delay={0.1}
            className="flex flex-col gap-3.5 md:items-end md:pt-1 lg:pr-[24px]"
          >
            <div className="flex flex-col gap-2.5 md:items-end">
              <a
                href="tel:+919225527769"
                className="group flex items-center gap-[7px] font-mono text-[11.5px] leading-[16px] text-[#beb6a8] transition-colors hover:text-[#f4efe6]"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="size-[6.1px] shrink-0 transition-transform duration-200 group-hover:scale-125"
                  src="/assets/footer-red-marker.svg"
                />
                <span>Contact : +91 9225527769</span>
              </a>

              <a
                href="mailto:kunalrathi0143@gmail.com"
                className="group flex items-center gap-[7px] font-mono text-[11.5px] leading-[16px] text-[#beb6a8] transition-colors hover:text-[#f4efe6]"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="size-[6.1px] shrink-0 transition-transform duration-200 group-hover:scale-125"
                  src="/assets/footer-red-marker.svg"
                />
                <span>Email : kunalrathi0143@gmail.com</span>
              </a>
            </div>

            {/* Interactive Quick Paddock Pills + Back to Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:flex-wrap sm:items-center">
              {QUICK_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="telemetry-btn rounded-full border border-[#f2ede51c] bg-[#121216] px-3 py-1.5 text-center font-mono text-[10px] uppercase tracking-wider text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f4efe6] sm:py-1"
                >
                  {item.label} ↗
                </a>
              ))}
              <motion.button
                type="button"
                onClick={scrollToTop}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                className="telemetry-btn cursor-pointer rounded-full border border-[#c8102e]/60 bg-[#2a1216] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#f4efe6] hover:bg-[#c8102e] sm:py-1"
              >
                Back to Grid ↑
              </motion.button>
            </div>
          </TelemetryReveal>
        </div>

        {/* Bottom Wordmark + Race Car & Track Artwork */}
        <div className="relative mt-8 flex w-full flex-col justify-end sm:mt-12 lg:mt-0 lg:flex-1">
          <motion.p
            style={
              shouldReduce ? undefined : { y: wordmarkY, opacity: wordmarkOpacity }
            }
            initial={{ opacity: 0.4 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: DRAMATIC_EASE }}
            className="pointer-events-none relative z-[1] select-none bg-gradient-to-b from-[#f4efe6] via-[#f4efe6] to-[#8a8379] bg-clip-text px-4 pb-12 text-center font-syne text-[clamp(1.65rem,6.7vw,96px)] font-extrabold leading-none tracking-[-0.02em] text-transparent sm:pb-16 lg:pb-[108px] lg:pl-[126px] lg:text-left"
            data-node-id="5:152"
          >
            KUNAL.RATHI
          </motion.p>

          {/* Track & F1 Car Artwork */}
          <div
            className="pointer-events-none relative z-[2] -mt-11 h-[76px] w-full sm:-mt-20 sm:h-[130px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[153px]"
            data-node-id="51:76"
          >
            <img
              alt="Formula 1 car driving down dark pit-wall asphalt"
              decoding="async"
              loading="eager"
              className="size-full object-cover object-center"
              src="/assets/footer-f1-track.webp"
            />
          </div>

          {/* Upper Track Sparkle */}
          <div
            className={`loop-anim pointer-events-none absolute right-[20px] top-[12px] z-[3] size-[28px] sm:right-[50px] sm:size-[34px] lg:right-[79px] lg:top-auto lg:bottom-[81px] lg:size-[39px] ${
              shouldReduce ? '' : 'animate-sparkle-glint'
            }`}
            data-node-id="49:114"
          >
            <img
              alt=""
              aria-hidden="true"
              decoding="async"
              className="size-full"
              src="/assets/footer-sparkle.svg"
            />
          </div>

          {/* Grounded Copyright / Telemetry Strip */}
          <div className="relative z-[4] flex flex-wrap items-center justify-between gap-2 border-t border-[#f2ede50f] bg-[#09090b]/94 px-5 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#beb6a8]/70 sm:px-10 lg:px-[73px]">
            <span>© 2026 KUNAL RATHI · CAR NO. 17</span>
            <span>ALL TELEMETRY NOMINAL // BUILT FOR SPEED</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
