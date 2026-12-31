import { useState } from 'react';
import {
  CloudRain,
  Compass,
  Heart,
  MessageCircleHeart,
  Smile,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';

const ICONS = {
  message: MessageCircleHeart,
  smile: Smile,
  cloud: CloudRain,
  sparkles: Sparkles,
  compass: Compass,
  heart: Heart,
};

export default function MemoryCard({ item, index, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const Icon = ICONS[item.icon] || Sparkles;

  return (
    <motion.article
      className="memory-card"
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.85,
        delay: (index % 3) * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => {
        if (!imgError && onSelect) onSelect(index);
      }}
      role={!imgError ? 'button' : undefined}
      tabIndex={!imgError ? 0 : undefined}
      onKeyDown={(e) => {
        if (!imgError && onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(index);
        }
      }}
      aria-label={!imgError ? `View photo: ${item.title}` : undefined}
      style={{ cursor: !imgError ? 'pointer' : 'default' }}
    >
      <div className="memory-photo-frame">
        {!imgError ? (
          <img
            src={item.image}
            alt={item.title}
            className="memory-photo-img"
            style={{ objectPosition: item.objectPosition || 'center center' }}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="memory-placeholder">
            <div className="memory-placeholder-ring">
              <Icon size={24} strokeWidth={1.35} />
            </div>
            <span className="memory-placeholder-tag">Photo {item.index}</span>
            <p className="memory-placeholder-note">{item.placeholderNote}</p>
          </div>
        )}
        <div className="memory-photo-overlay" />
        <span className="memory-index">{item.index}</span>
      </div>

      <div className="memory-meta">
        <h3 className="memory-title">{item.title}</h3>
        <p className="memory-caption">{item.caption}</p>
      </div>
    </motion.article>
  );
}
