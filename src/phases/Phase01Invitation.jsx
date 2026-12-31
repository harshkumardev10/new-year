import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import SplitTextReveal from '../components/SplitTextReveal';
import { useExperienceAudio } from '../context/AudioContext';

export default function Phase01Invitation({ onBegin }) {
  const { startMusic } = useExperienceAudio();

  const handleBegin = () => {
    // Start persistent background piano immediately on first user gesture
    startMusic();
    onBegin();
  };

  return (
    <section className="phase-invitation" aria-label="The Invitation">
      <div className="invitation-halo" aria-hidden="true" />

      <motion.span
        className="eyebrow"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 0.85, y: 0 }}
        transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        A Midnight Letter &middot; 2026 &rarr; 2027
      </motion.span>

      <SplitTextReveal
        as="h1"
        text="Hey, Bhumika..."
        className="invitation-greeting"
        mode="chars"
        delay={0.45}
        stagger={0.075}
        duration={1.0}
      />

      <motion.p
        className="invitation-subtitle"
        initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.35, delay: 1.65, ease: [0.22, 1, 0.36, 1] }}
      >
        {"Before this year becomes a memory,\nthere's something I want you to see."}
      </motion.p>

      <motion.div
        className="invitation-cta-wrap"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 2.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className="btn-cinematic gold-variant" onClick={handleBegin}>
          <span>Begin Our Little Journey</span>
          <Sparkles size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <span className="invitation-hint">Best experienced with a quiet moment</span>
      </motion.div>
    </section>
  );
}
