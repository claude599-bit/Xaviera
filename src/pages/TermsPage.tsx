import { useHotel } from '../context/HotelContext';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function TermsPage() {
  const { settings, pages } = useHotel();
  const pageContent = pages['conditions'];

  return (
    <>
      <SeoHead
        title={`Mentions légales & conditions — ${settings.hotelName}`}
        description={`Mentions légales et conditions générales des demandes en ligne de ${settings.hotelName}.`}
        canonicalPath="/conditions"
      />

      <div className="max-w-[980px] 2xl:max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-6 sm:space-y-8">
        <div className="border-b border-black/10 pb-6 sm:pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-2.5 sm:mb-3">
            Informations contractuelles
          </p>
          <SplitTextReveal
            text={pageContent?.title || 'Mentions légales & conditions des demandes'}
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
                <h2 className="text-base font-bold text-[#1E1B18]">Éditeur de la plateforme</h2>
                <p>
                  {settings.hotelName} — {settings.addressConfirmed && settings.addressLine ? settings.addressLine : `Secteur ${settings.district}, ${settings.city}, ${settings.country}`}.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#1E1B18]">
                  Nature des demandes de réservation
                </h2>
                <p>
                  L’envoi d’une demande de séjour ou de devis événementiel sur cette plateforme génère un numéro de référence dossier, mais ne constitue pas une réservation ferme immédiate. La disponibilité effective et le tarif applicable font l’objet d’une confirmation explicite par le personnel habilité de l’hôtel.
                </p>
              </section>
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#1E1B18]">Paiement</h2>
                <p>
                  Aucun paiement en ligne par carte bancaire ou mobile money n’est perçu directement via ce site tant qu’un prestataire contractuel n’a pas été activé par la direction. Ne communiquez jamais de données bancaires via les champs de commentaires libres.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
