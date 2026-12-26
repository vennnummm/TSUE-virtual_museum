import { Loader2, GraduationCap } from 'lucide-react';

export default function LoadingScreen({ visible, lang }) {
  if (!visible) return null;
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-ink">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 text-ink">
        <GraduationCap size={34} />
      </div>
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-ivory">TDIU Virtual Museum</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-gold-300/80">
          {lang === 'uz' ? 'Iqtisodiy Tarix Katta Zali' : 'Grand Hall of Economic History'}
        </p>
      </div>
      <Loader2 size={28} className="animate-spin text-gold-400" />
      <p className="text-sm text-ivory/50">
        {lang === 'uz' ? 'Zal tayyorlanmoqda…' : 'Preparing the hall…'}
      </p>
    </div>
  );
}
