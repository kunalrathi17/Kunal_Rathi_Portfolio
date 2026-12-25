import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TELEMETRY_EASE } from './MotionPrimitives';

export interface LapCelebrationEvent {
  id: number;
  lapNumber: number;
  lapTimeSec: string;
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

const F1_PALETTE = ['#ff474c', '#f4efe6', '#f5b841', '#53d68c', '#ff7c76'];

export function LapCelebration({ event, onDismiss }: LapCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(onDismiss, 3600);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  useEffect(() => {
    if (!event) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks: FireworkSpark[] = [];

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 130 + Math.random() * 240;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.65,
          color: F1_PALETTE[(i + Math.floor(Math.random() * 3)) % F1_PALETTE.length],
          size: 1.8 + Math.random() * 2.2,
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;

    /* Launch staggered firecracker salvos across screen */
    spawnBurst(w * 0.22, h * 0.28, 38);
    spawnBurst(w * 0.78, h * 0.26, 38);

    const t1 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.2, 46), 340);
    const t2 = window.setTimeout(() => spawnBurst(w * 0.32, h * 0.42, 34), 680);
    const t3 = window.setTimeout(() => spawnBurst(w * 0.68, h * 0.4, 34), 920);
    const t4 = window.setTimeout(() => spawnBurst(w * 0.48, h * 0.3, 40), 1320);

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
        s.vy += 260 * dt; // Gravity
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

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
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
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      cancelAnimationFrame(raf);
    };
  }, [event]);

  return (
    <AnimatePresence>
      {event && (
        <div
          key={event.id}
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
        >
          {/* Full-screen GPU Fireworks / Firecrackers Canvas */}
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

          {/* Checkered Flag Celebration Banner */}
          <div className="flex w-full justify-center px-4 pt-20">
            <motion.div
              initial={{ opacity: 0, y: -24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.95 }}
              transition={{ duration: 0.35, ease: TELEMETRY_EASE }}
              className="pointer-events-auto flex items-center gap-4 rounded-[14px] border border-[#f5b841]/70 bg-[#121216]/95 px-5 py-3.5 shadow-[0_14px_40px_rgba(200,16,46,0.45)] backdrop-blur-md"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#c8102e] to-[#7a0a1c] text-[20px] shadow-[0_0_16px_rgba(200,16,46,0.6)]">
                🏁
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5b841]">
                  CHECKERED FLAG // LAP 0{event.lapNumber} COMPLETE
                </p>
                <p className="font-syne text-[18px] font-bold text-[#f4efe6] sm:text-[20px]">
                  Lap Time: {event.lapTimeSec}s · Top {event.topSpeedKmh} KM/H
                </p>
              </div>
              <button
                type="button"
                onClick={onDismiss}
                className="telemetry-btn ml-2 cursor-pointer rounded-full border border-[#f2ede526] px-2.5 py-1 font-mono text-[10px] text-[#beb6a8] hover:border-[#f4efe6] hover:text-[#f4efe6]"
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
