import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { DRAMATIC_EASE, TelemetryReveal, useOffscreenPause } from './MotionPrimitives';

export function FooterPitWall() {
  const footerRef = useRef<HTMLElement | null>(null);
  const { ref: loopRef, inView } = useOffscreenPause<HTMLDivElement>();
  const shouldReduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const wordmarkY = useTransform(scrollYProgress, [0, 1], ['28px', '0px']);
  const wordmarkOpacity = useTransform(scrollYProgress, [0.1, 0.75], [0.25, 1]);

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-hidden bg-[#09090b]"
      data-node-id="5:149"
    >
      <div
        ref={loopRef}
        data-offscreen={!inView ? 'true' : 'false'}
        className="relative mx-auto flex min-h-[340px] max-w-[1440px] flex-col justify-between sm:min-h-[410px] lg:h-[448px]"
      >
        {/* Top Row: Quote + Contact Coordinates */}
        <div className="relative z-10 flex flex-col justify-between gap-6 px-5 pt-12 sm:px-10 md:flex-row md:items-start lg:px-[73px] lg:pt-[74px]">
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
            className="flex flex-col gap-3 md:pt-1 lg:pr-[32px]"
          >
            <a
              href="tel:+919225527769"
              className="group flex items-center gap-[7px] font-mono text-[11.1px] leading-[16px] text-[#beb6a8] transition-colors hover:text-[#f4efe6]"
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
              className="group flex items-center gap-[7px] font-mono text-[11.1px] leading-[16px] text-[#beb6a8] transition-colors hover:text-[#f4efe6]"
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
          </TelemetryReveal>
        </div>

        {/* Bottom Wordmark + Race Car & Track Artwork */}
        <div className="relative mt-10 flex w-full flex-col justify-end sm:mt-14 lg:mt-0 lg:flex-1">
          <motion.p
            style={
              shouldReduce ? undefined : { y: wordmarkY, opacity: wordmarkOpacity }
            }
            initial={{ opacity: 0.4 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: DRAMATIC_EASE }}
            className="pointer-events-none relative z-[1] select-none px-4 pb-12 text-center font-syne text-[clamp(1.65rem,6.7vw,96px)] font-extrabold leading-none tracking-[-0.02em] text-[#f4efe6] sm:pb-16 lg:pb-[100px] lg:pl-[126px] lg:text-left"
            data-node-id="5:152"
          >
            KUNAL.RATHI
          </motion.p>

          {/* Track & F1 Car Artwork */}
          <div
            className="pointer-events-none relative z-[2] -mt-14 h-[95px] w-full sm:-mt-20 sm:h-[130px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[153px]"
            data-node-id="51:76"
          >
            <img
              alt="Formula 1 car driving down dark pit-wall asphalt"
              decoding="async"
              loading="lazy"
              className="size-full object-cover object-center"
              src="/assets/footer-f1-track.png"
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
        </div>
      </div>
    </footer>
  );
}
