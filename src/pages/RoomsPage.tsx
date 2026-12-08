import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Users, Maximize2, BedDouble, ArrowRight, Search } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_RATE_DISCLAIMER, DEMO_ROOM_TAG } from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

function parsePriceValue(priceStr?: string): number {
  if (!priceStr) return 0;
  const digits = priceStr.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function RoomsPage() {
  const { settings, isDemoMode, rooms, loading } = useHotel();
  const [searchQuery, setSearchQuery] = useState('');
  const [minAdults, setMinAdults] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'order' | 'price_asc' | 'price_desc'>('order');

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = rooms.filter((room) => {
      if (minAdults > 0 && room.capacityAdults < minAdults) return false;
      if (!q) return true;
      return (
        room.title.toLowerCase().includes(q) ||
        room.shortDescription.toLowerCase().includes(q) ||
        (room.bedType || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => parsePriceValue(a.priceIndicative) - parsePriceValue(b.priceIndicative)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) => parsePriceValue(b.priceIndicative) - parsePriceValue(a.priceIndicative)
      );
    }
    return list;
  }, [rooms, searchQuery, minAdults, sortBy]);

  return (
    <>
      <SeoHead
        title={`Chambres & suites — ${settings.hotelName}`}
        description={`Consultez les catégories d'hébergement publiées par ${settings.hotelName} à ${settings.district}, ${settings.city}.`}
        canonicalPath="/chambres"
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10 border-b border-black/10 pb-8 sm:pb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
              Hébergement · {settings.district}, {settings.city}
            </p>
            <SplitTextReveal
              text="Chambres & suites"
              as="h1"
              immediate
              className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4"
            />
            <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
              {isDemoMode
                ? 'Catégories et tarifs illustratifs destinés à la validation par la direction. Chaque demande de séjour reste soumise à confirmation de la réception.'
                : 'Seules les catégories validées par la direction sont publiées ci-dessous. Chaque demande de séjour fait l’objet d’une vérification de disponibilité par notre réception.'}
            </p>
          </div>
          <Link
            to="/reservation"
            className="w-full md:w-auto min-h-[44px] inline-flex items-center justify-center shrink-0 px-7 py-3.5 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors whitespace-nowrap"
          >
            Demander une réservation
          </Link>
        </div>

        {/* Barre de filtrage interactive */}
        {rooms.length > 0 && (
          <div className="bg-white border border-black/10 p-3.5 sm:p-4 mb-8 sm:mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="w-4 h-4 text-[#5C554E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une catégorie, literie..."
                aria-label="Rechercher une catégorie de chambre"
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-[#FAF7F2] border border-black/15 text-base sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="inline-flex flex-wrap border border-black/15 bg-[#FAF7F2]">
                {[
                  { value: 0, label: 'Toutes' },
                  { value: 2, label: '2+ adultes' },
                  { value: 3, label: '3+ adultes' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMinAdults(opt.value)}
                    className={`min-h-[42px] px-3 sm:px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      minAdults === opt.value
                        ? 'bg-[#870B0B] text-white'
                        : 'text-[#1E1B18] hover:bg-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'order' | 'price_asc' | 'price_desc')}
                aria-label="Trier les chambres"
                className="min-h-[42px] px-3.5 py-2 border border-black/15 bg-[#FAF7F2] text-base sm:text-xs font-semibold text-[#1E1B18]"
              >
                <option value="order">Ordre recommandé</option>
                <option value="price_asc">Tarif indicatif croissant</option>
                <option value="price_desc">Tarif indicatif décroissant</option>
              </select>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-[440px] bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : filteredRooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-9">
            {filteredRooms.map((room, idx) => (
              <motion.article
                key={room.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                data-cursor="Découvrir"
                className="bg-white border border-black/10 flex flex-col justify-between group hover:border-[#870B0B]/40 transition-colors"
              >
                <div>
                  <Link to={`/chambres/${room.slug}`} className="block">
                    <ArchitecturalMedia
                      src={room.coverImageUrl}
                      alt={room.title}
                      aspectClass="aspect-[16/10]"
                      label={room.title}
                      demoCaption={
                        room.isDemo || isDemoMode ? 'Visuel de démonstration' : undefined
                      }
                      sizes="(max-width: 768px) 100vw, 48vw"
                    />
                  </Link>

                  <div className="p-5 sm:p-8">
                    {(room.isDemo || isDemoMode) && (
                      <p className="text-[11px] font-semibold text-[#8A540D] mb-2">
                        {DEMO_ROOM_TAG}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-3 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#870B0B]" />
                        {room.capacityAdults} adultes
                        {room.capacityChildren > 0 ? ` · ${room.capacityChildren} enf.` : ''}
                      </span>
                      {room.surfaceSqm ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Maximize2 className="w-3.5 h-3.5 text-[#DE9433]" />
                            {room.surfaceSqm} m²
                          </span>
                        </>
                      ) : null}
                      {room.bedType ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-[#5C554E]" />
                            {room.bedType}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-2.5">
                      <Link to={`/chambres/${room.slug}`}>{room.title}</Link>
                    </h2>

                    <p className="text-sm text-[#5C554E] leading-relaxed mb-4">
                      {room.shortDescription || room.description}
                    </p>

                    {room.amenities.length > 0 && (
                      <p className="text-xs text-[#5C554E] leading-relaxed border-t border-black/10 pt-3">
                        {room.amenities.slice(0, 5).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 sm:px-8 py-4 sm:py-5 border-t border-black/10 bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-base font-bold text-[#1E1B18] tabular-nums block">
                      {room.priceIndicative
                        ? `${room.priceIndicative} ${room.priceCurrency || 'FCFA'}`
                        : 'Nous consulter'}
                    </span>
                    {(room.isDemo || isDemoMode) && room.priceIndicative && (
                      <span className="text-[10px] text-[#8A540D] font-medium block mt-0.5">
                        {DEMO_RATE_DISCLAIMER}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <Link
                      to={`/chambres/${room.slug}`}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 border border-black/20 text-xs font-bold uppercase tracking-wider text-[#1E1B18] hover:border-[#870B0B] hover:text-[#870B0B] transition-colors whitespace-nowrap"
                    >
                      Découvrir cette chambre
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={`/reservation?chambre=${encodeURIComponent(room.slug)}`}
                      className="min-h-[42px] inline-flex items-center px-4 py-2 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors whitespace-nowrap"
                    >
                      Réserver
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : rooms.length > 0 ? (
          <div className="bg-white border border-black/10 p-10 text-center">
            <p className="text-sm font-semibold text-[#1E1B18] mb-2">
              Aucune catégorie ne correspond à vos critères.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setMinAdults(0);
              }}
              className="text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:underline cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-10 max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-[#1E1B18] mb-3">
              Aucune catégorie de chambre publiée pour le moment
            </h2>
            <p className="text-sm text-[#5C554E] leading-relaxed mb-6">
              Les descriptifs détaillés et tarifs officiels des chambres sont administrés par la direction de Xaviera Hôtel et seront affichés ici dès leur validation. Vous pouvez soumettre une demande de disponibilité directement à notre réception.
            </p>
            <Link
              to="/reservation"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606]"
            >
              Adresser une demande de séjour
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
