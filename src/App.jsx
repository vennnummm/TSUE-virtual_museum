import { useCallback, useEffect, useRef, useState } from 'react';
import { MuseumScene } from './scene/MuseumScene.js';
import exhibits from './data/exhibits.json';
import TopBar from './components/TopBar.jsx';
import NavigationDock from './components/NavigationDock.jsx';
import ExhibitDrawer from './components/ExhibitDrawer.jsx';
import LoadingScreen from './components/LoadingScreen.jsx';

export default function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [zone, setZone] = useState(1);
  const [mode, setMode] = useState('guided');
  const [autoTour, setAutoTour] = useState(false);
  const [selected, setSelected] = useState(null);
  const [lang, setLang] = useState('uz');
  const [soundOn, setSoundOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // init scene once
  useEffect(() => {
    if (!containerRef.current || sceneRef.current) return undefined;
    const scene = new MuseumScene(containerRef.current, exhibits, {
      onSelect: (exhibit) => setSelected(exhibit),
      onReady: () => setLoading(false),
    });
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // zone navigation
  const handleZoneChange = useCallback((z) => {
    setZone(z);
    setSelected(null);
    if (mode === 'free') setMode('guided');
    sceneRef.current?.setMode('guided');
    sceneRef.current?.setZone(z);
  }, [mode]);

  const handleModeChange = useCallback((m) => {
    setMode(m);
    sceneRef.current?.setMode(m);
    if (m === 'free') setAutoTour(false);
  }, []);

  // auto-tour: cycle zones every 8s while enabled
  useEffect(() => {
    if (!autoTour || mode !== 'guided') return undefined;
    const id = setInterval(() => {
      setZone((prev) => {
        const next = prev >= 4 ? 1 : prev + 1;
        sceneRef.current?.setZone(next);
        return next;
      });
    }, 8000);
    return () => clearInterval(id);
  }, [autoTour, mode]);

  // fullscreen
  const handleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink font-body">
      {/* 3D canvas */}
      <div ref={containerRef} className="absolute inset-0" />

      <LoadingScreen visible={loading} lang={lang} />

      {!loading && (
        <>
          <TopBar
            lang={lang}
            onLangChange={setLang}
            soundOn={soundOn}
            onSoundToggle={() => setSoundOn((v) => !v)}
            isFullscreen={isFullscreen}
            onFullscreen={handleFullscreen}
          />
          <NavigationDock
            zone={zone}
            onZoneChange={handleZoneChange}
            mode={mode}
            onModeChange={handleModeChange}
            autoTour={autoTour}
            onAutoTourToggle={() => setAutoTour((v) => !v)}
            lang={lang}
          />
          {/* free-roam hint */}
          {mode === 'free' && !selected && (
            <div className="pointer-events-none absolute bottom-24 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/50 px-4 py-2 text-xs text-ivory/80 backdrop-blur">
              {lang === 'uz'
                ? 'WASD / Strelkalar — harakat • Sichqoncha tortish — ko‘rinish'
                : 'WASD / Arrow keys — move • Drag mouse — look around'}
            </div>
          )}
          <ExhibitDrawer exhibit={selected} lang={lang} onClose={() => setSelected(null)} />
        </>
      )}
    </div>
  );
}
