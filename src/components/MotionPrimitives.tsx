import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

export const TELEMETRY_EASE = [0.22, 1, 0.36, 1] as const;
export const DRAMATIC_EASE = [0.19, 1, 0.22, 1] as const;

export function useOffscreenPause<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, inView };
}

export function RaceScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent"
    >
      <motion.div
        className="h-full w-full origin-left bg-gradient-to-r from-[#c8102e] via-[#ff474c] to-[#f4efe6]"
        style={{ scaleX }}
      />
    </div>
  );
}

export function TelemetryCursor() {
  const shouldReduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const ringScale = useMotionValue(1);
  const auraOpacity = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.45 });
  const smoothScale = useSpring(ringScale, { stiffness: 360, damping: 26 });

  const auraX = useSpring(rawX, { stiffness: 120, damping: 24, mass: 0.8 });
  const auraY = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.8 });

  useEffect(() => {
    if (shouldReduce || typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.innerWidth < 1024) {
        auraOpacity.set(0);
        return;
      }
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      auraOpacity.set(1);
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], [data-interactive="true"]')
      );
      ringScale.set(isInteractive ? 1.55 : 1);
    };

    const onLeave = () => {
      auraOpacity.set(0);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [shouldReduce, rawX, rawY, ringScale, auraOpacity]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65] overflow-hidden">
      {/* Soft GPU ambient crimson spotlight */}
      <motion.div
        className="absolute -left-[210px] -top-[210px] h-[420px] w-[420px] rounded-full"
        style={{
          x: auraX,
          y: auraY,
          opacity: auraOpacity,
          background:
            'radial-gradient(circle, rgba(200, 16, 46, 0.11) 0%, rgba(200, 16, 46, 0.04) 38%, transparent 72%)',
        }}
      />
      {/* Precision telemetry reticle */}
      <motion.div
        className="absolute -left-[13px] -top-[13px] flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[#ff474c]/60 mix-blend-difference"
        style={{
          x,
          y,
          scale: smoothScale,
          opacity: auraOpacity,
        }}
      >
        <span className="h-[3px] w-[3px] rounded-full bg-[#ff474c]" />
      </motion.div>
    </div>
  );
}

interface TelemetryRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  style?: CSSProperties;
}

export function TelemetryReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 18,
  style,
}: TelemetryRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.56, delay, ease: TELEMETRY_EASE }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

interface TelemetryTextProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'p' | 'span';
  staggerMs?: number;
  immediate?: boolean;
}

export function TelemetryText({
  text,
  className = '',
  delay = 0,
  as = 'h2',
  staggerMs = 45,
  immediate = false,
}: TelemetryTextProps) {
  const words = text.split(' ');
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 'some' } })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerMs / 1000,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: '0.55em' },
              visible: {
                opacity: 1,
                y: '0em',
                transition: { duration: 0.48, ease: DRAMATIC_EASE },
              },
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface CountUpMetricProps {
  value: number;
  padZero?: boolean;
  decimals?: number;
  suffix?: string;
  className?: string;
  durationMs?: number;
  delayMs?: number;
  ready?: boolean;
}

export function CountUpMetric({
  value,
  padZero = false,
  decimals = 0,
  suffix = '',
  className = '',
  durationMs = 950,
  delayMs = 0,
  ready = true,
}: CountUpMetricProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduce = useReducedMotion();

  const formatZero = () => {
    const formatted = decimals > 0 ? (0).toFixed(decimals) : '0';
    return `${padZero ? `0${formatted}` : formatted}${suffix}`;
  };

  const formatFinal = () => {
    const formatted = decimals > 0 ? value.toFixed(decimals) : String(value);
    return `${padZero && value < 10 ? `0${formatted}` : formatted}${suffix}`;
  };

  const [display, setDisplay] = useState<string>(() =>
    shouldReduce ? formatFinal() : formatZero()
  );

  useEffect(() => {
    if (shouldReduce) {
      setDisplay(formatFinal());
      return;
    }
    if (!inView || !ready) {
      setDisplay(formatZero());
      return;
    }

    let raf = 0;
    let delayTimer = 0;

    const startCount = () => {
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = value * eased;
        if (decimals > 0) {
          setDisplay(`${current.toFixed(decimals)}${suffix}`);
        } else {
          const rounded = Math.round(current);
          setDisplay(`${padZero && rounded < 10 ? `0${rounded}` : rounded}${suffix}`);
        }
        if (progress < 1) {
          raf = requestAnimationFrame(step);
        } else {
          setDisplay(formatFinal());
        }
      };
      raf = requestAnimationFrame(step);
    };

    if (delayMs > 0) {
      delayTimer = window.setTimeout(startCount, delayMs);
    } else {
      startCount();
    }

    return () => {
      if (delayTimer) window.clearTimeout(delayTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inView, ready, shouldReduce, value, padZero, decimals, suffix, durationMs, delayMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
}

interface SpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  glowColor?: string;
  onClick?: () => void;
}

export function SpotlightSurface({
  children,
  className = '',
  style,
  glowColor = 'rgba(200, 16, 46, 0.16)',
  onClick,
}: SpotlightSurfaceProps) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`group relative overflow-hidden ${className}`}
      style={style}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[230px] -top-[230px] z-0 size-[460px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform group-hover:opacity-100"
        style={{
          x: mouseX,
          y: mouseY,
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}
