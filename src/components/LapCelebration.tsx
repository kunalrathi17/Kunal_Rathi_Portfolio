import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TELEMETRY_EASE } from './MotionPrimitives';

export interface LapCelebrationEvent {
  id: number;
  lapNumber: number;
  lapTimeFormatted: string;
  topSpeedKmh: number;
}

interface LapCelebrationProps {
  event: LapCelebrationEvent | null;
  onDismiss: () => void;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const F1_PALETTE = ['#ff474c', '#f4efe6', '#c8102e', '#53d68c', '#ff7c76'];

/* Lightweight Animated Checkered Flag (6 columns × 4 checkered rows rippling smoothly in 3D wind) */
function WavingCheckeredFlag({ reducedMotion }: { reducedMotion: boolean }) {
  const cols = 10;
  const rows = 5;
  const colW = 7.4;
  const cellH = 8.4;

  return (
    <div className="relative flex shrink-0 items-center justify-center" aria-hidden="true">
      <svg
        width="96"
        height="64"
        viewBox="0 0 96 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Tilted Carbon-Crimson Flagpole */}
        <line
          x1="14"
          y1="8"
          x2="8"
          y2="60"
          stroke="#BEB6A8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="14.2" cy="7.5" r="2.6" fill="#FF474C" />

        {/* Rippling Multi-Strip Checkered Cloth */}
        <g transform="translate(15, 10) rotate(-4)">
          {Array.from({ length: cols }, (_, cIdx) => (
            <g
              key={cIdx}
              className={reducedMotion ? undefined : 'flag-strip-wave'}
              style={
                reducedMotion
                  ? undefined
                  : {
                      animationDelay: `${cIdx * 55}ms`,
                      transformOrigin: `${cIdx * colW}px 20px`,
                    }
              }
            >
              {Array.from({ length: rows }, (_, rIdx) => {
                const isLight = (cIdx + rIdx) % 2 === 0;
                const shade = (cIdx % 3) * 0.08;
                return (
                  <rect
                    key={rIdx}
                    x={cIdx * colW}
                    y={rIdx * cellH}
                    width={colW + 0.35}
                    height={cellH + 0.2}
                    fill={isLight ? '#F4EFE6' : '#14141A'}
                    fillOpacity={isLight ? 1 - shade : 0.96}
                  />
                );
              })}
              {/* Subtle top/bottom cloth trim */}
              <rect
                x={cIdx * colW}
                y={0}
                width={colW + 0.35}
                height={1.4}
                fill="#C8102E"
                fillOpacity="0.85"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export function LapCelebration({ event, onDismiss }: LapCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const shouldReduce = Boolean(useReducedMotion());

  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(() => onDismissRef.current(), 1500);
    return () => window.clearTimeout(timer);
  }, [event]);

  useEffect(() => {
    if (!event || shouldReduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sparks: FireworkSpark[] = [];

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 120 + Math.random() * 210;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.55,
          color: F1_PALETTE[(i + Math.floor(Math.random() * 3)) % F1_PALETTE.length],
          size: 1.7 + Math.random() * 1.9,
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;

    spawnBurst(w * 0.2, h * 0.22, 32);
    spawnBurst(w * 0.8, h * 0.22, 32);
    const t1 = window.setTimeout(() => spawnBurst(w * 0.16, h * 0.42, 26), 340);

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const prevX = s.x;
        const prevY = s.y;
        s.vy += 240 * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (sparks.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(t1);
      cancelAnimationFrame(raf);
    };
  }, [event, shouldReduce]);

  return (
    <AnimatePresence>
      {event && (
        <div
          key={event.id}
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
        >
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

          {/* Compact Waving Checkered Flag Lap Banner */}
          <div className="flex w-full justify-center px-4 pt-16 sm:pt-20">
            <motion.div
              initial={{ opacity: 0, y: -22, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={{ duration: 0.34, ease: TELEMETRY_EASE }}
              className="pointer-events-auto flex items-center gap-3 rounded-[14px] border border-[#ff474c]/75 bg-[#121216]/96 px-3.5 py-2.5 shadow-[0_14px_38px_rgba(200,16,46,0.42)] sm:gap-4 sm:px-5 sm:py-3"
            >
              <WavingCheckeredFlag reducedMotion={shouldReduce} />

              <div className="flex flex-col gap-0.5">
                <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#ff474c] sm:text-[10.5px]">
                  CHECKERED FLAG · SILVERSTONE LAP 0{event.lapNumber}
                </p>
                <p className="font-syne text-[16px] font-bold text-[#f4efe6] tabular-nums sm:text-[19px]">
                  {event.lapTimeFormatted} · Top {event.topSpeedKmh} KM/H
                </p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close lap notification"
                className="telemetry-btn ml-1 cursor-pointer rounded-full border border-[#f2ede526] px-2.5 py-1 font-mono text-[10px] text-[#beb6a8] hover:border-[#f4efe6] hover:text-[#f4efe6]"
              >
                ✕
              </button>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
