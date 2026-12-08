import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, MapPin, ShieldCheck, Info } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_BANNER_TEXT, OFFICIAL_LOGO_URL } from '../lib/constants';
import { CookieBanner } from './CookieBanner';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings, isDemoMode, language, setLanguage } = useHotel();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: '/hotel', label: language === 'en' ? 'The Hotel' : 'L’hôtel' },
    { to: '/chambres', label: language === 'en' ? 'Rooms' : 'Chambres' },
    { to: '/services', label: language === 'en' ? 'Services' : 'Services' },
    ...(settings.eventsModuleEnabled
      ? [{ to: '/evenements', label: language === 'en' ? 'Events' : 'Événements' }]
      : []),
    ...(settings.offersModuleEnabled
      ? [{ to: '/offres', label: language === 'en' ? 'Offers & Journal' : 'Offres & Journal' }]
      : []),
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
      {/* Bandeau institutionnel explicite en Mode Démonstration */}
      {isDemoMode && (
        <div
          role="note"
          className="bg-[#1E1B18] text-[#FAF7F2] border-b border-[#DE9433]/40 px-4 py-2 text-center text-[11px] sm:text-xs font-medium tracking-wide flex items-center justify-center gap-2"
        >
          <Info className="w-3.5 h-3.5 text-[#DE9433] shrink-0 hidden sm:inline" />
          <span>{DEMO_BANNER_TEXT}</span>
        </div>
      )}

      {/* Barre de navigation principale — Contrat 3 zones avec zone de protection logo */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-black/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-6">
          {/* Zone 1 : Logo officiel avec marge de protection généreuse */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="shrink-0 py-2 pr-4 flex items-center"
            aria-label="Xaviera Hôtel — Retour à l'accueil"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Xaviera Hôtel"
              className="h-11 sm:h-14 w-auto object-contain"
            />
          </Link>

          {/* Zone 2 : Liens de navigation sobres sur une ligne */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#1E1B18]"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#870B0B] text-[#870B0B] font-semibold'
                      : 'border-transparent hover:border-[#DE9433] hover:text-[#870B0B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3 : Action principale de réservation (+ menu mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            {settings.englishEnabled && (
              <button
                type="button"
                onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                className="hidden sm:inline-flex px-2.5 py-1.5 text-xs font-semibold border border-black/15 text-[#5C554E] hover:text-[#1E1B18] whitespace-nowrap cursor-pointer"
              >
                {language === 'fr' ? 'EN' : 'FR'}
              </button>
            )}
            <Link
              to="/reservation"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#870B0B] text-white text-xs sm:text-sm font-semibold tracking-wide hover:bg-[#620606] transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'en' ? 'Request Stay' : 'Réserver'}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden p-2.5 border border-black/15 bg-white text-[#1E1B18] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu mobile déroulant */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-black/10 bg-white px-5 py-5 space-y-3">
            <nav className="flex flex-col space-y-2.5" aria-label="Navigation mobile">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 text-sm font-semibold border-b border-black/5 ${
                  location.pathname === '/' ? 'text-[#870B0B]' : 'text-[#1E1B18]'
                }`}
              >
                Accueil
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`py-2 text-sm font-medium border-b border-black/5 ${
                    location.pathname.startsWith(item.to)
                      ? 'text-[#870B0B] font-semibold'
                      : 'text-[#1E1B18]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/faq"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium border-b border-black/5 text-[#1E1B18]"
              >
                Questions fréquentes
              </Link>
            </nav>

            {(phoneHref || whatsappHref) && (
              <div className="pt-2 flex flex-wrap gap-2">
                {phoneHref && (
                  <a
                    href={phoneHref}
                    className="inline-flex items-center gap-2 px-3.5 py-2 border border-black/15 text-xs font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#870B0B]" />
                    {settings.phonePrimary}
                  </a>
                )}
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 border border-black/15 text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#870B0B]" />
                    WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Contenu principal */}
      <main className="flex-1 pb-16 sm:pb-0">{children}</main>

      {/* Footer institutionnel */}
      <footer className="bg-[#1A1715] text-[#FAF7F2] border-t border-[#DE9433]/30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Colonne Marque avec cartouche clair respectant le logo bordeaux */}
          <div className="md:col-span-4 space-y-5">
            <div className="inline-block bg-[#FAF7F2] px-6 py-4">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-14 w-auto object-contain"
              />
            </div>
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

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#DE9433]">
              Découvrir
            </h2>
            <ul className="space-y-2 text-sm text-[#E5DFD6]">
              <li>
                <Link to="/hotel" className="hover:text-[#DE9433] transition-colors">
                  L’établissement
                </Link>
              </li>
              <li>
                <Link to="/chambres" className="hover:text-[#DE9433] transition-colors">
                  Chambres & suites
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#DE9433] transition-colors">
                  Prestations & services
                </Link>
              </li>
              {settings.eventsModuleEnabled && (
                <li>
                  <Link to="/evenements" className="hover:text-[#DE9433] transition-colors">
                    Réunions & événements
                  </Link>
                </li>
              )}
              {settings.offersModuleEnabled && (
                <li>
                  <Link to="/offres" className="hover:text-[#DE9433] transition-colors">
                    Offres & Journal
                  </Link>
                </li>
              )}
              <li>
                <Link to="/galerie" className="hover:text-[#DE9433] transition-colors">
                  Galerie
                </Link>
              </li>
            </ul>
          </div>

          {/* Réservation & Informations */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#DE9433]">
              Séjour & informations
            </h2>
            <ul className="space-y-2 text-sm text-[#E5DFD6]">
              <li>
                <Link to="/reservation" className="hover:text-[#DE9433] transition-colors">
                  Demander une réservation
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#DE9433] transition-colors">
                  Contact & accès
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#DE9433] transition-colors">
                  Questions fréquentes
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="hover:text-[#DE9433] transition-colors">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link to="/conditions" className="hover:text-[#DE9433] transition-colors">
                  Mentions & conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Coordonnées confirmées & Accès équipe */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#DE9433]">
              Contact direct
            </h2>
            <div className="space-y-2 text-xs text-[#D6CFC5]">
              {phoneHref ? (
                <a href={phoneHref} className="block hover:text-white underline-offset-4 hover:underline">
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
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp officiel
                </a>
              )}
            </div>
            <div className="pt-4 border-t border-white/10">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-[#A89F94] hover:text-white transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Espace personnel
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9E9589]">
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

      {/* Barre d'action mobile non intrusive (respecte <= 15% du viewport) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-black/15 px-3 py-2 flex items-center gap-2">
        <Link
          to="/reservation"
          className="flex-1 py-2.5 px-3 bg-[#870B0B] text-white text-xs font-bold text-center whitespace-nowrap"
        >
          Demander une réservation
        </Link>
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contacter sur WhatsApp"
            className="p-2.5 border border-black/15 bg-[#FAF7F2] text-[#870B0B]"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        )}
      </div>

      <CookieBanner />
    </div>
  );
}
