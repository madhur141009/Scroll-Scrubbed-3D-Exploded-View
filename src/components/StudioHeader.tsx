import React from 'react';
import { Layers, Sparkles, Eye } from 'lucide-react';
import { FINISH_MODES, FinishMode } from '../data/explodedData';

interface StudioHeaderProps {
  finishMode: FinishMode;
  onChangeFinish: (mode: FinishMode) => void;
  globalProgress: number;
  onJumpToSection: (sectionId: string) => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  finishMode,
  onChangeFinish,
  globalProgress,
  onJumpToSection,
}) => {
  const pct = Math.round(globalProgress * 100)
    .toString()
    .padStart(3, '0');

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      {/* Hairline top scroll progress bar */}
      <div className="w-full h-[2px] bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-[#FF6B8B] via-[#FBBF24] to-[#FF6B8B] transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${Math.max(0.01, globalProgress)})` }}
        />
      </div>

      {/* Persistent frosted navbar plate — content can never bleed through */}
      <div className="w-full bg-[#0B080A]/72 backdrop-blur-2xl backdrop-saturate-150 border-b border-white/[0.08] shadow-[0_16px_40px_-24px_rgba(0,0,0,0.9)]">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-2">
          {/* Brand-neutral Capability Study Identity */}
          <button
            type="button"
            onClick={() => onJumpToSection('exploded-stage')}
            className="shrink-0 group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 sm:px-3.5 py-1.5 hover:border-[#FF6B8B]/50 hover:bg-white/[0.06] transition-colors"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#FF6B8B]" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6B8B]" />
            </span>
            <span className="font-tech text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F5F2EF] whitespace-nowrap">
              STUDY 01
              <span className="hidden sm:inline text-white/40"> // </span>
              <span className="hidden sm:inline text-white/60">
                EXPLODED 3D
              </span>
            </span>
          </button>

          {/* Live 3D Material / Shader Switcher Pill */}
          <div
            role="group"
            aria-label="3D Material Finish"
            className="shrink-0 flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
          >
            {FINISH_MODES.map((m) => {
              const active = finishMode === m.id;
              const Icon =
                m.id === 'obsidian' ? Sparkles : m.id === 'field' ? Layers : Eye;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeFinish(m.id)}
                  title={m.hint}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 rounded-full px-2 sm:px-3 py-1 font-tech text-[10px] sm:text-[11px] tracking-[0.1em] uppercase transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#2E2027] text-white border border-[#FF6B8B]/55 shadow-[0_0_16px_rgba(255,107,139,0.22)]'
                      : 'text-white/55 hover:text-white/90 border border-transparent'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: m.swatch }}
                  />
                  <Icon className="w-3 h-3 hidden lg:inline opacity-75" />
                  <span className="hidden lg:inline">{m.label}</span>
                  <span className="hidden sm:inline lg:hidden">
                    {m.id === 'obsidian' ? 'OBS' : m.id === 'field' ? 'ALU' : 'CAD'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Minimal Navigation + Scroll Readout */}
          <nav
            aria-label="Section Navigation"
            className="hidden lg:flex items-center gap-5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 font-tech text-[11px] tracking-[0.14em] uppercase"
          >
            <button
              type="button"
              onClick={() => onJumpToSection('exploded-stage')}
              className="text-white/70 hover:text-white transition-colors"
            >
              Disassembly
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('layer-inspector')}
              className="text-white/70 hover:text-white transition-colors"
            >
              Layers
            </button>
            <button
              type="button"
              onClick={() => onJumpToSection('engineering-deck')}
              className="text-white/70 hover:text-white transition-colors"
            >
              Architecture
            </button>
            <span className="text-[#FBBF24] pl-2 border-l border-white/10 tabular-nums">
              {pct}%
            </span>
          </nav>

          {/* Mobile scroll readout */}
          <div className="lg:hidden shrink-0 font-tech text-[10px] tracking-[0.14em] text-[#FBBF24] tabular-nums rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5">
            {pct}%
          </div>
        </div>
      </div>
    </header>
  );
};
