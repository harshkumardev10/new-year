import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function SplitTextReveal({
  text,
  className = '',
  as: Tag = 'h1',
  mode = 'chars',
  delay = 0.2,
  stagger = 0.045,
  duration = 0.8,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const targets = el.querySelectorAll('.split-unit');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y: mode === 'chars' ? 18 : 14,
          filter: 'blur(6px)',
        },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration,
          delay,
          stagger,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, mode, delay, stagger, duration]);

  const units =
    mode === 'words'
      ? text.split(' ').map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="split-unit"
            style={{ display: 'inline-block', marginRight: '0.28em' }}
          >
            {word}
          </span>
        ))
      : Array.from(text).map((char, idx) => (
          <span
            key={`${char}-${idx}`}
            className="split-unit"
            style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : 'normal' }}
          >
            {char}
          </span>
        ));

  return (
    <Tag ref={containerRef} className={className} aria-label={text}>
      {units}
    </Tag>
  );
}
