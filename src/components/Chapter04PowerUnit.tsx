import { useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import {
  TECH_STACK_ROW_1,
  TECH_STACK_ROW_2,
  type TechBayCard,
} from '../data/portfolioData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

const VERTICAL_GRID_POS = Array.from({ length: 24 }, (_, i) => i * 60);
const HORIZONTAL_GRID_POS = Array.from({ length: 14 }, (_, i) => i * 60);

function EngineeringBayCard({
  card,
  index,
}: {
  card: TechBayCard;
  index: number;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.045, 0.35),
        ease: TELEMETRY_EASE,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="power-bay-card group relative flex min-h-[219px] flex-col justify-between overflow-hidden rounded-[13px] border-[0.8px] border-[#962932] p-[18px]"
      style={{
        backgroundImage:
          'linear-gradient(90deg, rgba(10, 32, 58, 0.15) 0%, rgba(10, 32, 58, 0.15) 100%), linear-gradient(90deg, rgb(18, 18, 22) 0%, rgb(18, 18, 22) 100%)',
      }}
    >
      {/* Animated Diagonal Hover Sheen */}
      <div
        aria-hidden="true"
        className="bay-sheen pointer-events-none absolute inset-y-0 -left-1/2 z-0 w-1/3 bg-gradient-to-r from-transparent via-[#ff474c]/12 to-transparent opacity-0 group-hover:opacity-100"
      />

      {/* Top Accent Border Pulse on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-[1px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#ff474c] to-transparent transition-transform duration-300 group-hover:scale-x-100"
      />

      {/* Component Details */}
      {card.isBlankBay ? (
        <div className="h-[108px] w-full" aria-hidden="true" />
      ) : (
        <div className="relative z-10 flex w-full flex-col gap-[10px]">
          <div className="flex flex-col gap-px">
            <p className="font-roboto-mono text-[18.5px] font-bold leading-[23px] text-[#faf7f2] transition-colors duration-150 group-hover:text-white">
              {card.name}
            </p>
            <p className="font-roboto-mono text-[10.2px] font-normal leading-[15px] text-[#a6b1c0]">
              {card.role}
            </p>
          </div>
          <p className="font-roboto text-[12.6px] font-normal leading-[19.5px] text-[#faf7f2]">
            {card.description}
          </p>
        </div>
      )}

      {/* Telemetry Readout */}
      <div className="relative z-10 flex w-full flex-col gap-[9px]">
        <div className="h-px w-full bg-[#8b9eb82e] transition-colors duration-200 group-hover:bg-[#ff474c]/40" />
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-[2px]">
            {Array.from({ length: card.totalBars }, (_, barIdx) => {
              const isLit = barIdx < card.activeBars;
              return (
                <motion.span
                  key={barIdx}
                  className={`h-[9px] w-[2.65px] transition-colors duration-200 ${
                    isLit ? 'bg-[#ff474c]' : 'bg-[#641f2dcc]'
                  }`}
                  animate={
                    hovered && isLit
                      ? { scaleY: [1, 1.45, 0.85, 1.15, 1] }
                      : { scaleY: 1 }
                  }
                  transition={{
                    duration: 0.45,
                    delay: barIdx * 0.04,
                    ease: TELEMETRY_EASE,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Chapter04PowerUnit() {
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const cursorX = useMotionValue(-400);
  const cursorY = useMotionValue(-400);
  const gridHighlight = useMotionTemplate`radial-gradient(280px circle at ${cursorX}px ${cursorY}px, rgba(255, 71, 76, 0.22), rgba(200, 16, 46, 0.08) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    cursorX.set(-400);
    cursorY.set(-400);
  };

  return (
    <section
      id="power-unit"
      ref={loopRef}
      data-offscreen={!inView ? 'true' : 'false'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-[#09090b]"
      data-node-id="5:65"
    >
      {/* Background Layer: Atmosphere + Animated 60px Engineering Grid + Registration Marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto max-w-[1440px] overflow-hidden"
        data-node-id="45:76"
      >
        {/* Atmosphere Glows */}
        <div
          className={`loop-anim absolute inset-0 ${
            shouldReduce ? '' : 'animate-ambient-drift'
          }`}
          data-node-id="45:77"
        >
          <img
            alt=""
            decoding="async"
            className="absolute inset-[-27.04%_-13.06%_-45.06%_-15.56%] size-full max-w-none"
            src="/assets/powerunit-atmosphere.svg"
          />
        </div>

        {/* 60px Engineering Grid with Architectural Draw-In Transition */}
        <div className="absolute inset-0" data-node-id="45:81">
          {VERTICAL_GRID_POS.map((x, idx) => (
            <motion.div
              key={`v-${x}`}
              initial={{ scaleY: 0, opacity: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.015,
                ease: TELEMETRY_EASE,
              }}
              className="absolute top-0 h-full w-[0.75px] origin-top bg-[#8193a917]"
              style={{ left: `${(x / 1440) * 100}%` }}
            />
          ))}
          {HORIZONTAL_GRID_POS.map((y, idx) => (
            <motion.div
              key={`h-${y}`}
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.02,
                ease: TELEMETRY_EASE,
              }}
              className="absolute left-0 h-[0.75px] w-full origin-left bg-[#8193a917]"
              style={{ top: `${y}px` }}
            />
          ))}

          {/* Interactive Mouse-Illuminated Grid Layer */}
          <motion.div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255, 71, 76, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 71, 76, 0.25) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
              maskImage: gridHighlight,
              WebkitMaskImage: gridHighlight,
            }}
          />

          {/* Continuous Traveling Telemetry Pulses along Grid Axes */}
          {!shouldReduce && (
            <>
              <span
                className="loop-anim absolute top-0 h-[90px] w-[1.2px] bg-gradient-to-b from-transparent via-[#ff474c]/65 to-transparent"
                style={{
                  left: '25%',
                  animation: 'gridScanVertical 6.5s linear infinite',
                }}
              />
              <span
                className="loop-anim absolute top-0 h-[90px] w-[1.2px] bg-gradient-to-b from-transparent via-[#8193a9]/55 to-transparent"
                style={{
                  left: '75%',
                  animation: 'gridScanVertical 8s linear 2.5s infinite',
                }}
              />
              <span
                className="loop-anim absolute left-0 h-[1.2px] w-[140px] bg-gradient-to-r from-transparent via-[#ff474c]/60 to-transparent"
                style={{
                  top: '240px',
                  animation: 'gridScanHorizontal 7.5s linear 1s infinite',
                }}
              />
              <span
                className="loop-anim absolute left-0 h-[1.2px] w-[140px] bg-gradient-to-r from-transparent via-[#8193a9]/45 to-transparent"
                style={{
                  top: '540px',
                  animation: 'gridScanHorizontal 9s linear 3.4s infinite',
                }}
              />
            </>
          )}
        </div>

        {/* Corner Registration Marks */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, ease: TELEMETRY_EASE }}
          className="absolute inset-0"
          data-node-id="45:120"
        >
          <img
            alt=""
            decoding="async"
            className="size-full object-cover"
            src="/assets/powerunit-registration-marks.svg"
          />
        </motion.div>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-[44px] px-5 py-14 sm:px-10 lg:gap-[64px] lg:px-[75px] lg:py-[73px]">
        {/* Chapter Heading */}
        <div className="flex w-full flex-col gap-[10px]" data-node-id="45:169">
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="45:170"
            >
              {`CAR SETUP & ENGINEERING BAYS`}
            </p>
          </TelemetryReveal>
          <div className="flex flex-col gap-[11px]" data-node-id="45:171">
            <TelemetryText
              text="POWER UNIT // TECH STACK"
              className="font-roboto-mono text-[28px] font-bold leading-[1.2] text-[#faf7f2] sm:text-[38px] lg:text-[44.5px] lg:leading-[62px]"
            />
            <TelemetryReveal delay={0.14} yOffset={8}>
              <p
                className="font-roboto-mono text-[13px] font-normal leading-[21px] text-[#a6b1c0] sm:text-[14.6px]"
                data-node-id="45:173"
              >
                {`ENGINEERING SPEC SHEET `}
              </p>
            </TelemetryReveal>
          </div>
        </div>

        {/* 2 Rows x 5 Spec Cards Grid */}
        <div className="flex w-full flex-col gap-[18px]" data-node-id="45:174">
          <div
            className="grid w-full grid-cols-1 gap-[18px] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
            data-node-id="45:175"
          >
            {TECH_STACK_ROW_1.map((card, idx) => (
              <EngineeringBayCard key={card.id} card={card} index={idx} />
            ))}
          </div>

          <div
            className="grid w-full grid-cols-1 gap-[18px] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
            data-node-id="45:286"
          >
            {TECH_STACK_ROW_2.map((card, idx) => (
              <EngineeringBayCard key={card.id} card={card} index={idx + 5} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
