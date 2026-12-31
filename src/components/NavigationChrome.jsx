import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EXPERIENCE_META } from '../data/experienceData';

export default function NavigationChrome({
  currentPhase,
  totalPhases = EXPERIENCE_META.totalPhases,
  maxVisitedPhase,
  onNavigate,
  isLocked,
}) {
  const formattedCurrent = String(currentPhase).padStart(2, '0');
  const formattedTotal = String(totalPhases).padStart(2, '0');

  const canGoPrev = !isLocked && currentPhase > 1;
  const canGoNext = !isLocked && currentPhase < totalPhases && currentPhase < maxVisitedPhase;

  return (
    <>
      <header className="nav-top">
        <div className="nav-brand">
          <span className="nav-brand-title">A Midnight Letter</span>
          <span className="nav-brand-sub">2026 &rarr; 2027</span>
        </div>

        <div className="nav-counter" aria-label={`Phase ${currentPhase} of ${totalPhases}`}>
          <strong>{formattedCurrent}</strong>
          <span>/</span>
          <span>{formattedTotal}</span>
        </div>
      </header>

      {/* Show bottom progress controls after visitor starts the journey */}
      {currentPhase >= 1 && (
        <nav className="nav-bottom" aria-label="Experience progress">
          <div className="nav-pill">
            <button
              type="button"
              className="nav-arrow"
              onClick={() => onNavigate(currentPhase - 1)}
              disabled={!canGoPrev}
              aria-label="Previous chapter"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="progress-track">
              {Array.from({ length: totalPhases }, (_, i) => {
                const phaseNum = i + 1;
                const isActive = phaseNum === currentPhase;
                const isCompleted = phaseNum < currentPhase;
                const isReachable = !isLocked && phaseNum <= maxVisitedPhase;

                return (
                  <button
                    key={phaseNum}
                    type="button"
                    className={`progress-dot ${isActive ? 'active' : ''} ${
                      isCompleted ? 'completed' : ''
                    }`}
                    onClick={() => onNavigate(phaseNum)}
                    disabled={!isReachable}
                    aria-label={`Go to chapter ${phaseNum}`}
                    aria-current={isActive ? 'step' : undefined}
                  />
                );
              })}
            </div>

            <button
              type="button"
              className="nav-arrow"
              onClick={() => onNavigate(currentPhase + 1)}
              disabled={!canGoNext}
              aria-label="Next chapter"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
