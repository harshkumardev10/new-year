import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Feather, Sparkles } from 'lucide-react';
import Envelope from '../components/Envelope';
import { LETTER_PARAGRAPHS } from '../data/experienceData';

export default function Phase04Letter({ onNext, setLockNavigation }) {
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'opened'

  useEffect(() => {
    setLockNavigation(stage === 'opening');
    return () => setLockNavigation(false);
  }, [stage, setLockNavigation]);

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    window.setTimeout(() => {
      setStage('opened');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2250);
  };

  return (
    <section className="phase-letter" aria-label="A Letter For You">
      <AnimatePresence mode="wait">
        {stage !== 'opened' ? (
          <motion.div
            key="envelope-view"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -16 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.75rem',
              width: '100%',
            }}
          >
            <span className="eyebrow">Chapter Four</span>
            <h2 className="letter-intro-title">A little something from my heart...</h2>

            <Envelope isOpening={stage === 'opening'} onOpenClick={handleOpen} />

            <motion.button
              type="button"
              className="btn-cinematic gold-variant"
              onClick={handleOpen}
              disabled={stage === 'opening'}
              whileTap={{ scale: 0.97 }}
            >
              <Feather size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>{stage === 'opening' ? 'Opening...' : 'Open Your Letter'}</span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="letter-view"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2.1rem',
              width: '100%',
            }}
          >
            <article className="letter-paper">
              <div className="letter-seal-badge">
                <Sparkles size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>December 31, 2026</span>
              </div>

              <div className="letter-content">
                <motion.p
                  className="letter-salutation"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.15 }}
                >
                  My Dearest Bhumika,
                </motion.p>

                {LETTER_PARAGRAPHS.map((para, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.85,
                      delay: 0.38 + idx * 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {para}
                  </motion.p>
                ))}

                <motion.p
                  className="letter-signature"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.38 + LETTER_PARAGRAPHS.length * 0.24 + 0.15,
                  }}
                >
                  With all my love,
                  <br />
                  Harsh ❤️
                </motion.p>
              </div>
            </article>

            <motion.button
              type="button"
              className="btn-cinematic gold-variant"
              onClick={onNext}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2.3 }}
            >
              <span>Let&apos;s Welcome 2027</span>
              <Sparkles size={16} strokeWidth={1.6} aria-hidden="true" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
