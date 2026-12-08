import React, { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  MapPin,
  Phone,
  Clock,
  Star,
  Users,
  Maximize2,
  CalendarCheck,
  Mail,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import {
  DEMO_RATE_DISCLAIMER,
  DEMO_SERVICE_TAG,
  DEMO_TESTIMONIAL_TAG,
  OFFICIAL_LOGO_URL,
  SERVICE_CATEGORY_LABELS,
} from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { HeroAmbient2DFallback } from '../components/HeroAmbient3D';
import { SeoHead } from '../components/SeoHead';

const HeroAmbient3D = React.lazy(() => import('../components/HeroAmbient3D'));

const HERO_DEMO_VIEWS = [
  {
    src: '/assets/demo/arch-facade-1.webp',
    alt: 'Façade architecturale contemporaine — aperçu de démonstration',
    caption: 'Façade contemporaine (visuel démo)',
  },
  {
    src: '/assets/demo/room-suite-1.webp',
    alt: 'Suite de démonstration — ambiance chaleureuse',
    caption: 'Suite Exécutive (visuel démo)',
  },
  {
    src: '/assets/demo/service-pool-1.webp',
    alt: 'Terrasse et bassin extérieur — aperçu de démonstration',
    caption: 'Espace détente extérieur (visuel démo)',
  },
];

export function HomePage() {
  const {
    settings,
    isDemoMode,
    rooms,
    services,
    eventSpaces,
    offers,
    newsArticles,
    gallery,
    pages,
    testimonials,
    loading,
  } = useHotel();

  const [heroShowcaseMode, setHeroShowcaseMode] = useState<'3d' | 'photo'>('3d');
  const [heroDemoIndex, setHeroDemoIndex] = useState(0);

  const homePageContent = pages['accueil'];
  const showTestimonials =
    testimonials.length > 0 && (isDemoMode || settings.testimonialsModuleEnabled);

  return (
    <>
      <SeoHead
        title={
          homePageContent?.seoTitle ||
          `${settings.hotelName} — ${settings.district}, ${settings.city}`
        }
        description={
          homePageContent?.seoDescription ||
          `Plateforme officielle de ${settings.hotelName} à ${settings.district}, ${settings.city}. Découvrez l'établissement et adressez une demande de réservation.`
        }
        canonicalPath="/"
      />

      {/* 1. HERO ÉDITORIAL */}
      <section className="relative border-b border-black/10 bg-[#FAF7F2] motif-xaviera-subtle overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Colonne Gauche : Marque & Action immédiate */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="lg:col-span-7 flex flex-col justify-center"
            >
              <div className="mb-7 inline-block w-fit bg-white/95 border border-black/10 px-6 py-4">
                <img
                  src={OFFICIAL_LOGO_URL}
                  alt="Xaviera Hôtel"
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tracking-wider uppercase text-[#870B0B] mb-3">
                <span>
                  {settings.district}, {settings.city}
                </span>
                {settings.classificationConfirmed && settings.classificationStars ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-[#DE9433] text-[#DE9433]" />
                      Hôtel {settings.classificationStars} étoiles
                    </span>
                  </>
                ) : null}
                {settings.editorialTagline && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8A540D]">{settings.editorialTagline}</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1E1B18] leading-[1.12] text-balance mb-5">
                {settings.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#5C554E] leading-relaxed max-w-2xl mb-8">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/reservation"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#870B0B] text-white text-sm font-bold tracking-wide hover:bg-[#620606] transition-colors"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Demander une réservation
                </Link>
                <Link
                  to="/hotel"
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-black/20 bg-white text-[#1E1B18] text-sm font-semibold hover:border-[#870B0B] hover:text-[#870B0B] transition-colors"
                >
                  Découvrir l’hôtel
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            {/* Colonne Droite : Visuel configuré OU Sculpture 3D + Bascule aperçu démo */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-5 flex flex-col gap-3"
            >
              <div className="w-full flex-1 min-h-[340px] lg:min-h-[440px]">
                {settings.heroMediaType === 'video' && settings.heroMediaUrl ? (
                  <div className="w-full h-full relative border border-black/10 bg-[#1A1715] overflow-hidden">
                    <video
                      src={settings.heroMediaUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : settings.heroMediaType === 'image' && settings.heroMediaUrl ? (
                  <ArchitecturalMedia
                    src={settings.heroMediaUrl}
                    alt={`${settings.hotelName} — ${settings.district}, ${settings.city}`}
                    aspectClass="h-full min-h-[340px]"
                    priority
                  />
                ) : heroShowcaseMode === 'photo' && isDemoMode ? (
                  <div className="w-full h-full relative border border-black/10 bg-[#EFEAE1] flex flex-col justify-between">
                    <ArchitecturalMedia
                      src={HERO_DEMO_VIEWS[heroDemoIndex].src}
                      alt={HERO_DEMO_VIEWS[heroDemoIndex].alt}
                      aspectClass="h-full min-h-[340px] lg:min-h-[400px]"
                      demoCaption={HERO_DEMO_VIEWS[heroDemoIndex].caption}
                      priority
                    />
                    <div className="grid grid-cols-3 border-t border-black/10 bg-white">
                      {HERO_DEMO_VIEWS.map((view, idx) => (
                        <button
                          key={view.src}
                          type="button"
                          onClick={() => setHeroDemoIndex(idx)}
                          className={`px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                            heroDemoIndex === idx
                              ? 'bg-[#870B0B] text-white'
                              : 'text-[#5C554E] hover:bg-[#FAF7F2]'
                          }`}
                        >
                          Vue {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Suspense fallback={<HeroAmbient2DFallback />}>
                    <HeroAmbient3D />
                  </Suspense>
                )}
              </div>

              {settings.heroMediaType === 'none' && isDemoMode && (
                <div className="flex items-center justify-between gap-2 text-[11px] bg-white border border-black/10 px-3 py-2">
                  <span className="text-[#5C554E] font-medium">
                    Présentation visuelle
                  </span>
                  <div className="inline-flex border border-black/15">
                    <button
                      type="button"
                      onClick={() => setHeroShowcaseMode('3d')}
                      className={`px-2.5 py-1 font-semibold cursor-pointer ${
                        heroShowcaseMode === '3d'
                          ? 'bg-[#1E1B18] text-white'
                          : 'bg-white text-[#5C554E] hover:text-[#1E1B18]'
                      }`}
                    >
                      Sculpture 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroShowcaseMode('photo')}
                      className={`px-2.5 py-1 font-semibold cursor-pointer ${
                        heroShowcaseMode === 'photo'
                          ? 'bg-[#1E1B18] text-white'
                          : 'bg-white text-[#5C554E] hover:text-[#1E1B18]'
                      }`}
                    >
                      Aperçus démo
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. BANDEAU DE REPÈRES */}
      <section aria-label="Repères de l'établissement" className="bg-white border-b border-black/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#5C554E] uppercase tracking-wider">
                  Localisation
                </p>
                <p className="font-semibold text-[#1E1B18] mt-0.5">
                  {settings.addressConfirmed && settings.addressLine
                    ? settings.addressLine
                    : `Secteur ${settings.district}, ${settings.city}`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarCheck className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#5C554E] uppercase tracking-wider">
                  Réservations
                </p>
                <p className="font-semibold text-[#1E1B18] mt-0.5">
                  Demande directe & validation réception
                </p>
              </div>
            </div>

            {settings.phonePrimaryConfirmed && settings.phonePrimary ? (
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#5C554E] uppercase tracking-wider">
                    Téléphone
                  </p>
                  <a
                    href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
                    className="font-semibold text-[#1E1B18] hover:text-[#870B0B] mt-0.5 inline-block tabular-nums"
                  >
                    {settings.phonePrimary}
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#5C554E] uppercase tracking-wider">
                    Contact
                  </p>
                  <Link
                    to="/contact"
                    className="font-semibold text-[#1E1B18] hover:text-[#870B0B] mt-0.5 inline-block"
                  >
                    {settings.phonePrimary
                      ? `${settings.phonePrimary} (à confirmer)`
                      : 'Accès & coordonnées'}
                  </Link>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#DE9433] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#5C554E] uppercase tracking-wider">
                  Réception
                </p>
                <p className="font-semibold text-[#1E1B18] mt-0.5">
                  {settings.receptionHours ? settings.receptionHours : 'Réponse rapide sur demande'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRÉSENTATION DE L'ÉTABLISSEMENT */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4 }}
        className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
              01. L’établissement
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18] leading-tight text-balance">
              {homePageContent?.title ||
                `Bienvenue à ${settings.hotelName}, secteur ${settings.district}`}
            </h2>
            {homePageContent?.subtitle && (
              <p className="text-sm text-[#870B0B] font-semibold mt-3">
                {homePageContent.subtitle}
              </p>
            )}
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-base text-[#3D3732] leading-relaxed whitespace-pre-line">
              {homePageContent?.body ||
                `Situé dans le secteur ${settings.district} à ${settings.city}, ${settings.hotelName} centralise sur cette plateforme officielle l'ensemble des informations validées par sa direction : catégories d'hébergement, prestations disponibles, galerie authentique et demandes directes auprès de la réception.`}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                to="/hotel"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B] hover:text-[#620606]"
              >
                Lire la présentation complète
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/faq"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C554E] hover:text-[#1E1B18]"
              >
                Informations pratiques (FAQ)
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4. HÉBERGEMENTS PUBLIÉS */}
      <section className="bg-white border-y border-black/10 py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
                02. Hébergements
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                Catégories de chambres
              </h2>
            </div>
            {rooms.length > 0 && (
              <Link
                to="/chambres"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B] hover:text-[#620606] whitespace-nowrap"
              >
                Toutes les catégories ({rooms.length})
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 bg-[#FAF7F2] border border-black/10 animate-pulse" />
              ))}
            </div>
          ) : rooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {rooms.slice(0, 6).map((room, idx) => (
                <motion.article
                  key={room.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
                  className="bg-[#FAF7F2] border border-black/10 flex flex-col justify-between group hover:border-[#870B0B]/40 transition-colors"
                >
                  <div>
                    <ArchitecturalMedia
                      src={room.coverImageUrl}
                      alt={room.title}
                      label={room.title}
                      sublabel="Visuel officiel en attente d’ajout"
                      demoCaption={
                        room.isDemo || isDemoMode ? 'Visuel de démonstration' : undefined
                      }
                    />
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-[#5C554E] mb-2 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#870B0B]" />
                          {room.capacityAdults} ad.
                          {room.capacityChildren > 0 ? ` + ${room.capacityChildren} enf.` : ''}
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
                      </div>
                      <h3 className="text-lg font-bold text-[#1E1B18] mb-2 group-hover:text-[#870B0B] transition-colors">
                        {room.title}
                      </h3>
                      <p className="text-sm text-[#5C554E] leading-relaxed line-clamp-3">
                        {room.shortDescription || room.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-black/10 flex items-center justify-between gap-3 bg-white">
                    <div>
                      <span className="text-xs font-bold text-[#1E1B18] tabular-nums block">
                        {room.priceIndicative
                          ? `${room.priceIndicative} ${room.priceCurrency || 'FCFA'}`
                          : 'Tarif sur demande'}
                      </span>
                      {(room.isDemo || isDemoMode) && room.priceIndicative && (
                        <span className="text-[10px] text-[#8A540D] font-medium block mt-0.5">
                          {DEMO_RATE_DISCLAIMER}
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/chambres/${room.slug}`}
                      className="text-xs font-bold text-[#870B0B] hover:text-[#620606] inline-flex items-center gap-1 shrink-0"
                    >
                      Consulter
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="bg-[#FAF7F2] border border-black/10 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="text-lg font-bold text-[#1E1B18]">
                  Fiches chambres en cours de validation par la direction
                </h3>
                <p className="text-sm text-[#5C554E] leading-relaxed">
                  Conformément à notre engagement d’information exacte, les catégories, capacités et grilles tarifaires ne sont publiées qu’après validation officielle de l’établissement. Vous pouvez toutefois transmettre votre demande de dates dès maintenant.
                </p>
              </div>
              <Link
                to="/reservation"
                className="shrink-0 inline-flex items-center justify-center px-6 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] transition-colors whitespace-nowrap"
              >
                Demander une disponibilité
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. SERVICES ACTIVÉS */}
      {services.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
                03. Prestations {isDemoMode ? 'de démonstration' : 'validées'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                Services de l’établissement
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B] hover:text-[#620606]"
            >
              Découvrir tous les services ({services.length})
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.slice(0, 6).map((service, idx) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
              >
                <Link
                  to={`/services/${service.slug}`}
                  className="bg-white border border-black/10 hover:border-[#870B0B] transition-colors flex flex-col justify-between h-full group"
                >
                  <div>
                    <ArchitecturalMedia
                      src={service.imageUrl}
                      alt={service.title}
                      aspectClass="aspect-[16/10]"
                      label={service.title}
                    />
                    <div className="p-6">
                      <p className="text-xs font-semibold text-[#DE9433] uppercase tracking-wider mb-2">
                        {SERVICE_CATEGORY_LABELS[service.category]}
                      </p>
                      <h3 className="text-lg font-bold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-2">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#5C554E] leading-relaxed line-clamp-3">
                        {service.shortDescription}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-3.5 border-t border-black/5 bg-[#FAF7F2] flex items-center justify-between gap-2 text-xs text-[#5C554E]">
                    <span>{service.hours || 'Modalités à confirmer'}</span>
                    {(service.isDemo || isDemoMode) && (
                      <span className="text-[10px] font-semibold text-[#8A540D]">Démo</span>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* 6. SCÉNARIOS ÉVÉNEMENTIELS */}
      {settings.eventsModuleEnabled && eventSpaces.length > 0 && (
        <section className="bg-white border-t border-black/10 py-16 lg:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
                  04. Réunions & réceptions
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                  Configurations événementielles
                </h2>
              </div>
              <Link
                to="/evenements"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B] hover:text-[#620606]"
              >
                Explorer et demander un devis
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {eventSpaces.slice(0, 4).map((space) => (
                <article
                  key={space.id}
                  className="bg-[#FAF7F2] border border-black/10 flex flex-col justify-between"
                >
                  <div>
                    <ArchitecturalMedia
                      src={space.imageUrl}
                      alt={space.title}
                      label={space.title}
                    />
                    <div className="p-5">
                      <h3 className="text-base font-bold text-[#1E1B18] mb-2">{space.title}</h3>
                      <p className="text-xs text-[#5C554E] leading-relaxed line-clamp-3">
                        {space.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t border-black/10 bg-white flex items-center justify-between text-[11px]">
                    <span className="text-[#8A540D] font-medium">
                      {space.capacityTheater
                        ? `Théâtre : ${space.capacityTheater}`
                        : 'Capacités à confirmer'}
                    </span>
                    <Link
                      to="/evenements"
                      className="font-bold text-[#870B0B] hover:underline"
                    >
                      Devis
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. OFFRES & JOURNAL DE L'ÉTABLISSEMENT */}
      {settings.offersModuleEnabled && (offers.length > 0 || newsArticles.length > 0) && (
        <section className="bg-[#EFEAE1] border-y border-black/10 py-16 lg:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#870B0B] mb-2">
                  05. Offres & Journal
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                  Forfaits de séjour et actualités
                </h2>
              </div>
              <Link
                to="/offres"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B]"
              >
                Consulter toutes les offres et articles
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {offers.slice(0, 2).map((offer) => (
                <article key={offer.id} className="bg-white border border-black/10 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-bold uppercase tracking-wider text-[#870B0B]">
                        Offre de séjour
                      </span>
                      {offer.validUntil && (
                        <span className="text-[#5C554E] tabular-nums">
                          Jusqu’au {offer.validUntil}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-[#1E1B18] mb-2">{offer.title}</h3>
                    <p className="text-sm text-[#5C554E] leading-relaxed mb-4">{offer.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-black/5 flex items-center justify-between gap-3">
                    <Link
                      to="/reservation"
                      className="text-xs font-bold text-[#870B0B] hover:underline inline-flex items-center gap-1"
                    >
                      Demander cette offre
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {(offer.isDemo || isDemoMode) && (
                      <span className="text-[11px] text-[#8A540D] font-medium">
                        {DEMO_SERVICE_TAG}
                      </span>
                    )}
                  </div>
                </article>
              ))}

              {newsArticles.slice(0, 2).map((article) => (
                <article key={article.id} className="bg-[#FAF7F2] border border-black/10 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-bold uppercase tracking-wider text-[#DE9433] inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        {article.category || 'Journal'}
                      </span>
                      {article.publishedAt && (
                        <span className="text-[#5C554E] tabular-nums">{article.publishedAt}</span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-[#1E1B18] mb-2">{article.title}</h3>
                    <p className="text-sm text-[#5C554E] leading-relaxed mb-4">{article.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-black/5 flex items-center justify-between gap-3">
                    <Link
                      to="/offres"
                      className="text-xs font-bold text-[#870B0B] hover:underline inline-flex items-center gap-1"
                    >
                      Lire l’article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {(article.isDemo || isDemoMode) && (
                      <span className="text-[11px] text-[#8A540D] font-medium">
                        Article de démonstration
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. GALERIE */}
      {gallery.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
                06. Galerie
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                L’hôtel en images
              </h2>
            </div>
            <Link
              to="/galerie"
              className="text-sm font-bold text-[#870B0B] inline-flex items-center gap-1.5"
            >
              Explorer la galerie ({gallery.length})
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.slice(0, 6).map((item) => (
              <figure key={item.id} className="bg-white border border-black/10">
                <ArchitecturalMedia
                  src={item.mediaUrl}
                  alt={item.altText}
                  label={item.title}
                  demoCaption={item.isDemo || isDemoMode ? 'Visuel démo' : undefined}
                />
                <figcaption className="p-4 text-xs text-[#5C554E]">
                  <span className="font-semibold text-[#1E1B18]">{item.title}</span>
                  {item.caption ? ` · ${item.caption}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* 9. EXPÉRIENCE SOUHAITÉE & TÉMOIGNAGES */}
      {showTestimonials && (
        <section className="bg-white border-t border-black/10 py-16">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  L’expérience que nous souhaitons vous offrir
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1B18]">
                  {isDemoMode ? 'Aperçu des retours voyageurs' : 'Paroles de voyageurs'}
                </h2>
              </div>
              {isDemoMode && (
                <p className="text-xs font-semibold text-[#8A540D] bg-[#DE9433]/10 border border-[#DE9433]/30 px-3.5 py-2">
                  {DEMO_TESTIMONIAL_TAG}
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((item) => (
                <blockquote
                  key={item.id}
                  className="bg-[#FAF7F2] border border-black/10 p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-[#1E1B18] leading-relaxed italic mb-4">
                    « {item.quote} »
                  </p>
                  <footer className="text-xs text-[#5C554E] space-y-1">
                    <div>
                      <span className="font-bold text-[#1E1B18]">{item.authorName}</span>
                      {item.authorContext ? ` · ${item.authorContext}` : ''}
                      {item.stayDate ? ` · ${item.stayDate}` : ''}
                    </div>
                    {(item.isDemo || !item.verifiedByManagement) && (
                      <p className="text-[11px] font-medium text-[#8A540D]">
                        {DEMO_TESTIMONIAL_TAG}
                      </p>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. ACCÈS & APPEL À L'ACTION FINAL */}
      <section className="bg-[#870B0B] text-white py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F5E6CF]">
              {settings.district}, {settings.city}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-balance">
              Préparer votre séjour à {settings.hotelName}
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Transmettez vos dates et préférences en moins de deux minutes. Notre réception vérifie la disponibilité et vous confirme le tarif officiel.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/reservation"
              className="px-6 py-3.5 bg-white text-[#870B0B] text-sm font-bold hover:bg-[#FAF7F2] transition-colors whitespace-nowrap"
            >
              Demander une réservation
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3.5 border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Accès & coordonnées
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
