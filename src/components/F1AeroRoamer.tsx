import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface F1AeroRoamerProps {
  active: boolean;
}

const TRAIL_COUNT = 7;

export function F1AeroRoamer({ active }: F1AeroRoamerProps) {
  const shouldReduce = useReducedMotion();
  const craftRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (!active || shouldReduce || typeof window === 'undefined') return;

    const craft = craftRef.current;
    if (!craft) return;

    const history: Array<{ x: number; y: number }> = [];
    const startTime = performance.now();
    let raf = 0;
    let currentAngle = -12;
    let visible = !document.hidden;

    const sampleFlightPos = (sec: number, vw: number, vh: number) => {
      /* Safe viewport envelope keeping craft comfortably in view */
      const marginX = Math.max(48, vw * 0.08);
      const marginY = Math.max(68, vh * 0.11);
      const spanX = vw - marginX * 2;
      const spanY = vh - marginY * 2;

      /* Irrational-ratio Lissajous + gentle drift mimics organic free-roam swoops */
      const nx =
        0.5 +
        0.31 * Math.sin(sec * 0.43 + 0.4) +
        0.14 * Math.cos(sec * 0.89 - 1.1) +
        0.05 * Math.sin(sec * 1.47);
      const ny =
        0.48 +
        0.27 * Math.sin(sec * 0.57 + 1.9) +
        0.15 * Math.cos(sec * 1.07 + 0.3) +
        0.06 * Math.sin(sec * 1.73);

      return {
        x: marginX + Math.max(0, Math.min(1, nx)) * spanX,
        y: marginY + Math.max(0, Math.min(1, ny)) * spanY,
      };
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sec = (now - startTime) / 1000;

      const pos = sampleFlightPos(sec, vw, vh);
      const ahead = sampleFlightPos(sec + 0.05, vw, vh);

      const targetAngle =
        (Math.atan2(ahead.y - pos.y, ahead.x - pos.x) * 180) / Math.PI;
      let delta = targetAngle - currentAngle;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;
      currentAngle += delta * 0.16;

      craft.style.opacity = '1';
      craft.style.transform = `translate3d(${(pos.x - 24).toFixed(1)}px, ${(pos.y - 16).toFixed(
        1
      )}px, 0) rotate(${currentAngle.toFixed(1)}deg)`;

      /* Record lightweight trail history every frame */
      const tailRad = ((currentAngle + 180) * Math.PI) / 180;
      history.unshift({
        x: pos.x + Math.cos(tailRad) * 14,
        y: pos.y + Math.sin(tailRad) * 14,
      });
      if (history.length > TRAIL_COUNT * 3) {
        history.pop();
      }

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const dot = trailRefs.current[i];
        if (!dot) continue;
        const sample = history[i * 3] || history[history.length - 1] || pos;
        const fade = 1 - i / TRAIL_COUNT;
        dot.style.opacity = (fade * 0.72).toFixed(2);
        dot.style.transform = `translate3d(${(sample.x - 4).toFixed(1)}px, ${(
          sample.y - 4
        ).toFixed(1)}px, 0) scale(${(0.35 + fade * 0.75).toFixed(2)})`;
      }

      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, shouldReduce]);

  if (!active || shouldReduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
    >
      {/* Lightweight Fading Aero-Spark Trail */}
      {Array.from({ length: TRAIL_COUNT }, (_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="absolute left-0 top-0 size-[8px] rounded-full opacity-0 will-change-transform"
          style={{
            background:
              idx % 2 === 0
                ? 'radial-gradient(circle, #ffe58f 0%, #f5b841 48%, transparent 78%)'
                : 'radial-gradient(circle, #ff7c76 0%, #c8102e 55%, transparent 80%)',
          }}
        />
      ))}

      {/* Winged F1 Championship Speedster (nose points +X, rotates cleanly with path tangent) */}
      <div
        ref={craftRef}
        className="absolute left-0 top-0 opacity-0 will-change-transform"
        style={{ width: 48, height: 32 }}
      >
        <svg
          width="48"
          height="32"
          viewBox="0 0 48 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="f1RoamerCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3c4" />
              <stop offset="45%" stopColor="#f5b841" />
              <stop offset="85%" stopColor="#c8102e" />
              <stop offset="100%" stopColor="#121216" />
            </radialGradient>
            <linearGradient id="f1RoamerWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff6d6" stopOpacity="0.94" />
              <stop offset="55%" stopColor="#f5b841" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#ff474c" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Soft Golden-Red Ambient Halo (radial gradient, zero CSS blur filter!) */}
          <circle cx="23" cy="16" r="14" fill="rgba(245, 184, 65, 0.14)" />

          {/* Top & Bottom Fluttering Aero Delta Wings */}
          <g className="aero-wing-top" style={{ transformOrigin: '22px 14px' }}>
            <path
              d="M23 14 C18 4, 8 1.5, 4.5 5.5 C7.5 10, 14 13, 21 15 Z"
              fill="url(#f1RoamerWing)"
              stroke="#ffe58f"
              strokeOpacity="0.85"
              strokeWidth="0.65"
            />
          </g>
          <g className="aero-wing-bottom" style={{ transformOrigin: '22px 18px' }}>
            <path
              d="M23 18 C18 28, 8 30.5, 4.5 26.5 C7.5 22, 14 19, 21 17 Z"
              fill="url(#f1RoamerWing)"
              stroke="#ffe58f"
              strokeOpacity="0.85"
              strokeWidth="0.65"
            />
          </g>

          {/* Sleek Carbon & Red F1 Aero Body (facing East +X) */}
          {/* Front Wing Tip at right (x=43, y=16) */}
          <path
            d="M36 10.5 L42.5 16 L36 21.5 L34 19.5 L37.2 16 L34 12.5 Z"
            fill="#C8102E"
            stroke="#FFF2D6"
            strokeWidth="0.7"
          />
          {/* Rear DRS Spoiler Wing at tail (x=11) */}
          <rect
            x="9.5"
            y="10.8"
            width="3.2"
            height="10.4"
            rx="1.2"
            fill="#121216"
            stroke="#F5B841"
            strokeWidth="0.75"
          />
          {/* Central Monocoque Chassis + Tires */}
          <rect x="29" y="10.2" width="5.5" height="3" rx="1" fill="#18181D" stroke="#F4EFE6" strokeOpacity="0.6" strokeWidth="0.5" />
          <rect x="29" y="18.8" width="5.5" height="3" rx="1" fill="#18181D" stroke="#F4EFE6" strokeOpacity="0.6" strokeWidth="0.5" />
          <rect x="13" y="10" width="6" height="3.2" rx="1" fill="#18181D" stroke="#F4EFE6" strokeOpacity="0.6" strokeWidth="0.5" />
          <rect x="13" y="18.8" width="6" height="3.2" rx="1" fill="#18181D" stroke="#F4EFE6" strokeOpacity="0.6" strokeWidth="0.5" />

          {/* Tapered Fuselage */}
          <path
            d="M12 13.8 L22 12.2 L38 14.3 L41.5 16 L38 17.7 L22 19.8 L12 18.2 Z"
            fill="#121216"
            stroke="#F5B841"
            strokeWidth="0.85"
          />
          {/* Glowing Golden-Crimson F1 Cockpit Core */}
          <ellipse cx="25" cy="16" rx="5.2" ry="3.2" fill="url(#f1RoamerCore)" />
          {/* Tail ERS Rain Light */}
          <circle cx="9.2" cy="16" r="2.1" fill="#FF474C" />
          <circle cx="9.2" cy="16" r="0.9" fill="#FFF7E0" />
        </svg>
      </div>
    </div>
  );
}
