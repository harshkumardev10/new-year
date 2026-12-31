import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useExperienceAudio } from '../context/AudioContext';

const PALETTES = [
  ['#FFF4D4', '#F2D59C', '#D8B477'],
  ['#FFE8EF', '#E9A6B7', '#D8B477'],
  ['#FFF8EB', '#D8B477', '#E59F8E'],
  ['#F9E5BC', '#E8C589', '#FFFFFF'],
];

const FireworksCanvas = forwardRef(function FireworksCanvas(
  { active = false, autoLaunch = false, interactive = false, intensity = 1 },
  ref
) {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);
  const audio = useExperienceAudio();
  const audioRef = useRef(audio);

  useEffect(() => {
    audioRef.current = audio;
  }, [audio]);

  const explodeAt = (x, y, scale = 1) => {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const count = Math.floor((48 + Math.random() * 34) * scale);

    // Core warm burst flash spark
    sparksRef.current.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 1,
      decay: 0.08,
      size: 28 * scale,
      color: '#FFF4D4',
      flash: true,
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = (1.6 + Math.random() * 4.4) * scale;
      const color = palette[Math.floor(Math.random() * palette.length)];
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.0085 + Math.random() * 0.0095,
        size: 1.4 + Math.random() * 1.9,
        color,
        gravity: 0.042 + Math.random() * 0.018,
        drag: 0.968 + Math.random() * 0.012,
        twinkle: Math.random() > 0.45,
        trail: [],
      });
    }

    // Inner delicate ring
    const ringCount = Math.floor(18 * scale);
    for (let i = 0; i < ringCount; i++) {
      const angle = (Math.PI * 2 * i) / ringCount;
      const speed = 1.9 * scale;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.014,
        size: 1.5,
        color: '#FFF8EB',
        gravity: 0.025,
        drag: 0.975,
        twinkle: false,
        trail: [],
      });
    }

    audioRef.current?.playFireworkBurst(Math.min(1, 0.45 * scale + 0.2));
  };

  const launchRocket = (targetX = null, targetY = null, scale = 1) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const startX = targetX !== null ? targetX + (Math.random() - 0.5) * 60 : width * (0.14 + Math.random() * 0.72);
    const destX = targetX !== null ? targetX : startX + (Math.random() - 0.5) * 90;
    const destY = targetY !== null ? targetY : height * (0.14 + Math.random() * 0.36);

    const dist = Math.hypot(destX - startX, destY - height);
    const speed = 9 + Math.random() * 3.5;
    rocketsRef.current.push({
      x: startX,
      y: height + 10,
      destX,
      destY,
      vx: ((destX - startX) / dist) * speed,
      vy: ((destY - height) / dist) * speed,
      scale,
      trail: [],
    });
  };

  useImperativeHandle(ref, () => ({
    launchSalvo: (count = 5) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          const x = width * (0.16 + (i / Math.max(1, count - 1)) * 0.68) + (Math.random() - 0.5) * 40;
          const y = height * (0.18 + Math.random() * 0.28);
          explodeAt(x, y, 0.95 + Math.random() * 0.35);
        }, i * 190);
      }
    },
    launchAt: (x, y) => {
      explodeAt(x, y, 1.05);
    },
  }));

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    let launchTimer = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = (now) => {
      // Soft transparent trail fade (doesn't darken starry sky beneath)
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.19)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      if (autoLaunch && now > launchTimer) {
        launchRocket(null, null, 0.8 + Math.random() * 0.42);
        const cadence = Math.max(700, 1850 / Math.max(0.5, intensity));
        launchTimer = now + cadence * (0.65 + Math.random() * 0.7);
      }

      // Update rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (const pt of r.trail) ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle = 'rgba(242, 213, 156, 0.55)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.fillStyle = '#FFF4D4';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.destY) {
          explodeAt(r.x, r.y, r.scale);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        if (s.flash) {
          s.life -= s.decay;
          if (s.life <= 0) {
            sparksRef.current.splice(i, 1);
            continue;
          }
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 2.2);
          g.addColorStop(0, `rgba(255, 244, 212, ${s.life * 0.48})`);
          g.addColorStop(1, 'rgba(216, 180, 119, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? 0.55 + 0.45 * Math.sin(now * 0.04 + i) : 1;
        const alpha = Math.max(0, s.life * flicker);

        if (s.trail.length > 1) {
          ctx.globalAlpha = alpha * 0.45;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (const pt of s.trail) ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      rocketsRef.current = [];
      sparksRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, autoLaunch, intensity]);

  const handlePointerDown = (e) => {
    if (!interactive || !active) return;
    explodeAt(e.clientX, e.clientY, 1.05);
  };

  return (
    <canvas
      ref={canvasRef}
      className={`fireworks-canvas ${interactive && active ? 'interactive' : ''}`}
      onPointerDown={handlePointerDown}
      aria-hidden="true"
    />
  );
});

export default FireworksCanvas;
