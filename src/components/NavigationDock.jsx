import { Landmark, Users, Cpu, Trophy, Play, Pause, Clapperboard, Move } from 'lucide-react';

const ZONES = [
  { id: 1, icon: Landmark, uz: 'Asoslar', en: 'Origins' },
  { id: 2, icon: Users, uz: 'Rektorlar', en: 'Rectors' },
  { id: 3, icon: Cpu, uz: 'Raqamli', en: 'Digital' },
  { id: 4, icon: Trophy, uz: 'Yutuqlar', en: 'Trophies' },
];

export default function NavigationDock({ zone, onZoneChange, mode, onModeChange, autoTour, onAutoTourToggle, lang }) {
  return (
    <nav className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 sm:p-5">
      <div className="glass pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:gap-2">
        {/* Zone buttons */}
        {ZONES.map(({ id, icon: Icon, uz, en }) => {
          const active = zone === id && mode === 'guided';
          return (
            <button
              key={id}
              onClick={() => onZoneChange(id)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2.5 text-xs font-semibold transition sm:px-4 ${
                active
                  ? 'bg-gradient-to-r from-gold-400 to-gold-600 text-ink shadow-lg shadow-gold-500/30'
                  : 'text-ivory/75 hover:bg-ivory/10 hover:text-ivory'
              }`}
              aria-label={`Zone ${id}: ${lang === 'uz' ? uz : en}`}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{lang === 'uz' ? uz : en}</span>
              <span className="sm:hidden">{id}</span>
            </button>
          );
        })}

        <div className="mx-1 h-6 w-px shrink-0 bg-ivory/15" />

        {/* Camera mode */}
        <button
          onClick={() => onModeChange(mode === 'guided' ? 'free' : 'guided')}
          className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2.5 text-xs font-semibold transition sm:px-4 ${
            mode === 'free'
              ? 'bg-ivory/15 text-ivory'
              : 'text-ivory/75 hover:bg-ivory/10 hover:text-ivory'
          }`}
          title={mode === 'guided' ? 'Switch to Free Roam (WASD + drag)' : 'Switch to Guided Tour'}
        >
          {mode === 'guided' ? <Clapperboard size={16} /> : <Move size={16} />}
          <span className="hidden md:inline">
            {mode === 'guided' ? (lang === 'uz' ? 'Sayohat' : 'Guided') : lang === 'uz' ? 'Erkin' : 'Free Roam'}
          </span>
        </button>

        {/* Auto-tour */}
        <button
          onClick={onAutoTourToggle}
          className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2.5 text-xs font-semibold transition sm:px-4 ${
            autoTour ? 'bg-gold-500/25 text-gold-300' : 'text-ivory/75 hover:bg-ivory/10 hover:text-ivory'
          }`}
          title={autoTour ? 'Pause auto-tour' : 'Start auto-tour'}
        >
          {autoTour ? <Pause size={16} /> : <Play size={16} />}
          <span className="hidden md:inline">{lang === 'uz' ? 'Avto' : 'Auto-Tour'}</span>
        </button>
      </div>
    </nav>
  );
}
