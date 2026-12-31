import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import MemoryCard from '../components/MemoryCard';
import { MEMORY_ITEMS } from '../data/experienceData';

export default function Phase03Memories({ onNext }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const activeItem = selectedIndex !== null ? MEMORY_ITEMS[selectedIndex] : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % MEMORY_ITEMS.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + MEMORY_ITEMS.length) % MEMORY_ITEMS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  return (
    <section className="phase-memories" aria-label="Our Little Memories">
      <header className="memories-header">
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          A Look Back at 2026
        </motion.span>

        <motion.h2
          className="memories-heading"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          2026 had its moments...
        </motion.h2>

        <motion.div
          className="gold-divider"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.85, delay: 0.35 }}
        />

        <motion.p
          className="memories-lead"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.0, delay: 0.45 }}
        >
          Six little frames held gently between yesterday and midnight.
        </motion.p>
      </header>

      <div className="timeline-grid">
        {MEMORY_ITEMS.map((item, idx) => (
          <MemoryCard
            key={item.id}
            item={item}
            index={idx}
            onSelect={(i) => setSelectedIndex(i)}
          />
        ))}
      </div>

      <motion.footer
        className="memories-footer"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="memories-closing">
          &ldquo;Not every moment was perfect, but every moment taught us something.&rdquo;
        </p>

        <button type="button" className="btn-cinematic" onClick={onNext}>
          <span>There&apos;s More</span>
          <Heart size={15} strokeWidth={1.6} fill="rgba(233,166,183,0.45)" aria-hidden="true" />
        </button>
      </motion.footer>

      {/* Elegant Full-View Lightbox for tapping any photograph */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="memory-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo view"
            >
              <X size={20} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              className="lightbox-nav prev"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex((prev) => (prev - 1 + MEMORY_ITEMS.length) % MEMORY_ITEMS.length);
              }}
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} strokeWidth={1.6} />
            </button>

            <motion.figure
              key={activeItem.id}
              className="lightbox-figure"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="lightbox-img"
              />
              <figcaption className="lightbox-caption">
                <span className="lightbox-index">{activeItem.index} / 06</span>
                <h3>{activeItem.title}</h3>
                <p>{activeItem.caption}</p>
              </figcaption>
            </motion.figure>

            <button
              type="button"
              className="lightbox-nav next"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex((prev) => (prev + 1) % MEMORY_ITEMS.length);
              }}
              aria-label="Next photo"
            >
              <ChevronRight size={22} strokeWidth={1.6} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
