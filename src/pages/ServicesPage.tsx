import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, ArrowRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_SERVICE_TAG, SERVICE_CATEGORY_LABELS } from '../lib/constants';
import { ServiceCategory } from '../types/hotel';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SeoHead } from '../components/SeoHead';

export function ServicesPage() {
  const { services, settings, isDemoMode, loading } = useHotel();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'all'>('all');

  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category))),
    [services]
  );

  const filtered =
    selectedCategory === 'all'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <>
      <SeoHead
        title={`Services & prestations — ${settings.hotelName}`}
        description={`Prestations et services disponibles à ${settings.hotelName}, ${settings.district}, ${settings.city}.`}
        canonicalPath="/services"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-8 border-b border-black/10 pb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
            Prestations hôtelières
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18] mb-3">
            Services de l’établissement
          </h1>
          <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
            {isDemoMode
              ? 'Aperçu de démonstration des prestations hôtelières envisagées — horaires, tarifs et ouverture effective à confirmer par Xaviera Hôtel.'
              : 'Seuls les services confirmés par la direction et effectivement disponibles sont présentés ici.'}
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Tous les services ({services.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#870B0B] text-white border-[#870B0B]'
                    : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
                }`}
              >
                {SERVICE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((srv, idx) => (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                className="bg-white border border-black/10 flex flex-col justify-between group hover:border-[#870B0B]/40 transition-colors"
              >
                <div>
                  <ArchitecturalMedia
                    src={srv.imageUrl}
                    alt={srv.title}
                    label={srv.title}
                    demoCaption={srv.isDemo || isDemoMode ? 'Visuel de démonstration' : undefined}
                  />
                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#DE9433]">
                        {SERVICE_CATEGORY_LABELS[srv.category]}
                      </p>
                      {(srv.isDemo || isDemoMode) && (
                        <span className="text-[10px] font-semibold text-[#8A540D]">Démo</span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors mb-2">
                      {srv.title}
                    </h2>
                    <p className="text-sm text-[#5C554E] leading-relaxed mb-3">
                      {srv.shortDescription || srv.description}
                    </p>
                    {(srv.isDemo || isDemoMode) && (
                      <p className="text-[11px] font-medium text-[#8A540D]">
                        {DEMO_SERVICE_TAG}
                      </p>
                    )}
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-black/10 bg-[#FAF7F2] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#5C554E] inline-flex items-center gap-1.5">
                    {srv.hours ? (
                      <>
                        <Clock className="w-3.5 h-3.5 text-[#870B0B]" />
                        {srv.hours}
                      </>
                    ) : (
                      srv.priceInfo || 'Conditions sur fiche'
                    )}
                  </span>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="text-xs font-bold text-[#870B0B] hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    Détails
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-10 max-w-2xl">
            <h2 className="text-xl font-bold text-[#1E1B18] mb-3">
              Catalogue des services en cours de validation
            </h2>
            <p className="text-sm text-[#5C554E] leading-relaxed mb-6">
              Afin de garantir une information exacte, aucune prestation (restauration, détente, transfert ou autre service) n’est publiée avant validation écrite et vérification des horaires par la direction.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606]"
            >
              Contacter la réception
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
