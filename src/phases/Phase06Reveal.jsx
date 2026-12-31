import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import TypewriterText from '../components/TypewriterText';
import { NEW_YEAR_MESSAGE, SECRET_MESSAGE } from '../data/experienceData';

export default function Phase06Reveal({ onReplay, onCelebrateBurst }) {
  const [typingDone, setTypingDone] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);

  const handleRevealSecret = () => {
    setSecretOpen(true);
    onCelebrateBurst?.();
  };

  return (
    <section className="phase-reveal" aria-label="The Grand New Year Reveal">
      <div className="reveal-glow" aria-hidden="true" />

      <motion.div
        className="reveal-hero"
        initial={{ opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="eyebrow">Welcome to a New Chapter</span>

        <h1 className="reveal-title gold-shimmer-text">
          HAPPY NEW YEAR
          <span className="reveal-year">2027</span>
        </h1>

        <motion.p
          className="reveal-name"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.45 }}
        >
          Happy New Year, Bhumika! ❤️
        </motion.p>
      </motion.div>

      <motion.div
        className="reveal-card"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <TypewriterText
          text={NEW_YEAR_MESSAGE}
          speed={22}
          startDelay={950}
          onComplete={() => setTypingDone(true)}
        />

        <motion.div
          className="reveal-signature"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: typingDone ? 1 : 0, y: typingDone ? 0 : 12 }}
          transition={{ duration: 0.9 }}
        >
          {'Forever cheering for you,\nHarsh.'}
        </motion.div>
      </motion.div>

      <div className="reveal-actions">
        <AnimatePresence mode="wait">
          {!secretOpen ? (
            <motion.button
              key="secret-trigger"
              type="button"
              className="btn-cinematic gold-variant"
              onClick={handleRevealSecret}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.75, delay: typingDone ? 0.15 : 1.4 }}
            >
              <Sparkles size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>One Last Thing...</span>
            </motion.button>
          ) : (
            <motion.article
              key="secret-card"
              className="secret-note-card"
              initial={{ opacity: 0, scale: 0.92, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="secret-note-label">A Quiet Note Just For You</p>
              <p className="secret-note-text">{SECRET_MESSAGE}</p>
            </motion.article>
          )}
        </AnimatePresence>

        <button type="button" className="btn-ghost" onClick={onReplay}>
          <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>Replay Our Journey</span>
        </button>

        <p className="fireworks-tap-hint">Tap the night sky for more golden lights</p>
      </div>
    </section>
  );
}
