import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHotel } from '../context/HotelContext';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function FaqPage() {
  const { faqs, settings, isDemoMode, loading } = useHotel();
  const [openId, setOpenId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(
    () => Array.from(new Set(faqs.map((f) => f.category))),
    [faqs]
  );

  const filteredFaqs =
    selectedCategory === 'all'
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);

  useEffect(() => {
    const existing = document.getElementById('xaviera-faq-jsonld');
    if (existing) existing.remove();
    if (faqs.length === 0) return;

    const script = document.createElement('script');
    script.id = 'xaviera-faq-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('xaviera-faq-jsonld')?.remove();
    };
  }, [faqs]);

  return (
    <>
      <SeoHead
        title={`Questions fréquentes — ${settings.hotelName}`}
        description={`Réponses pratiques concernant ${settings.hotelName} à ${settings.district}, ${settings.city}.`}
        canonicalPath="/faq"
      />

      <div className="max-w-[1040px] 2xl:max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
        <div className="mb-8 sm:mb-10 border-b border-black/10 pb-8 sm:pb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
            Informations pratiques · {settings.district}, {settings.city}
          </p>
          <SplitTextReveal
            text="Questions fréquentes"
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4"
          />
          <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
            {isDemoMode
              ? 'Questions pratiques de démonstration. Les règles définitives (horaires, acomptes, conditions) sont à confirmer auprès de la réception.'
              : 'Règles d’accueil et informations publiées selon les procédures internes de l’établissement.'}
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`min-h-[42px] px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Toutes ({faqs.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[42px] px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#870B0B] text-white border-[#870B0B]'
                    : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : filteredFaqs.length > 0 ? (
          <div className="divide-y divide-black/10 border border-black/10 bg-white">
            {filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full text-left px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DE9433] block mb-1">
                        {faq.category}
                      </span>
                      <span className="font-display text-lg sm:text-2xl font-semibold text-[#1E1B18]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#870B0B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 sm:px-6 pb-5 sm:pb-6 text-sm text-[#3D3732] leading-relaxed whitespace-pre-line">
                          {faq.answer}
                          {(faq.isDemo || isDemoMode) && (
                            <p className="text-[11px] font-medium text-[#8A540D] mt-2">
                              Contenu de démonstration — à valider par Xaviera Hôtel.
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-8">
            <h2 className="text-lg font-bold text-[#1E1B18] mb-2">
              Questions pratiques en cours de publication
            </h2>
            <p className="text-sm text-[#5C554E] mb-5 leading-relaxed">
              Les horaires d’arrivée/départ, conditions d’accueil des familles, politique d’annulation et modalités de stationnement sont publiés ici dès validation par la direction.
            </p>
            <Link
              to="/reservation"
              className="inline-flex items-center px-5 py-2.5 bg-[#870B0B] text-white text-sm font-bold"
            >
              Poser une question via une demande
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
