import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ArrowRight, BookOpen, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_SERVICE_TAG } from '../lib/constants';
import { OfferItem } from '../types/hotel';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SeoHead } from '../components/SeoHead';

export function OffersPage() {
  const { settings, isDemoMode, allOffersAndNews, offers, newsArticles, loading } = useHotel();
  const [tab, setTab] = useState<'all' | 'offer' | 'news'>('all');
  const [activeArticle, setActiveArticle] = useState<OfferItem | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  if (!loading && !settings.offersModuleEnabled) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1E1B18] mb-3">
          Rubrique Offres & actualités désactivée
        </h1>
        <p className="text-sm text-[#5C554E] mb-6 max-w-md mx-auto">
          Aucune offre promotionnelle ou forfait n’est actuellement publié par la direction de {settings.hotelName}.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 bg-[#870B0B] text-white text-sm font-bold"
        >
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  const displayedItems =
    tab === 'offer'
      ? offers
      : tab === 'news'
      ? newsArticles
      : allOffersAndNews;

  return (
    <>
      <SeoHead
        title={`Offres & Journal — ${settings.hotelName}`}
        description={`Offres spéciales, forfaits et actualités de ${settings.hotelName}, ${settings.district}, ${settings.city}.`}
        canonicalPath="/offres"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-8 border-b border-black/10 pb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
            Vie de l’établissement
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18] mb-3">
            Offres & Journal de l’hôtel
          </h1>
          <p className="text-sm sm:text-base text-[#5C554E]">
            {isDemoMode
              ? 'Forfaits de démonstration et articles éditoriaux destinés à présenter la future ligne éditoriale de Xaviera Hôtel.'
              : 'Forfaits datés et informations publiées par la direction.'}
          </p>
        </div>

        {allOffersAndNews.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'all'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Tout afficher ({allOffersAndNews.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('offer')}
              className={`px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'offer'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Offres & forfaits ({offers.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('news')}
              className={`px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'news'
                  ? 'bg-[#870B0B] text-white border-[#870B0B]'
                  : 'bg-white text-[#1E1B18] border-black/15 hover:border-[#870B0B]'
              }`}
            >
              Journal & actualités ({newsArticles.length})
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((n) => (
              <div key={n} className="h-72 bg-white border border-black/10 animate-pulse" />
            ))}
          </div>
        ) : displayedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayedItems.map((item, idx) => {
              const isNews = item.kind === 'news';
              const isItemDemo = Boolean(item.isDemo || isDemoMode);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.2) }}
                  className="bg-white border border-black/10 flex flex-col justify-between"
                >
                  <div>
                    <ArchitecturalMedia
                      src={item.imageUrl}
                      alt={item.title}
                      aspectClass="aspect-[16/9]"
                      label={item.title}
                      demoCaption={isItemDemo ? 'Visuel de démonstration' : undefined}
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
                            isNews ? 'text-[#DE9433]' : 'text-[#870B0B]'
                          }`}
                        >
                          {isNews ? <BookOpen className="w-3.5 h-3.5" /> : null}
                          {isNews ? item.category || 'Journal' : 'Offre de séjour'}
                        </span>
                        {isNews && item.publishedAt ? (
                          <span className="text-[#5C554E] tabular-nums">{item.publishedAt}</span>
                        ) : item.validFrom || item.validUntil ? (
                          <span className="text-[#5C554E] inline-flex items-center gap-1.5 tabular-nums">
                            <Calendar className="w-3.5 h-3.5 text-[#870B0B]" />
                            {item.validFrom ? `Du ${item.validFrom}` : ''}
                            {item.validUntil ? ` jusqu’au ${item.validUntil}` : ''}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="text-xl font-bold text-[#1E1B18]">{item.title}</h2>
                      <p className="text-sm text-[#3D3732] leading-relaxed">{item.summary}</p>
                      {item.conditions && (
                        <p className="text-xs text-[#5C554E] leading-relaxed pt-2 border-t border-black/5">
                          {item.conditions}
                        </p>
                      )}
                      {isItemDemo && (
                        <p className="text-[11px] font-medium text-[#8A540D]">
                          {DEMO_SERVICE_TAG}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-[#FAF7F2] border-t border-black/10 flex items-center justify-between">
                    {isNews ? (
                      <button
                        type="button"
                        onClick={() => setActiveArticle(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#870B0B] hover:underline cursor-pointer"
                      >
                        Lire l’article complet
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <Link
                        to="/reservation"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#870B0B] hover:underline"
                      >
                        Demander un séjour avec cette offre
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-black/10 p-10 max-w-xl">
            <h2 className="text-lg font-bold text-[#1E1B18] mb-2">Aucune offre en cours</h2>
            <p className="text-sm text-[#5C554E]">
              Aucune offre ou actualité active n’est publiée pour cette période.
            </p>
          </div>
        )}
      </div>

      {/* Lecteur d'article Journal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="bg-white border border-black/15 max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            >
              {activeArticle.imageUrl && (
                <ArchitecturalMedia
                  src={activeArticle.imageUrl}
                  alt={activeArticle.title}
                  aspectClass="aspect-[16/9]"
                  demoCaption={
                    activeArticle.isDemo || isDemoMode ? 'Visuel de démonstration' : undefined
                  }
                />
              )}
              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#DE9433] mb-1">
                      {activeArticle.category || 'Journal'}
                      {activeArticle.publishedAt ? ` · ${activeArticle.publishedAt}` : ''}
                    </p>
                    <h2 className="text-2xl font-extrabold text-[#1E1B18]">
                      {activeArticle.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    aria-label="Fermer l’article"
                    className="p-2 border border-black/15 text-[#1E1B18] hover:border-[#870B0B] hover:text-[#870B0B] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {(activeArticle.isDemo || isDemoMode) && (
                  <p className="text-xs font-medium text-[#8A540D] bg-[#DE9433]/10 border border-[#DE9433]/30 px-3 py-2">
                    {DEMO_SERVICE_TAG}
                  </p>
                )}

                <p className="text-sm font-semibold text-[#3D3732] leading-relaxed">
                  {activeArticle.summary}
                </p>

                {activeArticle.body && (
                  <div className="text-sm text-[#2B2622] leading-relaxed whitespace-pre-line pt-2 border-t border-black/10">
                    {activeArticle.body}
                  </div>
                )}

                <div className="pt-4 border-t border-black/10 flex flex-wrap justify-between items-center gap-3">
                  <Link
                    to="/reservation"
                    className="px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold hover:bg-[#620606]"
                  >
                    Préparer un séjour
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="px-4 py-2 border border-black/15 text-xs font-semibold text-[#1E1B18] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
