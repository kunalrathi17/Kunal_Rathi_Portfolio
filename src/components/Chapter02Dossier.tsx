import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  SPEC_SHEET_ROWS,
  TROPHY_DECK_CARDS,
  type CredentialCategory,
  type TrophyDeckCard,
} from '../data/portfolioData';
import {
  CountUpMetric,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

const FILTER_TABS: CredentialCategory[] = ['ALL', 'PARTICIPATED', 'WON', 'CERTS'];

interface Chapter02DossierProps {
  onOpenCvModal: () => void;
}

export function Chapter02Dossier({ onOpenCvModal }: Chapter02DossierProps) {
  const [filter, setFilter] = useState<CredentialCategory>('ALL');
  const [activeCard, setActiveCard] = useState<TrophyDeckCard | null>(null);
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();

  const visibleCards =
    filter === 'ALL'
      ? TROPHY_DECK_CARDS
      : TROPHY_DECK_CARDS.filter((item) => item.id === filter);

  const totalVerified = TROPHY_DECK_CARDS.reduce(
    (sum, card) => sum + card.entries.length,
    0
  );

  useEffect(() => {
    if (!activeCard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCard(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCard]);

  return (
    <section
      id="driver"
      ref={loopRef}
      data-offscreen={!inView ? 'true' : 'false'}
      className="relative w-full bg-[#09090b]"
      data-node-id="4:78"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-9 sm:gap-[40px] sm:px-10 sm:py-14 lg:px-16 lg:py-[80px] xl:px-[112px]">
        {/* Section Header */}
        <div className="flex flex-col items-start gap-[8px]" data-node-id="4:79">
          <TelemetryReveal yOffset={10}>
            <p
              className="font-mono text-[13px] font-extrabold leading-normal text-[#ff666b] sm:text-[14px]"
              data-node-id="4:80"
            >
              {`ABOUT & CREDENTIALS`}
            </p>
          </TelemetryReveal>
          <TelemetryText
            text="Driver dossier"
            className="font-syne text-[32px] font-bold leading-[1.125] text-[#f4efe6] sm:text-[40px] lg:text-[44px] lg:leading-[50px]"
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
                      <CountUpMetric value={totalVerified} padZero durationMs={750} />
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

                  {/* Trophy Summary Cards Grid: number + designing symbol; click to open list modal */}
                  <motion.div
                    layout
                    className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 min-[480px]:grid min-[480px]:grid-cols-3 min-[480px]:gap-[10.3px] min-[480px]:overflow-visible min-[480px]:pb-0"
                    data-node-id="42:113"
                  >
                    <AnimatePresence mode="popLayout">
                      {visibleCards.map((card) => (
                        <motion.button
                          key={card.id}
                          type="button"
                          layout
                          onClick={() => setActiveCard(card)}
                          aria-label={`View ${card.modalTitle} (${card.entries.length})`}
                          initial={{ opacity: 0, scale: 0.94, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -6 }}
                          transition={{ duration: 0.24, ease: TELEMETRY_EASE }}
                          whileHover={shouldReduce ? undefined : { y: -3, scale: 1.018 }}
                          whileTap={{ scale: 0.97 }}
                          className="telemetry-btn group relative flex min-h-[132px] w-[148px] shrink-0 cursor-pointer snap-start flex-col items-center justify-between overflow-hidden rounded-[12px] border border-[#35353f] px-[8px] pt-[9px] pb-[10px] text-center hover:border-[#74333b] min-[480px]:min-h-[140px] min-[480px]:w-auto"
                          style={{
                            backgroundImage:
                              'linear-gradient(180deg, rgba(14, 16, 21, 0.4) 0%, rgba(17, 18, 25, 0.12) 100%), linear-gradient(90deg, rgb(26, 26, 32) 0%, rgb(26, 26, 32) 100%)',
                          }}
                        >
                          {/* Inset credential bezel */}
                          <div
                            className="pointer-events-none absolute inset-[3px] rounded-[8.7px] border"
                            style={{ borderColor: card.borderTint }}
                          />
                          {/* Illuminated top accent bar */}
                          <div
                            className="pointer-events-none absolute left-1/2 top-0 h-[2.4px] w-[42px] -translate-x-1/2 rounded-[1.6px] transition-transform duration-300 group-hover:scale-x-[1.38]"
                            style={{
                              backgroundImage: `linear-gradient(90deg, transparent 0%, ${card.accentColor} 25%, ${card.accentColor} 75%, transparent 100%)`,
                              boxShadow: `0 0 8px ${card.accentColor}`,
                            }}
                          />
                          {/* Designing symbol cropped from sprite */}
                          <div className="relative aspect-[107.275/66.749] w-full max-w-[96px] overflow-hidden">
                            <img
                              alt={card.modalTitle}
                              decoding="async"
                              loading="eager"
                              className="pointer-events-none absolute max-w-none transition-transform duration-300 group-hover:scale-105"
                              style={{
                                left: card.spriteLeft,
                                top: card.spriteTop,
                                width: card.spriteWidth,
                                height: card.spriteHeight,
                              }}
                              src="/assets/trophy-deck-sprite.webp"
                            />
                          </div>
                          {/* Number + Short Category Label */}
                          <div className="relative z-10 flex w-full flex-col items-center gap-[2px] pt-[2px]">
                            <p
                              className="font-syne text-[26px] font-bold leading-none tabular-nums text-[#f4efe6]"
                              style={{ textShadow: `0 0 14px ${card.borderTint}` }}
                            >
                              {String(card.entries.length).padStart(2, '0')}
                            </p>
                            <p className="font-mono text-[8.5px] font-bold tracking-[0.08em] text-[#beb6a8] transition-colors group-hover:text-[#f4efe6]">
                              {card.shortLabel}
                            </p>
                          </div>
                        </motion.button>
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

      {/* Trophy Category List Modal */}
      <AnimatePresence>
        {activeCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveCard(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/80 p-3 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeCard.modalTitle}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: TELEMETRY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] border border-[#74333b] bg-[#121216] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:max-h-[calc(100dvh-2rem)] sm:p-6"
            >
              <div className="mb-4 flex shrink-0 items-start justify-between gap-3 border-b border-[#2b2a31] pb-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border bg-[#1a1a20] font-syne text-[18px] font-bold text-[#f4efe6]"
                    style={{
                      borderColor: activeCard.borderTint,
                      boxShadow: `0 0 12px ${activeCard.borderTint}`,
                    }}
                  >
                    {String(activeCard.entries.length).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p
                      className="font-mono text-[10.5px] font-bold uppercase tracking-wider"
                      style={{ color: activeCard.accentColor }}
                    >
                      TROPHY ROOM // {activeCard.shortLabel}
                    </p>
                    <h3 className="break-words font-syne text-[18px] font-bold text-[#f4efe6] sm:text-[22px]">
                      {activeCard.modalTitle}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCard(null)}
                  className="telemetry-btn shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#f2ede526] bg-[#1a1a20] px-3 py-1 font-mono text-[11px] text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f4efe6]"
                >
                  ESC ✕
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pr-1">
                {activeCard.entries.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-3 rounded-[10px] border border-[#2c2a31] bg-[#17171d] px-3.5 py-3 transition-colors hover:border-[#74333b]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 font-mono text-[11px] font-bold text-[#ff666b]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <p className="font-sans text-[14px] font-semibold text-[#f4efe6]">
                            {entry.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#a5a5ad]">
                            {entry.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#38383f] bg-[#1a1a20] px-2.5 py-0.5 font-mono text-[10px] text-[#beb6a8]">
                        {entry.meta}
                      </span>
                    </div>

                    {entry.imageSrc && (
                      <div className="overflow-hidden rounded-[8px] border border-[#2c2a31] bg-[#0d0d11]">
                        <img
                          src={entry.imageSrc}
                          alt={entry.title}
                          loading="lazy"
                          className="h-auto w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
