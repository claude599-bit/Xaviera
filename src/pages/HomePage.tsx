import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowDown,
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
  Expand,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import {
  DEMO_RATE_DISCLAIMER,
  DEMO_SERVICE_TAG,
  DEMO_TESTIMONIAL_TAG,
  GALLERY_CATEGORY_LABELS,
  OFFICIAL_LOGO_URL,
  SERVICE_CATEGORY_LABELS,
} from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { HeroAmbient2DFallback } from '../components/HeroAmbient3D';
import {
  ParallaxFrame,
  SequenceHeader,
  SplitTextReveal,
} from '../components/CinematicPrimitives';
import { scrollToSection } from '../components/SmoothScrollManager';
import { SeoHead } from '../components/SeoHead';

gsap.registerPlugin(ScrollTrigger);

const HeroAmbient3D = React.lazy(() => import('../components/HeroAmbient3D'));

const HERO_SCENES = [
  {
    src: '/assets/demo/arch-facade-1.webp',
    alt: 'Architecture contemporaine et lumière naturelle — aperçu de démonstration',
    caption: 'Architecture & lumière · Visuel de démonstration',
  },
  {
    src: '/assets/demo/room-suite-1.webp',
    alt: 'Suite de démonstration aux boiseries chaleureuses',
    caption: 'Hébergement & suites · Visuel de démonstration',
  },
  {
    src: '/assets/demo/service-pool-1.webp',
    alt: 'Bassin et terrasse extérieure — aperçu de démonstration',
    caption: 'Détente & atmosphère · Visuel de démonstration',
  },
];

function defaultTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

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

  const navigate = useNavigate();
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [heroSceneIdx, setHeroSceneIdx] = useState(0);
  const [homeLightboxIdx, setHomeLightboxIdx] = useState<number | null>(null);

  const isSaveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

  // Formulaire rapide Séquence 6 -> pré-remplit /reservation
  const [quickCheckIn, setQuickCheckIn] = useState(() => new Date().toISOString().slice(0, 10));
  const [quickCheckOut, setQuickCheckOut] = useState(defaultTomorrowIso);
  const [quickAdults, setQuickAdults] = useState(2);
  const [quickRoomSlug, setQuickRoomSlug] = useState('');

  const homePageContent = pages['accueil'];
  const showTestimonials =
    testimonials.length > 0 && (isDemoMode || settings.testimonialsModuleEnabled);

  const previewGallery = gallery.slice(0, 7);

  // Parallaxe douce GSAP sur l'arrière-plan du Hero
  useEffect(() => {
    const bg = heroBgRef.current;
    if (!bg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      gsap.to(bg, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: bg.parentElement,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  // Rotation douce automatique des scènes démo dans le Hero
  useEffect(() => {
    if (settings.heroMediaType !== 'none' || !isDemoMode) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = window.setInterval(() => {
      setHeroSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, [settings.heroMediaType, isDemoMode]);

  // Navigation clavier sur la lightbox de la galerie d'accueil
  useEffect(() => {
    if (homeLightboxIdx === null || previewGallery.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHomeLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setHomeLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % previewGallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setHomeLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + previewGallery.length) % previewGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [homeLightboxIdx, previewGallery.length]);

  function handleQuickStaySubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickCheckIn) params.set('arrivee', quickCheckIn);
    if (quickCheckOut) params.set('depart', quickCheckOut);
    if (quickAdults > 0) params.set('adultes', String(quickAdults));
    if (quickRoomSlug) params.set('chambre', quickRoomSlug);
    navigate(`/reservation?${params.toString()}`);
  }

  const activeHeroImage =
    settings.heroMediaType === 'image' && settings.heroMediaUrl
      ? settings.heroMediaUrl
      : HERO_SCENES[heroSceneIdx].src;

  const activeLightboxItem =
    homeLightboxIdx !== null ? previewGallery[homeLightboxIdx] : null;

  const marqueeRoom = rooms[0];
  const secondaryRooms = rooms.slice(1, 5);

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

      {/* =================================================================
          HERO CINÉMATIQUE PLEIN ÉCRAN
          ================================================================= */}
      <section className="relative min-h-[86svh] sm:min-h-[92svh] lg:min-h-[96svh] flex flex-col justify-end bg-[#14110F] text-[#FAF7F2] overflow-hidden">
        {/* Arrière-plan immersif avec parallaxe */}
        <div
          ref={heroBgRef}
          aria-hidden="true"
          className="absolute inset-0 -top-10 -bottom-10 will-change-transform"
        >
          {settings.heroMediaType === 'video' && settings.heroMediaUrl && !isSaveData ? (
            <video
              src={settings.heroMediaUrl}
              poster={HERO_SCENES[0].src}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          ) : (
            <AnimatePresence mode="sync">
              <motion.img
                key={activeHeroImage}
                src={activeHeroImage}
                alt={`${settings.hotelName} — ${settings.district}, ${settings.city}`}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover animate-kenburns"
              />
            </AnimatePresence>
          )}
          {/* Voile colorimétrique multi-couches garantissant le contraste AA/AAA */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#14110F]/80 via-[#14110F]/45 to-[#14110F]/92" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14110F]/75 via-[#14110F]/35 to-transparent" />
        </div>

        {/* Contenu principal du Hero */}
        <div className="relative z-10 max-w-[1360px] 2xl:max-w-[1560px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-24 sm:pt-32 pb-12 sm:pb-20">
          <div className="max-w-3xl">
            {/* Cartouche officielle du logo respectant sa zone de protection */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 sm:mb-7 inline-block bg-[#FAF7F2]/96 border border-[#DE9433]/45 px-4 sm:px-5 py-2.5 sm:py-3 shadow-lg"
            >
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-10 sm:h-12 lg:h-14 w-auto object-contain"
              />
            </motion.div>

            {/* Kicker épuré sans capsule */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-[0.24em] text-[#E8C58E] mb-4"
            >
              <span>
                {settings.district} · {settings.city} · {settings.country}
              </span>
              {settings.classificationConfirmed && settings.classificationStars ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1 text-white">
                    <Star className="w-3.5 h-3.5 fill-[#DE9433] text-[#DE9433]" />
                    Hôtel {settings.classificationStars} étoiles
                  </span>
                </>
              ) : null}
              {settings.editorialTagline ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#FAF7F2]/85">{settings.editorialTagline}</span>
                </>
              ) : null}
            </motion.div>

            <SplitTextReveal
              text={settings.heroTitle}
              as="h1"
              immediate
              delay={0.12}
              className="font-display text-[clamp(2rem,5.5vw,4.35rem)] font-semibold tracking-tight text-white leading-[1.06] text-balance mb-4 sm:mb-5"
            />

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="text-sm sm:text-base lg:text-lg text-[#E5DFD6] leading-relaxed max-w-2xl mb-7 sm:mb-9 font-light"
            >
              {settings.heroSubtitle}
            </motion.p>

            {/* CTAs : Découvrir l'hôtel (principal) & Réserver un séjour (secondaire) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
            >
              <button
                type="button"
                onClick={() => scrollToSection('sequence-bienvenue')}
                className="group w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-3 px-6 sm:px-7 py-3.5 bg-[#870B0B] text-white text-xs sm:text-sm font-bold uppercase tracking-wider border border-[#DE9433]/40 hover:bg-[#DE9433] hover:text-[#14110F] transition-all duration-300 cursor-pointer"
              >
                Découvrir l’hôtel
                <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>

              <Link
                to="/reservation"
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 border border-white/35 bg-white/5 backdrop-blur-sm text-white text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-white hover:text-[#14110F] transition-all duration-300"
              >
                <CalendarCheck className="w-4 h-4" />
                Réserver un séjour
              </Link>
            </motion.div>
          </div>

          {/* Bas de Hero : sélecteur de scène en mode démo + invitation au défilement */}
          <div className="mt-8 sm:mt-12 pt-5 sm:pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('sequence-bienvenue')}
              className="inline-flex items-center gap-3 min-h-[40px] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8C58E] hover:text-white transition-colors cursor-pointer w-fit"
            >
              <span className="inline-flex flex-col items-center">
                <span className="w-[1px] h-5 bg-[#DE9433] animate-bounce" />
              </span>
              <span>Faire défiler pour explorer</span>
            </button>

            {settings.heroMediaType === 'none' && isDemoMode && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#D6CFC5]">
                <span>{HERO_SCENES[heroSceneIdx].caption}</span>
                <div className="inline-flex border border-white/20">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={scene.src}
                      type="button"
                      onClick={() => setHeroSceneIdx(idx)}
                      className={`min-w-[40px] min-h-[40px] px-3 py-2 font-semibold transition-colors cursor-pointer ${
                        heroSceneIdx === idx
                          ? 'bg-[#DE9433] text-[#14110F]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =================================================================
          SÉQUENCE 1 : BIENVENUE CHEZ XAVIERA
          ================================================================= */}
      <section
        id="sequence-bienvenue"
        className="bg-[#FAF7F2] border-b border-black/10 py-14 sm:py-20 lg:py-28 motif-xaviera-subtle"
      >
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6 sm:space-y-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
                  01. Bienvenue chez Xaviera
                </p>
                <SplitTextReveal
                  text={
                    homePageContent?.title ||
                    `Une adresse attentive au cœur de ${settings.district}`
                  }
                  as="h2"
                  className="font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-semibold text-[#1E1B18] leading-[1.08] text-balance"
                />
                {homePageContent?.subtitle && (
                  <p className="font-display text-xl sm:text-2xl italic text-[#870B0B] mt-4">
                    {homePageContent.subtitle}
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base text-[#3D3732] leading-relaxed whitespace-pre-line max-w-xl">
                {homePageContent?.body ||
                  `Situé dans le secteur ${settings.district} à ${settings.city}, ${settings.hotelName} réunit une hospitalité chaleureuse, une architecture lumineuse et un suivi direct de chaque demande par notre équipe de réception.`}
              </p>

              {/* Repères factuels vérifiables */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-black/10 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E]">
                      Adresse
                    </p>
                    <p className="font-semibold text-[#1E1B18] mt-0.5">
                      {settings.addressConfirmed && settings.addressLine
                        ? settings.addressLine
                        : `Secteur ${settings.district}, ${settings.city}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#DE9433] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E]">
                      Réception
                    </p>
                    <p className="font-semibold text-[#1E1B18] mt-0.5">
                      {settings.receptionHours || 'Confirmation directe sur demande'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  {settings.phonePrimaryConfirmed ? (
                    <Phone className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  ) : (
                    <Mail className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E]">
                      Contact
                    </p>
                    {settings.phonePrimaryConfirmed && settings.phonePrimary ? (
                      <a
                        href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#1E1B18] hover:text-[#870B0B] mt-0.5 inline-block tabular-nums"
                      >
                        {settings.phonePrimary}
                      </a>
                    ) : (
                      <Link
                        to="/contact"
                        className="font-semibold text-[#1E1B18] hover:text-[#870B0B] mt-0.5 inline-block"
                      >
                        {settings.phonePrimary
                          ? `${settings.phonePrimary} (à confirmer)`
                          : 'Accès & coordonnées'}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarCheck className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E]">
                      Disponibilités
                    </p>
                    <p className="font-semibold text-[#1E1B18] mt-0.5">
                      Validation personnalisée par l’hôtel
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <Link
                  to="/hotel"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:text-[#5C0606] border-b border-[#870B0B]/30 pb-1"
                >
                  Découvrir l’établissement
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/faq"
                  className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] hover:text-[#1E1B18]"
                >
                  Informations pratiques
                </Link>
              </div>
            </div>

            {/* Grande photographie éditoriale avec parallaxe + masque */}
            <div className="lg:col-span-6 space-y-3">
              <ParallaxFrame className="border border-black/10 bg-[#EFEAE1]" speed={12}>
                <ArchitecturalMedia
                  src="/assets/demo/arch-facade-2.webp"
                  alt="Salon d’accueil lumineux — aperçu de démonstration Xaviera Hôtel"
                  aspectClass="aspect-[4/5]"
                  label={settings.hotelName}
                  demoCaption={isDemoMode ? 'Visuel d’atmosphère (démonstration)' : undefined}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                />
              </ParallaxFrame>
              <p className="text-[11px] text-[#5C554E] flex flex-wrap items-center justify-between gap-2">
                <span>Architecture intérieure & lumière du jour</span>
                <span className="text-[#870B0B] font-semibold">
                  {settings.district}, {settings.city}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SÉQUENCE 2 : UNE EXPÉRIENCE UNIQUE (Obsidian + Signature 3D)
          ================================================================= */}
      <section className="bg-[#14110F] text-[#FAF7F2] py-14 sm:py-20 lg:py-28 motif-obsidian-grain border-b border-white/10">
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Sculpture 3D architecturale Xaviera sur fond sombre */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="h-[300px] sm:h-[400px] lg:h-[460px] 2xl:h-[520px] w-full">
                <Suspense fallback={<HeroAmbient2DFallback theme="dark" />}>
                  <HeroAmbient3D theme="dark" />
                </Suspense>
              </div>
              <p className="text-[11px] text-[#C2B9AE] text-center mt-3 tracking-widest uppercase">
                Emblème architectural interactif · Déplacez le curseur
              </p>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 space-y-6 sm:space-y-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E8C58E] mb-3">
                  02. Une expérience unique
                </p>
                <SplitTextReveal
                  text="Sobriété architecturale, calme et hospitalité sincère"
                  as="h2"
                  className="font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-semibold text-white leading-[1.08] text-balance"
                />
              </div>

              <p className="text-sm sm:text-base text-[#D6CFC5] leading-relaxed max-w-2xl">
                Pensé comme un refuge apaisant au sein du secteur Tropicana, {settings.hotelName} privilégie l’équilibre des volumes, la qualité du repos et une relation directe, sans intermédiaire opaque ni promesse non vérifiée.
              </p>

              <div className="divide-y divide-white/10 border-y border-white/10">
                {[
                  {
                    num: 'I',
                    title: 'Un séjour préparé avant votre arrivée',
                    desc: 'Chaque demande est étudiée personnellement par la réception pour confirmer disponibilité, catégorie et conditions adaptées.',
                  },
                  {
                    num: 'II',
                    title: 'Un cadre adapté aux affaires comme au repos',
                    desc: 'Chambres calmes, espaces de détente et scénarios modulables pour réunions ou séjours familiaux à Yaoundé.',
                  },
                  {
                    num: 'III',
                    title: 'Une information claire et vérifiable',
                    desc: isDemoMode
                      ? 'En phase de préproduction, chaque élément illustratif est explicitement signalé en attente de validation officielle.'
                      : 'Tarifs, services et coordonnées publiés proviennent directement de la direction de l’établissement.',
                  },
                ].map((pillar) => (
                  <div key={pillar.num} className="py-5 flex items-start gap-5">
                    <span className="font-display text-2xl italic text-[#DE9433] shrink-0 w-7">
                      {pillar.num}.
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white mb-1">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#C2B9AE] leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SÉQUENCE 3 : NOS CHAMBRES ET SUITES
          ================================================================= */}
      <section className="bg-white border-b border-black/10 py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
          <SequenceHeader
            indexLabel="03. Nos chambres et suites"
            title="Espaces d’hébergement et confort sur mesure"
            subtitle={
              isDemoMode
                ? 'Sélection illustrative des catégories envisagées. Les équipements, disponibilités et tarifs en FCFA restent soumis à validation officielle.'
                : 'Découvrez les catégories d’hébergement publiées et validées par la direction de l’établissement.'
            }
            action={
              rooms.length > 0 ? (
                <Link
                  to="/chambres"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:text-[#5C0606] border-b border-[#870B0B]/30 pb-1 whitespace-nowrap"
                >
                  Toutes les chambres ({rooms.length})
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : null
            }
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-[#FAF7F2] border border-black/10 animate-pulse" />
              ))}
            </div>
          ) : rooms.length > 0 ? (
            <div className="space-y-10 sm:space-y-12">
              {/* Carte vedette asymétrique pleine largeur */}
              {marqueeRoom && (
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.5 }}
                  className="grid grid-cols-1 lg:grid-cols-12 border border-black/10 bg-[#FAF7F2] group"
                  data-cursor="Découvrir"
                >
                  <div className="lg:col-span-7">
                    <ParallaxFrame className="h-full" speed={8} revealMask>
                      <ArchitecturalMedia
                        src={marqueeRoom.coverImageUrl}
                        alt={marqueeRoom.title}
                        aspectClass="aspect-[16/10] lg:h-full"
                        label={marqueeRoom.title}
                        demoCaption={
                          marqueeRoom.isDemo || isDemoMode ? 'Visuel de démonstration' : undefined
                        }
                        sizes="(max-width: 1024px) 100vw, 58vw"
                      />
                    </ParallaxFrame>
                  </div>
                  <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-3 tabular-nums">
                        <span className="font-semibold text-[#870B0B] uppercase tracking-wider">
                          Catégorie phare
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#870B0B]" />
                          {marqueeRoom.capacityAdults} ad.
                          {marqueeRoom.capacityChildren > 0
                            ? ` + ${marqueeRoom.capacityChildren} enf.`
                            : ''}
                        </span>
                        {marqueeRoom.surfaceSqm ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{marqueeRoom.surfaceSqm} m²</span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-3">
                        {marqueeRoom.title}
                      </h3>

                      <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed mb-5">
                        {marqueeRoom.shortDescription || marqueeRoom.description}
                      </p>

                      {marqueeRoom.amenities.length > 0 && (
                        <p className="text-xs text-[#5C554E] border-t border-black/10 pt-4 leading-relaxed">
                          {marqueeRoom.amenities.slice(0, 5).join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-black/10 space-y-4">
                      <div>
                        <span className="text-base font-bold text-[#1E1B18] tabular-nums block">
                          {marqueeRoom.priceIndicative
                            ? `${marqueeRoom.priceIndicative} ${marqueeRoom.priceCurrency || 'FCFA'} / nuit`
                            : 'Tarif sur demande'}
                        </span>
                        {(marqueeRoom.isDemo || isDemoMode) && marqueeRoom.priceIndicative && (
                          <span className="text-[11px] text-[#8A540D] font-medium block mt-0.5">
                            {DEMO_RATE_DISCLAIMER}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/chambres/${marqueeRoom.slug}`}
                          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 border border-[#1E1B18] text-[#1E1B18] text-xs font-bold uppercase tracking-wider hover:bg-[#1E1B18] hover:text-white transition-colors"
                        >
                          Découvrir cette chambre
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to={`/reservation?chambre=${encodeURIComponent(marqueeRoom.slug)}`}
                          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors"
                        >
                          Réserver
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* Grille des autres catégories */}
              {secondaryRooms.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                  {secondaryRooms.map((room, idx) => (
                    <motion.article
                      key={room.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.24) }}
                      className="bg-[#FAF7F2] border border-black/10 flex flex-col justify-between group hover:border-[#870B0B]/40 transition-colors"
                      data-cursor="Découvrir"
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
                          />
                        </Link>
                        <div className="p-5 sm:p-7">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-2 tabular-nums">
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
                            {room.bedType ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{room.bedType}</span>
                              </>
                            ) : null}
                          </div>

                          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-2">
                            <Link to={`/chambres/${room.slug}`}>{room.title}</Link>
                          </h3>
                          <p className="text-sm text-[#5C554E] leading-relaxed line-clamp-2">
                            {room.shortDescription || room.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-7 py-4 border-t border-black/10 bg-white flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="text-sm font-bold text-[#1E1B18] tabular-nums block">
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

                        <div className="flex items-center gap-3">
                          <Link
                            to={`/chambres/${room.slug}`}
                            className="inline-flex items-center min-h-[40px] text-xs font-bold uppercase tracking-wider text-[#1E1B18] hover:text-[#870B0B]"
                          >
                            Découvrir
                          </Link>
                          <Link
                            to={`/reservation?chambre=${encodeURIComponent(room.slug)}`}
                            className="min-h-[40px] inline-flex items-center px-4 py-2 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors"
                          >
                            Réserver
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#FAF7F2] border border-black/10 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="font-display text-2xl font-semibold text-[#1E1B18]">
                  Fiches chambres en cours de validation par la direction
                </h3>
                <p className="text-sm text-[#5C554E] leading-relaxed">
                  Conformément à notre engagement d’information exacte, les catégories, capacités et grilles tarifaires ne sont publiées qu’après validation officielle de l’établissement.
                </p>
              </div>
              <Link
                to="/reservation"
                className="shrink-0 inline-flex items-center justify-center px-6 py-3 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606]"
              >
                Demander une disponibilité
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================
          SÉQUENCE 4 : NOS SERVICES & EXPÉRIENCES
          ================================================================= */}
      {services.length > 0 && (
        <section className="bg-[#EFEAE1] border-b border-black/10 py-14 sm:py-20 lg:py-28">
          <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
            <SequenceHeader
              indexLabel="04. Nos services"
              title="Prestations pensées pour le rythme de votre séjour"
              subtitle={
                isDemoMode
                  ? 'Prestations présentées en démonstration — ouverture effective, horaires et tarifs soumis à validation.'
                  : 'Prestations et services confirmés et administrés par l’établissement.'
              }
              action={
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:text-[#5C0606] border-b border-[#870B0B]/30 pb-1 whitespace-nowrap"
                >
                  Tous les services ({services.length})
                  <ArrowRight className="w-4 h-4" />
                </Link>
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {services.slice(0, 6).map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.25) }}
                >
                  <Link
                    to={`/services/${service.slug}`}
                    data-cursor="Explorer"
                    className="bg-white border border-black/10 hover:border-[#870B0B]/45 transition-colors flex flex-col justify-between h-full group"
                  >
                    <div>
                      <ArchitecturalMedia
                        src={service.imageUrl}
                        alt={service.title}
                        aspectClass="aspect-[16/10]"
                        label={service.title}
                      />
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#DE9433] mb-2">
                          <span>{SERVICE_CATEGORY_LABELS[service.category]}</span>
                          {(service.isDemo || isDemoMode) && (
                            <span className="text-[#8A540D]">Démo</span>
                          )}
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-2">
                          {service.title}
                        </h3>
                        <p className="text-sm text-[#5C554E] leading-relaxed line-clamp-3">
                          {service.shortDescription}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 py-3.5 border-t border-black/10 bg-[#FAF7F2] flex items-center justify-between gap-2 text-xs text-[#5C554E]">
                      <span>{service.hours || 'Modalités sur fiche'}</span>
                      <span className="font-bold text-[#870B0B] inline-flex items-center gap-1">
                        Détails
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Sous-bandeau Événements & Offres/Journal activés */}
            {((settings.eventsModuleEnabled && eventSpaces.length > 0) ||
              (settings.offersModuleEnabled && (offers.length > 0 || newsArticles.length > 0))) && (
              <div className="mt-14 pt-12 border-t border-black/10 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {settings.eventsModuleEnabled && eventSpaces.length > 0 && (
                  <div className="bg-white border border-black/10 p-7 sm:p-8 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DE9433] mb-2">
                        Réunions & réceptions
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] mb-2">
                        Organiser un événement à Tropicana
                      </h3>
                      <p className="text-sm text-[#5C554E] leading-relaxed">
                        {eventSpaces.length} configurations présentées ({eventSpaces
                          .slice(0, 3)
                          .map((s) => s.title)
                          .join(', ')}). Capacités et devis établis avec la direction.
                      </p>
                    </div>
                    <Link
                      to="/evenements"
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:underline w-fit"
                    >
                      Découvrir les formats & demander un devis
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                {settings.offersModuleEnabled && (offers.length > 0 || newsArticles.length > 0) && (
                  <div className="bg-white border border-black/10 p-7 sm:p-8 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#870B0B] mb-2 inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Offres & Journal de l’hôtel
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] mb-2">
                        Forfaits de séjour et actualités
                      </h3>
                      <p className="text-sm text-[#5C554E] leading-relaxed">
                        {offers.length} offre(s) illustrée(s) et {newsArticles.length} article(s) éditoriaux sur la vie de l’établissement et les séjours à Yaoundé.
                      </p>
                    </div>
                    <Link
                      to="/offres"
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:underline w-fit"
                    >
                      Lire le Journal & consulter les offres
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* =================================================================
          SÉQUENCE 5 : UNE GALERIE IMMERSIVE (+ Témoignages)
          ================================================================= */}
      {previewGallery.length > 0 && (
        <section className="bg-[#14110F] text-[#FAF7F2] py-14 sm:py-20 lg:py-28">
          <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
            <SequenceHeader
              dark
              indexLabel="05. Une galerie immersive"
              title="L’atmosphère Xaviera sous plusieurs angles"
              subtitle={
                isDemoMode
                  ? 'Aperçus photographiques de démonstration à remplacer par les prises de vue officielles de l’hôtel.'
                  : 'Photographies authentiques des espaces, chambres et instants d’accueil.'
              }
              action={
                <Link
                  to="/galerie"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E8C58E] hover:text-white border-b border-[#DE9433]/40 pb-1 whitespace-nowrap"
                >
                  Galerie complète ({gallery.length})
                  <ArrowRight className="w-4 h-4" />
                </Link>
              }
            />

            {/* Bento éditorial asymétrique cliquable -> Lightbox */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 auto-rows-[210px] sm:auto-rows-[230px] 2xl:auto-rows-[270px]">
              {previewGallery.map((item, idx) => {
                const isHeroTile = idx === 0;
                const isWideTile = idx === 3;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => setHomeLightboxIdx(idx)}
                    data-cursor="Agrandir"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.25) }}
                    className={`relative overflow-hidden border border-white/10 bg-[#1E1B18] text-left group cursor-pointer ${
                      isHeroTile
                        ? 'sm:col-span-2 sm:row-span-2'
                        : isWideTile
                        ? 'sm:col-span-2'
                        : ''
                    }`}
                  >
                    <ArchitecturalMedia
                      src={item.mediaUrl}
                      alt={item.altText}
                      aspectClass="w-full h-full"
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#E8C58E] block">
                          {GALLERY_CATEGORY_LABELS[item.category]}
                          {item.isDemo || isDemoMode ? ' · Démo' : ''}
                        </span>
                        <span className="text-sm font-semibold text-white mt-0.5 block">
                          {item.title}
                        </span>
                      </div>
                      <span className="p-2 bg-white/10 text-white group-hover:bg-[#DE9433] group-hover:text-[#14110F] transition-colors shrink-0">
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Témoignages (si activés) */}
      {showTestimonials && (
        <section className="bg-[#FAF7F2] border-b border-black/10 py-14 sm:py-16 lg:py-20">
          <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DE9433] mb-2 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  L’expérience que nous souhaitons vous offrir
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1B18]">
                  {isDemoMode ? 'Aperçu des retours voyageurs' : 'Paroles de voyageurs'}
                </h2>
              </div>
              {isDemoMode && (
                <p className="text-xs font-semibold text-[#8A540D] bg-[#DE9433]/10 border border-[#DE9433]/35 px-3.5 py-2">
                  {DEMO_TESTIMONIAL_TAG}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((item) => (
                <blockquote
                  key={item.id}
                  className="bg-white border border-black/10 p-6 sm:p-7 flex flex-col justify-between"
                >
                  <p className="font-display text-xl italic text-[#1E1B18] leading-relaxed mb-5">
                    « {item.quote} »
                  </p>
                  <footer className="text-xs text-[#5C554E] pt-4 border-t border-black/10 space-y-1">
                    <div>
                      <span className="font-bold text-[#1E1B18]">{item.authorName}</span>
                      {item.authorContext ? ` · ${item.authorContext}` : ''}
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

      {/* =================================================================
          SÉQUENCE 6 : PRÉPAREZ VOTRE SÉJOUR
          ================================================================= */}
      <section className="bg-gradient-to-br from-[#7A0909] via-[#870B0B] to-[#4A0505] text-white py-14 sm:py-20 lg:py-24">
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F5E6CF]">
              06. Préparez votre séjour · {settings.district}, {settings.city}
            </p>
            <SplitTextReveal
              text={`Planifiez votre venue à ${settings.hotelName}`}
              as="h2"
              className="font-display text-[clamp(1.75rem,3.6vw,3.15rem)] font-semibold text-white leading-[1.08] text-balance"
            />
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
              Indiquez vos dates souhaitées pour amorcer votre demande de réservation. Notre équipe réception vérifie manuellement la disponibilité réelle et vous confirme le tarif officiel avant tout engagement.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                to="/reservation"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-3.5 bg-white text-[#870B0B] text-xs font-bold uppercase tracking-wider hover:bg-[#FAF7F2] transition-colors"
              >
                Formulaire complet
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-3.5 border border-white/40 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition-colors"
              >
                Contact & itinéraire
              </Link>
            </div>
          </div>

          {/* Barre de pré-saisie interactive connectée à /reservation */}
          <form
            onSubmit={handleQuickStaySubmit}
            className="lg:col-span-6 bg-[#FAF7F2] text-[#1E1B18] border border-[#DE9433]/40 p-5 sm:p-8 space-y-5 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#870B0B]">
                Demande de disponibilité
              </span>
              <span className="text-[11px] text-[#5C554E]">Réponse directe réception</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="home-checkin"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5C554E] mb-1"
                >
                  Arrivée
                </label>
                <input
                  id="home-checkin"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={quickCheckIn}
                  onChange={(e) => setQuickCheckIn(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-black/15 text-base sm:text-sm tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="home-checkout"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5C554E] mb-1"
                >
                  Départ
                </label>
                <input
                  id="home-checkout"
                  type="date"
                  min={quickCheckIn}
                  value={quickCheckOut}
                  onChange={(e) => setQuickCheckOut(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-black/15 text-base sm:text-sm tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="home-adults"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5C554E] mb-1"
                >
                  Adultes
                </label>
                <input
                  id="home-adults"
                  type="number"
                  min={1}
                  max={settings.maxGuestsPerRequest}
                  value={quickAdults}
                  onChange={(e) => setQuickAdults(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-black/15 text-base sm:text-sm tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="home-category"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5C554E] mb-1"
                >
                  Catégorie
                </label>
                <select
                  id="home-category"
                  value={quickRoomSlug}
                  onChange={(e) => setQuickRoomSlug(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-black/15 text-base sm:text-sm"
                >
                  <option value="">Indifférente / À conseiller</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.slug}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors cursor-pointer"
            >
              Poursuivre la demande de réservation
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </form>
        </div>
      </section>

      {/* Lightbox accessible déclenchée depuis la Séquence 5 */}
      <AnimatePresence>
        {activeLightboxItem && homeLightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-3 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setHomeLightboxIdx(null)}
              aria-label="Fermer l’aperçu"
              className="absolute top-3 right-3 sm:top-5 sm:right-5 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            {previewGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setHomeLightboxIdx(
                      (homeLightboxIdx - 1 + previewGallery.length) % previewGallery.length
                    )
                  }
                  aria-label="Photo précédente"
                  className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 min-w-[44px] min-h-[44px] bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHomeLightboxIdx((homeLightboxIdx + 1) % previewGallery.length)
                  }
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
                if (touchStartX.current === null || previewGallery.length <= 1) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) < 40) return;
                if (delta < 0) {
                  setHomeLightboxIdx((homeLightboxIdx + 1) % previewGallery.length);
                } else {
                  setHomeLightboxIdx(
                    (homeLightboxIdx - 1 + previewGallery.length) % previewGallery.length
                  );
                }
              }}
              className="max-w-4xl w-full bg-[#14110F] border border-white/15 p-3 sm:p-4 max-h-[92dvh] flex flex-col"
            >
              <img
                src={activeLightboxItem.mediaUrl}
                alt={activeLightboxItem.altText}
                referrerPolicy="no-referrer"
                className="w-full max-h-[62dvh] sm:max-h-[72vh] object-contain mx-auto"
              />
              <div className="pt-3 sm:pt-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-sm">{activeLightboxItem.title}</p>
                  {activeLightboxItem.caption && (
                    <p className="text-white/75 mt-0.5">{activeLightboxItem.caption}</p>
                  )}
                  {(activeLightboxItem.isDemo || isDemoMode) && (
                    <p className="text-[#DE9433] mt-0.5">{DEMO_SERVICE_TAG}</p>
                  )}
                </div>
                <span className="text-white/60 tabular-nums shrink-0">
                  {homeLightboxIdx + 1} / {previewGallery.length}
                </span>
              </div>
              {previewGallery.length > 1 && (
                <div className="sm:hidden flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      setHomeLightboxIdx(
                        (homeLightboxIdx - 1 + previewGallery.length) % previewGallery.length
                      )
                    }
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédente
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHomeLightboxIdx((homeLightboxIdx + 1) % previewGallery.length)
                    }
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
