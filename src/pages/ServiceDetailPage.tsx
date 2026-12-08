import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_SERVICE_TAG, SERVICE_CATEGORY_LABELS } from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, settings, isDemoMode, loading } = useHotel();
  const currentIdx = services.findIndex((s) => s.slug === slug);
  const service = currentIdx >= 0 ? services[currentIdx] : undefined;
  const nextService =
    services.length > 1 && currentIdx >= 0
      ? services[(currentIdx + 1) % services.length]
      : null;

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="h-80 bg-white border border-black/10 animate-pulse" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#1E1B18] mb-3">
          Service non disponible
        </h1>
        <p className="text-sm text-[#5C554E] mb-6">
          Ce service n’est actuellement pas activé sur la plateforme publique.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux services
        </Link>
      </div>
    );
  }

  const isServiceDemo = Boolean(service.isDemo || isDemoMode);

  return (
    <>
      <SeoHead
        title={`${service.title} — ${settings.hotelName}`}
        description={service.shortDescription || service.description.slice(0, 155)}
        canonicalPath={`/services/${service.slug}`}
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-16">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 min-h-[40px] text-xs font-bold uppercase tracking-wider text-[#5C554E] hover:text-[#870B0B] mb-6 sm:mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Tous les services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <ArchitecturalMedia
              src={service.imageUrl}
              alt={service.title}
              aspectClass="aspect-[16/10]"
              label={service.title}
              demoCaption={isServiceDemo ? 'Visuel de démonstration' : undefined}
              priority
            />
          </div>

          <div className="lg:col-span-5 bg-white border border-black/10 p-5 sm:p-8 lg:p-10 space-y-5">
            {isServiceDemo && (
              <div className="bg-[#DE9433]/10 border border-[#DE9433]/35 px-3.5 py-2 text-xs font-semibold text-[#8A540D]">
                {DEMO_SERVICE_TAG}
              </div>
            )}

            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DE9433]">
              {SERVICE_CATEGORY_LABELS[service.category]}
            </p>
            <SplitTextReveal
              text={service.title}
              as="h1"
              immediate
              className="font-display text-[clamp(1.75rem,3.5vw,2.6rem)] font-semibold text-[#1E1B18] leading-[1.08]"
            />
            <p className="text-sm sm:text-base text-[#3D3732] leading-relaxed whitespace-pre-line">
              {service.description}
            </p>

            {(service.hours || service.priceInfo || service.conditions) && (
              <dl className="divide-y divide-black/10 border-y border-black/10 text-sm">
                {service.hours && (
                  <div className="py-3.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    <dt className="text-[#5C554E] inline-flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#870B0B] shrink-0" />
                      Horaires
                    </dt>
                    <dd className="font-semibold text-right">{service.hours}</dd>
                  </div>
                )}
                {service.priceInfo && (
                  <div className="py-3.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    <dt className="text-[#5C554E]">Tarification</dt>
                    <dd className="font-semibold text-right">{service.priceInfo}</dd>
                  </div>
                )}
                {service.conditions && (
                  <div className="py-3.5 space-y-1">
                    <dt className="text-[#5C554E]">Conditions d’accès</dt>
                    <dd className="text-xs text-[#3D3732] leading-relaxed">{service.conditions}</dd>
                  </div>
                )}
              </dl>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link
                to="/reservation"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 bg-[#870B0B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#5C0606]"
              >
                Inclure à un séjour
              </Link>
              <Link
                to="/contact"
                className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 border border-black/20 text-xs font-semibold uppercase tracking-wider text-[#1E1B18] hover:border-[#870B0B]"
              >
                Renseignements
              </Link>
            </div>
          </div>
        </div>

        {nextService && (
          <div className="mt-14 pt-8 border-t border-black/10 flex justify-end">
            <Link
              to={`/services/${nextService.slug}`}
              className="bg-white border border-black/10 px-6 py-5 hover:border-[#870B0B] transition-colors group text-right"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C554E] inline-flex items-center gap-1.5">
                Prestation suivante
                <ArrowRight className="w-3.5 h-3.5 text-[#870B0B]" />
              </span>
              <p className="font-display text-2xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] mt-1">
                {nextService.title}
              </p>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
