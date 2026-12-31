import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Envelope({ isOpening, onOpenClick }) {
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const peekRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!isOpening) return;
    const tl = gsap.timeline();

    tl.to(sealRef.current, {
      scale: 1.15,
      opacity: 0,
      rotation: -18,
      duration: 0.45,
      ease: 'power2.in',
    })
      .to(
        flapRef.current,
        {
          rotateX: 180,
          duration: 0.95,
          ease: 'power3.inOut',
        },
        '-=0.12'
      )
      .to(
        peekRef.current,
        {
          y: -115,
          scale: 1.04,
          duration: 0.95,
          ease: 'power3.out',
        },
        '-=0.45'
      )
      .to(
        bodyRef.current,
        {
          scale: 0.92,
          opacity: 0,
          y: 26,
          duration: 0.65,
          ease: 'power2.in',
        },
        '+=0.15'
      );

    return () => tl.kill();
  }, [isOpening]);

  return (
    <div className="envelope-stage">
      <div ref={bodyRef} className="envelope-body">
        <div className="envelope-lining" />

        <div ref={peekRef} className="envelope-letter-peek">
          <span>My Dearest Bhumika...</span>
        </div>

        <div className="envelope-flap-left" />
        <div className="envelope-flap-right" />
        <div className="envelope-flap-bottom" />
        <div className="envelope-fold-trim" />

        <div className="envelope-address">
          <div className="envelope-address-to">For Bhumika</div>
        </div>

        <div ref={flapRef} className="envelope-flap-top">
          <div className="envelope-flap-top-inner" />
        </div>

        <button
          ref={sealRef}
          type="button"
          className="wax-seal"
          onClick={onOpenClick}
          disabled={isOpening}
          aria-label="Open wax seal"
        >
          <span className="wax-seal-monogram">B</span>
        </button>
      </div>
    </div>
  );
}
