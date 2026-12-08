import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { GALLERY_CATEGORY_LABELS } from '../lib/constants';
import { GalleryCategory } from '../types/hotel';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SeoHead } from '../components/SeoHead';

export function GalleryPage() {
  const { gallery, settings, isDemoMode, loading } = useHotel();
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-8 border-b border-black/10 pb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
            Médias {isDemoMode ? 'de démonstration' : 'officiels'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18] mb-3">
            Galerie de l’établissement
          </h1>
          <p className="text-sm sm:text-base text-[#5C554E]">
            {isDemoMode
              ? 'Sélection photographique de démonstration destinée à être remplacée par les prises de vue réelles de Xaviera Hôtel avant lancement.'
              : 'Uniquement des photographies et vidéos authentiques validées par l’hôtel.'}
          </p>
        </div>

        {availableCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setActiveIndex(null);
              }}
              className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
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
                className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => (
              <motion.figure
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                className="bg-white border border-black/10 overflow-hidden group hover:border-[#870B0B]/40 transition-colors"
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
                      label={item.title}
                      demoCaption={item.isDemo || isDemoMode ? 'Visuel démo' : undefined}
                    />
                  )}
                </button>
                <figcaption className="p-4 text-xs text-[#5C554E] border-t border-black/5">
                  <span className="font-bold text-[#1E1B18]">{item.title}</span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{GALLERY_CATEGORY_LABELS[item.category]}</span>
                  {item.caption ? <p className="mt-1 text-[#5C554E]">{item.caption}</p> : null}
                </figcaption>
              </motion.figure>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-10 max-w-xl">
            <h2 className="text-lg font-bold text-[#1E1B18] mb-2">
              Galerie photographique en attente de publication
            </h2>
            <p className="text-sm text-[#5C554E] leading-relaxed">
              Conformément à notre charte d’authenticité, aucune photographie d’illustration générique n’est affichée. Les prises de vue officielles de {settings.hotelName} seront publiées dès leur validation dans le back-office.
            </p>
          </div>
        )}
      </div>

      {/* Lightbox accessible avec AnimatePresence */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Fermer l’aperçu"
              className="absolute top-4 right-4 p-2.5 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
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
                  className="absolute left-3 sm:left-6 p-3 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
                  aria-label="Média suivant"
                  className="absolute right-3 sm:right-6 p-3 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div className="max-w-4xl w-full bg-[#1A1715] border border-white/15 p-4">
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.mediaUrl}
                  controls
                  autoPlay
                  className="w-full max-h-[72vh] object-contain mx-auto"
                />
              ) : (
                <img
                  src={activeItem.mediaUrl}
                  alt={activeItem.altText}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[72vh] object-contain mx-auto"
                />
              )}
              <div className="pt-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-sm">{activeItem.title}</p>
                  {activeItem.caption && (
                    <p className="text-white/75 mt-0.5">{activeItem.caption}</p>
                  )}
                  {(activeItem.isDemo || isDemoMode) && (
                    <p className="text-[#DE9433] mt-0.5">
                      Visuel d’ambiance de démonstration — à remplacer par photo réelle de l’hôtel
                    </p>
                  )}
                </div>
                <span className="text-white/60 tabular-nums">
                  {activeIndex + 1} / {filtered.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
