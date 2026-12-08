import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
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
import { SeoHead } from '../components/SeoHead';

export function RoomDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { rooms, settings, isDemoMode, loading } = useHotel();

  const room = rooms.find((r) => r.slug === slug);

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
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-96 bg-white border border-black/10 animate-pulse" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1E1B18] mb-3">
          Catégorie introuvable ou non publiée
        </h1>
        <p className="text-sm text-[#5C554E] mb-6">
          Cette fiche d’hébergement n’est actuellement pas disponible sur le site public.
        </p>
        <Link
          to="/chambres"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#870B0B] text-white text-sm font-bold"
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <Link
          to="/chambres"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C554E] hover:text-[#870B0B] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Toutes les catégories
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="relative group">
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
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#1E1B18]/85 text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#870B0B] transition-colors cursor-pointer"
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

            <div className="bg-white border border-black/10 p-8 space-y-5">
              {isRoomDemo && (
                <div className="bg-[#DE9433]/10 border border-[#DE9433]/35 px-4 py-2.5 text-xs font-semibold text-[#8A540D]">
                  {DEMO_ROOM_TAG}
                </div>
              )}

              <h2 className="text-lg font-bold text-[#1E1B18]">Description détaillée</h2>
              <p className="text-sm sm:text-base text-[#3D3732] leading-relaxed whitespace-pre-line">
                {room.description}
              </p>

              {room.amenities.length > 0 && (
                <div className="pt-5 border-t border-black/10">
                  <h3 className="text-sm font-bold text-[#1E1B18] mb-3">
                    {isRoomDemo ? 'Équipements indicatifs (à valider)' : 'Équipements confirmés'}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#3D3732]">
                    {room.amenities.map((eq, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#870B0B] shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {room.conditions && (
                <div className="pt-5 border-t border-black/10">
                  <h3 className="text-sm font-bold text-[#1E1B18] mb-2">Conditions</h3>
                  <p className="text-sm text-[#5C554E] leading-relaxed whitespace-pre-line">
                    {room.conditions}
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white border border-black/10 p-8 sticky top-28 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
                Fiche hébergement
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E1B18] mb-3">
                {room.title}
              </h1>
              <p className="text-sm text-[#5C554E] leading-relaxed">
                {room.shortDescription}
              </p>
            </div>

            <dl className="divide-y divide-black/10 border-y border-black/10 text-sm">
              <div className="py-3 flex items-center justify-between">
                <dt className="text-[#5C554E] inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#870B0B]" />
                  Capacité
                </dt>
                <dd className="font-semibold tabular-nums">
                  {room.capacityAdults} adultes
                  {room.capacityChildren > 0 ? ` · ${room.capacityChildren} enfants` : ''}
                </dd>
              </div>
              {room.surfaceSqm ? (
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-[#5C554E] inline-flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-[#DE9433]" />
                    Surface
                  </dt>
                  <dd className="font-semibold tabular-nums">{room.surfaceSqm} m²</dd>
                </div>
              ) : null}
              {room.bedType ? (
                <div className="py-3 flex items-center justify-between">
                  <dt className="text-[#5C554E] inline-flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-[#5C554E]" />
                    Literie
                  </dt>
                  <dd className="font-semibold">{room.bedType}</dd>
                </div>
              ) : null}
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#5C554E]">Tarif indicatif</dt>
                <dd className="text-right">
                  <span className="font-bold text-[#870B0B] tabular-nums block">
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
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                Demander cette catégorie
              </Link>
              <p className="text-xs text-[#5C554E] leading-relaxed">
                La disponibilité réelle et le tarif définitif sont confirmés par la réception après traitement de votre demande.
              </p>
            </div>
          </aside>
        </div>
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
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Fermer l’aperçu"
              className="absolute top-4 right-4 p-2.5 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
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
                  className="absolute left-3 sm:left-6 p-3 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((selectedIdx + 1) % photos.length)}
                  aria-label="Photo suivante"
                  className="absolute right-3 sm:right-6 p-3 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div className="max-w-4xl w-full bg-[#1A1715] border border-white/15 p-4">
              <img
                src={activePhoto}
                alt={`${room.title} — vue ${selectedIdx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full max-h-[74vh] object-contain mx-auto"
              />
              <div className="pt-3 flex items-center justify-between gap-3 text-xs text-white/80">
                <div>
                  <span className="font-bold text-white">{room.title}</span>
                  {isRoomDemo && (
                    <span className="ml-2 text-[#DE9433]">· {DEMO_ROOM_TAG}</span>
                  )}
                </div>
                <span className="tabular-nums">
                  {selectedIdx + 1} / {photos.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
