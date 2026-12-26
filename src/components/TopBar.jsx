import { Volume2, VolumeX, Maximize, Minimize, GraduationCap } from 'lucide-react';

export default function TopBar({ lang, onLangChange, soundOn, onSoundToggle, isFullscreen, onFullscreen }) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5">
      {/* Title */}
      <div className="glass pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 text-ink">
          <GraduationCap size={22} strokeWidth={2.2} />
        </div>
        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-bold leading-tight text-ivory sm:text-lg">
            TDIU Virtual Museum
          </h1>
          <p className="truncate text-[11px] uppercase tracking-[0.18em] text-gold-300/90">
            {lang === 'uz' ? 'Iqtisodiy Tarix Katta Zali' : 'Grand Hall of Economic History'}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="glass pointer-events-auto flex items-center gap-1.5 rounded-2xl p-1.5">
        {/* UZ / EN toggle */}
        <div className="flex overflow-hidden rounded-xl border border-ivory/15">
          {['uz', 'en'].map((l) => (
            <button
              key={l}
              onClick={() => onLangChange(l)}
              className={`px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
                lang === l ? 'bg-gold-500 text-ink' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory'
              }`}
              aria-label={`Language ${l.toUpperCase()}`}
            >
              {l}
            </button>
          ))}
        </div>

        <button
          onClick={onSoundToggle}
          className={`rounded-xl p-2.5 transition ${
            soundOn ? 'bg-gold-500/20 text-gold-300' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory'
          }`}
          aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
          title={soundOn ? 'Ambient sound: on' : 'Ambient sound: off'}
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <button
          onClick={onFullscreen}
          className="rounded-xl p-2.5 text-ivory/70 transition hover:bg-ivory/10 hover:text-ivory"
          aria-label="Toggle fullscreen"
          title="Fullscreen"
        >
          {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
    </header>
  );
}
