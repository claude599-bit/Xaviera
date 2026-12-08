import { Link } from 'react-router-dom';
import { MapPin, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { OFFICIAL_LOGO_URL } from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { ParallaxFrame, SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function HotelPage() {
  const { settings, isDemoMode, pages, gallery } = useHotel();
  const pageContent = pages['hotel'];

  const showcaseImage =
    gallery.find((g) => g.mediaType === 'image' && (g.category === 'facade' || g.category === 'accueil')) ||
    gallery.find((g) => g.mediaType === 'image');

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

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-8 sm:space-y-12">
        <div className="max-w-3xl border-b border-black/10 pb-8 sm:pb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
            Présentation de l’établissement · {settings.district}, {settings.city}
          </p>
          <SplitTextReveal
            text={pageContent?.title || settings.hotelName}
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4 text-balance"
          />
          <p className="text-base sm:text-lg text-[#5C554E] leading-relaxed">
            {pageContent?.subtitle ||
              settings.editorialTagline ||
              `Établissement hôtelier situé dans le secteur ${settings.district} à ${settings.city}, ${settings.country}.`}
          </p>
        </div>

        {(showcaseImage || isDemoMode) && (
          <ParallaxFrame className="border border-black/10" speed={8} revealMask>
            <ArchitecturalMedia
              src={showcaseImage?.mediaUrl || '/assets/demo/hero-hotel.webp'}
              alt={showcaseImage?.altText || `${settings.hotelName} — ${settings.district}, ${settings.city}`}
              aspectClass="aspect-[16/9] sm:aspect-[21/9]"
              label={settings.hotelName}
              demoCaption={
                showcaseImage?.isDemo || isDemoMode
                  ? 'Architecture et lumière d’accueil — visuel de démonstration'
                  : undefined
              }
              sizes="100vw"
            />
          </ParallaxFrame>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-black/10 p-5 sm:p-8 lg:p-10 space-y-6">
            <div className="prose max-w-none text-[#2B2622] leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {pageContent?.body ||
                `${settings.hotelName} accueille les voyageurs d’affaires, les séjours privés et les visiteurs de passage à ${settings.city}, dans le secteur ${settings.district}.

Cette plateforme officielle constitue le point d'information centralisé de l'établissement. Chaque catégorie d'hébergement, prestation, tarif et coordonnée publié ici fait l'objet d'une validation directe par la direction avant mise en ligne.

Pour toute demande de disponibilité ou d'information complémentaire sur votre prochain séjour, notre équipe réception reçoit vos demandes structurées en ligne et vous répond par le canal de votre choix.`}
            </div>

            <div className="pt-6 border-t border-black/10 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
              <Link
                to="/chambres"
                className="w-full sm:w-auto min-h-[44px] px-7 py-3.5 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606] transition-colors inline-flex items-center justify-center gap-2"
              >
                Voir les hébergements
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/reservation"
                className="w-full sm:w-auto min-h-[44px] px-7 py-3.5 border border-black/20 text-xs font-semibold uppercase tracking-wider text-[#1E1B18] hover:border-[#870B0B] inline-flex items-center justify-center"
              >
                Demander une réservation
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-black/10 p-5 sm:p-7 text-center">
              <img
                src={OFFICIAL_LOGO_URL}
                alt="Xaviera Hôtel"
                className="h-20 w-auto mx-auto mb-5 object-contain"
              />
              <div className="space-y-3.5 text-left text-sm border-t border-black/10 pt-5">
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
