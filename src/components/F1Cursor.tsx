import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const TRAIL_LIFETIME_MS = 260;

export function F1Cursor() {
  const shouldReduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const cursorOpacity = useMotionValue(0);
  const hoverScale = useMotionValue(1);
  const cursorAngle = useMotionValue(-35);

  /* Ultra-snappy pointer tracking for the F1 nose tip */
  const x = useSpring(rawX, { stiffness: 950, damping: 42, mass: 0.25 });
  const y = useSpring(rawY, { stiffness: 950, damping: 42, mass: 0.25 });
  const scale = useSpring(hoverScale, { stiffness: 420, damping: 28 });
  const rotate = useSpring(cursorAngle, { stiffness: 320, damping: 26 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<TrailPoint[]>([]);
  const rafRef = useRef<number>(0);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (shouldReduce || typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (mq.matches) {
      setEnabled(true);
    }
  }, [shouldReduce]);

  useEffect(() => {
    if (!enabled || shouldReduce || typeof window === 'undefined') return;

    document.documentElement.classList.add('f1-cursor-active');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const drawTrail = () => {
      rafRef.current = 0;
      if (!ctx || !canvas) return;

      const now = performance.now();
      const pts = pointsRef.current.filter((p) => now - p.t <= TRAIL_LIFETIME_MS);
      pointsRef.current = pts;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (pts.length >= 2) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ageRatio = 1 - (now - p1.t) / TRAIL_LIFETIME_MS;
          const progressRatio = i / pts.length;
          const alpha = Math.max(0, Math.min(1, ageRatio * progressRatio));

          /* Outer neon crimson taillight bloom */
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(200, 16, 46, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 10 * progressRatio + 2;
          ctx.stroke();

          /* Inner bright ERS taillight filament */
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(255, 71, 76, ${(alpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = 3.2 * progressRatio + 0.8;
          ctx.stroke();

          /* Hot white-red LED center core near cursor tail */
          if (progressRatio > 0.55) {
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(255, 220, 215, ${(alpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = 1.4 * progressRatio;
            ctx.stroke();
          }
        }
      }

      if (pts.length > 0) {
        rafRef.current = requestAnimationFrame(drawTrail);
      }
    };

    const scheduleDraw = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(drawTrail);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.innerWidth < 1024) {
        cursorOpacity.set(0);
        return;
      }

      const cx = e.clientX;
      const cy = e.clientY;
      rawX.set(cx);
      rawY.set(cy);
      cursorOpacity.set(1);

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], [data-interactive="true"]')
      );
      hoverScale.set(isInteractive ? 1.18 : 1);

      /* Dynamic subtle tilt toward travel vector while staying pointer-locked */
      const prev = lastPosRef.current;
      if (prev) {
        const dx = cx - prev.x;
        const dy = cy - prev.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 2) {
          const clampTilt = Math.max(-18, Math.min(18, dx * 0.45));
          cursorAngle.set(-35 + clampTilt);
        }
      }
      lastPosRef.current = { x: cx, y: cy };

      /* Emit trail from the rear taillight of the angled F1 nose cursor */
      const angleRad = ((cursorAngle.get() + 90) * Math.PI) / 180;
      const tailOffsetX = Math.cos(angleRad) * 18;
      const tailOffsetY = Math.sin(angleRad) * 18;

      pointsRef.current.push({
        x: cx + tailOffsetX,
        y: cy + tailOffsetY,
        t: performance.now(),
      });
      if (pointsRef.current.length > 26) {
        pointsRef.current.shift();
      }
      scheduleDraw();
    };

    const onDown = () => {
      hoverScale.set(0.88);
    };
    const onUp = () => {
      hoverScale.set(1);
    };
    const onLeave = () => {
      cursorOpacity.set(0);
      pointsRef.current = [];
      lastPosRef.current = null;
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove('f1-cursor-active');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, shouldReduce, rawX, rawY, cursorOpacity, hoverScale, cursorAngle]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* High-FPS Red Taillight Trail Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

      {/* Custom Formula 1 Aero Racer Cursor (tip locked exactly at hotspot 0,0) */}
      <motion.div
        className="pointer-events-none absolute left-0 top-0"
        style={{
          x,
          y,
          opacity: cursorOpacity,
        }}
      >
        <motion.div
          style={{
            scale,
            rotate,
            transformOrigin: '0px 0px',
          }}
          className="-ml-[13px] -mt-[2px]"
        >
          <svg
            width="28"
            height="34"
            viewBox="0 0 28 34"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_0_8px_rgba(200,16,46,0.55)]"
          >
            {/* Front Wing Endplates (Tip sits at x=14, y=2 -> matches -ml-[13px] -mt-[2px]) */}
            <path d="M5 10L14 2L23 10L20 12.5L14 8.5L8 12.5L5 10Z" fill="#C8102E" />
            <path d="M7.5 10.5L14 4.5L20.5 10.5" stroke="#F4EFE6" strokeWidth="1.1" strokeLinecap="round" />

            {/* Front Tires */}
            <rect x="3.5" y="10.5" width="4.2" height="7" rx="1.4" fill="#1A1A20" stroke="#454552" strokeWidth="0.8" />
            <rect x="20.3" y="10.5" width="4.2" height="7" rx="1.4" fill="#1A1A20" stroke="#454552" strokeWidth="0.8" />

            {/* Carbon Nose & Monocoque */}
            <path
              d="M14 3.5L16.8 12.5L18.2 22.5L16 28.5H12L9.8 22.5L11.2 12.5L14 3.5Z"
              fill="#121216"
              stroke="#F4EFE6"
              strokeOpacity="0.85"
              strokeWidth="0.9"
            />
            {/* Racing Red Livery Stripe */}
            <path d="M14 5.5L15.4 13.5L15 24H13L12.6 13.5L14 5.5Z" fill="#C8102E" />

            {/* Halo & Cockpit */}
            <ellipse cx="14" cy="18" rx="2.1" ry="3.2" fill="#09090B" stroke="#F4EFE6" strokeWidth="0.7" />
            <circle cx="14" cy="17.8" r="1.1" fill="#FF474C" />

            {/* Rear Tires */}
            <rect x="4" y="21.5" width="4.6" height="8" rx="1.5" fill="#1A1A20" stroke="#454552" strokeWidth="0.8" />
            <rect x="19.4" y="21.5" width="4.6" height="8" rx="1.5" fill="#1A1A20" stroke="#454552" strokeWidth="0.8" />

            {/* Rear Wing */}
            <rect x="8.5" y="27.5" width="11" height="3.2" rx="1" fill="#C8102E" stroke="#F4EFE6" strokeWidth="0.6" />

            {/* ERS Glowing Red Rain-Light / Taillight */}
            <circle cx="14" cy="31.5" r="2.2" fill="#FF474C" />
            <circle cx="14" cy="31.5" r="1" fill="#FFF2F0" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
