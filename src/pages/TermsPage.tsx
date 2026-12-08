import { useHotel } from '../context/HotelContext';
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

      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <div className="border-b border-black/10 pb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
            Informations contractuelles
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18]">
            {pageContent?.title || 'Mentions légales & conditions des demandes'}
          </h1>
        </div>

        <div className="bg-white border border-black/10 p-8 space-y-6 text-sm text-[#2B2622] leading-relaxed">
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
