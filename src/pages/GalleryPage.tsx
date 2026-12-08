import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { GALLERY_CATEGORY_LABELS } from '../lib/constants';
import { GalleryCategory } from '../types/hotel';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

const MASONRY_ASPECTS = [
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[16/11]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[5/4]',
];

export function GalleryPage() {
  const { gallery, settings, isDemoMode, loading } = useHotel();
  const touchStartX = useRef<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered =
    selectedCategory === 'all'
      ? gallery
      : gallery.filter((item) => item.category === selectedCategory);

  const availableCategories = Array.from(new Set(gallery.map((g) => g.category)));

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered.length]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <>
      <SeoHead
        title={`Galerie — ${settings.hotelName}`}
        description={`Photographies et médias de ${settings.hotelName} à ${settings.district}, ${settings.city}.`}
        canonicalPath="/galerie"
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
        <div className="max-w-2xl mb-8 sm:mb-10 border-b border-black/10 pb-8 sm:pb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
            Médias {isDemoMode ? 'de démonstration' : 'officiels'} · {settings.district},{' '}
            {settings.city}
          </p>
          <SplitTextReveal
            text="Galerie de l’établissement"
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4"
          />
          <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
            {isDemoMode
              ? 'Sélection photographique de démonstration destinée à être remplacée par les prises de vue réelles de Xaviera Hôtel avant lancement.'
              : 'Uniquement des photographies et vidéos authentiques validées par l’hôtel.'}
          </p>
        </div>

        {availableCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8 sm:mb-10">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setActiveIndex(null);
              }}
              className={`min-h-[42px] px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Tous les médias ({gallery.length})
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(null);
                }}
                className={`min-h-[42px] px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#870B0B] text-white border-[#870B0B]'
                    : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
                }`}
              >
                {GALLERY_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 2xl:columns-4 gap-5 lg:gap-7">
            {filtered.map((item, idx) => {
              const aspectClass =
                item.mediaType === 'video'
                  ? 'aspect-[4/3]'
                  : MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length];
              return (
                <motion.figure
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.035, 0.25) }}
                  data-cursor="Agrandir"
                  className="break-inside-avoid mb-5 lg:mb-7 bg-white border border-black/10 overflow-hidden group hover:border-[#870B0B]/40 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DE9433]"
                  >
                    {item.mediaType === 'video' ? (
                      <div className="aspect-[4/3] bg-black">
                        <video
                          src={item.mediaUrl}
                          controls
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <ArchitecturalMedia
                        src={item.mediaUrl}
                        alt={item.altText}
                        aspectClass={aspectClass}
                        label={item.title}
                        demoCaption={item.isDemo || isDemoMode ? 'Visuel démo' : undefined}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 48vw, 31vw"
                      />
                    )}
                  </button>
                  <figcaption className="p-4 sm:p-5 text-xs text-[#5C554E] border-t border-black/10">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#DE9433] shrink-0">
                        {GALLERY_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                    {item.caption ? (
                      <p className="mt-1.5 text-[#5C554E] leading-relaxed">{item.caption}</p>
                    ) : null}
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-10 max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-[#1E1B18] mb-3">
              Galerie photographique en attente de publication
            </h2>
            <p className="text-sm text-[#5C554E] leading-relaxed">
              Conformément à notre charte d’authenticité, aucune photographie d’illustration générique n’est affichée. Les prises de vue officielles de {settings.hotelName} seront publiées dès leur validation dans le back-office.
            </p>
          </div>
        )}
      </div>

      {/* Lightbox accessible avec barre de miniatures et navigation clavier/tactile */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-3 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Fermer l’aperçu"
              className="absolute top-3 right-3 sm:top-5 sm:right-5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)
                  }
                  aria-label="Média précédent"
                  className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 min-w-[44px] min-h-[44px] bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
                  aria-label="Média suivant"
                  className="hidden sm:flex items-center justify-center absolute right-4 lg:right-6 min-w-[44px] min-h-[44px] bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              onTouchStart={(e) => {
                touchStartX.current = e.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null || filtered.length <= 1) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) < 40) return;
                if (delta < 0) {
                  setActiveIndex((activeIndex + 1) % filtered.length);
                } else {
                  setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
                }
              }}
              className="max-w-4xl w-full bg-[#14110F] border border-white/15 p-3 sm:p-6 max-h-[92dvh] flex flex-col"
            >
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.mediaUrl}
                  controls
                  autoPlay
                  className="w-full max-h-[54dvh] sm:max-h-[66vh] object-contain mx-auto"
                />
              ) : (
                <img
                  src={activeItem.mediaUrl}
                  alt={activeItem.altText}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[54dvh] sm:max-h-[66vh] object-contain mx-auto"
                />
              )}
              <div className="pt-3 sm:pt-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-display text-lg sm:text-xl font-semibold">{activeItem.title}</p>
                  {activeItem.caption && (
                    <p className="text-white/75 mt-0.5">{activeItem.caption}</p>
                  )}
                  {(activeItem.isDemo || isDemoMode) && (
                    <p className="text-[#DE9433] mt-0.5">
                      Visuel d’ambiance de démonstration — à remplacer par photo réelle de l’hôtel
                    </p>
                  )}
                </div>
                <span className="text-white/60 tabular-nums shrink-0">
                  {activeIndex + 1} / {filtered.length}
                </span>
              </div>

              {filtered.length > 1 && (
                <div className="sm:hidden flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)
                    }
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    Suivant
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {filtered.length > 1 && (
                <div className="mt-3 sm:mt-4 pt-3 border-t border-white/10 flex gap-2 overflow-x-auto pb-1">
                  {filtered.map((thumb, tIdx) => (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setActiveIndex(tIdx)}
                      aria-label={`Voir ${thumb.title}`}
                      className={`w-16 h-11 shrink-0 overflow-hidden border transition-all cursor-pointer ${
                        tIdx === activeIndex
                          ? 'border-[#DE9433] opacity-100'
                          : 'border-white/15 opacity-55 hover:opacity-90'
                      }`}
                    >
                      {thumb.mediaType === 'video' ? (
                        <span className="w-full h-full flex items-center justify-center bg-black text-[10px] text-white/70">
                          Vidéo
                        </span>
                      ) : (
                        <img
                          src={thumb.mediaUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
