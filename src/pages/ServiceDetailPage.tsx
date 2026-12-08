import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_SERVICE_TAG, SERVICE_CATEGORY_LABELS } from '../lib/constants';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SeoHead } from '../components/SeoHead';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, settings, isDemoMode, loading } = useHotel();
  const service = services.find((s) => s.slug === slug);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-80 bg-white border border-black/10 animate-pulse" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1E1B18] mb-3">Service non disponible</h1>
        <p className="text-sm text-[#5C554E] mb-6">
          Ce service n’est actuellement pas activé sur la plateforme publique.
        </p>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#870B0B] text-white text-sm font-bold"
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

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C554E] hover:text-[#870B0B] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Tous les services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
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

          <div className="lg:col-span-5 bg-white border border-black/10 p-8 space-y-5">
            {isServiceDemo && (
              <div className="bg-[#DE9433]/10 border border-[#DE9433]/35 px-3.5 py-2 text-xs font-semibold text-[#8A540D]">
                {DEMO_SERVICE_TAG}
              </div>
            )}

            <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433]">
              {SERVICE_CATEGORY_LABELS[service.category]}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E1B18]">
              {service.title}
            </h1>
            <p className="text-sm sm:text-base text-[#3D3732] leading-relaxed whitespace-pre-line">
              {service.description}
            </p>

            {(service.hours || service.priceInfo || service.conditions) && (
              <dl className="divide-y divide-black/10 border-y border-black/10 text-sm">
                {service.hours && (
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#5C554E] inline-flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#870B0B]" />
                      Horaires
                    </dt>
                    <dd className="font-semibold text-right">{service.hours}</dd>
                  </div>
                )}
                {service.priceInfo && (
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#5C554E]">Tarification</dt>
                    <dd className="font-semibold text-right">{service.priceInfo}</dd>
                  </div>
                )}
                {service.conditions && (
                  <div className="py-3 space-y-1">
                    <dt className="text-[#5C554E]">Conditions d’accès</dt>
                    <dd className="text-xs text-[#3D3732] leading-relaxed">{service.conditions}</dd>
                  </div>
                )}
              </dl>
            )}

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/reservation"
                className="px-5 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606]"
              >
                Inclure à une demande de séjour
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B]"
              >
                Renseignements
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
