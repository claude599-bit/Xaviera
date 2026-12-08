import { Link } from 'react-router-dom';
import { MapPin, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { OFFICIAL_LOGO_URL } from '../lib/constants';
import { SeoHead } from '../components/SeoHead';

export function HotelPage() {
  const { settings, isDemoMode, pages } = useHotel();
  const pageContent = pages['hotel'];

  return (
    <>
      <SeoHead
        title={pageContent?.seoTitle || `L’hôtel — ${settings.hotelName}`}
        description={
          pageContent?.seoDescription ||
          `Présentation de ${settings.hotelName} dans le secteur ${settings.district} à ${settings.city}.`
        }
        canonicalPath="/hotel"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-3">
            Présentation de l’établissement
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18] mb-4 text-balance">
            {pageContent?.title || settings.hotelName}
          </h1>
          <p className="text-base text-[#5C554E] leading-relaxed">
            {pageContent?.subtitle ||
              settings.editorialTagline ||
              `Établissement hôtelier situé dans le secteur ${settings.district} à ${settings.city}, ${settings.country}.`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-black/10 p-8 sm:p-10 space-y-6">
            <div className="prose max-w-none text-[#2B2622] leading-relaxed whitespace-pre-line text-base">
              {pageContent?.body ||
                `${settings.hotelName} accueille les voyageurs d’affaires, les séjours privés et les visiteurs de passage à ${settings.city}, dans le secteur ${settings.district}.

Cette plateforme officielle constitue le point d'information centralisé de l'établissement. Chaque catégorie d'hébergement, prestation, tarif et coordonnée publié ici fait l'objet d'une validation directe par la direction avant mise en ligne.

Pour toute demande de disponibilité ou d'information complémentaire sur votre prochain séjour, notre équipe réception reçoit vos demandes structurées en ligne et vous répond par le canal de votre choix.`}
            </div>

            <div className="pt-6 border-t border-black/10 flex flex-wrap gap-4">
              <Link
                to="/chambres"
                className="px-6 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] transition-colors inline-flex items-center gap-2"
              >
                Voir les hébergements
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/reservation"
                className="px-6 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B]"
              >
                Demander une réservation
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-black/10 p-6 text-center">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-20 w-auto mx-auto mb-5 object-contain"
              />
              <div className="space-y-3 text-left text-sm border-t border-black/10 pt-5">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  <span>
                    {settings.addressConfirmed && settings.addressLine
                      ? settings.addressLine
                      : `Secteur ${settings.district}, ${settings.city}, ${settings.country}`}
                  </span>
                </div>
                {settings.classificationConfirmed && settings.classificationStars ? (
                  <div className="flex items-center gap-2.5">
                    <Star className="w-4 h-4 text-[#DE9433] fill-[#DE9433] shrink-0" />
                    <span>Classification officielle : {settings.classificationStars} étoiles</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <Star className="w-4 h-4 text-[#DE9433] shrink-0" />
                    <span className="text-xs text-[#5C554E]">
                      Classification officielle à confirmer par la direction
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
                  <span className="text-xs text-[#5C554E] leading-relaxed">
                    {isDemoMode
                      ? 'Version de préproduction en mode démonstration : tarifs, services et visuels illustratifs en attente de validation finale.'
                      : 'Informations vérifiées et administrées directement par la direction de l’établissement.'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
