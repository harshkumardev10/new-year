import { useEffect, useRef } from 'react';

export default function StarrySky({ intensity = 1, warmGlow = 0 }) {
  const canvasRef = useRef(null);
  const intensityRef = useRef(intensity);
  const warmGlowRef = useRef(warmGlow);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    warmGlowRef.current = warmGlow;
  }, [warmGlow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;
    let stars = [];
    let particles = [];
    let shootingStars = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.min(180, Math.max(70, Math.floor((width * height) / 9200)));
      stars = Array.from({ length: starCount }, () => {
        const tintRoll = Math.random();
        let color = '#F8F2F4';
        if (tintRoll > 0.78) color = '#F2D59C';
        else if (tintRoll > 0.62) color = '#E9A6B7';
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.45 + Math.random() * 1.45,
          baseAlpha: 0.2 + Math.random() * 0.68,
          phase: Math.random() * Math.PI * 2,
          speed: 0.35 + Math.random() * 1.15,
          color,
        };
      });

      const particleCount = Math.min(46, Math.max(20, Math.floor(width / 34)));
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.12 - Math.random() * 0.28,
        alpha: 0.12 + Math.random() * 0.34,
        gold: Math.random() > 0.38,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const spawnShootingStar = () => {
      if (shootingStars.length >= 2) return;
      const startX = Math.random() * width * 0.78;
      const startY = Math.random() * height * 0.42;
      const angle = (Math.PI / 180) * (24 + Math.random() * 16);
      const speed = 7 + Math.random() * 5;
      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 85 + Math.random() * 75,
        life: 1,
        decay: 0.016 + Math.random() * 0.012,
      });
    };

    let lastShoot = performance.now();
    resize();
    window.addEventListener('resize', resize);

    const draw = (now) => {
      const t = now * 0.001;
      const boost = intensityRef.current;
      const warmth = warmGlowRef.current;

      ctx.clearRect(0, 0, width, height);

      // Optional rising atmospheric warmth (for Phase 05/06)
      if (warmth > 0.01) {
        const glow = ctx.createRadialGradient(
          width * 0.5,
          height * 0.55,
          20,
          width * 0.5,
          height * 0.55,
          Math.max(width, height) * 0.65
        );
        glow.addColorStop(0, `rgba(216, 180, 119, ${0.14 * warmth})`);
        glow.addColorStop(0.42, `rgba(233, 166, 183, ${0.07 * warmth})`);
        glow.addColorStop(1, 'rgba(9, 9, 18, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // Twinkling stars
      for (const s of stars) {
        const twinkle = 0.52 + 0.48 * Math.sin(t * s.speed * (0.85 + boost * 0.25) + s.phase);
        const alpha = Math.min(1, s.baseAlpha * twinkle * (0.88 + boost * 0.18));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.3 && alpha > 0.55) {
          ctx.globalAlpha = alpha * 0.22;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Floating romantic dust particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy * (0.85 + boost * 0.5);
        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        const pulse = 0.6 + 0.4 * Math.sin(t * 1.1 + p.phase);
        const a = Math.min(0.85, p.alpha * pulse * (0.85 + boost * 0.35));
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
        if (p.gold) {
          grad.addColorStop(0, `rgba(242, 213, 156, ${a})`);
          grad.addColorStop(1, 'rgba(216, 180, 119, 0)');
        } else {
          grad.addColorStop(0, `rgba(233, 166, 183, ${a})`);
          grad.addColorStop(1, 'rgba(233, 166, 183, 0)');
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Occasional shooting star
      if (now - lastShoot > 5600 + Math.random() * 5200) {
        spawnShootingStar();
        lastShoot = now;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= st.decay;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        const norm = Math.hypot(st.vx, st.vy);
        const tailX = st.x - (st.vx / norm) * st.len;
        const tailY = st.y - (st.vy / norm) * st.len;
        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(248, 242, 244, ${st.life * 0.9})`);
        grad.addColorStop(0.35, `rgba(242, 213, 156, ${st.life * 0.45})`);
        grad.addColorStop(1, 'rgba(242, 213, 156, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-canvas" aria-hidden="true" />;
}
