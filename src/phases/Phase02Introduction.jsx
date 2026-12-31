import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import SplitTextReveal from '../components/SplitTextReveal';

export default function Phase02Introduction({ onNext }) {
  return (
    <section className="phase-intro" aria-label="The Introduction">
      <motion.div
        className="intro-frame"
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="intro-constellation" aria-hidden="true">
          <Sparkles size={15} strokeWidth={1.4} />
          <span className="eyebrow">Chapter Two</span>
          <Sparkles size={15} strokeWidth={1.4} />
        </div>

        <SplitTextReveal
          as="h2"
          text="To The Girl Who Made My Ordinary Days Special"
          className="intro-heading"
          mode="words"
          delay={0.35}
          stagger={0.09}
          duration={0.9}
        />

        <motion.div
          className="gold-divider"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.35, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.p
          className="intro-body"
          initial={{ opacity: 0, y: 18, filter: 'blur(5px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.4, delay: 1.55, ease: [0.22, 1, 0.36, 1] }}
        >
          Some people enter our lives quietly, but somehow become a beautiful part of almost
          every thought, every little smile and every memory.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 2.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <button type="button" className="btn-cinematic" onClick={onNext}>
            <span>Continue</span>
            <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
