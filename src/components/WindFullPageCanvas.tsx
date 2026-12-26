import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TELEMETRY_EASE } from './MotionPrimitives';

interface WindFullPageCanvasProps {
  active: boolean;
  windSpeed: number; // 20..100
  wingAngle: number; // 4..32
  density: number; // 30..100
  drsOpen: boolean;
}

interface AirFilament {
  x: number;
  baseY: number;
  len: number;
  speedMul: number;
  width: number;
  alpha: number;
  hue: 'red' | 'cream' | 'aero';
  freq: number;
  phase: number;
}

interface ObstacleBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cy: number;
  halfH: number;
}

export function WindFullPageCanvas({
  active,
  windSpeed,
  wingAngle,
  density,
  drsOpen,
}: WindFullPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cfgRef = useRef({ windSpeed, wingAngle, density, drsOpen });
  const ptrRef = useRef({ x: -500, y: -500, inside: false });

  useEffect(() => {
    cfgRef.current = { windSpeed, wingAngle, density, drsOpen };
  }, [windSpeed, wingAngle, density, drsOpen]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let obstacles: ObstacleBox[] = [];

    const readObstacles = () => {
      const nodes = document.querySelectorAll<HTMLElement>('[data-cfd-obstacle="true"]');
      const next: ObstacleBox[] = [];
      nodes.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < vh) {
          next.push({
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
            cy: r.top + r.height * 0.5,
            halfH: r.height * 0.5,
          });
        }
      });
      obstacles = next;
    };

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readObstacles();
    };

    resize();

    const POOL = 210;
    const filaments: AirFilament[] = Array.from({ length: POOL }, (_, i) => ({
      x: ((i * 79) % Math.max(800, vw + 180)) - 120,
      baseY: ((i * 137.508) % 100) / 100, // golden-angle spread across viewport height
      len: 44 + ((i * 37) % 118),
      speedMul: 0.72 + ((i * 19) % 58) / 100,
      width: i % 9 === 0 ? 2.2 : i % 3 === 0 ? 1.5 : 1.0,
      alpha: 0.22 + ((i * 23) % 45) / 100,
      hue: i % 6 === 0 ? 'aero' : i % 2 === 0 ? 'red' : 'cream',
      freq: 0.012 + ((i * 7) % 15) * 0.001,
      phase: (i * 0.85) % (Math.PI * 2),
    }));

    const onPointerMove = (e: PointerEvent) => {
      ptrRef.current = { x: e.clientX, y: e.clientY, inside: true };
    };
    const onPointerLeave = () => {
      ptrRef.current.inside = false;
    };
    const onScroll = () => {
      readObstacles();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let obstacleRefreshTick = 0;

    const evalY = (px: number, rawY: number, turbAmp: number) => {
      let y = rawY;

      /* Ambient aerodynamic shear wave across chamber */
      y += Math.sin(px * 0.0065 + elapsed * 3.8 + rawY * 0.02) * turbAmp;

      /* Deflect smoothly around the 3 Bento cards inside #systems */
      for (let j = 0; j < obstacles.length; j++) {
        const ob = obstacles[j];
        if (px > ob.left - 75 && px < ob.right + 160) {
          const distY = y - ob.cy;
          const absDistY = Math.abs(distY);
          const influenceY = ob.halfH + 46;
          if (absDistY < influenceY) {
            const sign = distY >= 0 ? 1 : -1;
            const norm = 1 - absDistY / influenceY;
            if (px <= ob.right + 12) {
              // Leading-edge bow deflection around card bezel
              const cx = (ob.left + ob.right) * 0.5;
              const rx = Math.max(80, (ob.right - ob.left) * 0.65);
              const dome = Math.exp(-Math.pow((px - cx) / rx, 2));
              y += sign * norm * dome * (18 + turbAmp * 1.4);
            } else {
              // Trailing-edge Karman vortex wake behind card right edge
              const wakeX = px - ob.right;
              const wakeDecay = Math.exp(-wakeX / 135);
              y +=
                sign *
                norm *
                wakeDecay *
                Math.sin(wakeX * 0.09 - elapsed * 14) *
                (8 + turbAmp * 2.1);
            }
          }
        }
      }

      /* Interactive cursor aero probe obstacle & downstream vortex slipstream */
      const ptr = ptrRef.current;
      if (ptr.inside) {
        const dx = px - ptr.x;
        const dy = y - ptr.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 118 && dist > 1) {
          const push = Math.pow(1 - dist / 118, 1.4) * 34;
          y += (dy / dist) * push;
        }
        if (dx > 0 && dx < 210 && Math.abs(dy) < 52) {
          const wakeEnv = (1 - dx / 210) * (1 - Math.abs(dy) / 52);
          y += Math.sin(dx * 0.14 - elapsed * 18) * wakeEnv * 11;
        }
      }

      return y;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;

      obstacleRefreshTick += dt;
      if (obstacleRefreshTick > 0.25) {
        obstacleRefreshTick = 0;
        readObstacles();
      }

      const cfg = cfgRef.current;
      const count = Math.max(48, Math.round((cfg.density / 100) * POOL));
      const speedPx = (340 + (cfg.windSpeed / 100) * 1180) * (cfg.drsOpen ? 1.16 : 1);
      const turbAmp = 1.6 + ((cfg.wingAngle - 4) / 28) * (cfg.drsOpen ? 7.5 : 15.5);

      ctx.clearRect(0, 0, vw, vh);

      /* Subtle atmospheric windward edge mist gradient */
      const leftMist = ctx.createLinearGradient(0, 0, 140, 0);
      leftMist.addColorStop(
        0,
        cfg.drsOpen ? 'rgba(83, 214, 140, 0.09)' : 'rgba(200, 16, 46, 0.11)'
      );
      leftMist.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = leftMist;
      ctx.fillRect(0, 0, 140, vh);

      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const f = filaments[i];
        f.x += speedPx * f.speedMul * dt;
        if (f.x - f.len > vw + 120) {
          f.x = -24;
        }

        const rawY = f.baseY * vh;
        const lenScale = 0.7 + (cfg.windSpeed / 100) * 0.85;
        const segLen = f.len * lenScale;
        const x0 = f.x - segLen;
        const x1 = f.x - segLen * 0.5;
        const x2 = f.x;

        const y0 = evalY(x0, rawY, turbAmp);
        const y1 = evalY(x1, rawY, turbAmp);
        const y2 = evalY(x2, rawY, turbAmp);

        /* Outer trailing slipstream wake */
        ctx.lineWidth = f.width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        if (f.hue === 'red') {
          ctx.strokeStyle = `rgba(255, 71, 76, ${(f.alpha * 0.34).toFixed(2)})`;
        } else if (f.hue === 'aero' && cfg.drsOpen) {
          ctx.strokeStyle = `rgba(83, 214, 140, ${(f.alpha * 0.34).toFixed(2)})`;
        } else {
          ctx.strokeStyle = `rgba(244, 239, 230, ${(f.alpha * 0.2).toFixed(2)})`;
        }
        ctx.stroke();

        /* Crisp pressurized leading-edge filament */
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        if (f.hue === 'red') {
          ctx.strokeStyle = `rgba(255, 96, 102, ${(f.alpha * 0.88).toFixed(2)})`;
        } else if (f.hue === 'aero' && cfg.drsOpen) {
          ctx.strokeStyle = `rgba(148, 245, 194, ${(f.alpha * 0.85).toFixed(2)})`;
        } else {
          ctx.strokeStyle = `rgba(244, 239, 230, ${(f.alpha * 0.62).toFixed(2)})`;
        }
        ctx.stroke();
      }

      /* Glowing Pressure Stagnation Shock Halo around Cursor Tip */
      const ptr = ptrRef.current;
      if (ptr.inside) {
        const g = ctx.createRadialGradient(ptr.x, ptr.y, 4, ptr.x, ptr.y, 76);
        g.addColorStop(
          0,
          cfg.drsOpen ? 'rgba(83, 214, 140, 0.24)' : 'rgba(255, 71, 76, 0.28)'
        );
        g.addColorStop(1, 'rgba(255, 71, 76, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 76, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  const machStr = ((windSpeed / 100) * (drsOpen ? 0.29 : 0.25)).toFixed(2);

  return (
    <AnimatePresence>
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[40] overflow-hidden"
        >
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

          {/* Floating Corner Tunnel Telemetry Readout */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: TELEMETRY_EASE }}
            className="fixed bottom-4 left-4 z-[42] flex items-center gap-2 rounded-full border border-[#ff474c]/55 bg-[#09090b]/90 px-3.5 py-1.5 shadow-[0_0_24px_rgba(200,16,46,0.38)] sm:bottom-6 sm:left-6"
          >
            <span className="size-2 rounded-full bg-[#53d68c] shadow-[0_0_8px_#53d68c]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#f4efe6] sm:text-[11px]">
              FULL-CHAMBER WIND · MACH {machStr} · {Math.round(windSpeed)}%
            </span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
