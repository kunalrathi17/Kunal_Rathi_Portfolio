import { useEffect, useRef } from 'react';

interface WindTunnelCanvasProps {
  active: boolean;
  windSpeed: number; // 0..100
  wingAngle: number; // 4..32 degrees
  density: number; // 30..100
  drsOpen: boolean;
  inView: boolean;
  reducedMotion: boolean;
}

interface StreamParticle {
  x: number;
  y: number;
  baseY: number;
  speedMul: number;
  len: number;
  hue: 'red' | 'cream' | 'aero';
  phase: number;
}

export function WindTunnelCanvas({
  active,
  windSpeed,
  wingAngle,
  density,
  drsOpen,
  inView,
  reducedMotion,
}: WindTunnelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: -200,
    y: -200,
    inside: false,
  });

  const configRef = useRef({ active, windSpeed, wingAngle, density, drsOpen });
  useEffect(() => {
    configRef.current = { active, windSpeed, wingAngle, density, drsOpen };
  }, [active, windSpeed, wingAngle, density, drsOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !inView || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 394;
    const H = 322;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const TOTAL_POOL = 96;
    const particles: StreamParticle[] = Array.from({ length: TOTAL_POOL }, (_, i) => {
      const band = i % 2 === 0 ? 0.16 + ((i * 7) % 34) / 100 : 0.56 + ((i * 11) % 32) / 100;
      const baseY = band * H;
      return {
        x: ((i * 43) % W),
        y: baseY,
        baseY,
        speedMul: 0.78 + ((i * 13) % 45) / 100,
        len: 18 + ((i * 17) % 26),
        hue: i % 5 === 0 ? 'aero' : i % 2 === 0 ? 'red' : 'cream',
        phase: (i * 0.65) % (Math.PI * 2),
      };
    });

    let raf = 0;
    let lastTime = performance.now();

    const computeDeflectionY = (px: number, baseY: number, wingDeg: number, isDrs: boolean) => {
      /* Top-down car occupies center band around y=82..118, x=90..310 */
      /* Side-profile car occupies lower band around y=215..265, x=75..325 */
      let dy = 0;

      // Top-down body aero deflection
      if (baseY < H * 0.52 && px > 65 && px < 335) {
        const carCenterY = 98;
        const distY = baseY - carCenterY;
        const sign = distY >= 0 ? 1 : -1;
        const envelope = Math.exp(-Math.pow((px - 195) / 88, 2));
        const bodyPush = Math.max(0, 1 - Math.abs(distY) / 56);
        dy += sign * envelope * bodyPush * 19;
      }

      // Side-profile over-car downforce flow + rear wing upwash
      if (baseY >= H * 0.52 && px > 55 && px < 355) {
        const canopyPeak = Math.exp(-Math.pow((px - 185) / 68, 2));
        if (baseY < 245) {
          dy -= canopyPeak * 20;
        }
        // Rear wing trailing vortex / wake (collapses flat when DRS is open)
        if (px > 265) {
          const wingLift = ((wingDeg - 4) / 28) * (isDrs ? 1.5 : 24);
          const wakeEnv = Math.min(1, (px - 265) / 55);
          dy -= wakeEnv * wingLift * Math.sin((px - 265) * (isDrs ? 0.03 : 0.095) + baseY * 0.1);
        }
      }

      // Mouse smoke-wand probe deflection
      const ptr = pointerRef.current;
      if (ptr.inside) {
        const dx = px - ptr.x;
        const ddy = baseY - ptr.y;
        const dist = Math.hypot(dx, ddy);
        if (dist < 64 && dist > 1) {
          const push = ((64 - dist) / 64) * 16;
          dy += (ddy / dist) * push;
        }
      }

      return baseY + dy;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const cfg = configRef.current;
      const activeCount = Math.max(18, Math.round((cfg.density / 100) * TOTAL_POOL));
      const baseVelocity =
        (cfg.active ? 230 : 68) * (0.45 + (cfg.windSpeed / 100) * 1.15) * (cfg.drsOpen ? 1.68 : 1);

      ctx.clearRect(0, 0, W, H);

      /* Aerodynamic pressure glow when tunnel is active */
      if (cfg.active) {
        const intensity = 0.08 + (cfg.windSpeed / 100) * 0.16;
        const gTop = ctx.createRadialGradient(195, 98, 12, 195, 98, 125);
        gTop.addColorStop(
          0,
          cfg.drsOpen ? 'rgba(83, 214, 140, 0.16)' : `rgba(255, 71, 76, ${intensity.toFixed(3)})`
        );
        gTop.addColorStop(1, 'rgba(255, 71, 76, 0)');
        ctx.fillStyle = gTop;
        ctx.fillRect(40, 10, 310, 165);

        const gSide = ctx.createRadialGradient(240, 224, 10, 240, 224, 130);
        gSide.addColorStop(
          0,
          cfg.drsOpen ? 'rgba(83, 214, 140, 0.28)' : `rgba(200, 16, 46, ${intensity.toFixed(3)})`
        );
        gSide.addColorStop(1, 'rgba(200, 16, 46, 0)');
        ctx.fillStyle = gSide;
        ctx.fillRect(40, 165, 345, 145);
      }

      /* Rear-wing DRS Flap & Slot Jet visualization */
      ctx.save();
      const flapPivotX = 294;
      const flapPivotY = 216;
      const flapLen = 22;
      const flapRad = cfg.drsOpen ? -0.06 : -((cfg.wingAngle * Math.PI) / 180) * 0.95;

      // Glowing DRS Slot Jet streaming out of the open rear wing
      if (cfg.drsOpen) {
        const jetGrad = ctx.createLinearGradient(flapPivotX - 4, flapPivotY, W, flapPivotY);
        jetGrad.addColorStop(0, cfg.active ? 'rgba(83, 214, 140, 0.52)' : 'rgba(83, 214, 140, 0.24)');
        jetGrad.addColorStop(1, 'rgba(83, 214, 140, 0)');
        ctx.fillStyle = jetGrad;
        ctx.beginPath();
        ctx.moveTo(flapPivotX - 2, flapPivotY - 7);
        ctx.lineTo(W, flapPivotY - 14);
        ctx.lineTo(W, flapPivotY + 12);
        ctx.lineTo(flapPivotX - 2, flapPivotY + 5);
        ctx.closePath();
        ctx.fill();
      }

      // Rear-wing upper flap element
      ctx.strokeStyle = cfg.drsOpen ? '#53d68c' : '#ff474c';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(flapPivotX, flapPivotY);
      ctx.lineTo(
        flapPivotX - Math.cos(flapRad) * flapLen,
        flapPivotY + Math.sin(flapRad) * flapLen
      );
      ctx.stroke();

      // Flap status tag
      ctx.font = '600 8px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = cfg.drsOpen ? 'rgba(170, 248, 206, 0.92)' : 'rgba(255, 112, 116, 0.85)';
      ctx.fillText(cfg.drsOpen ? 'DRS SLOT OPEN' : `WING ${cfg.wingAngle}°`, flapPivotX - 24, flapPivotY - 14);
      ctx.restore();

      /* Draw smooth flowing CFD streamlines (zero per-frame gradient allocation for 0 GC lag) */
      ctx.lineCap = 'round';
      const alphaBase = cfg.active ? 0.9 : 0.36;
      const lenMul = cfg.active ? (cfg.drsOpen ? 2.15 : 1.45) : (cfg.drsOpen ? 1.25 : 0.9);
      ctx.lineWidth = cfg.active ? (cfg.drsOpen ? 1.9 : 1.75) : 1.15;

      for (let i = 0; i < activeCount; i++) {
        const p = particles[i];
        p.x += baseVelocity * p.speedMul * dt;
        if (p.x - p.len * lenMul > W) {
          p.x = -p.len * 0.5;
        }

        const tailX = p.x - p.len * lenMul;
        const midX = (tailX + p.x) * 0.5;
        const y0 = computeDeflectionY(tailX, p.baseY, cfg.wingAngle, cfg.drsOpen);
        const y1 = computeDeflectionY(midX, p.baseY, cfg.wingAngle, cfg.drsOpen);
        const y2 = computeDeflectionY(p.x, p.baseY, cfg.wingAngle, cfg.drsOpen);

        const isDrsStream = cfg.drsOpen && (p.hue === 'aero' || i % 2 === 0);

        /* Faint aerodynamic tail wake */
        ctx.beginPath();
        ctx.moveTo(tailX, y0);
        ctx.lineTo(midX, y1);
        if (isDrsStream) {
          ctx.strokeStyle = `rgba(83, 214, 140, ${(alphaBase * 0.34).toFixed(2)})`;
        } else if (p.hue === 'red') {
          ctx.strokeStyle = `rgba(255, 71, 76, ${(alphaBase * 0.28).toFixed(2)})`;
        } else {
          ctx.strokeStyle = `rgba(244, 239, 230, ${(alphaBase * 0.18).toFixed(2)})`;
        }
        ctx.stroke();

        /* Crisp high-speed front streamline tip */
        ctx.beginPath();
        ctx.moveTo(midX, y1);
        ctx.lineTo(p.x, y2);
        if (isDrsStream) {
          ctx.strokeStyle = `rgba(170, 248, 206, ${(alphaBase * 0.95).toFixed(2)})`;
        } else if (p.hue === 'red') {
          ctx.strokeStyle = `rgba(255, 112, 116, ${(alphaBase * 0.92).toFixed(2)})`;
        } else {
          ctx.strokeStyle = `rgba(244, 239, 230, ${(alphaBase * 0.78).toFixed(2)})`;
        }
        ctx.stroke();
      }

      /* Smoke Wand Probe Halo under cursor */
      const ptr = pointerRef.current;
      if (ptr.inside) {
        const probe = ctx.createRadialGradient(ptr.x, ptr.y, 2, ptr.x, ptr.y, 38);
        probe.addColorStop(0, 'rgba(255, 71, 76, 0.35)');
        probe.addColorStop(0.5, 'rgba(244, 239, 230, 0.12)');
        probe.addColorStop(1, 'rgba(255, 71, 76, 0)');
        ctx.fillStyle = probe;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 38, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 110, 114, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 394,
      y: ((e.clientY - rect.top) / rect.height) * 322,
      inside: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.inside = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="absolute inset-0 z-10 size-full"
    />
  );
}
