import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { EXPERIENCE_META } from '../data/experienceData';
import { useExperienceAudio } from '../context/AudioContext';

const TARGET_MS = new Date(EXPERIENCE_META.targetIso).getTime();

function splitRemaining(ms) {
  const safe = Math.max(0, ms);
  const totalSec = Math.floor(safe / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    totalSec,
  };
}

export default function Phase05Countdown({
  onComplete,
  onTriggerFireworks,
  onAtmosphereChange,
  setLockNavigation,
}) {
  const { playTick } = useExperienceAudio();

  const isPreviewQuery =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('preview') === 'true' ||
      new URLSearchParams(window.location.search).get('dev') === '1');
  const showDevTrigger = import.meta.env.DEV || isPreviewQuery;

  const [mode, setMode] = useState('checking'); // 'checking' | 'waiting' | 'counting' | 'bursting'
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, TARGET_MS - Date.now()));
  const [count, setCount] = useState(10);

  const digitRef = useRef(null);
  const pulseRef = useRef(null);
  const finishedRef = useRef(false);

  const beginFinalCountdown = useCallback(() => {
    if (finishedRef.current) return;
    setMode('counting');
    setCount(10);
    setLockNavigation(true);
  }, [setLockNavigation]);

  // Decide initial mode: if ?preview=true or midnight already arrived (or <= 10s left), start 10→1
  useEffect(() => {
    const diff = TARGET_MS - Date.now();
    if (isPreviewQuery || diff <= 10500) {
      beginFinalCountdown();
    } else {
      setRemainingMs(diff);
      setMode('waiting');
    }
    return () => {
      setLockNavigation(false);
      onAtmosphereChange?.({ intensity: 1, warmGlow: 0 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcut Shift+P for developer testing anywhere in Phase 05
  useEffect(() => {
    const onKey = (e) => {
      if (e.shiftKey && (e.key === 'P' || e.key === 'p') && mode === 'waiting') {
        beginFinalCountdown();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, beginFinalCountdown]);

  // Live clock tick while waiting for midnight
  useEffect(() => {
    if (mode !== 'waiting') return;
    const id = window.setInterval(() => {
      const diff = TARGET_MS - Date.now();
      setRemainingMs(Math.max(0, diff));
      if (diff <= 10500) {
        window.clearInterval(id);
        beginFinalCountdown();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [mode, beginFinalCountdown]);

  // Animate each countdown digit 10 → 1 with GSAP, watch-tick SFX & escalating glow
  useEffect(() => {
    if (mode !== 'counting') return;

    const progress = (10 - count) / 9; // 0 at "10", 1 at "1"
    onAtmosphereChange?.({
      intensity: 1 + progress * 1.15,
      warmGlow: 0.15 + progress * 0.85,
    });

    playTick(0.18 + progress * 0.82);

    if (digitRef.current) {
      gsap.fromTo(
        digitRef.current,
        { scale: 1.55, opacity: 0, filter: 'blur(10px)' },
        {
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.48,
          ease: 'power3.out',
        }
      );
      gsap.to(digitRef.current, {
        scale: 0.86,
        opacity: 0.12,
        duration: 0.34,
        delay: 0.64,
        ease: 'power2.in',
      });
    }

    if (pulseRef.current) {
      gsap.fromTo(
        pulseRef.current,
        { scale: 0.86, opacity: 0.72 },
        { scale: 1.65 + progress * 0.35, opacity: 0, duration: 0.85, ease: 'power2.out' }
      );
    }

    const timer = window.setTimeout(() => {
      if (count > 1) {
        setCount((prev) => prev - 1);
      } else {
        finishedRef.current = true;
        setMode('bursting');
        onAtmosphereChange?.({ intensity: 2.1, warmGlow: 1 });
        onTriggerFireworks?.();
        window.setTimeout(() => {
          setLockNavigation(false);
          onComplete();
        }, 1650);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, count]);

  const time = splitRemaining(remainingMs);
  const progress = mode === 'counting' ? (10 - count) / 9 : mode === 'bursting' ? 1 : 0;

  return (
    <section className="phase-countdown" aria-label="The Midnight Countdown">
      <div
        className="countdown-aura"
        style={{
          opacity: mode === 'waiting' ? 0.45 : 0.55 + progress * 0.45,
          transform: `translate(-50%, -50%) scale(${0.92 + progress * 0.42})`,
        }}
        aria-hidden="true"
      />

      <motion.div
        className="countdown-lines"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="countdown-line-top">One chapter is ending...</p>
        <p className="countdown-line-bottom">Another beautiful chapter is about to begin.</p>
      </motion.div>

      {mode === 'waiting' && (
        <motion.div
          className="countdown-live-clock"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
        >
          <span className="eyebrow">Until Midnight &middot; January 1, 2027</span>
          <div className="clock-grid" aria-live="polite">
            <div className="clock-unit">
              <span className="clock-value">{time.hours}</span>
              <span className="clock-label">Hours</span>
            </div>
            <span className="clock-sep">:</span>
            <div className="clock-unit">
              <span className="clock-value">{time.minutes}</span>
              <span className="clock-label">Minutes</span>
            </div>
            <span className="clock-sep">:</span>
            <div className="clock-unit">
              <span className="clock-value">{time.seconds}</span>
              <span className="clock-label">Seconds</span>
            </div>
          </div>

          {showDevTrigger && (
            <button
              type="button"
              className="dev-preview-btn"
              onClick={beginFinalCountdown}
            >
              Preview 10s Countdown (Dev)
            </button>
          )}
        </motion.div>
      )}

      {(mode === 'counting' || mode === 'bursting') && (
        <div className="countdown-number-stage" aria-live="assertive">
          <div className="countdown-ring" aria-hidden="true" />
          <div ref={pulseRef} className="countdown-pulse-ring" aria-hidden="true" />
          {mode === 'counting' ? (
            <span ref={digitRef} className="countdown-digit">
              {count}
            </span>
          ) : (
            <motion.span
              className="countdown-digit"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1.15, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontSize: 'clamp(3.2rem, 12vw, 6.2rem)', letterSpacing: '0.12em' }}
            >
              2027
            </motion.span>
          )}
        </div>
      )}
    </section>
  );
}
