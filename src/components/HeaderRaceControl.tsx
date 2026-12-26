import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_CHANNELS } from '../data/portfolioData';
import { TELEMETRY_EASE } from './MotionPrimitives';

export function HeaderRaceControl() {
  const [activeId, setActiveId] = useState<string>('systems');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const ids = NAV_CHANNELS.map((c) => c.id);
    let raf = 0;

    const updateActiveChannel = () => {
      raf = 0;
      if (window.scrollY < 420) {
        setActiveId('systems');
        return;
      }
      const anchorY = 180;
      let currentId = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          currentId = id;
        }
      }
      setActiveId(currentId);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateActiveChannel);
    };

    updateActiveChannel();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-[#f2ede514] bg-[#09090b]/96"
      data-node-id="4:3"
    >
      <div className="mx-auto flex h-[56px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-[80px]">
        {/* Brand Badge */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="telemetry-btn group flex shrink-0 items-center gap-[10px]"
          data-node-id="4:4"
        >
          <img
            alt="KR17 Constructor Emblem"
            decoding="async"
            loading="eager"
            className="size-[30px] shrink-0 transition-transform duration-200 group-hover:scale-105"
            src="/kr17-logo.svg"
            data-node-id="4:5"
          />
          <div className="flex items-center gap-1.5" data-node-id="4:6">
            <span className="hidden rounded-[4px] bg-[#c8102e] px-[6px] py-[2px] font-mono text-[10.5px] font-bold leading-normal text-[#f4efe6] sm:inline-block">
              KR17
            </span>
            <span
              className="font-syne text-[14.5px] font-bold leading-normal whitespace-nowrap text-[#f4efe6] transition-colors duration-150 group-hover:text-white sm:text-[15px]"
              data-node-id="4:7"
            >
              Kunal Rathi
            </span>
          </div>
        </a>

        {/* Desktop Race Control Navigation */}
        <nav
          aria-label="Race Control Channels"
          className="hidden items-center gap-[4px] overflow-hidden rounded-[6px] bg-[#121216] p-[2px] lg:flex"
          data-node-id="4:8"
        >
          {NAV_CHANNELS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`telemetry-btn relative flex h-[28px] shrink-0 cursor-pointer items-center gap-[4px] overflow-hidden rounded-[4px] px-[8px] ${
                  isActive
                    ? 'text-[#09090b]'
                    : 'border border-[#beb6a8]/70 bg-[#1a1a20] text-[#f4efe6] hover:border-[#f4efe6]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="race-control-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-[4px] bg-[#f4efe6]"
                  />
                )}
                {isActive && (
                  <span className="relative z-10 h-[14px] w-[3px] shrink-0 rounded-[1px] bg-[#c8102e]" />
                )}
                <span
                  className={`relative z-10 font-mono text-[10px] font-normal leading-[12px] ${
                    isActive ? 'text-[#09090b]' : 'text-[#beb6a8]'
                  }`}
                >
                  {item.channel}
                </span>
                <span
                  className={`relative z-10 h-[10px] w-px shrink-0 ${
                    isActive ? 'bg-[#09090b]' : 'bg-[#beb6a8]'
                  }`}
                />
                <span
                  className={`relative z-10 font-sans text-[12px] font-medium uppercase leading-[16px] tracking-[0.04em] whitespace-nowrap ${
                    isActive ? 'text-[#09090b]' : 'text-[#f4efe6]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right F1 Pill + Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <a
            href="#play"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('play');
            }}
            aria-label="Jump to Track Telemetry"
            className="telemetry-btn relative flex h-[26px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f4efe6] px-2 hover:shadow-[0_0_14px_rgba(200,16,46,0.4)] sm:h-[30px] sm:w-[74px] sm:px-[20px] sm:py-[10px]"
            data-node-id="4:17"
          >
            <div className="flex flex-none items-center justify-center" data-node-id="36:194">
              <div className="-scale-y-100 flex-none">
                <div className="relative h-[22px] w-[120px] sm:h-[30px] sm:w-[164px]">
                  <img
                    alt="Formula 1 badge"
                    decoding="async"
                    loading="eager"
                    className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
                    src="/assets/f1-logo.webp"
                  />
                </div>
              </div>
            </div>
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle Race Control Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="telemetry-btn flex h-[30px] items-center gap-1.5 rounded-[6px] border border-[#f2ede526] bg-[#1a1a20] px-2.5 font-mono text-[11px] uppercase text-[#f4efe6] lg:hidden"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#c8102e]" />
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: TELEMETRY_EASE }}
            className="overflow-hidden border-t border-[#f2ede514] bg-[#09090b]/98 px-4 pb-4 pt-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV_CHANNELS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`telemetry-btn flex items-center gap-2 rounded-[6px] border px-3 py-2.5 text-left ${
                      isActive
                        ? 'border-[#f4efe6] bg-[#f4efe6] text-[#09090b]'
                        : 'border-[#beb6a8]/35 bg-[#121216] text-[#f4efe6]'
                    }`}
                  >
                    {isActive && <span className="h-3.5 w-[3px] rounded-full bg-[#c8102e]" />}
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? 'text-[#09090b]' : 'text-[#c8102e]'
                      }`}
                    >
                      {item.channel}
                    </span>
                    <span className="font-sans text-[11px] font-medium uppercase tracking-[0.04em]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
