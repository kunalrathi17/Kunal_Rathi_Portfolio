import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CREDENTIALS,
  SPEC_SHEET_ROWS,
  type CredentialCategory,
} from '../data/portfolioData';
import {
  CountUpMetric,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

const FILTER_TABS: CredentialCategory[] = ['ALL', 'HACKATHONS', 'CERTS', 'SHIPPED'];

interface Chapter02DossierProps {
  onOpenCvModal: () => void;
}

export function Chapter02Dossier({ onOpenCvModal }: Chapter02DossierProps) {
  const [filter, setFilter] = useState<CredentialCategory>('ALL');
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const visibleCredentials =
    filter === 'ALL'
      ? CREDENTIALS
      : CREDENTIALS.filter((item) => item.category === filter);

  return (
    <section
      id="driver"
      ref={loopRef}
      data-offscreen={!inView ? 'true' : 'false'}
      className="relative w-full bg-[#09090b]"
      data-node-id="4:78"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-9 sm:gap-[40px] sm:px-10 sm:py-14 lg:px-[112px] lg:py-[80px]">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-[8px]" data-node-id="4:79">
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
              data-node-id="4:80"
            >
              {`ABOUT & CREDENTIALS`}
            </p>
          </TelemetryReveal>
          <TelemetryText
            text="Driver dossier"
            className="font-syne text-[36px] font-bold leading-normal text-[#f4efe6] sm:text-[40px] lg:text-[44px]"
          />
        </div>

        {/* 2-Column Content */}
        <div
          className="grid w-full grid-cols-1 items-start gap-[32px] lg:grid-cols-2"
          data-node-id="4:82"
        >
          {/* Left: Trophy Room · Credentials Deck */}
          <TelemetryReveal delay={0.05} className="w-full">
            <div
              className="w-full overflow-hidden rounded-[16px] bg-[#09090b] lg:px-[24px] lg:py-[24px]"
              data-node-id="4:83"
            >
              <div
                className="relative flex w-full flex-col overflow-hidden rounded-[15.893px] border-[1.271px] border-[#74333b] shadow-[0_0_16px_rgba(0,0,0,0.55)]"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, rgba(16, 13, 18, 0.05) 0%, rgba(8, 9, 13, 0.38) 56%, rgba(67, 24, 28, 0.34) 100%), linear-gradient(90deg, rgb(18, 18, 22) 0%, rgb(18, 18, 22) 100%)',
                }}
                data-node-id="42:76"
              >
                {/* Deck Header */}
                <div
                  className="relative flex min-h-[67.5px] w-full flex-wrap items-center justify-between gap-3 border-b border-[#303038] bg-gradient-to-r from-[#32181d] via-[#17171d] via-45% to-[#131419] px-4 py-3 sm:px-[23px]"
                  data-node-id="42:77"
                >
                  <img
                    alt=""
                    decoding="async"
                    className="pointer-events-none absolute inset-0 size-full object-cover opacity-80"
                    src="/assets/diagonal-graphite-texture.svg"
                  />

                  <div
                    className="relative z-10 flex items-center gap-[8px]"
                    data-node-id="42:81"
                  >
                    <div
                      className="relative aspect-[21.455/22.25] w-[21.455px] shrink-0 overflow-hidden"
                      data-node-id="42:82"
                    >
                      <img
                        alt="Trophy icon"
                        decoding="async"
                        loading="eager"
                        className="pointer-events-none absolute left-[-248.15%] top-[-210.71%] h-[2132.14%] w-[2759.26%] max-w-none"
                        src="/assets/trophy-deck-sprite.webp"
                      />
                    </div>
                    <p
                      className="font-mono text-[11px] font-bold leading-[16px] text-[#ee7469] sm:text-[12.3px]"
                      data-node-id="42:84"
                    >
                      {`TROPHY ROOM // CREDENTIALS DECK`}
                    </p>
                  </div>

                  {/* Verification Counter */}
                  <div
                    className="relative z-10 flex h-[35px] items-center gap-[6.5px] rounded-[8px] border border-[#33353d] bg-[#1a1a20] pl-[9.5px] pr-[14px]"
                    data-node-id="42:85"
                  >
                    <div className="relative size-[5.5px] shrink-0">
                      <img
                        alt=""
                        decoding="async"
                        className="loop-anim animate-telemetry-pulse size-full"
                        src="/assets/verification-light.svg"
                      />
                    </div>
                    <p className="font-sans text-[19.8px] font-semibold leading-[24.6px] text-[#f4efe6]">
                      <CountUpMetric value={4} padZero durationMs={750} />
                    </p>
                    <div className="font-mono text-[7.5px] leading-[10.3px] text-[#a5a5ad]">
                      <p>CREDENTIALS</p>
                      <p>VERIFIED</p>
                    </div>
                    <span className="loop-anim animate-telemetry-pulse ml-1 size-[4px] rounded-full bg-[#b25256] shadow-[0_0_5px_rgba(232,75,83,0.7)]" />
                  </div>

                  {/* 11 Telemetry Ticks */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[6px] right-[20px] hidden items-center gap-[3.2px] sm:flex"
                  >
                    {[
                      'bg-[#62aa8829]',
                      'bg-[#62aa8833]',
                      'bg-[#62aa8840]',
                      'bg-[#62aa884a]',
                      'bg-[#62aa8857]',
                      'bg-[#62aa8861]',
                      'bg-[#d75f5a6e]',
                      'bg-[#d75f5a78] shadow-[0_0_3px_#e45a568c]',
                      'bg-[#d75f5a85] shadow-[0_0_3px_#e45a568c]',
                      'bg-[#d75f5a8f] shadow-[0_0_3px_#e45a568c]',
                      'bg-[#d75f5a9c] shadow-[0_0_3px_#e45a568c]',
                    ].map((cls, i) => (
                      <span
                        key={i}
                        className={`h-[1.6px] w-[3.2px] rounded-[0.8px] ${cls}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Credential Browser */}
                <div
                  className="relative z-10 flex flex-col px-4 pt-[15px] pb-[18px] sm:px-[22px]"
                  data-node-id="42:101"
                >
                  {/* Filters */}
                  <div
                    className="flex flex-wrap items-center gap-[8px]"
                    data-node-id="42:102"
                  >
                    {FILTER_TABS.map((tab) => {
                      const selected = filter === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setFilter(tab)}
                          className={`telemetry-btn relative flex h-[26px] cursor-pointer items-center justify-center rounded-[14.3px] border px-[13px] font-mono text-[10.7px] leading-[13.5px] transition-colors ${
                            selected
                              ? 'border-[#a84548] text-[#f8d5ce] drop-shadow-[0_0_5.5px_rgba(188,50,58,0.48)]'
                              : 'border-[#38383f] bg-[#1a1a20] text-[#b5b4be] hover:border-[#74333b] hover:text-[#f4efe6]'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="dossier-filter-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-[14.3px] bg-gradient-to-b from-[#59202a] to-[#3f1e26]"
                            />
                          )}
                          <span className="relative z-10">{tab}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Separator */}
                  <div className="my-[14px] h-[0.8px] w-full bg-[#2b2a31]" />

                  {/* Credential Cards Grid: crisp horizontal swipe carousel on mobile, 3-col bento above 480px */}
                  <motion.div
                    layout
                    className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 min-[480px]:grid min-[480px]:grid-cols-3 min-[480px]:gap-[10.3px] min-[480px]:overflow-visible min-[480px]:pb-0"
                    data-node-id="42:113"
                  >
                    <AnimatePresence mode="popLayout">
                      {visibleCredentials.map((cred) => (
                        <motion.div
                          key={cred.id}
                          layout
                          initial={{ opacity: 0, scale: 0.94, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -6 }}
                          transition={{ duration: 0.24, ease: TELEMETRY_EASE }}
                          whileHover={shouldReduce ? undefined : { y: -3, scale: 1.018 }}
                          className="group relative flex min-h-[126px] w-[148px] shrink-0 snap-start flex-col items-center overflow-hidden rounded-[12px] border border-[#35353f] px-[5px] pt-[7px] pb-[8px] min-[480px]:min-h-[134px] min-[480px]:w-auto"
                          style={{
                            backgroundImage:
                              'linear-gradient(180deg, rgba(14, 16, 21, 0.4) 0%, rgba(17, 18, 25, 0.12) 100%), linear-gradient(90deg, rgb(26, 26, 32) 0%, rgb(26, 26, 32) 100%)',
                          }}
                        >
                          {/* Inset credential bezel */}
                          <div
                            className="pointer-events-none absolute inset-[3px] rounded-[8.7px] border"
                            style={{ borderColor: cred.borderTint }}
                          />
                          {/* Illuminated top accent bar */}
                          <div
                            className="pointer-events-none absolute left-1/2 top-0 h-[2.4px] w-[42px] -translate-x-1/2 rounded-[1.6px] transition-transform duration-300 group-hover:scale-x-[1.38]"
                            style={{
                              backgroundImage: `linear-gradient(90deg, transparent 0%, ${cred.accentColor} 25%, ${cred.accentColor} 75%, transparent 100%)`,
                              boxShadow: `0 0 8px ${cred.accentColor}`,
                            }}
                          />
                          {/* Artwork cropped cleanly from sprite */}
                          <div className="relative aspect-[107.275/66.749] w-full max-w-[108px] overflow-hidden">
                            <img
                              alt={cred.title}
                              decoding="async"
                              loading="eager"
                              className="pointer-events-none absolute max-w-none transition-transform duration-300 group-hover:scale-105"
                              style={{
                                left: cred.spriteLeft,
                                top: cred.spriteTop,
                                width: cred.spriteWidth,
                                height: cred.spriteHeight,
                              }}
                              src="/assets/trophy-deck-sprite.webp"
                            />
                          </div>
                          {/* Details */}
                          <div className="relative z-10 flex w-full flex-col items-center gap-[3px] pt-[3px] text-center">
                            <p className="font-mono text-[9.1px] font-bold leading-[12px] text-[#f4efe6]">
                              {cred.title}
                            </p>
                            <div className="font-sans text-[9.5px] font-normal leading-[12.7px] text-[#b6b3b7]">
                              <p>{cred.line1}</p>
                              <p>{cred.line2}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* Deck Footer */}
                <div
                  className="relative z-10 flex flex-col gap-[14px] border-t border-[#333039] bg-gradient-to-r from-[#101117f2] via-[#101016de] via-55% to-[#35191d8f] px-4 py-[22px] sm:px-[22px]"
                  data-node-id="42:146"
                >
                  <p
                    className="font-mono text-[11.5px] font-normal leading-[15px] text-[#b7b0b2] sm:text-[12px]"
                    data-node-id="42:148"
                  >
                    {`Practical engineering with race-day discipline // Kunal Rathi`}
                  </p>

                  <div
                    className="flex flex-wrap items-center gap-[11px]"
                    data-node-id="4:88"
                  >
                    <motion.button
                      type="button"
                      onClick={onOpenCvModal}
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                      className="telemetry-btn flex h-[34px] cursor-pointer items-center justify-center rounded-[17.5px] border border-[#dedad7] bg-[#faf7f2] px-[17px] font-sans text-[12.3px] font-medium text-[#111116] hover:shadow-[0_4px_16px_rgba(250,247,242,0.22)]"
                      data-node-id="4:89"
                    >
                      View / Download CV
                    </motion.button>

                    <motion.a
                      href="https://wa.me/919225527769"
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: 0.16, ease: TELEMETRY_EASE }}
                      className="telemetry-btn flex h-[34px] items-center justify-center rounded-[17.5px] border border-[#77363b] bg-[#121216] px-[18px] font-sans text-[12.3px] font-medium text-[#f2ede5] hover:border-[#c8102e] hover:bg-[#1e1216]"
                      data-node-id="4:91"
                    >
                      WhatsApp direct
                    </motion.a>
                  </div>
                </div>

                {/* Chassis Corner Trims SVG Overlay */}
                <img
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 z-20 size-full"
                  src="/assets/chassis-corner-trims.svg"
                />
              </div>
            </div>
          </TelemetryReveal>

          {/* Right: Engineering Spec Sheet · Super License #17 */}
          <TelemetryReveal delay={0.14} className="w-full">
            <div
              className="hover-lift-card flex w-full flex-col gap-2.5 rounded-[14px] bg-[#f4efe6] p-4 sm:gap-[14px] sm:rounded-[16px] sm:p-[28px]"
              data-node-id="4:93"
            >
              <p
                className="font-mono text-[11px] font-medium leading-normal text-[#c8102e]"
                data-node-id="4:94"
              >
                ENGINEERING SPEC SHEET · SUPER LICENSE #17
              </p>
              <p
                className="font-syne text-[22px] font-bold leading-normal text-[#09090b]"
                data-node-id="4:95"
              >
                Kunal Rathi
              </p>

              {SPEC_SHEET_ROWS.map((row, idx) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{
                    duration: 0.4,
                    delay: 0.08 + idx * 0.045,
                    ease: TELEMETRY_EASE,
                  }}
                  className="group flex w-full flex-wrap items-center justify-between gap-2 border border-[#0a0a0d1a] px-2 pb-[10px] pt-1 transition-colors duration-150 hover:border-[#c8102e]/35 hover:bg-[#09090b]/[0.025]"
                >
                  <p className="font-mono text-[10px] font-normal text-[#09090b]">
                    {row.label}
                  </p>
                  {row.href ? (
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[11px] font-medium text-[#c8102e] underline-offset-4 transition-opacity duration-150 hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    <p
                      className={`font-mono text-[11px] font-medium ${
                        row.isRed ? 'text-[#c8102e]' : 'text-[#09090b]'
                      }`}
                    >
                      {row.value}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          </TelemetryReveal>
        </div>
      </div>
    </section>
  );
}
