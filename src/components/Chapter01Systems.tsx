import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CORE_SKILLS } from '../data/portfolioData';
import {
  SpotlightSurface,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';
import { WindTunnelCanvas } from './WindTunnelCanvas';
import { WindFullPageCanvas } from './WindFullPageCanvas';
import { raceAudio } from '../utils/raceAudio';

export function Chapter01Systems() {
  const [activeSkillId, setActiveSkillId] = useState<string>('frontend');
  const [tunnelActive, setTunnelActive] = useState<boolean>(false);
  const [systemsStrictVisible, setSystemsStrictVisible] = useState<boolean>(true);
  const [drsOpen, setDrsOpen] = useState<boolean>(true);
  const [windSpeed, setWindSpeed] = useState<number>(96.4);
  const [wingAngle, setWingAngle] = useState<number>(10);
  const [streamDensity, setStreamDensity] = useState<number>(97.5);

  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  /* Immediately stop full-page & chamber wind simulation when scrolling out of #systems */
  useEffect(() => {
    const section = loopRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setSystemsStrictVisible(visible);
        if (!visible) {
          setTunnelActive(false);
        }
      },
      { rootMargin: '0px', threshold: 0.08 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, [loopRef]);

  /* Live CFD turbine + airflow audio synced to wind sliders & strict visibility */
  useEffect(() => {
    const audioRunning = tunnelActive && systemsStrictVisible;
    raceAudio.setWindTunnelAudio(audioRunning, windSpeed, wingAngle, drsOpen);
  }, [tunnelActive, systemsStrictVisible, windSpeed, wingAngle, drsOpen]);

  useEffect(() => {
    return () => {
      raceAudio.setWindTunnelAudio(false, 96, 10, true);
    };
  }, []);

  const toggleTunnel = () => {
    const next = !tunnelActive;
    const nextWindSpeed = next ? (windSpeed < 96 ? 98.4 : windSpeed) : 96.4;
    const nextWingAngle = next ? wingAngle : drsOpen ? 10 : 22;
    raceAudio.unlock();
    raceAudio.setWindTunnelAudio(next && systemsStrictVisible, nextWindSpeed, nextWingAngle, drsOpen);
    setTunnelActive(next);
    if (next) {
      setWindSpeed((s) => (s < 96 ? 98.4 : s));
      setStreamDensity((d) => (d < 95 ? 99 : d));
    } else {
      setWindSpeed(96.4);
      setWingAngle(drsOpen ? 10 : 22);
      setStreamDensity(97.5);
    }
  };

  const toggleDrs = () => {
    raceAudio.unlock();
    setDrsOpen((prev) => {
      const next = !prev;
      setWingAngle(next ? 10 : 24);
      setWindSpeed(next ? (tunnelActive ? 99.1 : 96.4) : 84.2);
      return next;
    });
  };

  /* Derived live CFD aero telemetry */
  const downforceN = Math.round(
    (windSpeed / 100) * (wingAngle * 34 + 540) * (drsOpen ? 0.84 : 1.18)
  );
  const machVal = ((windSpeed / 100) * (drsOpen ? 0.29 : 0.25)).toFixed(2);

  return (
    <>
      <WindFullPageCanvas
        active={tunnelActive && systemsStrictVisible && !shouldReduce}
        windSpeed={windSpeed}
        wingAngle={wingAngle}
        density={streamDensity}
        drsOpen={drsOpen}
      />
      <section
        id="systems"
        ref={loopRef}
        data-offscreen={!inView ? 'true' : 'false'}
        className="relative w-full border-y border-[#f2ede514] bg-[#09090b]"
        data-node-id="4:45"
      >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-9 sm:gap-[32px] sm:px-10 sm:py-14 lg:px-[112px] lg:py-[80px]">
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
          className="grid w-full grid-cols-1 gap-4 sm:gap-[24px] md:grid-cols-2 lg:grid-cols-[356fr_414fr_396fr]"
          data-node-id="28:79"
        >
          {/* Card 1: Driver Profile (Horizontal Pit-Pass header on mobile, tall card on desktop) */}
          <TelemetryReveal delay={0.05} className="h-full">
            <div data-cfd-obstacle="true" className="h-full">
              <SpotlightSurface
              className="hover-lift-card flex h-full flex-col justify-between gap-3.5 rounded-[14px] border border-[#653039] bg-[#121216] p-4 sm:gap-[16px] sm:rounded-[16px] sm:p-[20px] lg:min-h-[630px]"
              glowColor="rgba(200, 16, 46, 0.14)"
            >
              <div className="relative z-10 flex flex-col gap-3.5 sm:gap-[16px]">
                {/* Mobile Horizontal Header / Desktop Tall Portrait */}
                <div className="flex flex-row items-center gap-3.5 sm:flex-col sm:items-stretch sm:gap-[16px]">
                  <div
                    className="group/portrait relative size-[88px] shrink-0 overflow-hidden rounded-[10px] bg-[#0d0d11] sm:aspect-[315/305] sm:h-auto sm:w-full"
                    data-node-id="28:81"
                  >
                    <img
                      alt="Portrait of Kunal Rathi"
                      decoding="async"
                      loading="eager"
                      className="pointer-events-none absolute left-[-36.55%] top-[-61.37%] h-[210%] w-[168.41%] max-w-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/portrait:scale-[1.03]"
                      src="/assets/kunal-portrait.webp"
                    />
                    <AnimatePresence>
                      {tunnelActive && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#c8102e]/12 via-transparent to-[#09090b]/45"
                        >
                          {!shouldReduce && (
                            <motion.div
                              className="loop-anim absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff474c]/85 to-transparent shadow-[0_0_12px_#ff474c]"
                              animate={inView ? { y: [0, 290, 0] } : undefined}
                              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                            />
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Driver Identity */}
                  <div className="flex min-w-0 flex-1 flex-col gap-1" data-node-id="28:85">
                    <p
                      className="font-syne text-[20px] font-bold leading-tight text-[#f4efe6] sm:text-[27px] sm:leading-[32px]"
                      data-node-id="28:86"
                    >
                      KUNAL RATHI
                    </p>
                    <p
                      className="font-sans text-[12px] font-normal leading-snug text-[#beb6a8] sm:text-[14px] sm:leading-[20px]"
                      data-node-id="28:87"
                    >
                      Computer Science Undergrad | IIIT Nagpur
                    </p>
                    {/* Inline Tunnel Trigger on Mobile */}
                    <button
                      type="button"
                      onClick={toggleTunnel}
                      aria-pressed={tunnelActive}
                      className={`telemetry-btn mt-1.5 inline-flex w-fit cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 font-sans text-[11.5px] font-medium whitespace-nowrap sm:hidden ${
                        tunnelActive
                          ? 'bg-[#c8102e] text-[#f4efe6] shadow-[0_0_14px_rgba(200,16,46,0.5)]'
                          : 'bg-[#f4efe6] text-[#09090b]'
                      }`}
                    >
                      {tunnelActive ? 'Tunnel Live · Stop 💨' : 'Turn on Tunnel 💨'}
                    </button>
                  </div>
                </div>

                <div className="h-px w-full bg-[#343139]" data-node-id="28:88" />

                {/* Biography */}
                <div className="flex flex-col gap-1.5 text-[13px] sm:gap-[8px] sm:text-[14px]" data-node-id="28:89">
                  <p
                    className="font-mono font-extrabold leading-normal text-[#c8102e]"
                    data-node-id="28:90"
                  >
                    {`// DRIVER LOG`}
                  </p>
                  <p
                    className="font-sans font-normal leading-[19px] text-[#beb6a8] sm:leading-[20px]"
                    data-node-id="28:91"
                  >
                    Specializing in full-stack architecture, systems engineering, and AI
                    integration. Driven to transform ambitious ideas into clean, reliable, and
                    thoughtfully engineered software.
                  </p>
                </div>
              </div>

              {/* Tunnel Launcher Button on Desktop/Tablet */}
              <div className="relative z-10 hidden pt-2 sm:block">
                <motion.button
                  type="button"
                  onClick={toggleTunnel}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                  aria-pressed={tunnelActive}
                  className={`telemetry-btn inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-[20px] py-[10px] font-sans text-[14px] font-medium whitespace-nowrap ${
                    tunnelActive
                      ? 'bg-[#c8102e] text-[#f4efe6] shadow-[0_0_22px_rgba(200,16,46,0.55)]'
                      : 'bg-[#f4efe6] text-[#09090b] hover:shadow-[0_6px_20px_rgba(244,239,230,0.2)]'
                  }`}
                  data-node-id="36:181"
                >
                  <span>
                    {tunnelActive ? 'Tunnel Live · Stop 💨🏎️' : 'Turn on Tunnel 💨🏎️'}
                  </span>
                </motion.button>
              </div>
            </SpotlightSurface>
            </div>
          </TelemetryReveal>

          {/* Card 2: Technical Specifications */}
          <TelemetryReveal delay={0.12} className="h-full">
            <div data-cfd-obstacle="true" className="h-full">
              <SpotlightSurface
              className="hover-lift-card flex h-full flex-col justify-between gap-3 rounded-[14px] border border-[#2c2a31] bg-[#121216] p-4 sm:gap-[10px] sm:rounded-[16px] sm:p-[20px] lg:min-h-[630px]"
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
            </div>
          </TelemetryReveal>

          {/* Card 3: Interactive CFD Aero Wind Tunnel Simulator */}
          <TelemetryReveal delay={0.18} className="h-full md:col-span-2 lg:col-span-1">
            <div data-cfd-obstacle="true" className="h-full">
              <SpotlightSurface
              className={`hover-lift-card flex h-full flex-col overflow-hidden rounded-[16px] border transition-colors duration-300 lg:min-h-[630px] ${
                tunnelActive
                  ? 'border-[#ff474c]/80 bg-[#121216] shadow-[0_0_32px_rgba(200,16,46,0.28)]'
                  : 'border-[#2c2a31] bg-[#121216]'
              }`}
              glowColor="rgba(255, 71, 76, 0.16)"
            >
              {/* Interactive CFD Wind Tunnel Chamber */}
              <div
                onClick={toggleTunnel}
                className="group/tunnel relative aspect-[394/322] w-full cursor-pointer overflow-hidden"
                data-node-id="28:147"
              >
                <img
                  alt="Formula 1 chassis aerodynamic wind-tunnel blueprint"
                  decoding="async"
                  loading="eager"
                  className="pointer-events-none absolute left-[-353.92%] top-[-128.41%] h-[383.52%] w-[553%] max-w-none"
                  src="/assets/f1-chassis-blueprint.webp"
                />

                {/* Real-Time Canvas CFD Particle Wind Tunnel (reacts to mouse smoke probe & sliders) */}
                <WindTunnelCanvas
                  active={tunnelActive}
                  windSpeed={windSpeed}
                  wingAngle={wingAngle}
                  density={streamDensity}
                  drsOpen={drsOpen}
                  inView={inView}
                  reducedMotion={Boolean(shouldReduce)}
                />

                {/* HUD Overlay Badges */}
                <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 rounded-full border border-[#f2ede526] bg-[#09090b]/92 px-2.5 py-1">
                    <span
                      className={`loop-anim animate-telemetry-pulse h-1.5 w-1.5 rounded-full ${
                        tunnelActive ? 'bg-[#53d68c]' : 'bg-[#ff474c]'
                      }`}
                    />
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#f4efe6]">
                      {tunnelActive ? `CFD LIVE · MACH ${machVal}` : 'HOVER PROBE · CLICK TO LAUNCH'}
                    </span>
                  </div>
                  <div className="rounded-full border border-[#ff474c]/45 bg-[#09090b]/85 px-2.5 py-1 font-mono text-[9px] text-[#ff666b]">
                    DF {downforceN} N
                  </div>
                </div>
              </div>

              <div className="h-px w-full bg-[#2c2a31]" data-node-id="28:148" />

              {/* Interactive Aero Tuning Controls */}
              <div
                className="relative z-10 flex flex-1 flex-col justify-between gap-2.5 p-4 sm:gap-[11px] sm:p-[20px]"
                data-node-id="28:149"
              >
                <div className="flex flex-col gap-[11px]">
                  <div className="flex items-center justify-between">
                    <p
                      className="font-mono text-[12px] font-normal leading-[16px] text-[#ff666b]"
                      data-node-id="28:150"
                    >
                      {`VEHICLE & SYSTEMS METRICS`}
                    </p>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#beb6a8]/70">
                      DRAG TO TUNE
                    </span>
                  </div>

                  {/* Interactive Metric 1: Wind Speed */}
                  <div className="flex w-full flex-col gap-[4px]">
                    <div className="flex w-full items-center justify-between font-mono font-normal">
                      <label htmlFor="tunnel-wind" className="text-[12px] leading-[16px] text-[#beb6a8]">
                        WIND SPEED
                      </label>
                      <span className="text-[15px] leading-[20px] tabular-nums text-[#f4efe6]">
                        {windSpeed.toFixed(1)}%
                      </span>
                    </div>
                    <div className="relative flex h-[12px] items-center">
                      <div className="h-[4px] w-full overflow-hidden rounded-[2px] bg-[#343139]">
                        <div
                          className="h-full w-full origin-left rounded-[2px] bg-[#ff666b] transition-transform duration-100"
                          style={{ transform: `scaleX(${windSpeed / 100})` }}
                        />
                      </div>
                      <input
                        id="tunnel-wind"
                        type="range"
                        min={20}
                        max={100}
                        step={0.5}
                        value={windSpeed}
                        onChange={(e) => {
                          setWindSpeed(Number(e.target.value));
                          setTunnelActive(true);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label="Wind speed percentage"
                      />
                    </div>
                  </div>

                  {/* Interactive Metric 2: Rear Wing Angle */}
                  <div className="flex w-full flex-col gap-[4px]">
                    <div className="flex w-full items-center justify-between font-mono font-normal">
                      <label htmlFor="tunnel-wing" className="text-[12px] leading-[16px] text-[#beb6a8]">
                        REAR WING ANGLE
                      </label>
                      <span className="text-[15px] leading-[20px] tabular-nums text-[#f4efe6]">
                        {wingAngle} °
                      </span>
                    </div>
                    <div className="relative flex h-[12px] items-center">
                      <div className="h-[4px] w-full overflow-hidden rounded-[2px] bg-[#343139]">
                        <div
                          className="h-full w-full origin-left rounded-[2px] bg-[#ff666b] transition-transform duration-100"
                          style={{ transform: `scaleX(${Math.min(1, wingAngle / 32)})` }}
                        />
                      </div>
                      <input
                        id="tunnel-wing"
                        type="range"
                        min={4}
                        max={32}
                        step={1}
                        value={wingAngle}
                        onChange={(e) => {
                          const angle = Number(e.target.value);
                          setWingAngle(angle);
                          setDrsOpen(angle <= 14);
                          setTunnelActive(true);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label="Rear wing angle in degrees"
                      />
                    </div>
                  </div>

                  {/* Interactive Metric 3: Streamline Density */}
                  <div className="flex w-full flex-col gap-[4px]">
                    <div className="flex w-full items-center justify-between font-mono font-normal">
                      <label htmlFor="tunnel-density" className="text-[12px] leading-[16px] text-[#beb6a8]">
                        STREAMLINE DENSITY
                      </label>
                      <span className="text-[15px] leading-[20px] tabular-nums text-[#f4efe6]">
                        {streamDensity.toFixed(1)}%
                      </span>
                    </div>
                    <div className="relative flex h-[12px] items-center">
                      <div className="h-[4px] w-full overflow-hidden rounded-[2px] bg-[#343139]">
                        <div
                          className="h-full w-full origin-left rounded-[2px] bg-[#ff666b] transition-transform duration-100"
                          style={{ transform: `scaleX(${streamDensity / 100})` }}
                        />
                      </div>
                      <input
                        id="tunnel-density"
                        type="range"
                        min={30}
                        max={100}
                        step={0.5}
                        value={streamDensity}
                        onChange={(e) => {
                          setStreamDensity(Number(e.target.value));
                          setTunnelActive(true);
                        }}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        aria-label="Streamline density percentage"
                      />
                    </div>
                  </div>

                  <div className="my-0.5 h-px w-full bg-[#343139]" data-node-id="28:169" />

                  {/* DRS Chip */}
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={toggleDrs}
                      aria-pressed={drsOpen}
                      className={`telemetry-btn inline-flex h-[28px] cursor-pointer items-center gap-2 rounded-[8px] border px-[10px] font-roboto-mono text-[15px] font-medium transition-[border-color,background-color,color,box-shadow] duration-200 ${
                        drsOpen
                          ? 'border-[#53d68c] bg-[#17392d] text-[#edf2f4] shadow-[0_0_8px_rgba(83,214,140,0.42)]'
                          : 'border-[#ff666b]/55 bg-[#2a151b] text-[#f4efe6]'
                      }`}
                      data-node-id="36:231"
                    >
                      <span>{drsOpen ? 'DRS: ON' : 'DRS: DOWNFORCE'}</span>
                    </button>
                    <span className="font-mono text-[10px] text-[#beb6a8]/75">
                      {drsOpen ? 'LOW DRAG SLOT' : 'MAX VORTEX'}
                    </span>
                  </div>
                </div>

                {/* Run Wind Simulation Button */}
                <motion.button
                  type="button"
                  onClick={toggleTunnel}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                  aria-pressed={tunnelActive}
                  className={`telemetry-btn flex h-[34px] w-full cursor-pointer items-center gap-[8px] rounded-[4px] border px-[10px] font-roboto-mono text-[15px] font-medium text-[#edf2f4] ${
                    tunnelActive
                      ? 'border-[#53d68c] bg-[#17392d] shadow-[0_0_14px_rgba(83,214,140,0.45)]'
                      : 'border-[#ff5351] bg-[#4a252b] shadow-[0_0_8px_rgba(255,83,81,0.46)] hover:bg-[#5c2a32]'
                  }`}
                  data-node-id="36:218"
                >
                  <img
                    alt=""
                    decoding="async"
                    className={`h-[10px] w-[9px] shrink-0 transition-transform duration-200 ${
                      tunnelActive ? 'scale-110' : ''
                    }`}
                    src="/assets/icon-run-play.svg"
                  />
                  <span className="truncate">
                    {tunnelActive ? 'Wind Tunnel Active · Stop' : 'Run the Wind Simulation'}
                  </span>
                </motion.button>
              </div>
            </SpotlightSurface>
            </div>
          </TelemetryReveal>
        </div>
      </div>
    </section>
    </>
  );
}
