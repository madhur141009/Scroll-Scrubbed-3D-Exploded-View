import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  Crosshair,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FinishMode,
  HARDWARE_LAYERS,
  SCROLL_STAGES,
} from '../data/explodedData';
import { ExplodedHardwareCanvas } from './ExplodedHardwareCanvas';
import { useSmoothScroll } from './SmoothScrollProvider';

interface ExplodedScrollStageProps {
  finishMode: FinishMode;
  reducedMotion: boolean;
  onStageChange: (stageIndex: number) => void;
  focusedLayer: number | null;
  onSelectLayer: (idx: number | null) => void;
}

const WATERMARK_WORDS = [
  'MONOLITH',
  'RELEASE',
  'SUSPENSION',
  'ARCHITECTURE',
  'CONVERGENCE',
];

export const ExplodedScrollStage: React.FC<ExplodedScrollStageProps> = ({
  finishMode,
  reducedMotion,
  onStageChange,
  focusedLayer,
  onSelectLayer,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);

  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [coarsePct, setCoarsePct] = useState<number>(0);
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [showSlider, setShowSlider] = useState<boolean>(false);

  const { scrollToY } = useSmoothScroll();

  // Compute normalized scroll progress [0..1] across the pinned 460vh track
  useEffect(() => {
    const updateFromScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      const rawP = Math.max(0, Math.min(1, scrolled / scrollable));

      scrollProgressRef.current = rawP;

      // Release manual slider override automatically when user scrolls significantly
      setManualOverride((prev) => {
        if (prev === null) return null;
        return Math.abs(prev - rawP) > 0.035 ? null : prev;
      });

      const effectiveP = rawP;
      const pctInt = Math.round(effectiveP * 100);
      setCoarsePct((prev) => (prev !== pctInt ? pctInt : prev));

      // Determine active stage [0..4]
      let foundIdx = 0;
      for (let i = 0; i < SCROLL_STAGES.length; i++) {
        const [start, end] = SCROLL_STAGES[i].range;
        if (effectiveP >= start && effectiveP <= end) {
          foundIdx = i;
          break;
        }
      }
      setActiveStageIdx((prev) => {
        if (prev !== foundIdx) {
          onStageChange(foundIdx);
          return foundIdx;
        }
        return prev;
      });
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll);
    return () => {
      window.removeEventListener('scroll', updateFromScroll);
      window.removeEventListener('resize', updateFromScroll);
    };
  }, [onStageChange]);

  // Jump smoothly to a stage's target scroll position
  const handleJumpToStage = useCallback(
    (targetProgress: number) => {
      const el = sectionRef.current;
      if (!el) return;
      setManualOverride(null);
      const sectionTop = el.offsetTop;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      scrollToY(sectionTop + scrollable * targetProgress);
    },
    [scrollToY]
  );

  // Effective progress for UI display (manual override if active, else scroll)
  const effectivePct =
    manualOverride !== null ? Math.round(manualOverride * 100) : coarsePct;

  // Derive stage when dragging manual slider
  const manualStageFound =
    manualOverride !== null
      ? SCROLL_STAGES.findIndex(
          (s) => manualOverride >= s.range[0] && manualOverride <= s.range[1]
        )
      : -1;

  const displayedStageIdx =
    manualOverride !== null
      ? manualStageFound === -1
        ? SCROLL_STAGES.length - 1
        : manualStageFound
      : activeStageIdx;

  const currentStage = SCROLL_STAGES[Math.max(0, displayedStageIdx)];

  // Compute simulated millimeter separation gap for live technical telemetry
  const separationRatio =
    effectivePct < 8
      ? 0
      : effectivePct <= 68
        ? (effectivePct - 8) / 60
        : effectivePct <= 78
          ? 1
          : Math.max(0, 1 - (effectivePct - 78) / 16);
  const gapMm = (separationRatio * 47.2).toFixed(1);

  // On mobile, pick the primary highlighted layer for the bottom telemetry strip
  const mobileActiveLayer =
    focusedLayer !== null
      ? HARDWARE_LAYERS[focusedLayer]
      : effectivePct >= 13 && effectivePct <= 82
        ? HARDWARE_LAYERS[
            Math.min(
              HARDWARE_LAYERS.length - 1,
              Math.floor(((effectivePct - 13) / 69) * HARDWARE_LAYERS.length)
            )
          ]
        : null;

  const selectedLayerSpec =
    focusedLayer !== null ? HARDWARE_LAYERS[focusedLayer] : null;

  return (
    <section
      id="exploded-stage"
      ref={sectionRef}
      aria-label="Scroll-Scrubbed 3D Exploded Hardware View"
      className="relative w-full h-[460vh]"
    >
      {/* Sticky Full-Viewport Spatial Stage */}
      <div className="sticky top-0 w-full h-screen overflow-hidden select-none">
        {/* Z-0: Monumental Kinetic Background Typography (Behind 3D Sculpture) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden"
        >
          <div
            className="whitespace-nowrap font-display text-[16vw] sm:text-[13.5vw] leading-none text-stroke-subtle opacity-70 transition-transform duration-500 ease-out"
            style={{
              transform: `translate3d(${(0.5 - effectivePct / 100) * 14}%, 0, 0)`,
            }}
          >
            {WATERMARK_WORDS[Math.max(0, displayedStageIdx)]}
          </div>
        </div>

        {/* Subtle Architectural Viewport Framing Reticles (Z-0) */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-6 z-0 pointer-events-none border border-white/[0.04] rounded-2xl"
        >
          <div className="absolute -top-px -left-px w-4 h-4 border-t border-l border-[#FF6B8B]/45 rounded-tl-sm" />
          <div className="absolute -top-px -right-px w-4 h-4 border-t border-r border-[#FF6B8B]/45 rounded-tr-sm" />
          <div className="absolute -bottom-px -left-px w-4 h-4 border-b border-l border-[#FF6B8B]/45 rounded-bl-sm" />
          <div className="absolute -bottom-px -right-px w-4 h-4 border-b border-r border-[#FF6B8B]/45 rounded-br-sm" />
        </div>

        {/* Z-1 & Z-10: Real-time 3D Exploded Hardware + Projected SVG Callouts */}
        <ExplodedHardwareCanvas
          scrollProgressRef={scrollProgressRef}
          manualOverrideProgress={manualOverride}
          focusedLayer={focusedLayer}
          onSelectLayer={onSelectLayer}
          finishMode={finishMode}
          reducedMotion={reducedMotion}
        />

        {/* Z-10: Top Editorial & Stage Telemetry HUD (Positioned cleanly above/beside 3D) */}
        <div className="absolute top-14 sm:top-16 inset-x-0 z-10 pointer-events-none">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            {/* Stage Editorial Title Block — always frosted so 3D layers never
                collide with the copy, and reserved away from the callout bands */}
            <div className="w-full max-w-[380px] rounded-2xl bg-[#0B080A]/70 backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.09] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.95)] px-4 py-3 sm:px-5 sm:py-4">
              <div className="flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-[#FF6B8B]">
                <span className="whitespace-nowrap">{currentStage.code}</span>
                <span className="text-white/25">/</span>
                <span className="text-white/70 truncate">
                  {currentStage.label}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="mt-2 font-editorial text-[clamp(1.45rem,3.4vw,2.35rem)] leading-[1.06] text-[#F7F4F1] drop-shadow-[0_4px_28px_rgba(0,0,0,0.9)]">
                    {currentStage.headline}
                  </h1>
                  <p className="mt-2 text-[12px] sm:text-[12.5px] text-white/60 leading-relaxed hidden xl:block max-w-[320px]">
                    {currentStage.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Technical Readout Pill (Camera Angle & Live Axial Gap) */}
            <div className="hidden sm:flex flex-col items-end gap-1.5 font-tech text-[10px] tracking-[0.15em] uppercase">
              <div className="rounded-lg bg-[#140F11]/80 backdrop-blur-md border border-white/10 px-3 py-2 text-right">
                <div className="text-white/45">{currentStage.cameraLabel}</div>
                <div className="mt-0.5 flex items-center justify-end gap-2 text-[#FBBF24]">
                  <Crosshair className="w-3 h-3 text-[#FF6B8B]" />
                  <span className="tabular-nums">AXIAL GAP +{gapMm} MM</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-white/50 px-2 py-1">
                <span className="whitespace-nowrap">
                  {currentStage.toleranceReadout}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Z-20: Focused Layer Detail Popover (when user clicks/hovers a callout or pin) */}
        <AnimatePresence>
          {selectedLayerSpec && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="hidden md:block absolute bottom-24 left-1/2 -translate-x-1/2 z-20 w-[440px] max-w-[90vw] rounded-xl bg-[#181115]/92 backdrop-blur-xl border border-[#FF6B8B]/45 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.65)] pointer-events-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-[#FF6B8B]">
                  {selectedLayerSpec.code} · {selectedLayerSpec.tolerance}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectLayer(null)}
                  className="text-white/50 hover:text-white p-0.5"
                  aria-label="Close part detail"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {selectedLayerSpec.name}
              </div>
              <p className="text-xs text-white/65 leading-relaxed mt-1">
                {selectedLayerSpec.description}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Z-20: Mobile Active Layer Telemetry Card (Readable safe zone above scrubber, never overlapped by 3D) */}
        <div className="md:hidden absolute bottom-[74px] inset-x-4 z-20 pointer-events-auto">
          {mobileActiveLayer ? (
            <div className="rounded-xl bg-[#140F11]/88 backdrop-blur-xl border border-white/12 px-3.5 py-2.5 shadow-lg">
              <div className="flex items-center justify-between font-tech text-[10px] tracking-[0.14em] uppercase">
                <span className="text-[#FF6B8B]">{mobileActiveLayer.code}</span>
                <span className="text-[#FBBF24] tabular-nums">+{gapMm} MM</span>
              </div>
              <div className="text-xs font-medium text-white mt-0.5">
                {mobileActiveLayer.name}
              </div>
              <div className="text-[11px] text-white/60 line-clamp-1 mt-0.5">
                {mobileActiveLayer.material} · Tap numbered pins on model
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl bg-[#140F11]/80 backdrop-blur-md border border-white/10 px-3.5 py-2 font-tech text-[10px] tracking-[0.14em] uppercase text-white/70">
              <span>{currentStage.toleranceReadout}</span>
              <span className="flex items-center gap-1 text-[#FF6B8B]">
                Scroll <ArrowDown className="w-3 h-3" />
              </span>
            </div>
          )}
        </div>

        {/* Z-20: Desktop interaction hint — parked bottom-left, clear of all callouts */}
        <div className="hidden xl:flex absolute bottom-20 left-8 z-20 items-center gap-2 font-tech text-[10px] tracking-[0.18em] uppercase text-white/55 pointer-events-none">
          <span className="w-6 h-px bg-[#FF6B8B]/60" />
          <span>Drag canvas to spin · Scroll to explode</span>
        </div>

        {/* Z-20: Bottom Tactile Stage Timeline & Optional Manual Scrub Slider */}
        <div className="absolute bottom-3.5 sm:bottom-5 inset-x-0 z-20 pointer-events-none">
          <div className="max-w-[960px] mx-auto px-3 sm:px-6 flex flex-col items-center gap-2">
            {/* Optional Manual Scrub Slider Drawer */}
            <AnimatePresence>
              {showSlider && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="pointer-events-auto w-full max-w-md rounded-full bg-[#181115]/92 backdrop-blur-xl border border-[#FF6B8B]/40 px-4 py-2 flex items-center gap-3 shadow-xl"
                >
                  <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[#FF6B8B] shrink-0">
                    SCRUB
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={effectivePct}
                    onChange={(e) =>
                      setManualOverride(Number(e.target.value) / 100)
                    }
                    aria-label="Manual 3D Explosion Scrubber"
                    className="w-full accent-[#FF6B8B] cursor-ew-resize h-1.5 bg-white/15 rounded-lg"
                  />
                  <span className="font-tech text-[10px] text-[#FBBF24] tabular-nums w-9 text-right">
                    {effectivePct}%
                  </span>
                  {manualOverride !== null && (
                    <button
                      type="button"
                      onClick={() => setManualOverride(null)}
                      title="Sync back to scroll"
                      className="text-white/60 hover:text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stage Selector Dock */}
            <div className="pointer-events-auto w-full sm:w-auto flex items-center justify-between sm:justify-center gap-1 sm:gap-1.5 rounded-full bg-[#140F11]/88 backdrop-blur-xl border border-white/10 p-1 shadow-[0_12px_40px_rgba(0,0,0,0.55)]">
              {SCROLL_STAGES.map((stage) => {
                const isCurrent = displayedStageIdx === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleJumpToStage(stage.targetScroll)}
                    className={`relative rounded-full px-2 sm:px-3.5 py-1.5 font-tech text-[10px] tracking-[0.12em] uppercase transition-all ${
                      isCurrent
                        ? 'bg-[#2E2027] text-white border border-[#FF6B8B]/55 shadow-[0_0_18px_rgba(255,107,139,0.22)]'
                        : 'text-white/50 hover:text-white/85 border border-transparent'
                    }`}
                  >
                    <span className="text-[#FF6B8B] mr-1">
                      0{stage.id}
                    </span>
                    <span className="hidden sm:inline">
                      {stage.id === 0
                        ? 'Monolith'
                        : stage.id === 1
                          ? 'Shell'
                          : stage.id === 2
                            ? 'Acoustic'
                            : stage.id === 3
                              ? 'Full CAD'
                              : 'Snap-Lock'}
                    </span>
                  </button>
                );
              })}

              <div className="h-4 w-px bg-white/10 mx-0.5" />

              {/* Toggle Manual Interactive Scrubber */}
              <button
                type="button"
                onClick={() => setShowSlider((s) => !s)}
                title="Toggle Interactive Scrub Slider"
                className={`flex items-center gap-1.5 rounded-full px-2 sm:px-3 py-1.5 font-tech text-[10px] tracking-[0.12em] uppercase transition-colors ${
                  showSlider || manualOverride !== null
                    ? 'bg-[#FF6B8B] text-[#0D0A0B] font-semibold'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span className="hidden md:inline">Scrub</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
