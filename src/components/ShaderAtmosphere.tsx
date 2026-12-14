import React, { useEffect, useRef } from 'react';
import { FinishMode } from '../data/explodedData';

interface ShaderAtmosphereProps {
  finishMode: FinishMode;
  activeStage: number;
}

export const ShaderAtmosphere: React.FC<ShaderAtmosphereProps> = ({
  finishMode,
  activeStage,
}) => {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${currentX - 320}px, ${currentY - 320}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Palette shifts subtly across stages and finish modes
  const primaryGlow =
    finishMode === 'field'
      ? 'rgba(255, 87, 34, 0.14)'
      : finishMode === 'xray'
        ? 'rgba(56, 189, 248, 0.13)'
        : activeStage === 4
          ? 'rgba(251, 191, 36, 0.14)'
          : 'rgba(255, 107, 139, 0.13)';

  const secondaryGlow =
    finishMode === 'field'
      ? 'rgba(216, 213, 208, 0.08)'
      : finishMode === 'xray'
        ? 'rgba(251, 191, 36, 0.09)'
        : 'rgba(46, 32, 39, 0.55)';

  // Stage-driven focal shift
  const orbOffset =
    activeStage === 0
      ? 'translate3d(0%, 0%, 0) scale(1)'
      : activeStage === 1
        ? 'translate3d(8%, -6%, 0) scale(1.08)'
        : activeStage === 2
          ? 'translate3d(-10%, 4%, 0) scale(1.14)'
          : activeStage === 3
            ? 'translate3d(4%, 8%, 0) scale(1.22)'
            : 'translate3d(0%, -2%, 0) scale(0.96)';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Base deep obsidian-plum gradient */}
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background:
            finishMode === 'xray'
              ? 'radial-gradient(ellipse at 50% 45%, #131824 0%, #0a0c12 65%, #07080c 100%)'
              : finishMode === 'field'
                ? 'radial-gradient(ellipse at 50% 45%, #1c1918 0%, #110e0e 65%, #0b090a 100%)'
                : 'radial-gradient(ellipse at 50% 45%, #1d1419 0%, #120d10 62%, #0b090b 100%)',
        }}
      />

      {/* Morphing ShaderGradient-style diffused radial light pools */}
      <div
        className="absolute top-1/2 left-1/2 -ml-[34rem] -mt-[34rem] w-[68rem] h-[68rem] rounded-full blur-3xl transition-all duration-1000 ease-out"
        style={{
          transform: orbOffset,
          background: `radial-gradient(circle, ${primaryGlow} 0%, ${secondaryGlow} 42%, transparent 72%)`,
        }}
      />

      {/* Subtle architectural micro-grid */}
      <div className="absolute inset-0 bg-micro-grid opacity-55" />

      {/* Interactive Liquid Cursor Illumination Aura */}
      <div
        ref={spotlightRef}
        className="hidden md:block absolute top-0 left-0 w-[640px] h-[640px] rounded-full will-change-transform"
        style={{
          background:
            finishMode === 'field'
              ? 'radial-gradient(circle, rgba(255,87,34,0.08) 0%, rgba(255,255,255,0.02) 38%, transparent 68%)'
              : 'radial-gradient(circle, rgba(255,107,139,0.08) 0%, rgba(251,191,36,0.03) 38%, transparent 68%)',
        }}
      />

      {/* Tactile Cinema Grain Overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
