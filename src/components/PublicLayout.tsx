import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, Phone, MessageCircle, MapPin, ShieldCheck, Info, ArrowUpRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_BANNER_TEXT, OFFICIAL_LOGO_URL } from '../lib/constants';
import { ScrollProgressLine } from './CinematicPrimitives';
import { CookieBanner } from './CookieBanner';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings, isDemoMode, language, setLanguage } = useHotel();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';
  const transparentOverHero = isHome && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { to: '/', label: language === 'en' ? 'Home' : 'Accueil', exact: true },
    { to: '/hotel', label: language === 'en' ? 'The Hotel' : 'L’hôtel' },
    { to: '/chambres', label: language === 'en' ? 'Rooms & Suites' : 'Chambres & suites' },
    { to: '/services', label: language === 'en' ? 'Services' : 'Services' },
    { to: '/galerie', label: language === 'en' ? 'Gallery' : 'Galerie' },
    { to: '/contact', label: 'Contact' },
  ];

  const prefilledWhatsappText = encodeURIComponent(
    'Bonjour Xaviera Hôtel, je souhaite obtenir des renseignements ou vérifier une disponibilité pour un séjour à Tropicana, Yaoundé.'
  );

  const whatsappHref =
    settings.whatsappConfirmed && settings.whatsappNumber
      ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${prefilledWhatsappText}`
      : null;

  const phoneHref =
    settings.phonePrimaryConfirmed && settings.phonePrimary
      ? `tel:${settings.phonePrimary.replace(/\s+/g, '')}`
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1B18]">
      <ScrollProgressLine />

      {/* Bandeau institutionnel explicite en Mode Démonstration */}
      {isDemoMode && (
        <div
          role="note"
          className="relative z-40 bg-[#14110F] text-[#FAF7F2] border-b border-[#DE9433]/35 px-3 sm:px-4 py-1.5 text-center text-[11px] leading-snug font-medium tracking-wide flex items-center justify-center gap-2"
        >
          <Info className="w-3.5 h-3.5 text-[#DE9433] shrink-0 hidden sm:inline" />
          <span>{DEMO_BANNER_TEXT}</span>
        </div>
      )}

      {/* Navigation flottante adaptative — Contrat 3 zones */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          transparentOverHero
            ? 'bg-gradient-to-b from-[#14110F]/75 via-[#14110F]/40 to-transparent border-b border-white/10 text-[#FAF7F2]'
            : 'bg-[#FAF7F2]/95 backdrop-blur-md border-b border-black/10 text-[#1E1B18]'
        }`}
      >
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 h-16 lg:h-[76px] flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1 : Logo maître avec cartouche protecteur sur fond sombre */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`shrink-0 flex items-center transition-all duration-300 ${
              transparentOverHero
                ? 'bg-[#FAF7F2]/95 px-2.5 sm:px-3.5 py-1.5 border border-[#DE9433]/40'
                : 'py-1 pr-2'
            }`}
            aria-label="Xaviera Hôtel — Retour à l'accueil"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Xaviera Hôtel"
              className="h-8 sm:h-10 lg:h-11 w-auto object-contain"
            />
          </Link>

          {/* Zone 2 : Liens de navigation sur une seule ligne */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center lg:gap-4 xl:gap-7 text-[13px] font-medium tracking-wide"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:origin-left after:transition-transform after:duration-300 ${
                    transparentOverHero
                      ? isActive
                        ? 'text-[#E8C58E] font-semibold after:bg-[#DE9433] after:scale-x-100'
                        : 'text-[#FAF7F2]/90 hover:text-white after:bg-[#DE9433] after:scale-x-0 hover:after:scale-x-100'
                      : isActive
                        ? 'text-[#870B0B] font-semibold after:bg-[#870B0B] after:scale-x-100'
                        : 'text-[#1E1B18] hover:text-[#870B0B] after:bg-[#DE9433] after:scale-x-0 hover:after:scale-x-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3 : Action principale Réservation (+ toggle langue / menu mobile) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {settings.englishEnabled && (
              <button
                type="button"
                onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                className={`hidden sm:inline-flex items-center justify-center min-h-[38px] px-2.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  transparentOverHero
                    ? 'border-white/25 text-[#FAF7F2] hover:border-[#DE9433]'
                    : 'border-black/15 text-[#5C554E] hover:text-[#1E1B18]'
                }`}
              >
                {language === 'fr' ? 'EN' : 'FR'}
              </button>
            )}
            <Link
              to="/reservation"
              className={`hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 xl:px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 whitespace-nowrap shrink-0 ${
                transparentOverHero
                  ? 'bg-[#870B0B] text-white border border-[#DE9433]/50 hover:bg-[#DE9433] hover:text-[#14110F]'
                  : 'bg-[#870B0B] text-white hover:bg-[#5C0606]'
              }`}
            >
              {language === 'en' ? 'Reservation' : 'Réservation'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className={`lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center border transition-colors cursor-pointer ${
                transparentOverHero
                  ? 'border-white/25 bg-[#14110F]/65 text-white'
                  : 'border-black/15 bg-white text-[#1E1B18]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Tiroir mobile animé plein écran avec en-tête intégré */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed inset-0 z-50 bg-[#14110F] text-[#FAF7F2] overflow-y-auto flex flex-col justify-between"
          >
            <div className="sticky top-0 z-10 bg-[#14110F]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-[#FAF7F2] px-2.5 py-1 border border-[#DE9433]/40 shrink-0"
              >
                <img
                  src={OFFICIAL_LOGO_URL}
                  alt="Xaviera Hôtel"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <div className="flex items-center gap-2">
                {settings.englishEnabled && (
                  <button
                    type="button"
                    onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                    className="min-w-[44px] min-h-[44px] px-3 text-xs font-bold border border-white/20 text-[#E8C58E] hover:border-[#DE9433] cursor-pointer"
                  >
                    {language === 'fr' ? 'EN' : 'FR'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-white/20 text-white hover:border-[#DE9433] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 px-5 sm:px-8 py-6 flex flex-col justify-between max-w-2xl w-full mx-auto">
              <nav className="space-y-1" aria-label="Navigation mobile">
                {[
                  { to: '/', label: language === 'en' ? 'Home' : 'Accueil' },
                  { to: '/hotel', label: language === 'en' ? 'The Hotel' : 'L’hôtel' },
                  { to: '/chambres', label: language === 'en' ? 'Rooms & Suites' : 'Chambres & suites' },
                  { to: '/services', label: language === 'en' ? 'Services & Amenities' : 'Services & prestations' },
                  ...(settings.eventsModuleEnabled
                    ? [{ to: '/evenements', label: language === 'en' ? 'Meetings & Events' : 'Réunions & événements' }]
                    : []),
                  ...(settings.offersModuleEnabled
                    ? [{ to: '/offres', label: language === 'en' ? 'Offers & Journal' : 'Offres & Journal' }]
                    : []),
                  { to: '/galerie', label: language === 'en' ? 'Photo Gallery' : 'Galerie photographique' },
                  { to: '/faq', label: language === 'en' ? 'FAQ' : 'Questions fréquentes' },
                  { to: '/contact', label: language === 'en' ? 'Contact & Directions' : 'Contact & accès' },
                ].map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, delay: 0.025 * idx }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between py-3.5 min-h-[48px] border-b border-white/10 font-display text-xl sm:text-2xl transition-colors ${
                        location.pathname === item.to
                          ? 'text-[#E8C58E]'
                          : 'text-[#FAF7F2] hover:text-[#DE9433]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-[#DE9433]/70 shrink-0" />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="pt-8 pb-4 space-y-3">
                <Link
                  to="/reservation"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[48px] py-3.5 px-5 bg-[#870B0B] text-white text-center text-xs font-bold uppercase tracking-widest"
                >
                  {language === 'en' ? 'Request a reservation' : 'Demander une réservation'}
                </Link>
                {(phoneHref || whatsappHref) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {phoneHref && (
                      <a
                        href={phoneHref}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2.5 border border-white/15 text-xs font-semibold text-[#FAF7F2]"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#DE9433] shrink-0" />
                        <span>{settings.phonePrimary}</span>
                      </a>
                    )}
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2.5 border border-white/15 text-xs font-semibold text-[#FAF7F2]"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#DE9433] shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contenu principal — remonte sous la barre transparente sur / */}
      <main className={`flex-1 pb-20 sm:pb-0 ${isHome ? '-mt-16 lg:-mt-[76px]' : ''}`}>
        {children}
      </main>

      {/* Footer institutionnel éditorial */}
      <footer className="bg-[#14110F] text-[#FAF7F2] border-t border-[#DE9433]/25">
        <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <div className="inline-block bg-[#FAF7F2] px-5 sm:px-6 py-3.5 sm:py-4 border border-[#DE9433]/30">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </div>
            <p className="font-display text-xl text-[#E8C58E] italic">
              {settings.editorialTagline || 'Xaviera — l’élégance de l’accueil'}
            </p>
            <p className="text-sm text-[#D6CFC5] leading-relaxed max-w-sm">
              {settings.hotelName} — {settings.district}, {settings.city}, {settings.country}.
              {settings.classificationConfirmed && settings.classificationStars
                ? ` Établissement classé ${settings.classificationStars} étoiles.`
                : ''}
            </p>
            <div className="flex items-start gap-2.5 text-xs text-[#C2B9AE]">
              <MapPin className="w-4 h-4 text-[#DE9433] shrink-0 mt-0.5" />
              <span>
                {settings.addressConfirmed && settings.addressLine
                  ? settings.addressLine
                  : `Secteur ${settings.district}, ${settings.city}, ${settings.country}`}
              </span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-[#DE9433]">
              Découvrir
            </h2>
            <ul className="space-y-2.5 text-sm text-[#E5DFD6]">
              <li>
                <Link to="/hotel" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  L’établissement
                </Link>
              </li>
              <li>
                <Link to="/chambres" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Chambres & suites
                </Link>
              </li>
              <li>
                <Link to="/services" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Prestations & services
                </Link>
              </li>
              {settings.eventsModuleEnabled && (
                <li>
                  <Link to="/evenements" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                    Réunions & événements
                  </Link>
                </li>
              )}
              {settings.offersModuleEnabled && (
                <li>
                  <Link to="/offres" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                    Offres & Journal
                  </Link>
                </li>
              )}
              <li>
                <Link to="/galerie" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Galerie
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-[#DE9433]">
              Séjour & informations
            </h2>
            <ul className="space-y-2.5 text-sm text-[#E5DFD6]">
              <li>
                <Link to="/reservation" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Demander une réservation
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Contact & accès
                </Link>
              </li>
              <li>
                <Link to="/faq" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Questions fréquentes
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link to="/conditions" className="inline-block py-0.5 hover:text-[#E8C58E] transition-colors">
                  Mentions & conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-[#DE9433]">
              Contact direct
            </h2>
            <div className="space-y-2 text-xs text-[#D6CFC5]">
              {phoneHref ? (
                <a href={phoneHref} className="block hover:text-white underline-offset-4 hover:underline tabular-nums break-words">
                  {settings.phonePrimary}
                </a>
              ) : (
                <p className="text-[#9E9589]">
                  {settings.phonePrimary
                    ? `${settings.phonePrimary} (à confirmer)`
                    : 'Téléphone en cours de confirmation'}
                </p>
              )}
              {settings.emailConfirmed && settings.emailReservation ? (
                <a
                  href={`mailto:${settings.emailReservation}`}
                  className="block hover:text-white break-all"
                >
                  {settings.emailReservation}
                </a>
              ) : null}
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#DE9433] hover:underline pt-1"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp officiel</span>
                </a>
              )}
            </div>
            <div className="pt-4 border-t border-white/10">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-[#A89F94] hover:text-white transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Espace personnel</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9E9589] text-center sm:text-left">
            <span>
              © {new Date().getFullYear()} {settings.hotelName} · {settings.district}, {settings.city}.
            </span>
            <span>
              {isDemoMode
                ? 'Version de démonstration — contenus à valider par la direction'
                : 'Plateforme officielle administrable'}
            </span>
          </div>
        </div>
      </footer>

      {/* Barre d'action mobile non intrusive (<= 15% hauteur viewport) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-black/15 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center gap-2">
        <Link
          to="/reservation"
          className="flex-1 min-h-[44px] flex items-center justify-center py-2.5 px-3 bg-[#870B0B] text-white text-xs font-bold text-center whitespace-nowrap"
        >
          {language === 'en' ? 'Book a stay' : 'Réserver un séjour'}
        </Link>
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contacter sur WhatsApp"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-black/15 bg-[#FAF7F2] text-[#870B0B]"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        )}
      </div>

      <CookieBanner />
    </div>
  );
}
