import { X, Play, Calendar, MapPin } from 'lucide-react';

const ZONE_NAMES = {
  1: { uz: 'Asoslar va Tashkil Topish', en: 'Origins & Founding Era' },
  2: { uz: 'Rektorlar va Rahbarlik', en: 'Rectors & Leadership' },
  3: { uz: 'Zamonaviy Transformatsiya', en: 'Modern Transformation' },
  4: { uz: 'Xalqaro Yutuqlar', en: 'International Achievements' },
};

export default function ExhibitDrawer({ exhibit, lang, onClose }) {
  if (!exhibit) return null;
  const title = lang === 'uz' ? exhibit.titleUz : exhibit.titleEn;
  const desc = lang === 'uz' ? exhibit.descriptionUz : exhibit.descriptionEn;
  const zoneName = ZONE_NAMES[exhibit.zone]?.[lang] || '';

  return (
    <aside className="drawer-in absolute inset-y-0 right-0 z-30 flex w-full max-w-md flex-col border-l border-gold-500/25 bg-[#171008]/85 backdrop-blur-xl sm:w-[26rem]">
      {/* Header image / placeholder */}
      <div className="relative shrink-0 overflow-hidden">
        {exhibit.imageUrl ? (
          <img src={exhibit.imageUrl} alt={title} className="h-56 w-full object-cover" />
        ) : (
          <div className="flex h-56 w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2a1d10] via-[#171008] to-[#2a1d10] px-6 text-center">
            <span className="font-display text-5xl font-bold text-gold-400">{exhibit.year}</span>
            <span className="text-xs uppercase tracking-[0.25em] text-ivory/50">
              {lang === 'uz' ? 'Rasm tez orada' : 'Photo coming soon'}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171008] via-transparent to-transparent" />
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-ivory/80 backdrop-blur transition hover:bg-black/70 hover:text-ivory"
          aria-label="Close exhibit details"
        >
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div className="fade-up flex-1 overflow-y-auto px-6 py-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
          <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/15 px-2.5 py-1 text-gold-300">
            <MapPin size={12} /> {zoneName}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-ivory/10 px-2.5 py-1 text-ivory/80">
            <Calendar size={12} /> {exhibit.year}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold leading-snug text-ivory">{title}</h2>
        <p className="mt-1 text-sm text-gold-300/70">{lang === 'uz' ? exhibit.titleEn : exhibit.titleUz}</p>

        <div className="my-5 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

        <p className="text-[15px] leading-relaxed text-ivory/85">{desc}</p>

        <p className="mt-4 text-xs text-ivory/45">
          {lang === 'uz'
            ? 'Haqiqiy muzey fotosurati qo‘shilganda bu yerda ko‘rinadi. Audio gid tez orada ishga tushadi.'
            : 'The real museum photograph will appear here once added. The audio guide is coming soon.'}
        </p>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-ivory/10 p-4">
        <button
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-4 py-3 text-sm font-bold text-ink transition hover:brightness-110 active:scale-[0.99]"
          onClick={() => {}}
        >
          <Play size={16} />
          {lang === 'uz' ? 'Audio Gid — Tez Orada' : 'Audio Guide — Coming Soon'}
        </button>
      </div>
    </aside>
  );
}
