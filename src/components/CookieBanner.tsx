import { Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';

export function CookieBanner() {
  const { cookieConsent, setCookieConsent, settings } = useHotel();

  if (cookieConsent !== 'pending') return null;

  return (
    <aside
      aria-label="Gestion du consentement aux traceurs"
      className="fixed bottom-20 sm:bottom-5 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-white border border-black/15 shadow-xl p-4 sm:p-5"
    >
      <p className="text-xs font-bold text-[#1E1B18] mb-1.5">
        Confidentialité et mesure d’audience
      </p>
      <p className="text-xs text-[#5C554E] leading-relaxed mb-3.5">
        Nous utilisons des cookies strictement nécessaires au fonctionnement du site.
        {settings.analyticsMeasurementId || settings.metaPixelId
          ? ' Les outils de mesure d’audience ne sont activés qu’avec votre accord.'
          : ''}{' '}
        <Link to="/confidentialite" className="underline text-[#870B0B] hover:text-[#620606]">
          En savoir plus
        </Link>
        .
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCookieConsent('essential')}
          className="flex-1 sm:flex-none min-h-[44px] px-3.5 py-2 text-xs font-semibold border border-black/20 text-[#1E1B18] hover:border-[#1E1B18] transition-colors whitespace-nowrap cursor-pointer"
        >
          Essentiels uniquement
        </button>
        <button
          type="button"
          onClick={() => setCookieConsent('accepted')}
          className="flex-1 sm:flex-none min-h-[44px] px-3.5 py-2 text-xs font-semibold bg-[#870B0B] text-white hover:bg-[#620606] transition-colors whitespace-nowrap cursor-pointer"
        >
          Accepter
        </button>
      </div>
    </aside>
  );
}
