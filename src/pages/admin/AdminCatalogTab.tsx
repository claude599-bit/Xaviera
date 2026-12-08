import React, { useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Edit3, X } from 'lucide-react';
import {
  EVENT_STATUS_LABELS,
  GALLERY_CATEGORY_LABELS,
  ROLE_PERMISSIONS,
  SERVICE_CATEGORY_LABELS,
} from '../../lib/constants';
import {
  deleteAdminDoc,
  exportRowsToCsv,
  saveEventSpace,
  saveGalleryItem,
  saveOfferItem,
  saveRoomCategory,
  saveServiceItem,
  updateEventRequestStatusAndDetails,
} from '../../lib/firestoreAdmin';
import {
  EventRequest,
  EventSpace,
  EventStatus,
  GalleryCategory,
  GalleryItem,
  OfferItem,
  RoomCategory,
  ServiceCategory,
  ServiceItem,
  StaffUser,
} from '../../types/hotel';
import { useToast } from '../../components/ToastProvider';

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function DemoRowBadge({ isDemo }: { isDemo?: boolean }) {
  if (!isDemo) return null;
  return (
    <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
      DEMO
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAMBRES                                                                   */
/* -------------------------------------------------------------------------- */
export function AdminRoomsTab({
  rooms,
  currentStaff,
  onRefresh,
}: {
  rooms: RoomCategory[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEdit = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDelete = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);

  const [editing, setEditing] = useState<Partial<RoomCategory> | null>(null);
  const [amenitiesText, setAmenitiesText] = useState('');
  const [galleryUrlsText, setGalleryUrlsText] = useState('');
  const [saving, setSaving] = useState(false);

  function openNew() {
    setEditing({
      title: '',
      slug: '',
      shortDescription: '',
      description: '',
      capacityAdults: 2,
      capacityChildren: 0,
      surfaceSqm: 0,
      bedType: '',
      conditions: '',
      priceIndicative: '',
      priceCurrency: 'FCFA',
      coverImageUrl: '',
      galleryUrls: [],
      published: false,
      isDemo: false,
      sortOrder: rooms.length + 1,
    });
    setAmenitiesText('');
    setGalleryUrlsText('');
  }

  function openEdit(r: RoomCategory) {
    setEditing(r);
    setAmenitiesText(r.amenities.join(', '));
    setGalleryUrlsText((r.galleryUrls || []).join('\n'));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !canEdit) return;
    const slug = (editing.slug || toSlug(editing.title || '')).trim();
    if (!slug || !editing.title) {
      showToast('Le titre et le slug sont requis.', 'error');
      return;
    }
    setSaving(true);
    try {
      const amenities = amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);
      const galleryUrls = galleryUrlsText
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15);
      await saveRoomCategory(
        editing.id || null,
        {
          slug,
          title: editing.title.trim(),
          shortDescription: (editing.shortDescription || '').trim(),
          description: (editing.description || '').trim(),
          capacityAdults: Number(editing.capacityAdults || 2),
          capacityChildren: Number(editing.capacityChildren || 0),
          surfaceSqm: Number(editing.surfaceSqm || 0),
          bedType: (editing.bedType || '').trim(),
          amenities,
          conditions: (editing.conditions || '').trim(),
          priceIndicative: (editing.priceIndicative || '').trim(),
          priceCurrency: (editing.priceCurrency || 'FCFA').trim(),
          coverImageUrl: (editing.coverImageUrl || '').trim(),
          galleryUrls,
          published: Boolean(editing.published),
          isDemo: Boolean(editing.isDemo),
          sortOrder: Number(editing.sortOrder || 0),
        },
        currentStaff
      );
      showToast('Catégorie enregistrée.', 'success');
      setEditing(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-white border border-black/10 p-4">
        <div>
          <h2 className="text-base font-bold text-[#1E1B18]">
            Catégories de chambres ({rooms.length})
          </h2>
          <p className="text-xs text-[#5C554E]">
            Seules les catégories marquées « Publiée » apparaissent sur le site public.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold hover:bg-[#620606] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter une catégorie
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#870B0B]/30 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-black/10 pb-3">
            <h3 className="text-sm font-bold text-[#1E1B18]">
              {editing.id ? 'Modifier la catégorie' : 'Nouvelle catégorie de chambre'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-1 text-[#5C554E] cursor-pointer" aria-label="Fermer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Titre *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : toSlug(e.target.value),
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Slug URL *</label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: toSlug(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] font-mono text-base sm:text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Adultes max</label>
              <input
                type="number"
                min={1}
                max={20}
                value={editing.capacityAdults ?? 2}
                onChange={(e) => setEditing({ ...editing, capacityAdults: Number(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Enfants max</label>
              <input
                type="number"
                min={0}
                max={20}
                value={editing.capacityChildren ?? 0}
                onChange={(e) => setEditing({ ...editing, capacityChildren: Number(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Surface (m²)</label>
              <input
                type="number"
                min={0}
                max={1000}
                value={editing.surfaceSqm ?? 0}
                onChange={(e) => setEditing({ ...editing, surfaceSqm: Number(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Type de lit</label>
              <input
                type="text"
                value={editing.bedType || ''}
                onChange={(e) => setEditing({ ...editing, bedType: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Tarif indicatif validé</label>
              <input
                type="text"
                value={editing.priceIndicative || ''}
                onChange={(e) => setEditing({ ...editing, priceIndicative: e.target.value })}
                placeholder="Laisser vide pour « Sur demande »"
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Devise</label>
              <input
                type="text"
                value={editing.priceCurrency || 'FCFA'}
                onChange={(e) => setEditing({ ...editing, priceCurrency: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="text-sm space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Résumé court</label>
              <input
                type="text"
                maxLength={300}
                value={editing.shortDescription || ''}
                onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Description complète</label>
              <textarea
                rows={3}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">
                Équipements (séparés par des virgules)
              </label>
              <input
                type="text"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                placeholder="Climatisation, Wi-Fi, Bureau..."
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Conditions particulières</label>
              <input
                type="text"
                value={editing.conditions || ''}
                onChange={(e) => setEditing({ ...editing, conditions: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">URL photo principale</label>
                <input
                  type="text"
                  value={editing.coverImageUrl || ''}
                  onChange={(e) => setEditing({ ...editing, coverImageUrl: e.target.value })}
                  placeholder="https://... ou /assets/..."
                  className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C554E] mb-1">Ordre d’affichage</label>
                <input
                  type="number"
                  min={0}
                  value={editing.sortOrder ?? 1}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">
                Galerie secondaire (une URL par ligne)
              </label>
              <textarea
                rows={2}
                value={galleryUrlsText}
                onChange={(e) => setGalleryUrlsText(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] font-mono text-base sm:text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-4 sm:gap-6 pt-1">
              <label className="inline-flex items-center gap-2 min-h-[36px] text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.published)}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  className="w-4 h-4 accent-[#870B0B]"
                />
                Publier cette catégorie sur le site public
              </label>
              <label className="inline-flex items-center gap-2 min-h-[36px] text-sm font-semibold text-[#8A540D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isDemo)}
                  onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
                  className="w-4 h-4 accent-[#DE9433]"
                />
                Contenu de démonstration (isDemo)
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold hover:bg-[#620606] cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-[42px] px-5 py-2.5 border border-black/20 text-xs font-semibold cursor-pointer"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {rooms.length === 0 ? (
        <div className="bg-white border border-black/10 p-6 sm:p-8 text-sm text-[#5C554E]">
          Aucune catégorie de chambre enregistrée en base Firestore. Utilisez le tableau de bord pour injecter le jeu démo ou créez vos catégories officielles.
        </div>
      ) : (
        <div className="bg-white border border-black/10 divide-y divide-black/10">
          {rooms.map((room) => (
            <div key={room.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-1">
                  <DemoRowBadge isDemo={room.isDemo} />
                  <span className="font-mono break-all">{room.slug}</span>
                  <span aria-hidden="true">·</span>
                  <span className={room.published ? 'text-emerald-700 font-semibold' : 'text-[#5C554E]'}>
                    {room.published ? 'Publiée' : 'Brouillon masqué'}
                  </span>
                </div>
                <p className="font-bold text-[#1E1B18]">{room.title}</p>
                <p className="text-xs text-[#5C554E] tabular-nums">
                  {room.capacityAdults} ad. {room.priceIndicative ? `· ${room.priceIndicative} ${room.priceCurrency || 'FCFA'}` : '· Sur demande'}
                </p>
              </div>
              {canEdit && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(room)}
                    className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 hover:border-[#870B0B] cursor-pointer"
                    title="Modifier"
                    aria-label="Modifier"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('roomCategories', room.id, room.title, currentStaff);
                        showToast('Catégorie supprimée.', 'info');
                        await onRefresh();
                      }}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 text-[#870B0B] hover:bg-[#870B0B]/10 cursor-pointer"
                      title="Supprimer"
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
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SERVICES                                                                   */
/* -------------------------------------------------------------------------- */
export function AdminServicesTab({
  services,
  currentStaff,
  onRefresh,
}: {
  services: ServiceItem[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEdit = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDelete = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !canEdit) return;
    const slug = (editing.slug || toSlug(editing.title || '')).trim();
    if (!slug || !editing.title) return;
    setSaving(true);
    try {
      await saveServiceItem(
        editing.id || null,
        {
          slug,
          category: (editing.category || 'autre') as ServiceCategory,
          title: editing.title.trim(),
          shortDescription: (editing.shortDescription || '').trim(),
          description: (editing.description || '').trim(),
          hours: (editing.hours || '').trim(),
          priceInfo: (editing.priceInfo || '').trim(),
          conditions: (editing.conditions || '').trim(),
          imageUrl: (editing.imageUrl || '').trim(),
          published: Boolean(editing.published),
          isDemo: Boolean(editing.isDemo),
          sortOrder: Number(editing.sortOrder || 0),
        },
        currentStaff
      );
      showToast('Prestation enregistrée.', 'success');
      setEditing(null);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’enregistrement.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 bg-white border border-black/10 p-4">
        <div>
          <h2 className="text-base font-bold text-[#1E1B18]">
            Prestations & services ({services.length})
          </h2>
          <p className="text-xs text-[#5C554E]">
            N’activez un service qu’après confirmation écrite de son existence et de ses horaires.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                category: 'restauration',
                title: '',
                slug: '',
                shortDescription: '',
                description: '',
                hours: '',
                priceInfo: '',
                conditions: '',
                imageUrl: '',
                published: false,
                isDemo: false,
                sortOrder: services.length + 1,
              })
            }
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un service
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#870B0B]/30 p-4 sm:p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Catégorie</label>
              <select
                value={editing.category || 'autre'}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as ServiceCategory })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              >
                {Object.entries(SERVICE_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Titre *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : toSlug(e.target.value),
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Slug URL *</label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: toSlug(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] font-mono text-base sm:text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Horaires</label>
              <input
                type="text"
                value={editing.hours || ''}
                onChange={(e) => setEditing({ ...editing, hours: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C554E] mb-1">Tarification / accès</label>
              <input
                type="text"
                value={editing.priceInfo || ''}
                onChange={(e) => setEditing({ ...editing, priceInfo: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">URL photo</label>
            <input
              type="text"
              value={editing.imageUrl || ''}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              placeholder="https://... ou /assets/..."
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Résumé court</label>
            <input
              type="text"
              value={editing.shortDescription || ''}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Description complète</label>
            <textarea
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-4 sm:gap-6">
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.published)}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="w-4 h-4 accent-[#870B0B]"
              />
              Publier ce service sur le site public
            </label>
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isDemo)}
                onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
                className="w-4 h-4 accent-[#DE9433]"
              />
              Contenu de démonstration (isDemo)
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="min-h-[42px] px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">
              Enregistrer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-[42px] px-5 py-2.5 border border-black/20 text-xs font-semibold cursor-pointer">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-black/10 divide-y divide-black/10">
        {services.length === 0 ? (
          <p className="p-6 sm:p-8 text-sm text-[#5C554E]">Aucun service configuré en base Firestore.</p>
        ) : (
          services.map((srv) => (
            <div key={srv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-0.5">
                  <DemoRowBadge isDemo={srv.isDemo} />
                  <span>{SERVICE_CATEGORY_LABELS[srv.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className={srv.published ? 'text-emerald-700 font-semibold' : ''}>
                    {srv.published ? 'Publié' : 'Masqué'}
                  </span>
                </div>
                <p className="font-bold text-[#1E1B18]">{srv.title}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => setEditing(srv)} className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer" aria-label="Modifier">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('services', srv.id, srv.title, currentStaff);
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
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ÉVÉNEMENTS (Espaces + Demandes de devis)                                   */
/* -------------------------------------------------------------------------- */
export function AdminEventsTab({
  eventSpaces,
  eventRequests,
  eventsModuleEnabled,
  currentStaff,
  onRefresh,
}: {
  eventSpaces: EventSpace[];
  eventRequests: EventRequest[];
  eventsModuleEnabled: boolean;
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEditContent = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDeleteContent = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);
  const canManageReq = ROLE_PERMISSIONS.canManageReservations(currentStaff.role);
  const canViewReq = ROLE_PERMISSIONS.canViewReservations(currentStaff.role);

  const [editingSpace, setEditingSpace] = useState<Partial<EventSpace> | null>(null);
  const [equipmentText, setEquipmentText] = useState('');
  const [selectedReq, setSelectedReq] = useState<EventRequest | null>(null);
  const [reqStatus, setReqStatus] = useState<EventStatus>('nouvelle');
  const [reqNotes, setReqNotes] = useState('');

  async function handleSaveSpace(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSpace || !canEditContent) return;
    const slug = (editingSpace.slug || toSlug(editingSpace.title || '')).trim();
    if (!slug || !editingSpace.title) return;
    const equipment = equipmentText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await saveEventSpace(
      editingSpace.id || null,
      {
        slug,
        title: editingSpace.title.trim(),
        description: (editingSpace.description || '').trim(),
        capacityTheater: Number(editingSpace.capacityTheater || 0),
        capacityBanquet: Number(editingSpace.capacityBanquet || 0),
        surfaceSqm: Number(editingSpace.surfaceSqm || 0),
        equipment,
        conditions: (editingSpace.conditions || '').trim(),
        imageUrl: (editingSpace.imageUrl || '').trim(),
        published: Boolean(editingSpace.published),
        isDemo: Boolean(editingSpace.isDemo),
        sortOrder: Number(editingSpace.sortOrder || 0),
      },
      currentStaff
    );
    showToast('Espace événementiel enregistré.', 'success');
    setEditingSpace(null);
    await onRefresh();
  }

  return (
    <div className="space-y-8">
      {!eventsModuleEnabled && (
        <div className="bg-[#DE9433]/15 border border-[#DE9433]/40 p-4 text-xs text-[#1E1B18]">
          Le module public « Événements » est actuellement désactivé dans les paramètres généraux. Activez-le uniquement lorsque les espaces et conditions auront été validés par la direction.
        </div>
      )}

      {canViewReq && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-black/10 p-4">
            <h2 className="text-base font-bold text-[#1E1B18]">
              Demandes de devis événementiel ({eventRequests.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                exportRowsToCsv(
                  'xaviera-evenements.csv',
                  ['Référence', 'Type', 'Date', 'Participants', 'Client', 'Téléphone', 'Email', 'Statut', 'Données démo'],
                  eventRequests.map((r) => [
                    r.referenceCode,
                    r.eventType,
                    r.eventDate,
                    r.attendeesCount,
                    r.fullName,
                    r.phone,
                    r.email,
                    EVENT_STATUS_LABELS[r.status],
                    r.isDemo ? 'Oui' : 'Non',
                  ])
                )
              }
              className="min-h-[42px] px-3.5 py-2 border border-black/20 text-xs font-bold cursor-pointer"
            >
              Exporter CSV
            </button>
          </div>

          <div className="bg-white border border-black/10 divide-y divide-black/10">
            {eventRequests.length === 0 ? (
              <p className="p-6 text-sm text-[#5C554E]">Aucune demande de devis événementiel reçue.</p>
            ) : (
              eventRequests.map((er) => (
                <div key={er.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <DemoRowBadge isDemo={er.isDemo} />
                      <p className="font-mono text-xs font-bold text-[#870B0B]">{er.referenceCode}</p>
                    </div>
                    <p className="font-bold text-sm text-[#1E1B18]">
                      {er.eventType} — {er.fullName} ({er.attendeesCount} pers.)
                    </p>
                    <p className="text-xs text-[#5C554E]">
                      {er.eventDate} ({er.timeSlot}) · {EVENT_STATUS_LABELS[er.status]}
                    </p>
                  </div>
                  {canManageReq && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReq(er);
                        setReqStatus(er.status);
                        setReqNotes(er.internalNotes || '');
                      }}
                      className="self-start sm:self-auto min-h-[42px] px-4 py-2 border border-black/20 text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Traiter
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {selectedReq && canManageReq && (
            <div className="bg-white border border-[#870B0B]/30 p-4 sm:p-5 space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">Traitement devis {selectedReq.referenceCode}</h3>
                <button type="button" onClick={() => setSelectedReq(null)} className="min-h-[36px] px-2 text-xs underline cursor-pointer">
                  Fermer
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={reqStatus}
                  onChange={(e) => setReqStatus(e.target.value as EventStatus)}
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                >
                  {Object.entries(EVENT_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Notes commerciales internes..."
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  await updateEventRequestStatusAndDetails({
                    id: selectedReq.id,
                    current: selectedReq,
                    nextStatus: reqStatus,
                    internalNotes: reqNotes,
                    assignedToUid: currentStaff.uid,
                    assignedToName: currentStaff.displayName,
                    noteForHistory: reqNotes,
                    actor: currentStaff,
                  });
                  showToast('Devis mis à jour.', 'success');
                  setSelectedReq(null);
                  await onRefresh();
                }}
                className="w-full sm:w-auto min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
              >
                Enregistrer le statut
              </button>
            </div>
          )}
        </section>
      )}

      {canEditContent && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-black/10 p-4">
            <h2 className="text-base font-bold text-[#1E1B18]">
              Espaces événementiels ({eventSpaces.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingSpace({
                  title: '',
                  slug: '',
                  description: '',
                  capacityTheater: 0,
                  capacityBanquet: 0,
                  surfaceSqm: 0,
                  conditions: '',
                  imageUrl: '',
                  published: false,
                  isDemo: false,
                  sortOrder: eventSpaces.length + 1,
                });
                setEquipmentText('');
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajouter une salle
            </button>
          </div>

          {editingSpace && (
            <form onSubmit={handleSaveSpace} className="bg-white border border-[#870B0B]/30 p-4 sm:p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Nom de la salle"
                  value={editingSpace.title || ''}
                  onChange={(e) =>
                    setEditingSpace({
                      ...editingSpace,
                      title: e.target.value,
                      slug: editingSpace.id ? editingSpace.slug : toSlug(e.target.value),
                    })
                  }
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="slug-salle"
                  value={editingSpace.slug || ''}
                  onChange={(e) => setEditingSpace({ ...editingSpace, slug: toSlug(e.target.value) })}
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] font-mono text-base sm:text-xs"
                />
                <input
                  type="number"
                  placeholder="Surface m² (0 = à confirmer)"
                  value={editingSpace.surfaceSqm ?? 0}
                  onChange={(e) => setEditingSpace({ ...editingSpace, surfaceSqm: Number(e.target.value) })}
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                <input
                  type="number"
                  placeholder="Capacité théâtre (0 = à confirmer)"
                  value={editingSpace.capacityTheater ?? 0}
                  onChange={(e) => setEditingSpace({ ...editingSpace, capacityTheater: Number(e.target.value) })}
                  className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="URL photo de la salle"
                value={editingSpace.imageUrl || ''}
                onChange={(e) => setEditingSpace({ ...editingSpace, imageUrl: e.target.value })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
              <input
                type="text"
                placeholder="Équipements (séparés par des virgules)"
                value={equipmentText}
                onChange={(e) => setEquipmentText(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={editingSpace.description || ''}
                onChange={(e) => setEditingSpace({ ...editingSpace, description: e.target.value })}
                className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
              <div className="flex flex-wrap gap-4 sm:gap-6">
                <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingSpace.published)}
                    onChange={(e) => setEditingSpace({ ...editingSpace, published: e.target.checked })}
                    className="w-4 h-4 accent-[#870B0B]"
                  />
                  Publier cette salle
                </label>
                <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingSpace.isDemo)}
                    onChange={(e) => setEditingSpace({ ...editingSpace, isDemo: e.target.checked })}
                    className="w-4 h-4 accent-[#DE9433]"
                  />
                  Contenu de démonstration (isDemo)
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">
                  Enregistrer
                </button>
                <button type="button" onClick={() => setEditingSpace(null)} className="min-h-[42px] px-4 py-2 border border-black/20 text-xs cursor-pointer">
                  Annuler
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-black/10 divide-y divide-black/10">
            {eventSpaces.map((sp) => (
              <div key={sp.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <DemoRowBadge isDemo={sp.isDemo} />
                    <p className="font-bold text-sm">{sp.title}</p>
                  </div>
                  <p className="text-xs text-[#5C554E]">{sp.published ? 'Publiée' : 'Masquée'}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSpace(sp);
                      setEquipmentText((sp.equipment || []).join(', '));
                    }}
                    className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer"
                    aria-label="Modifier"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDeleteContent && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('eventSpaces', sp.id, sp.title, currentStaff);
                        await onRefresh();
                      }}
                      className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 text-[#870B0B] cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* OFFRES & JOURNAL / ACTUALITÉS                                              */
/* -------------------------------------------------------------------------- */
export function AdminOffersTab({
  offers,
  currentStaff,
  onRefresh,
}: {
  offers: OfferItem[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEdit = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDelete = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);
  const [editing, setEditing] = useState<Partial<OfferItem> | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !canEdit) return;
    const slug = (editing.slug || toSlug(editing.title || '')).trim();
    if (!slug || !editing.title) return;
    await saveOfferItem(
      editing.id || null,
      {
        slug,
        kind: editing.kind === 'news' ? 'news' : 'offer',
        category: (editing.category || '').trim(),
        title: editing.title.trim(),
        summary: (editing.summary || '').trim(),
        body: (editing.body || '').trim(),
        conditions: (editing.conditions || '').trim(),
        validFrom: editing.validFrom || '',
        validUntil: editing.validUntil || '',
        publishedAt: editing.publishedAt || '',
        imageUrl: (editing.imageUrl || '').trim(),
        published: Boolean(editing.published),
        isDemo: Boolean(editing.isDemo),
        sortOrder: Number(editing.sortOrder || 0),
      },
      currentStaff
    );
    showToast('Élément enregistré.', 'success');
    setEditing(null);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-black/10 p-4">
        <h2 className="text-base font-bold">Offres & articles du Journal ({offers.length})</h2>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setEditing({
                  kind: 'offer',
                  title: '',
                  slug: '',
                  summary: '',
                  conditions: '',
                  imageUrl: '',
                  published: false,
                  isDemo: false,
                  sortOrder: offers.length + 1,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouvelle offre
            </button>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  kind: 'news',
                  category: 'Vie de l’hôtel',
                  title: '',
                  slug: '',
                  summary: '',
                  body: '',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  imageUrl: '',
                  published: false,
                  isDemo: false,
                  sortOrder: offers.length + 1,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 border border-[#870B0B] text-[#870B0B] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nouvel article Journal
            </button>
          </div>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#870B0B]/30 p-4 sm:p-5 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#5C554E] mb-1">Type de contenu</label>
              <select
                value={editing.kind === 'news' ? 'news' : 'offer'}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value as 'offer' | 'news' })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              >
                <option value="offer">Offre / forfait daté</option>
                <option value="news">Article Journal & actualités</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#5C554E] mb-1">Titre *</label>
              <input
                type="text"
                required
                value={editing.title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : toSlug(e.target.value),
                  })
                }
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5C554E] mb-1">Slug *</label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: toSlug(e.target.value) })}
                className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] font-mono text-base sm:text-xs"
              />
            </div>
          </div>

          {editing.kind === 'news' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5C554E] mb-1">Rubrique Journal</label>
                <input
                  type="text"
                  placeholder="Ex. Vie de l’hôtel, Guide pratique..."
                  value={editing.category || ''}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5C554E] mb-1">Date de publication</label>
                <input
                  type="date"
                  value={editing.publishedAt || ''}
                  onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5C554E] mb-1">Valable du</label>
                <input type="date" value={editing.validFrom || ''} onChange={(e) => setEditing({ ...editing, validFrom: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
              </div>
              <div>
                <label className="block text-xs text-[#5C554E] mb-1">Fin de validité automatique</label>
                <input type="date" value={editing.validUntil || ''} onChange={(e) => setEditing({ ...editing, validUntil: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-[#5C554E] mb-1">URL visuel (https://... ou /assets/...)</label>
            <input
              type="text"
              value={editing.imageUrl || ''}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>

          <textarea
            rows={2}
            required
            placeholder="Résumé court"
            value={editing.summary || ''}
            onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
          />

          {editing.kind === 'news' ? (
            <textarea
              rows={4}
              placeholder="Corps complet de l’article..."
              value={editing.body || ''}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          ) : (
            <input
              type="text"
              placeholder="Conditions d’application de l’offre"
              value={editing.conditions || ''}
              onChange={(e) => setEditing({ ...editing, conditions: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          )}

          <div className="flex flex-wrap gap-4 sm:gap-6">
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.published)} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              Publier
            </label>
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
              <input type="checkbox" checked={Boolean(editing.isDemo)} onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })} className="w-4 h-4 accent-[#DE9433]" />
              Contenu de démonstration (isDemo)
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">Enregistrer</button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-[42px] px-4 py-2 border border-black/20 text-xs cursor-pointer">Annuler</button>
          </div>
        </form>
      )}

      <div className="bg-white border border-black/10 divide-y divide-black/10">
        {offers.length === 0 ? (
          <p className="p-6 text-sm text-[#5C554E]">Aucune offre ou article enregistré en base Firestore.</p>
        ) : (
          offers.map((o) => (
            <div key={o.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs mb-0.5">
                  <DemoRowBadge isDemo={o.isDemo} />
                  <span className="font-bold uppercase text-[#DE9433]">
                    {o.kind === 'news' ? `Journal · ${o.category || 'Actualité'}` : 'Offre'}
                  </span>
                </div>
                <p className="font-bold text-sm">{o.title}</p>
                <p className="text-xs text-[#5C554E]">
                  {o.published ? 'Publiée' : 'Masquée'}
                  {o.kind === 'news' && o.publishedAt ? ` · ${o.publishedAt}` : ''}
                  {o.kind !== 'news' && o.validUntil ? ` · Fin : ${o.validUntil}` : ''}
                </p>
              </div>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => setEditing(o)} className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer" aria-label="Modifier">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('offers', o.id, o.title, currentStaff);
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
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* GALERIE                                                                    */
/* -------------------------------------------------------------------------- */
export function AdminGalleryTab({
  gallery,
  currentStaff,
  onRefresh,
}: {
  gallery: GalleryItem[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canEdit = ROLE_PERMISSIONS.canEditContent(currentStaff.role);
  const canDelete = ROLE_PERMISSIONS.canDeleteContent(currentStaff.role);
  const [editing, setEditing] = useState<Partial<GalleryItem> | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !canEdit) return;
    if (!editing.title || !editing.altText || !editing.mediaUrl) {
      showToast('Titre, texte alternatif (alt) et URL du média requis.', 'error');
      return;
    }
    await saveGalleryItem(
      editing.id || null,
      {
        category: (editing.category || 'facade') as GalleryCategory,
        title: editing.title.trim(),
        altText: editing.altText.trim(),
        caption: (editing.caption || '').trim(),
        mediaType: editing.mediaType === 'video' ? 'video' : 'image',
        mediaUrl: editing.mediaUrl.trim(),
        published: Boolean(editing.published),
        isDemo: Boolean(editing.isDemo),
        sortOrder: Number(editing.sortOrder || 0),
      },
      currentStaff
    );
    showToast('Média enregistré.', 'success');
    setEditing(null);
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-black/10 p-4">
        <div>
          <h2 className="text-base font-bold">Médiathèque & galerie ({gallery.length})</h2>
          <p className="text-xs text-[#5C554E]">
            Ajoutez exclusivement des photographies ou vidéos réelles de Xaviera Hôtel avec texte alternatif.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                category: 'facade',
                title: '',
                altText: '',
                caption: '',
                mediaType: 'image',
                mediaUrl: '',
                published: false,
                isDemo: false,
                sortOrder: gallery.length + 1,
              })
            }
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un média
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#870B0B]/30 p-4 sm:p-5 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={editing.category || 'facade'}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as GalleryCategory })}
              className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            >
              {Object.entries(GALLERY_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={editing.mediaType || 'image'}
              onChange={(e) => setEditing({ ...editing, mediaType: e.target.value as 'image' | 'video' })}
              className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            >
              <option value="image">Image (WebP / AVIF / JPG / PNG)</option>
              <option value="video">Vidéo (MP4)</option>
            </select>
            <input
              type="text"
              required
              placeholder="Titre"
              value={editing.title || ''}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
            <input
              type="text"
              required
              placeholder="Texte alternatif (accessibilité SEO)"
              value={editing.altText || ''}
              onChange={(e) => setEditing({ ...editing, altText: e.target.value })}
              className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder="URL du fichier média hébergé (https://... ou /assets/...)"
            value={editing.mediaUrl || ''}
            onChange={(e) => setEditing({ ...editing, mediaUrl: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
          />
          <input
            type="text"
            placeholder="Légende optionnelle"
            value={editing.caption || ''}
            onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
            className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
          />
          <div className="flex flex-wrap gap-4 sm:gap-6">
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.published)}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="w-4 h-4 accent-[#870B0B]"
              />
              Publier dans la galerie
            </label>
            <label className="inline-flex items-center gap-2 min-h-[36px] font-semibold text-[#8A540D] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isDemo)}
                onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
                className="w-4 h-4 accent-[#DE9433]"
              />
              Contenu de démonstration (isDemo)
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">
              Enregistrer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-[42px] px-4 py-2 border border-black/20 text-xs cursor-pointer">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-black/10 divide-y divide-black/10">
        {gallery.length === 0 ? (
          <p className="p-6 text-sm text-[#5C554E]">Aucun média enregistré en base Firestore.</p>
        ) : (
          gallery.map((g) => (
            <div key={g.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] mb-0.5">
                  <DemoRowBadge isDemo={g.isDemo} />
                  <span>{GALLERY_CATEGORY_LABELS[g.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{g.mediaType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{g.published ? 'Publié' : 'Masqué'}</span>
                </div>
                <p className="font-bold text-sm">{g.title}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(g)}
                    className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer"
                    title="Modifier"
                    aria-label="Modifier"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await saveGalleryItem(g.id, { ...g, published: !g.published }, currentStaff);
                      await onRefresh();
                    }}
                    className="min-w-[42px] min-h-[42px] inline-flex items-center justify-center p-2 border border-black/15 cursor-pointer"
                    title={g.published ? 'Masquer' : 'Publier'}
                    aria-label={g.published ? 'Masquer' : 'Publier'}
                  >
                    {g.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteAdminDoc('galleryItems', g.id, g.title, currentStaff);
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
          ))
        )}
      </div>
    </div>
  );
}
