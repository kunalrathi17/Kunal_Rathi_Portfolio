import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CORE_SKILLS, VEHICLE_METRICS } from '../data/portfolioData';
import {
  CountUpMetric,
  SpotlightSurface,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

export function Chapter01Systems() {
  const [activeSkillId, setActiveSkillId] = useState<string>('frontend');
  const [tunnelOn, setTunnelOn] = useState<boolean>(false);
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [drsOpen, setDrsOpen] = useState<boolean>(true);
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const aeroActive = tunnelOn || simRunning;

  const triggerSimulation = () => {
    setSimRunning((prev) => !prev);
  };

  const getMetricDisplay = (id: string) => {
    if (id === 'wind-speed') {
      if (simRunning) return { val: 98.8, text: '98.8%', fill: 98.8 };
      if (tunnelOn) return { val: 97.6, text: '97.6%', fill: 97.6 };
      return { val: 96.4, text: '96.4%', fill: 96.94 };
    }
    if (id === 'rear-wing') {
      if (!drsOpen) return { val: 24, text: '24 °', fill: 34 };
      if (simRunning) return { val: 6, text: '6 °', fill: 9.5 };
      return { val: 10, text: '10 °', fill: 14.08 };
    }
    if (simRunning) return { val: 99.1, text: '99.1%', fill: 99.1 };
    if (tunnelOn) return { val: 98.2, text: '98.2%', fill: 98.2 };
    return { val: 97.5, text: '97.5%', fill: 98.05 };
  };

  return (
    <section
      id="systems"
      ref={loopRef}
      data-offscreen={!inView ? 'true' : 'false'}
      className="relative w-full border-y border-[#f2ede514] bg-[#09090b]"
      data-node-id="4:45"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-[32px] px-5 py-14 sm:px-10 lg:px-[112px] lg:py-[80px]">
        {/* Chapter Heading */}
        <div className="flex w-full flex-col gap-[8px]" data-node-id="28:76">
          <TelemetryReveal yOffset={10}>
            <div
              className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="28:77"
            >
              <p className="mb-0">{`IN THE COCKPIT // DRIVER DOSSIER`}</p>
              <p>CAR NO. 17</p>
            </div>
          </TelemetryReveal>
          <TelemetryText
            text="All about the driver"
            className="font-syne text-[36px] font-bold leading-[1.1] text-[#f4efe6] sm:text-[42px] lg:text-[48px] lg:leading-[52px]"
          />
        </div>

        {/* 3-Column Bento Deck */}
        <div
          className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-[356fr_414fr_396fr]"
          data-node-id="28:79"
        >
          {/* Card 1: Driver Profile */}
          <TelemetryReveal delay={0.05} className="h-full">
            <SpotlightSurface
              className="hover-lift-card flex h-full flex-col justify-between gap-[16px] rounded-[16px] border border-[#653039] bg-[#121216] p-[20px] lg:min-h-[630px]"
              glowColor="rgba(200, 16, 46, 0.14)"
            >
              <div className="relative z-10 flex flex-col gap-[16px]">
                {/* Portrait Container (aspect-locked to preserve Figma crop) */}
                <div
                  className="group/portrait relative aspect-[315/305] w-full overflow-hidden rounded-[10px] bg-[#0d0d11]"
                  data-node-id="28:81"
                >
                  <img
                    alt="Portrait of Kunal Rathi"
                    decoding="async"
                    loading="lazy"
                    className="pointer-events-none absolute left-[-36.55%] top-[-61.37%] h-[210%] w-[168.41%] max-w-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/portrait:scale-[1.03]"
                    src="/assets/kunal-portrait.png"
                  />
                  {/* Aerodynamic Tunnel Scan Overlay when active */}
                  <AnimatePresence>
                    {aeroActive && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#c8102e]/10 via-transparent to-[#09090b]/45"
                      >
                        {!shouldReduce && (
                          <motion.div
                            className="loop-anim absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff474c]/80 to-transparent shadow-[0_0_12px_#ff474c]"
                            animate={inView ? { y: [0, 290, 0] } : undefined}
                            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Driver Identity */}
                <div className="flex flex-col gap-[4px]" data-node-id="28:85">
                  <p
                    className="font-syne text-[25px] font-bold leading-[32px] text-[#f4efe6] sm:text-[27px]"
                    data-node-id="28:86"
                  >
                    KUNAL RATHI
                  </p>
                  <p
                    className="font-sans text-[14px] font-normal leading-[20px] text-[#beb6a8]"
                    data-node-id="28:87"
                  >
                    Computer Science Undergrad | IIIT Nagpur
                  </p>
                </div>

                <div className="h-px w-full bg-[#343139]" data-node-id="28:88" />

                {/* Biography */}
                <div className="flex flex-col gap-[8px] text-[14px]" data-node-id="28:89">
                  <p
                    className="font-mono font-extrabold leading-normal text-[#c8102e]"
                    data-node-id="28:90"
                  >
                    {`// DRIVER LOG`}
                  </p>
                  <p
                    className="font-sans font-normal leading-[20px] text-[#beb6a8]"
                    data-node-id="28:91"
                  >
                    Specializing in full-stack architecture, systems engineering, and AI
                    integration. Driven to transform ambitious ideas into clean, reliable, and
                    thoughtfully engineered software.
                  </p>
                </div>
              </div>

              {/* Tunnel Button anchored cleanly inside Card 1 bottom */}
              <div className="relative z-10 pt-2">
                <motion.button
                  type="button"
                  onClick={() => setTunnelOn((prev) => !prev)}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                  aria-pressed={tunnelOn}
                  className={`telemetry-btn inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-[20px] py-[10px] font-sans text-[14px] font-medium whitespace-nowrap ${
                    tunnelOn
                      ? 'bg-[#c8102e] text-[#f4efe6] shadow-[0_0_20px_rgba(200,16,46,0.5)]'
                      : 'bg-[#f4efe6] text-[#09090b] hover:shadow-[0_6px_20px_rgba(244,239,230,0.2)]'
                  }`}
                  data-node-id="36:181"
                >
                  <span>{tunnelOn ? 'Tunnel Active 💨🏎️' : 'Turn on Tunnel 💨🏎️'}</span>
                </motion.button>
              </div>
            </SpotlightSurface>
          </TelemetryReveal>

          {/* Card 2: Technical Specifications */}
          <TelemetryReveal delay={0.12} className="h-full">
            <SpotlightSurface
              className="hover-lift-card flex h-full flex-col justify-between gap-[10px] rounded-[16px] border border-[#2c2a31] bg-[#121216] p-[20px] lg:min-h-[630px]"
              glowColor="rgba(200, 16, 46, 0.12)"
            >
              <div className="relative z-10 flex flex-col gap-[8px]" data-node-id="28:94">
                <p
                  className="mb-1 font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
                  data-node-id="28:95"
                >
                  {`TECHNICAL SPECIFICATIONS // CORE SKILLS`}
                </p>

                {CORE_SKILLS.map((skill) => {
                  const isActive = activeSkillId === skill.id;
                  const showSub = isActive || skill.id === 'languages';
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setActiveSkillId(skill.id)}
                      className={`telemetry-btn relative flex w-full cursor-pointer items-center gap-[12px] overflow-hidden rounded-[7px] border p-[8px] text-left transition-colors duration-200 ${
                        isActive
                          ? 'border-[#a93543] bg-[#2e171e]'
                          : 'border-[#52232c] bg-[#1a1a20] hover:border-[#8e3340]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="skill-row-active"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="pointer-events-none absolute inset-0 rounded-[7px] border border-[#a93543]/80 bg-[#2e171e]/40"
                        />
                      )}
                      <div className="relative z-10 size-[20px] shrink-0">
                        <img
                          alt=""
                          decoding="async"
                          className="size-full object-contain"
                          src={skill.icon}
                        />
                      </div>
                      <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-[4px]">
                        <p
                          className={`font-sans text-[14px] leading-[19px] text-[#f4efe6] ${
                            skill.isBoldTitle ? 'font-bold' : 'font-medium'
                          }`}
                        >
                          {skill.title}
                        </p>
                        <AnimatePresence initial={false}>
                          {showSub && skill.subtitle && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: TELEMETRY_EASE }}
                              className="overflow-hidden font-sans text-[12px] font-normal leading-[16px] text-[#beb6a8]"
                            >
                              {skill.subtitle}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                      {isActive && (
                        <div
                          className="relative z-10 flex h-[22px] w-[25px] shrink-0 items-end justify-end gap-[3px]"
                          data-node-id="28:102"
                        >
                          {[0.45, 0.72, 0.56, 0.96].map((h, i) => (
                            <motion.span
                              key={i}
                              className="loop-anim w-[3px] origin-bottom rounded-[1px] bg-[#ff474c]"
                              style={{ height: `${Math.round(h * 18)}px` }}
                              animate={
                                shouldReduce || !inView
                                  ? undefined
                                  : { scaleY: [0.55, 1.15, 0.65, 1] }
                              }
                              transition={{
                                duration: 0.9 + i * 0.15,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: i * 0.1,
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Engineering Philosophy Box */}
              <div
                className="relative z-10 flex items-start gap-[12px] rounded-[8px] border border-[#64313a] bg-[#25171e] p-[12px]"
                data-node-id="28:140"
              >
                <div className="size-[20px] shrink-0" data-node-id="28:141">
                  <img
                    alt=""
                    decoding="async"
                    className="size-full object-contain"
                    src="/assets/icon-dial.svg"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-[4px]" data-node-id="28:143">
                  <p
                    className="font-mono text-[12px] font-bold leading-[16px] text-[#ff666b]"
                    data-node-id="28:144"
                  >
                    ENGINEERING PHILOSOPHY
                  </p>
                  <p
                    className="font-sans text-[14px] font-normal leading-[18px] text-[#beb6a8]"
                    data-node-id="28:145"
                  >
                    Learn deeply, build from first principles, and iterate with purpose. Every
                    project is about clean architecture, sharp problem-solving, and steady
                    execution.
                  </p>
                </div>
              </div>
            </SpotlightSurface>
          </TelemetryReveal>

          {/* Card 3: Vehicle and Systems Metrics */}
          <TelemetryReveal delay={0.18} className="h-full md:col-span-2 lg:col-span-1">
            <SpotlightSurface
              className="hover-lift-card flex h-full flex-col overflow-hidden rounded-[16px] border border-[#2c2a31] bg-[#121216] lg:min-h-[630px]"
              glowColor="rgba(255, 71, 76, 0.14)"
            >
              {/* F1 Chassis Blueprint with Wind Tunnel SVG Overlay */}
              <div
                className="relative aspect-[394/322] w-full overflow-hidden"
                data-node-id="28:147"
              >
                <img
                  alt="Formula 1 chassis aerodynamic wind-tunnel blueprint"
                  decoding="async"
                  loading="lazy"
                  className="pointer-events-none absolute left-[-353.92%] top-[-128.41%] h-[383.52%] w-[553%] max-w-none"
                  src="/assets/f1-chassis-blueprint.png"
                />

                {/* Animated Wind-Tunnel Streamlines Overlay */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 394 322"
                  className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ${
                    aeroActive ? 'opacity-100' : 'opacity-30'
                  }`}
                  fill="none"
                >
                  {[
                    'M 18 76 C 95 54, 165 44, 240 56 C 300 66, 348 54, 386 64',
                    'M 12 112 C 110 96, 175 104, 252 94 C 312 86, 355 98, 386 92',
                    'M 18 192 C 95 206, 168 188, 252 196 C 318 202, 355 186, 386 196',
                    'M 22 246 C 102 224, 172 220, 248 228 C 308 234, 346 218, 386 226',
                  ].map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      stroke={idx % 2 === 0 ? '#ff474c' : '#f4efe6'}
                      strokeOpacity={aeroActive ? 0.88 : 0.35}
                      strokeWidth={aeroActive ? 1.8 : 1.1}
                      strokeDasharray="18 14"
                      style={
                        shouldReduce || !inView
                          ? undefined
                          : {
                              animation: `windStream ${
                                simRunning ? 0.85 : tunnelOn ? 1.3 : 2.8
                              }s linear infinite`,
                              animationDelay: `${idx * 0.22}s`,
                            }
                      }
                    />
                  ))}
                </svg>

                {aeroActive && (
                  <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-[#ff474c]/60 bg-[#09090b]/80 px-2.5 py-1 backdrop-blur-xs">
                    <span className="loop-anim animate-telemetry-pulse h-1.5 w-1.5 rounded-full bg-[#ff474c]" />
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#f4efe6]">
                      {simRunning ? 'SIMULATION ACTIVE' : 'TUNNEL FLOW'}
                    </span>
                  </div>
                )}
              </div>

              <div className="h-px w-full bg-[#2c2a31]" data-node-id="28:148" />

              {/* Telemetry Readout */}
              <div
                className="relative z-10 flex flex-1 flex-col justify-between gap-[12px] p-[20px]"
                data-node-id="28:149"
              >
                <div className="flex flex-col gap-[12px]">
                  <p
                    className="font-mono text-[12px] font-normal leading-[16px] text-[#ff666b]"
                    data-node-id="28:150"
                  >
                    {`VEHICLE & SYSTEMS METRICS`}
                  </p>

                  {VEHICLE_METRICS.map((metric, idx) => {
                    const live = getMetricDisplay(metric.id);
                    return (
                      <div key={metric.id} className="flex w-full flex-col gap-[4px]">
                        <div className="flex w-full items-center justify-between font-mono font-normal">
                          <p className="text-[12px] leading-[16px] text-[#beb6a8]">
                            {metric.label}
                          </p>
                          <p className="text-[15px] leading-[20px] text-[#f4efe6]">
                            {aeroActive || !drsOpen ? (
                              <span className="tabular-nums">{live.text}</span>
                            ) : (
                              <>
                                <CountUpMetric
                                  value={metric.numericValue}
                                  decimals={metric.id === 'rear-wing' ? 0 : 1}
                                  suffix={metric.unit}
                                  durationMs={850 + idx * 140}
                                />
                              </>
                            )}
                          </p>
                        </div>
                        <div className="h-[4px] w-full overflow-hidden rounded-[2px] bg-[#343139]">
                          <motion.div
                            className="h-full rounded-[2px] bg-[#ff666b]"
                            initial={{ width: '0%' }}
                            whileInView={{ width: `${live.fill}%` }}
                            animate={{ width: `${live.fill}%` }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{
                              duration: 0.75,
                              delay: idx * 0.08,
                              ease: TELEMETRY_EASE,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="my-0.5 h-px w-full bg-[#343139]" data-node-id="28:169" />

                  {/* DRS Chip (interactive toggle matching Figma pill geometry) */}
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setDrsOpen((prev) => !prev)}
                      aria-pressed={drsOpen}
                      className={`telemetry-btn inline-flex h-[28px] cursor-pointer items-center gap-2 rounded-[8px] border px-[10px] font-roboto-mono text-[15px] font-medium transition-[border-color,background-color,color,box-shadow] duration-200 ${
                        drsOpen
                          ? 'border-[#53d68c] bg-[#17392d] text-[#edf2f4] shadow-[0_0_8px_rgba(83,214,140,0.42)]'
                          : 'border-[#52232c] bg-[#1a1a20] text-[#beb6a8]'
                      }`}
                      data-node-id="36:231"
                    >
                      <span>{drsOpen ? 'DRS: ON' : 'DRS: OFF'}</span>
                    </button>
                    <span className="font-mono text-[10px] text-[#beb6a8]/70">
                      {simRunning ? 'MACH 0.28 // AERO PEAK' : 'TAP TO TOGGLE'}
                    </span>
                  </div>
                </div>

                {/* Run Wind Simulation Button */}
                <motion.button
                  type="button"
                  onClick={triggerSimulation}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                  aria-pressed={simRunning}
                  className={`telemetry-btn flex h-[34px] w-full cursor-pointer items-center gap-[8px] rounded-[4px] border px-[10px] font-roboto-mono text-[15px] font-medium text-[#edf2f4] ${
                    simRunning
                      ? 'border-[#ff666b] bg-[#c8102e]/85 shadow-[0_0_16px_rgba(255,83,81,0.65)]'
                      : 'border-[#ff5351] bg-[#4a252b] shadow-[0_0_8px_rgba(255,83,81,0.46)] hover:bg-[#5c2a32]'
                  }`}
                  data-node-id="36:218"
                >
                  <img
                    alt=""
                    decoding="async"
                    className={`h-[10px] w-[9px] shrink-0 transition-transform duration-200 ${
                      simRunning ? 'scale-110' : ''
                    }`}
                    src="/assets/icon-run-play.svg"
                  />
                  <span className="truncate">
                    {simRunning ? 'Simulation Running · Stop' : 'Run the Wind Simulation'}
                  </span>
                </motion.button>
              </div>
            </SpotlightSurface>
          </TelemetryReveal>
        </div>
      </div>
    </section>
  );
}
