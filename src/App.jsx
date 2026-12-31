import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AudioProvider } from './context/AudioContext';
import StarrySky from './components/StarrySky';
import FireworksCanvas from './components/FireworksCanvas';
import NavigationChrome from './components/NavigationChrome';
import Phase01Invitation from './phases/Phase01Invitation';
import Phase02Introduction from './phases/Phase02Introduction';
import Phase03Memories from './phases/Phase03Memories';
import Phase04Letter from './phases/Phase04Letter';
import Phase05Countdown from './phases/Phase05Countdown';
import Phase06Reveal from './phases/Phase06Reveal';

const phaseTransition = {
  initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -14,
    filter: 'blur(8px)',
    transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] },
  },
};

function MidnightExperience() {
  const [currentPhase, setCurrentPhase] = useState(1);
  const [maxVisitedPhase, setMaxVisitedPhase] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lockNavigation, setLockNavigation] = useState(false);
  const [atmosphere, setAtmosphere] = useState({ intensity: 1, warmGlow: 0 });
  const [burstActive, setBurstActive] = useState(false);

  const fireworksRef = useRef(null);

  const goToPhase = useCallback(
    (target) => {
      if (target < 1 || target > 6 || target === currentPhase) return;
      if (isTransitioning || lockNavigation) return;

      setIsTransitioning(true);
      setCurrentPhase(target);
      setMaxVisitedPhase((prev) => Math.max(prev, target));

      if (target !== 5 && target !== 6) {
        setAtmosphere({ intensity: 1, warmGlow: 0 });
        setBurstActive(false);
      }

      if (target === 6) {
        setAtmosphere({ intensity: 1.45, warmGlow: 0.65 });
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });

      window.setTimeout(() => {
        setIsTransitioning(false);
      }, 650);
    },
    [currentPhase, isTransitioning, lockNavigation]
  );

  // Trigger dramatic golden salvo right at countdown zero
  const handleTriggerFireworks = useCallback(() => {
    setBurstActive(true);
    window.setTimeout(() => {
      fireworksRef.current?.launchSalvo(6);
    }, 60);
  }, []);

  const handleCelebrateBurst = useCallback(() => {
    fireworksRef.current?.launchSalvo(5);
  }, []);

  // Replay restarts visual journey from Phase 01 while music continues seamlessly
  const handleReplay = useCallback(() => {
    setLockNavigation(false);
    setBurstActive(false);
    setAtmosphere({ intensity: 1, warmGlow: 0 });
    setCurrentPhase(1);
    setMaxVisitedPhase(6);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Allow tapping anywhere on open night sky during Phase 06 to launch golden fireworks
  const handleSkyClick = useCallback(
    (e) => {
      if (currentPhase !== 6) return;
      const interactiveEl = e.target.closest('button, a, article, nav, header');
      if (interactiveEl) return;
      fireworksRef.current?.launchAt(e.clientX, e.clientY);
    },
    [currentPhase]
  );

  // Keep fireworks warm & celebratory upon entering Phase 06
  useEffect(() => {
    if (currentPhase === 6) {
      const id = window.setTimeout(() => {
        fireworksRef.current?.launchSalvo(4);
      }, 450);
      return () => window.clearTimeout(id);
    }
  }, [currentPhase]);

  const fireworksActive = currentPhase === 6 || burstActive;
  const ambientOpacity = currentPhase === 1 ? 0.42 : currentPhase === 6 ? 0.85 : 0.62;

  return (
    <div className="app-shell" onClick={handleSkyClick}>
      {/* Background atmospheric layers */}
      <StarrySky intensity={atmosphere.intensity} warmGlow={atmosphere.warmGlow} />

      <div
        className="ambient-orb"
        style={{
          top: '-10%',
          left: '-8%',
          width: 'min(62vw, 560px)',
          height: 'min(62vw, 560px)',
          background: 'radial-gradient(circle, rgba(56,24,39,0.58) 0%, transparent 70%)',
          opacity: ambientOpacity,
        }}
        aria-hidden="true"
      />
      <div
        className="ambient-orb"
        style={{
          bottom: '-14%',
          right: '-10%',
          width: 'min(64vw, 580px)',
          height: 'min(64vw, 580px)',
          background: 'radial-gradient(circle, rgba(17,21,44,0.85) 0%, transparent 72%)',
          opacity: ambientOpacity,
        }}
        aria-hidden="true"
      />

      <FireworksCanvas
        ref={fireworksRef}
        active={fireworksActive}
        autoLaunch={currentPhase === 6}
        interactive={currentPhase === 6}
        intensity={currentPhase === 6 ? 1.15 : 1}
      />

      <div className="vignette-layer" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Minimal six-phase navigation chrome (no audio UI anywhere) */}
      <NavigationChrome
        currentPhase={currentPhase}
        maxVisitedPhase={maxVisitedPhase}
        onNavigate={goToPhase}
        isLocked={lockNavigation || isTransitioning}
      />

      <main className="phase-stage">
        <AnimatePresence mode="wait">
          {currentPhase === 1 && (
            <motion.div
              key="phase-1"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase01Invitation onBegin={() => goToPhase(2)} />
            </motion.div>
          )}

          {currentPhase === 2 && (
            <motion.div
              key="phase-2"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase02Introduction onNext={() => goToPhase(3)} />
            </motion.div>
          )}

          {currentPhase === 3 && (
            <motion.div
              key="phase-3"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase03Memories onNext={() => goToPhase(4)} />
            </motion.div>
          )}

          {currentPhase === 4 && (
            <motion.div
              key="phase-4"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase04Letter
                onNext={() => goToPhase(5)}
                setLockNavigation={setLockNavigation}
              />
            </motion.div>
          )}

          {currentPhase === 5 && (
            <motion.div
              key="phase-5"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase05Countdown
                onComplete={() => goToPhase(6)}
                onTriggerFireworks={handleTriggerFireworks}
                onAtmosphereChange={setAtmosphere}
                setLockNavigation={setLockNavigation}
              />
            </motion.div>
          )}

          {currentPhase === 6 && (
            <motion.div
              key="phase-6"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              {...phaseTransition}
            >
              <Phase06Reveal
                onReplay={handleReplay}
                onCelebrateBurst={handleCelebrateBurst}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <MidnightExperience />
    </AudioProvider>
  );
}
