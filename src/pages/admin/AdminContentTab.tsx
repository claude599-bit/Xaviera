import React, { useState } from 'react';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import { ROLE_PERMISSIONS } from '../../lib/constants';
import {
  deleteAdminDoc,
  saveFaqItem,
  savePageContent,
  saveTestimonialItem,
} from '../../lib/firestoreAdmin';
import { FaqItem, PageContent, StaffUser, TestimonialItem } from '../../types/hotel';
import { useToast } from '../../components/ToastProvider';

const MANAGED_PAGE_SLUGS = [
  { slug: 'accueil', label: 'Page Accueil (section présentation)' },
  { slug: 'hotel', label: 'Page L’hôtel' },
  { slug: 'confidentialite', label: 'Politique de confidentialité' },
  { slug: 'conditions', label: 'Mentions & conditions' },
];

export function AdminContentTab({
  pages,
  faqs,
  testimonials,
  currentStaff,
  onRefresh,
}: {
  pages: PageContent[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEdit = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDelete = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);

  const [selectedSlug, setSelectedSlug] = useState('accueil');
  const existingPage = pages.find((p) => p.slug === selectedSlug);
  const [pageTitle, setPageTitle] = useState(existingPage?.title || '');
  const [pageSubtitle, setPageSubtitle] = useState(existingPage?.subtitle || '');
  const [pageBody, setPageBody] = useState(existingPage?.body || '');
  const [seoTitle, setSeoTitle] = useState(existingPage?.seoTitle || '');
  const [seoDesc, setSeoDesc] = useState(existingPage?.seoDescription || '');
  const [pagePublished, setPagePublished] = useState(existingPage?.published ?? true);
  const [pageIsDemo, setPageIsDemo] = useState(Boolean(existingPage?.isDemo));

  const [editingFaq, setEditingFaq] = useState<Partial<FaqItem> | null>(null);
  const [editingTesti, setEditingTesti] = useState<Partial<TestimonialItem> | null>(null);

  function selectPage(slug: string) {
    setSelectedSlug(slug);
    const found = pages.find((p) => p.slug === slug);
    setPageTitle(found?.title || '');
    setPageSubtitle(found?.subtitle || '');
    setPageBody(found?.body || '');
    setSeoTitle(found?.seoTitle || '');
    setSeoDesc(found?.seoDescription || '');
    setPagePublished(found?.published ?? true);
    setPageIsDemo(Boolean(found?.isDemo));
  }

  async function handleSavePage(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || !pageTitle.trim()) return;
    await savePageContent(
      {
        slug: selectedSlug,
        title: pageTitle.trim(),
        subtitle: pageSubtitle.trim(),
        body: pageBody.trim(),
        seoTitle: seoTitle.trim(),
        seoDescription: seoDesc.trim(),
        published: pagePublished,
        isDemo: pageIsDemo,
      },
      currentStaff
    );
    showToast(`Page « ${selectedSlug} » enregistrée.`, 'success');
    await onRefresh();
  }

  return (
    <div className="space-y-8">
      {/* Pages & SEO */}
      <section className="bg-white border border-black/10 p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-black/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[#1E1B18]">Pages éditoriales & SEO</h2>
            {pageIsDemo && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                DEMO
              </span>
            )}
          </div>
          <select
            value={selectedSlug}
            onChange={(e) => selectPage(e.target.value)}
            className="w-full sm:w-auto min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
          >
            {MANAGED_PAGE_SLUGS.map((p) => (
              <option key={p.slug} value={p.slug}>{p.label}</option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSavePage} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Titre affiché *</label>
              <input
                type="text"
                required
                value={pageTitle}
                onChange={(e) => setPageTitle(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Sous-titre</label>
              <input
                type="text"
                value={pageSubtitle}
                onChange={(e) => setPageSubtitle(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Contenu principal *</label>
            <textarea
              rows={5}
              required
              value={pageBody}
              onChange={(e) => setPageBody(e.target.value)}
              className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Balise Title SEO</label>
              <input
                type="text"
                maxLength={120}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Meta Description SEO</label>
              <input
                type="text"
                maxLength={240}
                value={seoDesc}
                onChange={(e) => setSeoDesc(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap gap-4 sm:gap-6">
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={pagePublished}
                  onChange={(e) => setPagePublished(e.target.checked)}
                  className="w-4 h-4 accent-[#870B0B]"
                />
                Contenu publié
              </label>
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pageIsDemo}
                  onChange={(e) => setPageIsDemo(e.target.checked)}
                  className="w-4 h-4 accent-[#DE9433]"
                />
                Contenu de démonstration (isDemo)
              </label>
            </div>
            {canEdit && (
              <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">
                Enregistrer la page
              </button>
            )}
          </div>
        </form>
      </section>

      {/* FAQ */}
      <section className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <h2 className="text-base font-bold text-[#1E1B18]">Questions fréquentes ({faqs.length})</h2>
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditingFaq({ category: 'Séjour', question: '', answer: '', published: false, isDemo: false, sortOrder: faqs.length + 1 })}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajouter une question
            </button>
          )}
        </div>

        {editingFaq && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingFaq.question || !editingFaq.answer) return;
              await saveFaqItem(
                editingFaq.id || null,
                {
                  category: (editingFaq.category || 'Séjour').trim(),
                  question: editingFaq.question.trim(),
                  answer: editingFaq.answer.trim(),
                  published: Boolean(editingFaq.published),
                  isDemo: Boolean(editingFaq.isDemo),
                  sortOrder: Number(editingFaq.sortOrder || 0),
                },
                currentStaff
              );
              showToast('Question enregistrée.', 'success');
              setEditingFaq(null);
              await onRefresh();
            }}
            className="bg-[#FAF7F2] border border-black/10 p-4 space-y-3 text-sm"
          >
            <input
              type="text"
              required
              placeholder="Catégorie (ex. Arrivée & départ)"
              value={editingFaq.category || ''}
              onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-white text-base sm:text-sm"
            />
            <input
              type="text"
              required
              placeholder="Question"
              value={editingFaq.question || ''}
              onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-white text-base sm:text-sm"
            />
            <textarea
              rows={3}
              required
              placeholder="Réponse officielle validée"
              value={editingFaq.answer || ''}
              onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
              className="w-full px-3 py-2.5 border border-black/20 bg-white text-base sm:text-sm"
            />
            <div className="flex flex-wrap gap-4 sm:gap-6">
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingFaq.published)}
                  onChange={(e) => setEditingFaq({ ...editingFaq, published: e.target.checked })}
                  className="w-4 h-4 accent-[#870B0B]"
                />
                Publier cette question
              </label>
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingFaq.isDemo)}
                  onChange={(e) => setEditingFaq({ ...editingFaq, isDemo: e.target.checked })}
                  className="w-4 h-4 accent-[#DE9433]"
                />
                Contenu démo (isDemo)
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">Enregistrer</button>
              <button type="button" onClick={() => setEditingFaq(null)} className="min-h-[42px] px-4 py-2 border border-black/20 text-xs cursor-pointer">Annuler</button>
            </div>
          </form>
        )}

        <div className="divide-y divide-black/10">
          {faqs.map((f) => (
            <div key={f.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-0.5">
                  {f.isDemo && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                      DEMO
                    </span>
                  )}
                  <span>{f.category} · {f.published ? 'Publiée' : 'Masquée'}</span>
                </div>
                <p className="font-bold text-sm">{f.question}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => setEditingFaq(f)} className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer" aria-label="Modifier">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('faqs', f.id, f.question, currentStaff);
                        await onRefresh();
                      }}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 text-[#870B0B] cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Témoignages */}
      <section className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#1E1B18]">Témoignages ({testimonials.length})</h2>
            <p className="text-xs text-[#5C554E]">
              Ne marquer comme vérifiés que des avis authentiques autorisés par le client.
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditingTesti({ authorName: '', quote: '', verifiedByManagement: false, published: false, isDemo: false, sortOrder: testimonials.length + 1 })}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajouter un témoignage
            </button>
          )}
        </div>

        {editingTesti && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingTesti.authorName || !editingTesti.quote) return;
              await saveTestimonialItem(
                editingTesti.id || null,
                {
                  authorName: editingTesti.authorName.trim(),
                  authorContext: (editingTesti.authorContext || '').trim(),
                  quote: editingTesti.quote.trim(),
                  stayDate: (editingTesti.stayDate || '').trim(),
                  verifiedByManagement: Boolean(editingTesti.verifiedByManagement),
                  published: Boolean(editingTesti.published),
                  isDemo: Boolean(editingTesti.isDemo),
                  sortOrder: Number(editingTesti.sortOrder || 0),
                },
                currentStaff
              );
              showToast('Témoignage enregistré.', 'success');
              setEditingTesti(null);
              await onRefresh();
            }}
            className="bg-[#FAF7F2] border border-black/10 p-4 space-y-3 text-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" required placeholder="Nom du client" value={editingTesti.authorName || ''} onChange={(e) => setEditingTesti({ ...editingTesti, authorName: e.target.value })} className="min-h-[42px] px-3 py-2 border border-black/20 bg-white text-base sm:text-sm" />
              <input type="text" placeholder="Contexte (ex. Séjour professionnel)" value={editingTesti.authorContext || ''} onChange={(e) => setEditingTesti({ ...editingTesti, authorContext: e.target.value })} className="min-h-[42px] px-3 py-2 border border-black/20 bg-white text-base sm:text-sm" />
            </div>
            <textarea rows={2} required placeholder="Citation exacte" value={editingTesti.quote || ''} onChange={(e) => setEditingTesti({ ...editingTesti, quote: e.target.value })} className="w-full px-3 py-2.5 border border-black/20 bg-white text-base sm:text-sm" />
            <div className="flex flex-wrap gap-4 sm:gap-6">
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
                <input type="checkbox" checked={Boolean(editingTesti.verifiedByManagement)} onChange={(e) => setEditingTesti({ ...editingTesti, verifiedByManagement: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
                Vérifié & autorisé par écrit
              </label>
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
                <input type="checkbox" checked={Boolean(editingTesti.published)} onChange={(e) => setEditingTesti({ ...editingTesti, published: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
                Publier
              </label>
              <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
                <input type="checkbox" checked={Boolean(editingTesti.isDemo)} onChange={(e) => setEditingTesti({ ...editingTesti, isDemo: e.target.checked })} className="w-4 h-4 accent-[#DE9433]" />
                Contenu démo (isDemo)
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">Enregistrer</button>
              <button type="button" onClick={() => setEditingTesti(null)} className="min-h-[42px] px-4 py-2 border border-black/20 text-xs cursor-pointer">Annuler</button>
            </div>
          </form>
        )}

        <div className="divide-y divide-black/10">
          {testimonials.map((t) => (
            <div key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {t.isDemo && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                      DEMO
                    </span>
                  )}
                  <p className="font-bold text-sm">{t.authorName}</p>
                </div>
                <p className="text-xs text-[#5C554E] line-clamp-2 sm:line-clamp-1">{t.quote}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => setEditingTesti(t)} className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer" aria-label="Modifier">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('testimonials', t.id, t.authorName, currentStaff);
                        await onRefresh();
                      }}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 text-[#870B0B] cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
