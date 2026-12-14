import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, Cpu, Layers, RotateCcw, Sparkles } from 'lucide-react';
import {
  ENGINEERING_PILLARS,
  FORM_ARCHETYPES,
  HARDWARE_LAYERS,
} from '../data/explodedData';

interface LayerArchitectureSectionProps {
  onInspectIn3D: (layerIndex: number, targetScrollProgress: number) => void;
  onReplayTop: () => void;
}

export const LayerArchitectureSection: React.FC<
  LayerArchitectureSectionProps
> = ({ onInspectIn3D, onReplayTop }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeLayerIdx, setActiveLayerIdx] = useState<number>(1);

  // Scroll-linked luminous wave & perspective entrance from the 3D stage
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start 0.25'],
  });

  const waveScaleX = useTransform(scrollYProgress, [0, 0.7, 1], [0.15, 1, 1]);
  const waveOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 1, 0.35]);
  const sectionRotateX = useTransform(scrollYProgress, [0, 1], [10, 0]);
  const sectionY = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.55], [0.15, 1]);

  const activeSpec = HARDWARE_LAYERS[activeLayerIdx];

  // Pointer handler for Holographic Foil CSS cards
  const handleHoloPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <div ref={containerRef} className="relative z-10 pb-16 pt-6">
      {/* Luminous Energy-Wave Boundary Transition */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 mb-14">
        <div className="relative flex items-center justify-center py-4">
          <motion.div
            style={{ scaleX: waveScaleX, opacity: waveOpacity }}
            className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#FF6B8B] to-transparent shadow-[0_0_24px_#FF6B8B]"
          />
          <span className="absolute px-3 sm:px-4 py-1 rounded-full bg-[#140F11] border border-white/10 font-tech text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#FBBF24] text-center max-w-[86vw]">
            TELEMETRY BREAKDOWN // 07 PLANES
          </span>
        </div>
      </div>

      {/* Perspective-Linked Container */}
      <motion.div
        style={{
          opacity: sectionOpacity,
          y: sectionY,
          rotateX: sectionRotateX,
          transformPerspective: 1200,
        }}
        className="max-w-[1360px] mx-auto px-4 sm:px-8 space-y-24"
      >
        {/* ================================================================= */}
        {/* PART 1: INTERACTIVE 7-LAYER SCHEMATIC & 3D STACK FLIP INSPECTOR   */}
        {/* ================================================================= */}
        <section id="layer-inspector" aria-label="Interactive Layer Breakdown">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-tech text-[11px] tracking-[0.2em] uppercase text-[#FF6B8B]">
                The Object Archive // Axial Stack
              </div>
              <h2 className="mt-2 font-editorial text-[clamp(1.75rem,4vw,3.15rem)] text-[#F5F2EF] leading-[1.04]">
                Seven planes in calibrated tension.
              </h2>
            </div>
            <p className="text-sm text-white/70 max-w-md leading-relaxed">
              Select any internal assembly plane to inspect its displacement
              coordinates or jump directly to its orbital position in the WebGL
              stage above.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Interactive Tactile Stack Selector (7 Planes) */}
            <div className="lg:col-span-7 rounded-2xl bg-[#140F11]/85 border border-white/10 p-3 sm:p-5 bg-dot-matrix flex flex-col justify-between gap-1.5">
              {HARDWARE_LAYERS.map((layer, idx) => {
                const isSelected = activeLayerIdx === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onMouseEnter={() => setActiveLayerIdx(idx)}
                    onClick={() => setActiveLayerIdx(idx)}
                    className={`group w-full text-left rounded-xl px-3.5 sm:px-4 py-3 border transition-all duration-300 flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#251920]/95 border-[#FF6B8B]/60 translate-x-1 shadow-[0_8px_28px_rgba(255,107,139,0.14)]'
                        : 'bg-[#120D10]/70 border-white/[0.06] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-tech text-xs px-2 py-0.5 rounded border transition-colors ${
                          isSelected
                            ? 'bg-[#FF6B8B] text-[#0D0A0B] border-[#FF6B8B] font-semibold'
                            : 'bg-white/[0.04] text-white/60 border-white/10'
                        }`}
                      >
                        {layer.index}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#F5F2EF] truncate">
                          {layer.name}
                        </div>
                        <div className="font-tech text-[10px] text-white/45 tracking-wider uppercase truncate">
                          {layer.material}
                        </div>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-4 shrink-0 font-tech text-[11px]">
                      <span className="text-white/65 tabular-nums">
                        Z {layer.explodedY >= 0 ? `+${layer.explodedY.toFixed(2)}` : layer.explodedY.toFixed(2)}
                      </span>
                      <span className="text-[#FBBF24] tabular-nums w-20 text-right">
                        {layer.tolerance}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: 3D Isometric Slice Preview + Jump-to-3D Trigger */}
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-[#22181D]/90 to-[#130E11]/95 border border-white/12 p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
              {/* Visual Isometric CSS 3D Stack Visualizer */}
              <div
                aria-hidden="true"
                className="relative h-48 flex items-center justify-center my-2"
                style={{ perspective: '700px' }}
              >
                <div
                  className="relative w-44 h-44 transition-transform duration-500"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(62deg) rotateZ(${-32 + activeLayerIdx * 6}deg)`,
                  }}
                >
                  {HARDWARE_LAYERS.map((lyr, i) => {
                    const isCurrent = i === activeLayerIdx;
                    // Vertical offset in 3D stack
                    const zShift = (3 - i) * 20 + (isCurrent ? 8 : 0);
                    return (
                      <div
                        key={lyr.id}
                        className={`absolute inset-4 rounded-[28px] border transition-all duration-500 ${
                          isCurrent
                            ? 'border-[#FF6B8B] bg-[#FF6B8B]/20 shadow-[0_0_30px_rgba(255,107,139,0.45)] scale-105'
                            : 'border-white/15 bg-white/[0.03]'
                        }`}
                        style={{
                          transform: `translateZ(${zShift}px)`,
                        }}
                      >
                        <div className="absolute inset-4 rounded-full border border-dashed border-white/20" />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Plane Specification Details */}
              <div className="relative z-10 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between font-tech text-[11px] tracking-[0.16em] uppercase">
                  <span className="text-[#FF6B8B]">{activeSpec.code}</span>
                  <span className="text-[#FBBF24]">{activeSpec.tolerance}</span>
                </div>

                <h3 className="mt-1.5 text-xl font-semibold text-white">
                  {activeSpec.name}
                </h3>

                <p className="mt-2 text-sm text-white/65 leading-relaxed">
                  {activeSpec.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="font-tech text-[10px] uppercase tracking-[0.14em] text-white/45">
                    SEALED {activeSpec.closedY.toFixed(2)} → EXPLODED{' '}
                    {activeSpec.explodedY >= 0
                      ? `+${activeSpec.explodedY.toFixed(2)}`
                      : activeSpec.explodedY.toFixed(2)}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onInspectIn3D(
                        activeLayerIdx,
                        (activeSpec.revealWindow[0] + activeSpec.revealWindow[1]) * 0.5
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B8B] hover:bg-[#ff829d] text-[#0D0A0B] font-tech text-[11px] font-semibold tracking-[0.12em] uppercase px-4 py-2 transition-transform active:scale-95"
                  >
                    <span>Focus in 3D Stage</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* PART 2: HOLOGRAPHIC FOIL CSS ENGINEERING ARCHITECTURE CARDS       */}
        {/* ================================================================= */}
        <section id="engineering-deck" aria-label="Interactive Engineering Systems">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="font-tech text-[11px] tracking-[0.2em] uppercase text-[#FBBF24]">
                Motion & Shader Systems // Under the Hood
              </div>
              <h2 className="mt-2 font-editorial text-[clamp(1.6rem,3.2vw,2.55rem)] text-[#F5F2EF] leading-[1.06]">
                Built for fluid 60fps storytelling.
              </h2>
            </div>
            <div className="font-tech text-[11px] text-white/45 uppercase tracking-[0.14em] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B8B]" />
              <span>Hover cards for holographic foil pass</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENGINEERING_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                onMouseMove={handleHoloPointerMove}
                className="holo-foil-card rounded-2xl bg-[#161014]/90 border border-white/10 hover:border-[#FF6B8B]/45 p-5 flex flex-col justify-between min-h-[235px]"
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between font-tech text-[10px] tracking-[0.16em] uppercase">
                    <span className="text-[#FF6B8B]">{pillar.code}</span>
                    <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[#FBBF24]">
                      {pillar.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#F5F2EF] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs text-white/70 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-white/[0.07] flex flex-wrap gap-1.5">
                  {pillar.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-tech text-[9px] tracking-[0.08em] uppercase px-2 py-0.5 rounded-full bg-white/[0.04] text-white/65 border border-white/[0.06]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* PART 3: ADAPTABILITY ARCHETYPES + REPLAY SIGNATURE FOOTER         */}
        {/* ================================================================= */}
        <section
          aria-label="Object Archetypes and Closing Signature"
          className="rounded-3xl bg-gradient-to-br from-[#1E151A]/90 via-[#140F11]/95 to-[#0E0A0C] border border-white/10 p-6 sm:p-10"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-[#FF6B8B]">
                <Cpu className="w-3.5 h-3.5" />
                <span>Adaptable Spatial Grammar</span>
              </div>
              <h2 className="mt-2 font-editorial text-[clamp(1.6rem,3.2vw,2.55rem)] text-white leading-[1.06]">
                One choreography engine. Any sculpted object.
              </h2>
            </div>

            <button
              type="button"
              onClick={onReplayTop}
              className="self-start lg:self-auto inline-flex items-center gap-2.5 rounded-full bg-[#F5F2EF] hover:bg-white text-[#0D0A0B] font-tech text-xs font-semibold tracking-[0.14em] uppercase px-5 py-3 transition-transform active:scale-95 shadow-[0_0_30px_rgba(255,107,139,0.22)]"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FF6B8B]" />
              <span>Replay 3D Disassembly</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 py-8">
            {FORM_ARCHETYPES.map((item) => (
              <div key={item.index} className="space-y-1.5">
                <div className="font-tech text-[10px] tracking-[0.16em] uppercase text-[#FBBF24]">
                  {item.index}
                </div>
                <div className="text-sm font-semibold text-[#F5F2EF]">
                  {item.title}
                </div>
                <p className="text-xs text-white/65 leading-relaxed">
                  {item.caption}
                </p>
              </div>
            ))}
          </div>

          {/* Minimal Brand-Neutral Studio Footer */}
          <footer className="pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-tech text-[10px] tracking-[0.16em] uppercase text-white/55">
            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-[#FF6B8B]" />
              <span>INTERACTIVE CAPABILITY ARCHIVE // EFFECT 01 — EXPLODED 3D VIEW</span>
            </div>
            <div>REAL-TIME WEBGL · SCROLL KINEMATICS · VECTOR TELEMETRY</div>
          </footer>
        </section>
      </motion.div>
    </div>
  );
};
