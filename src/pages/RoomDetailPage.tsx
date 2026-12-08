import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Users,
  Maximize2,
  BedDouble,
  Check,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_RATE_DISCLAIMER, DEMO_ROOM_TAG } from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function RoomDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { rooms, settings, isDemoMode, loading } = useHotel();
  const touchStartX = useRef<number | null>(null);

  const currentIdx = rooms.findIndex((r) => r.slug === slug);
  const room = currentIdx >= 0 ? rooms[currentIdx] : undefined;
  const prevRoom =
    rooms.length > 1 && currentIdx >= 0
      ? rooms[(currentIdx - 1 + rooms.length) % rooms.length]
      : null;
  const nextRoom =
    rooms.length > 1 && currentIdx >= 0
      ? rooms[(currentIdx + 1) % rooms.length]
      : null;

  const photos = useMemo(() => {
    if (!room) return [];
    const raw = [room.coverImageUrl, ...(room.galleryUrls || [])].filter(
      (url): url is string => Boolean(url && url.trim())
    );
    return Array.from(new Set(raw));
  }, [room]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
    setLightboxOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!lightboxOpen || photos.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setSelectedIdx((prev) => (prev + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIdx((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, photos.length]);

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="h-96 bg-white border border-black/10 animate-pulse" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#1E1B18] mb-3">
          Catégorie introuvable ou non publiée
        </h1>
        <p className="text-sm text-[#5C554E] mb-6">
          Cette fiche d’hébergement n’est actuellement pas disponible sur le site public.
        </p>
        <Link
          to="/chambres"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux chambres
        </Link>
      </div>
    );
  }

  const activePhoto = photos[selectedIdx] || room.coverImageUrl;
  const isRoomDemo = Boolean(room.isDemo || isDemoMode);

  return (
    <>
      <SeoHead
        title={`${room.title} — ${settings.hotelName}`}
        description={room.shortDescription || room.description.slice(0, 155)}
        canonicalPath={`/chambres/${room.slug}`}
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-16">
        {/* Fil d'ariane + sélecteur rapide entre catégories */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 pb-4 sm:pb-5 border-b border-black/10">
          <Link
            to="/chambres"
            className="inline-flex items-center gap-2 min-h-[40px] text-xs font-bold uppercase tracking-wider text-[#5C554E] hover:text-[#870B0B] shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Toutes les catégories
          </Link>

          {rooms.length > 1 && (
            <nav
              aria-label="Changer de chambre"
              className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap"
            >
              {rooms.map((r) => (
                <Link
                  key={r.id}
                  to={`/chambres/${r.slug}`}
                  className={`shrink-0 min-h-[40px] inline-flex items-center px-3 py-1.5 text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                    r.slug === room.slug
                      ? 'bg-[#870B0B] text-white border-[#870B0B]'
                      : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
                  }`}
                >
                  {r.title}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="relative group" data-cursor="Agrandir">
              <button
                type="button"
                onClick={() => activePhoto && setLightboxOpen(true)}
                className="w-full block text-left cursor-pointer"
                aria-label={`Agrandir la photo de ${room.title}`}
              >
                <ArchitecturalMedia
                  src={activePhoto}
                  alt={`${room.title} — vue ${selectedIdx + 1}`}
                  aspectClass="aspect-[16/10]"
                  label={room.title}
                  demoCaption={isRoomDemo ? 'Visuel de démonstration' : undefined}
                  priority
                />
              </button>
              {activePhoto && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#14110F]/85 text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#870B0B] transition-colors cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                  Agrandir ({selectedIdx + 1}/{Math.max(photos.length, 1)})
                </button>
              )}
            </div>

            {photos.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {photos.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={`Afficher la vue ${idx + 1}`}
                    className={`border transition-all cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-[#870B0B] ring-1 ring-[#870B0B]'
                        : 'border-black/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ArchitecturalMedia
                      src={url}
                      alt={`${room.title} — vignette ${idx + 1}`}
                      aspectClass="aspect-[4/3]"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="bg-white border border-black/10 p-5 sm:p-8 lg:p-10 space-y-6">
              {isRoomDemo && (
                <div className="bg-[#DE9433]/10 border border-[#DE9433]/35 px-4 py-2.5 text-xs font-semibold text-[#8A540D]">
                  {DEMO_ROOM_TAG}
                </div>
              )}

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] mb-3">
                  Atmosphère & présentation
                </h2>
                <p className="text-sm sm:text-base text-[#3D3732] leading-relaxed whitespace-pre-line">
                  {room.description}
                </p>
              </div>

              {room.amenities.length > 0 && (
                <div className="pt-6 border-t border-black/10">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#870B0B] mb-4">
                    {isRoomDemo ? 'Équipements indicatifs (à valider)' : 'Équipements confirmés'}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#3D3732]">
                    {room.amenities.map((eq, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#870B0B] shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {room.conditions && (
                <div className="pt-6 border-t border-black/10">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#5C554E] mb-2">
                    Conditions
                  </h3>
                  <p className="text-sm text-[#5C554E] leading-relaxed whitespace-pre-line">
                    {room.conditions}
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white border border-black/10 p-5 sm:p-8 lg:p-10 lg:sticky lg:top-24 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DE9433] mb-2">
                Fiche hébergement
              </p>
              <SplitTextReveal
                text={room.title}
                as="h1"
                immediate
                className="font-display text-[clamp(1.75rem,3.5vw,2.6rem)] font-semibold text-[#1E1B18] leading-[1.08] mb-3"
              />
              <p className="text-sm text-[#5C554E] leading-relaxed">
                {room.shortDescription}
              </p>
            </div>

            <dl className="divide-y divide-black/10 border-y border-black/10 text-sm">
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                <dt className="text-[#5C554E] inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#870B0B] shrink-0" />
                  Capacité
                </dt>
                <dd className="font-semibold tabular-nums">
                  {room.capacityAdults} adultes
                  {room.capacityChildren > 0 ? ` · ${room.capacityChildren} enfants` : ''}
                </dd>
              </div>
              {room.surfaceSqm ? (
                <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-[#5C554E] inline-flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-[#DE9433] shrink-0" />
                    Surface
                  </dt>
                  <dd className="font-semibold tabular-nums">{room.surfaceSqm} m²</dd>
                </div>
              ) : null}
              {room.bedType ? (
                <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-[#5C554E] inline-flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-[#5C554E] shrink-0" />
                    Literie
                  </dt>
                  <dd className="font-semibold">{room.bedType}</dd>
                </div>
              ) : null}
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <dt className="text-[#5C554E]">Tarif indicatif</dt>
                <dd className="text-right">
                  <span className="font-bold text-[#870B0B] tabular-nums block text-base">
                    {room.priceIndicative
                      ? `${room.priceIndicative} ${room.priceCurrency || 'FCFA'}`
                      : 'Sur demande'}
                  </span>
                  {isRoomDemo && room.priceIndicative && (
                    <span className="text-[11px] text-[#8A540D] font-medium block mt-0.5">
                      {DEMO_RATE_DISCLAIMER}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="space-y-3">
              <Link
                to={`/reservation?chambre=${encodeURIComponent(room.slug)}`}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                Réserver cette catégorie
              </Link>
              <p className="text-xs text-[#5C554E] leading-relaxed">
                La disponibilité réelle et le tarif définitif sont confirmés par la réception après traitement de votre demande.
              </p>
            </div>
          </aside>
        </div>

        {/* Navigation vers la chambre précédente / suivante */}
        {(prevRoom || nextRoom) && (
          <div className="mt-16 pt-10 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {prevRoom ? (
              <Link
                to={`/chambres/${prevRoom.slug}`}
                className="bg-white border border-black/10 p-6 flex items-center justify-between gap-4 hover:border-[#870B0B] transition-colors group"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E] inline-flex items-center gap-1.5">
                    <ArrowLeft className="w-3.5 h-3.5 text-[#870B0B]" />
                    Catégorie précédente
                  </span>
                  <p className="font-display text-2xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] mt-1">
                    {prevRoom.title}
                  </p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextRoom ? (
              <Link
                to={`/chambres/${nextRoom.slug}`}
                className="bg-white border border-black/10 p-6 flex items-center justify-end text-right gap-4 hover:border-[#870B0B] transition-colors group"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E] inline-flex items-center gap-1.5">
                    Catégorie suivante
                    <ArrowRight className="w-3.5 h-3.5 text-[#870B0B]" />
                  </span>
                  <p className="font-display text-2xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] mt-1">
                    {nextRoom.title}
                  </p>
                </div>
              </Link>
            ) : null}
          </div>
        )}
      </div>

      {/* Lightbox Multi-photos */}
      <AnimatePresence>
        {lightboxOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={room.title}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-3 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Fermer l’aperçu"
              className="absolute top-3 right-3 sm:top-5 sm:right-5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length)
                  }
                  aria-label="Photo précédente"
                  className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 min-w-[44px] min-h-[44px] bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((selectedIdx + 1) % photos.length)}
                  aria-label="Photo suivante"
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
                if (touchStartX.current === null || photos.length <= 1) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) < 40) return;
                if (delta < 0) {
                  setSelectedIdx((selectedIdx + 1) % photos.length);
                } else {
                  setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length);
                }
              }}
              className="max-w-4xl w-full bg-[#14110F] border border-white/15 p-3 sm:p-4 max-h-[92dvh] flex flex-col"
            >
              <img
                src={activePhoto}
                alt={`${room.title} — vue ${selectedIdx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full max-h-[62dvh] sm:max-h-[74vh] object-contain mx-auto"
              />
              <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                <div>
                  <span className="font-bold text-white">{room.title}</span>
                  {isRoomDemo && (
                    <span className="ml-2 text-[#DE9433]">· {DEMO_ROOM_TAG}</span>
                  )}
                </div>
                <span className="tabular-nums shrink-0">
                  {selectedIdx + 1} / {photos.length}
                </span>
              </div>
              {photos.length > 1 && (
                <div className="sm:hidden flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIdx((selectedIdx - 1 + photos.length) % photos.length)
                    }
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédente
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIdx((selectedIdx + 1) % photos.length)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    Suivante
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
