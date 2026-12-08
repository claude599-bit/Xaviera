import { useHotel } from '../context/HotelContext';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function PrivacyPage() {
  const { settings, pages, cookieConsent, setCookieConsent } = useHotel();
  const pageContent = pages['confidentialite'];

  return (
    <>
      <SeoHead
        title={`Politique de confidentialité — ${settings.hotelName}`}
        description={`Protection des données personnelles et gestion du consentement sur le site officiel de ${settings.hotelName}.`}
        canonicalPath="/confidentialite"
      />

      <div className="max-w-[980px] 2xl:max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-6 sm:space-y-8">
        <div className="border-b border-black/10 pb-6 sm:pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-2.5 sm:mb-3">
            Protection des données
          </p>
          <SplitTextReveal
            text={pageContent?.title || 'Politique de confidentialité'}
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.15rem)] font-semibold text-[#1E1B18] leading-[1.08]"
          />
        </div>

        <div className="bg-white border border-black/10 p-5 sm:p-8 space-y-6 text-sm text-[#2B2622] leading-relaxed">
          {pageContent?.body ? (
            <div className="whitespace-pre-line">{pageContent.body}</div>
          ) : (
            <>
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#1E1B18]">
                  1. Données collectées et finalité
                </h2>
                <p>
                  Lors de la soumission d’une demande de réservation ou de devis événementiel sur la plateforme de {settings.hotelName} ({settings.district}, {settings.city}), seules les informations nécessaires à l’étude de disponibilité et au suivi de votre dossier sont collectées : identité, coordonnées de contact, dates et préférences de séjour.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#1E1B18]">
                  2. Accès restreint et sécurité
                </h2>
                <p>
                  Vos coordonnées ne sont jamais publiées ni vendues à des tiers. L’accès aux dossiers de demande est strictement limité au personnel habilité de l’établissement (réception et direction) authentifié sur le back-office sécurisé.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#1E1B18]">
                  3. Durée de conservation
                </h2>
                <p>
                  Les demandes sont conservées pour une durée maximale de{' '}
                  <strong className="tabular-nums">{settings.retentionDays} jours</strong> conformément aux directives de l’établissement, sauf obligation légale ou suivi commercial en cours.
                </p>
              </section>
            </>
          )}

          <section className="pt-6 border-t border-black/10 space-y-3">
            <h2 className="text-base font-bold text-[#1E1B18]">
              Gestion de votre consentement aux cookies
            </h2>
            <p className="text-xs text-[#5C554E]">
              Statut actuel :{' '}
              <strong>
                {cookieConsent === 'accepted'
                  ? 'Cookies essentiels et mesure d’audience acceptés'
                  : cookieConsent === 'essential'
                  ? 'Cookies essentiels uniquement'
                  : 'En attente de choix'}
              </strong>
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setCookieConsent('essential')}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold border border-black/20 hover:border-[#1E1B18] cursor-pointer"
              >
                Essentiels uniquement
              </button>
              <button
                type="button"
                onClick={() => setCookieConsent('accepted')}
                className="min-h-[44px] px-4 py-2.5 text-xs font-semibold bg-[#870B0B] text-white hover:bg-[#620606] cursor-pointer"
              >
                Accepter la mesure d’audience
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
