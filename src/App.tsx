import React, { useState, useEffect, useCallback } from 'react';
import { FinishMode } from './data/explodedData';
import { useReducedMotion } from './hooks/useReducedMotion';
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from './components/SmoothScrollProvider';
import { ShaderAtmosphere } from './components/ShaderAtmosphere';
import { StudioHeader } from './components/StudioHeader';
import { ExplodedScrollStage } from './components/ExplodedScrollStage';
import { LayerArchitectureSection } from './components/LayerArchitectureSection';

const ExperienceContent: React.FC = () => {
  const [finishMode, setFinishMode] = useState<FinishMode>('obsidian');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [focusedLayer, setFocusedLayer] = useState<number | null>(null);
  const [globalProgress, setGlobalProgress] = useState<number>(0);

  const reducedMotion = useReducedMotion();
  const { scrollToY } = useSmoothScroll();

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / docHeight));
      setGlobalProgress(p);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      const offset = sectionId === 'exploded-stage' ? 0 : target.offsetTop - 72;
      scrollToY(Math.max(0, offset));
    },
    [scrollToY]
  );

  const handleInspectLayerIn3D = useCallback(
    (layerIdx: number, targetStageProgress: number) => {
      const stageEl = document.getElementById('exploded-stage');
      if (!stageEl) return;
      setFocusedLayer(layerIdx);
      const scrollable = Math.max(1, stageEl.offsetHeight - window.innerHeight);
      scrollToY(stageEl.offsetTop + scrollable * targetStageProgress);
    },
    [scrollToY]
  );

  const handleReplayTop = useCallback(() => {
    setFocusedLayer(null);
    scrollToY(0);
  }, [scrollToY]);

  return (
    <div className="relative min-h-screen text-[#F5F2EF] selection:bg-[#FF6B8B]/30">
      {/* Z-0: Dynamic Grainy Moving Atmosphere + Liquid Cursor Spotlight */}
      <ShaderAtmosphere finishMode={finishMode} activeStage={activeStage} />

      {/* Z-50: Studio Header + Live Material/Shader Switcher */}
      <StudioHeader
        finishMode={finishMode}
        onChangeFinish={setFinishMode}
        globalProgress={globalProgress}
        onJumpToSection={handleJumpToSection}
      />

      {/* Main Content Journey */}
      <main className="relative z-10">
        {/* Centerpiece: 5-Stage Scroll-Scrubbed 3D Exploded Product View */}
        <ExplodedScrollStage
          finishMode={finishMode}
          reducedMotion={reducedMotion}
          onStageChange={setActiveStage}
          focusedLayer={focusedLayer}
          onSelectLayer={setFocusedLayer}
        />

        {/* Compact Interactive Layer Matrix + Holographic Engineering Deck */}
        <LayerArchitectureSection
          onInspectIn3D={handleInspectLayerIn3D}
          onReplayTop={handleReplayTop}
        />
      </main>
    </div>
  );
};

export function App() {
  return (
    <SmoothScrollProvider>
      <ExperienceContent />
    </SmoothScrollProvider>
  );
}

export default App;
