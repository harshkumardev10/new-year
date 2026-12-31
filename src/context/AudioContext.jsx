import { createContext, useCallback, useContext, useEffect, useRef } from 'react';

const AudioContextStore = createContext(null);

// Base-aware & cache-busted path so it works on both localhost and GitHub Pages (/new-year/)
const AUDIO_SRC = `${import.meta.env.BASE_URL}audio/midnight-piano.mp3?v=2`;
const TARGET_VOLUME = 0.7;
const FADE_IN_MS = 2600;
const FADE_STEP_MS = 50;

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const shouldPlayRef = useRef(false);
  const fadeTimerRef = useRef(null);
  const sfxCtxRef = useRef(null);

  const ensureSfxContext = useCallback(() => {
    try {
      if (!sfxCtxRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        sfxCtxRef.current = new Ctx();
      }
      if (sfxCtxRef.current.state === 'suspended') {
        sfxCtxRef.current.resume().catch(() => {});
      }
      return sfxCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeInAudio = useCallback(
    (el) => {
      clearFade();
      const startVol = 0.05;
      const steps = Math.max(1, Math.floor(FADE_IN_MS / FADE_STEP_MS));
      let currentStep = 0;

      try {
        el.volume = startVol;
      } catch {
        // Ignore read-only volume (e.g., iOS Safari hardware volume)
        return;
      }

      fadeTimerRef.current = window.setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / steps);
        const eased = 1 - Math.pow(1 - progress, 2.2);
        try {
          el.volume = Math.min(TARGET_VOLUME, startVol + (TARGET_VOLUME - startVol) * eased);
        } catch {
          clearFade();
          return;
        }
        if (progress >= 1) {
          clearFade();
        }
      }, FADE_STEP_MS);
    },
    [clearFade]
  );

  // Attempt playback on the persistent hidden <audio> element
  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      return;
    }

    try {
      audio.muted = false;
      audio.loop = true;
      // Ensure volume starts audibly above 0 for smooth mobile/desktop decode
      if (audio.volume === 0) {
        audio.volume = 0.05;
      }
    } catch {
      // Ignore on platforms with read-only volume
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          fadeInAudio(audio);
        })
        .catch((err) => {
          // Keep shouldPlayRef true so the next user interaction can retry gracefully
          if (import.meta.env.DEV) {
            console.warn('[Audio] Playback deferred:', err?.message || err);
          }
        });
    } else {
      fadeInAudio(audio);
    }
  }, [fadeInAudio]);

  // Triggered when the visitor clicks "Begin Our Little Journey"
  const startMusic = useCallback(() => {
    shouldPlayRef.current = true;
    // Play HTML5 audio FIRST inside the user gesture for strict browser unlock
    attemptPlay();
    // Then unlock Web Audio SFX context for Phase 05 ticks / fireworks
    ensureSfxContext();
  }, [attemptPlay, ensureSfxContext]);

  // Retry seamlessly on subsequent gestures only if the visitor already started the journey
  useEffect(() => {
    const onNextGesture = () => {
      if (!shouldPlayRef.current) return;
      const audio = audioRef.current;
      if (audio && audio.paused) {
        attemptPlay();
      }
    };

    window.addEventListener('pointerdown', onNextGesture, { passive: true });
    window.addEventListener('keydown', onNextGesture, { passive: true });

    return () => {
      clearFade();
      window.removeEventListener('pointerdown', onNextGesture);
      window.removeEventListener('keydown', onNextGesture);
      if (sfxCtxRef.current) {
        sfxCtxRef.current.close().catch(() => {});
        sfxCtxRef.current = null;
      }
    };
  }, [attemptPlay, clearFade]);

  // Subtle horological watch-tick SFX for Phase 05 countdown
  const playTick = useCallback(
    (intensity = 0.5) => {
      const ctx = ensureSfxContext();
      if (!ctx) return;

      try {
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const baseFreq = 920 + intensity * 260;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

        const peak = 0.045 + intensity * 0.055;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);

        if (intensity >= 0.4) {
          const sub = ctx.createOscillator();
          const subGain = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(98, now);
          sub.frequency.exponentialRampToValueAtTime(48, now + 0.22);

          subGain.gain.setValueAtTime(0.0001, now);
          subGain.gain.exponentialRampToValueAtTime(0.05 + intensity * 0.06, now + 0.015);
          subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

          sub.connect(subGain);
          subGain.connect(ctx.destination);
          sub.start(now);
          sub.stop(now + 0.28);
        }
      } catch {
        // Silent failure if browser blocks Web Audio
      }
    },
    [ensureSfxContext]
  );

  // Soft distant firework bloom/shimmer SFX
  const playFireworkBurst = useCallback(
    (strength = 0.7) => {
      const ctx = ensureSfxContext();
      if (!ctx) return;

      try {
        const now = ctx.currentTime;
        const duration = 0.55 + strength * 0.45;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          const decay = Math.exp(-i / (ctx.sampleRate * (0.18 + strength * 0.14)));
          data[i] = (Math.random() * 2 - 1) * decay;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400 * strength + 420, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + duration);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.06 * strength, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      } catch {
        // Silent failure
      }
    },
    [ensureSfxContext]
  );

  return (
    <AudioContextStore.Provider value={{ startMusic, playTick, playFireworkBurst }}>
      {/* Completely hidden persistent audio element — zero UI, zero controls */}
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        preload="auto"
        loop
        playsInline
        aria-hidden="true"
        style={{ display: 'none' }}
      />
      {children}
    </AudioContextStore.Provider>
  );
}

export function useExperienceAudio() {
  return useContext(AudioContextStore);
}
