import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface F1AeroRoamerProps {
  active: boolean;
}

const TRAIL_COUNT = 8;

export function F1AeroRoamer({ active }: F1AeroRoamerProps) {
  const shouldReduce = useReducedMotion();
  const boundsRef = useRef<HTMLDivElement | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (!active || shouldReduce || typeof window === 'undefined') return;

    const bounds = boundsRef.current;
    const car = carRef.current;
    if (!bounds || !car) return;

    const pickRandomTarget = (curX: number, curY: number) => {
      const w = bounds.clientWidth || 1000;
      const h = bounds.clientHeight || 600;
      const mx = Math.max(48, w * 0.06);
      const my = Math.max(54, h * 0.09);

      let tx = mx + Math.random() * Math.max(80, w - mx * 2);
      let ty = my + Math.random() * Math.max(80, h - my * 2);

      /* Encourage wide, relaxed exploring across the hero stage */
      for (let attempt = 0; attempt < 4; attempt++) {
        if (Math.hypot(tx - curX, ty - curY) >= Math.min(w, h) * 0.3) break;
        tx = mx + Math.random() * Math.max(80, w - mx * 2);
        ty = my + Math.random() * Math.max(80, h - my * 2);
      }

      const speed = 74 + Math.random() * 92;
      const dwellDuration = 2.4 + Math.random() * 3.4;
      return { tx, ty, speed, dwellDuration };
    };

    const initW = bounds.clientWidth || 1000;
    const initH = bounds.clientHeight || 600;
    let x = initW * (0.58 + Math.random() * 0.25);
    let y = initH * (0.18 + Math.random() * 0.25);
    let headingRad = Math.PI * (0.8 + Math.random() * 0.45);
    let speed = 92;
    let legAge = 0;
    let leg = pickRandomTarget(x, y);

    const history: Array<{ x: number; y: number }> = [];
    let raf = 0;
    let last = performance.now();
    let visible = !document.hidden;
    let wanderSeed = Math.random() * 100;

    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;

      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      legAge += dt;
      wanderSeed += dt;

      const w = bounds.clientWidth || 1000;
      const h = bounds.clientHeight || 600;

      if (Math.hypot(leg.tx - x, leg.ty - y) < 82 || legAge > leg.dwellDuration) {
        leg = pickRandomTarget(x, y);
        legAge = 0;
      }

      const casualSway =
        0.26 * Math.sin(wanderSeed * 1.1) + 0.15 * Math.cos(wanderSeed * 0.63);
      const desiredRad = Math.atan2(leg.ty - y, leg.tx - x) + casualSway;

      let diff = desiredRad - headingRad;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const maxTurn = (1.6 - (speed / 220) * 0.42) * dt;
      headingRad += Math.max(-maxTurn, Math.min(maxTurn, diff * Math.min(1, dt * 3.1)));

      const turnBrake = Math.abs(diff) > 0.7 ? 0.76 : 1;
      const targetSpeed = leg.speed * turnBrake;
      speed += (targetSpeed - speed) * Math.min(1, dt * 1.75);

      x += Math.cos(headingRad) * speed * dt;
      y += Math.sin(headingRad) * speed * dt;

      const pad = 40;
      if (x < pad) {
        x = pad;
        leg = pickRandomTarget(x, y);
      } else if (x > w - pad) {
        x = w - pad;
        leg = pickRandomTarget(x, y);
      }
      if (y < pad) {
        y = pad;
        leg = pickRandomTarget(x, y);
      } else if (y > h - pad) {
        y = h - pad;
        leg = pickRandomTarget(x, y);
      }

      const deg = (headingRad * 180) / Math.PI;
      car.style.opacity = '1';
      car.style.transform = `translate3d(${(x - 32).toFixed(1)}px, ${(y - 16).toFixed(
        1
      )}px, 0) rotate(${deg.toFixed(1)}deg)`;

      const rearX = x - Math.cos(headingRad) * 24;
      const rearY = y - Math.sin(headingRad) * 24;
      history.unshift({ x: rearX, y: rearY });
      if (history.length > TRAIL_COUNT * 4) {
        history.pop();
      }

      const speedFactor = Math.max(0.35, Math.min(1, speed / 150));
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const dot = trailRefs.current[i];
        if (!dot) continue;
        const sample = history[i * 4] || history[history.length - 1] || { x: rearX, y: rearY };
        const fade = (1 - i / TRAIL_COUNT) * speedFactor;
        dot.style.opacity = (fade * 0.56).toFixed(2);
        dot.style.transform = `translate3d(${(sample.x - 3.5).toFixed(1)}px, ${(
          sample.y - 3.5
        ).toFixed(1)}px, 0) scale(${(0.45 + fade * 0.72).toFixed(2)})`;
      }

      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !raf) {
        last = performance.now();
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
      ref={boundsRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[7] overflow-hidden"
    >
      {/* Pure Racing-Crimson & Cream DRS Exhaust Wake Trail */}
      {Array.from({ length: TRAIL_COUNT }, (_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="absolute left-0 top-0 size-[7px] rounded-full opacity-0 will-change-transform"
          style={{
            background:
              idx < 3
                ? 'radial-gradient(circle, rgba(255, 71, 76, 0.92) 0%, rgba(200, 16, 46, 0.45) 55%, transparent 80%)'
                : 'radial-gradient(circle, rgba(244, 239, 230, 0.62) 0%, rgba(200, 16, 46, 0.24) 58%, transparent 85%)',
          }}
        />
      ))}

      {/* Top-Down Formula 1 Car (Obsidian + Cream + Racing Crimson) */}
      <div
        ref={carRef}
        className="absolute left-0 top-0 opacity-0 will-change-transform"
        style={{ width: 64, height: 32 }}
      >
        <svg
          width="64"
          height="32"
          viewBox="0 0 102 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M15 16.5H26V33.5H15V16.5ZM69 16.5H80V33.5H69V16.5Z"
            fill="#121216"
            stroke="#F4EFE6"
            strokeOpacity="0.35"
            strokeWidth="0.9"
          />
          <rect x="16" y="7.5" width="9.5" height="9.2" rx="2.2" fill="#18181D" stroke="#4D4B55" strokeWidth="1.1" />
          <rect x="16" y="33.3" width="9.5" height="9.2" rx="2.2" fill="#18181D" stroke="#4D4B55" strokeWidth="1.1" />
          <rect x="68.5" y="7.5" width="9" height="8.8" rx="2.2" fill="#18181D" stroke="#4D4B55" strokeWidth="1.1" />
          <rect x="68.5" y="33.7" width="9" height="8.8" rx="2.2" fill="#18181D" stroke="#4D4B55" strokeWidth="1.1" />

          <line x1="18" y1="10.2" x2="23.5" y2="10.2" stroke="#C8102E" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="18" y1="39.8" x2="23.5" y2="39.8" stroke="#C8102E" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="70.5" y1="10" x2="75.5" y2="10" stroke="#C8102E" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="70.5" y1="40" x2="75.5" y2="40" stroke="#C8102E" strokeWidth="1.2" strokeLinecap="round" />

          <path
            d="M82.5 10.5H88.5L95 25L88.5 39.5H82.5L86.8 25L82.5 10.5Z"
            fill="#C8102E"
            stroke="#121216"
            strokeWidth="0.9"
          />
          <path
            d="M81.5 12.2H85.5L91 25L85.5 37.8H81.5L85.2 25L81.5 12.2Z"
            fill="#F4EFE6"
          />

          <rect x="8.5" y="13.5" width="5.5" height="23" rx="1.2" fill="#C8102E" stroke="#121216" strokeWidth="0.9" />
          <rect x="9.8" y="15.5" width="3.5" height="19" rx="0.8" fill="#F4EFE6" />

          <path
            d="M16.5 21.5L28 17L41.5 12.8L56.5 14.5L65 20.2L85 22.4V27.6L65 29.8L56 35.5L41.5 37.2L27.5 32L16.5 28.5V21.5Z"
            fill="#141419"
            stroke="#F4EFE6"
            strokeOpacity="0.88"
            strokeWidth="1.2"
          />

          <path
            d="M20 22L35 20.2L32.5 25L35 29.8L20 28V22ZM64.5 22.6H83.5V27.4H64.5V22.6Z"
            fill="#C8102E"
          />

          <path d="M27.5 18.2L40.5 14.4" stroke="#F4EFE6" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M27.5 31.8L40.5 35.6" stroke="#F4EFE6" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />

          <path
            d="M36 20.5L45.5 17.5L57.5 19L62.5 25L57.5 31L45.5 32.5L36 29.5V20.5Z"
            fill="#272730"
            stroke="#BEB6A8"
            strokeOpacity="0.6"
            strokeWidth="0.9"
          />
          <rect x="41.5" y="21" width="14.5" height="8" rx="3.2" fill="#09090B" />
          <circle cx="48.5" cy="25" r="3.1" fill="#FF474C" />
          <path d="M51 25H61" stroke="#F4EFE6" strokeWidth="1.5" strokeLinecap="round" />

          <rect x="64" y="23.8" width="18" height="2.4" rx="1" fill="#F4EFE6" />

          <circle cx="8" cy="25" r="3.6" fill="#FF474C" fillOpacity="0.38" />
          <circle cx="8" cy="25" r="2" fill="#FF474C" />
          <circle cx="8" cy="25" r="0.9" fill="#FFF5F5" />
        </svg>
      </div>
    </div>
  );
}
