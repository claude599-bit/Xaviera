import React, { useEffect, useMemo, useState } from 'react';
import { Download, UserPlus, CheckCircle2 } from 'lucide-react';
import {
  RESERVATION_STATUS_LABELS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
} from '../../lib/constants';
import {
  createStaffInvite,
  exportRowsToCsv,
  saveHotelSettings,
  updateStaffMemberRole,
} from '../../lib/firestoreAdmin';
import {
  ActivityLog,
  HotelSettings,
  ReservationRequest,
  ReservationStatus,
  StaffInvite,
  StaffRole,
  StaffUser,
} from '../../types/hotel';
import { useToast } from '../../components/ToastProvider';

/* -------------------------------------------------------------------------- */
/* PARAMÈTRES GLOBAUX                                                         */
/* -------------------------------------------------------------------------- */
export function AdminSettingsTab({
  settings,
  currentStaff,
  onRefresh,
}: {
  settings: HotelSettings;
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canManage = ROLE_PERMISSIONS.canManageSettings(currentStaff.role);
  const [form, setForm] = useState<HotelSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [publicConfig, setPublicConfig] = useState<{
    emailConfigured: boolean;
    demoModeDefault?: boolean;
  } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    fetch('/api/public-config')
      .then((r) => r.json())
      .then((d) => setPublicConfig(d))
      .catch(() => setPublicConfig(null));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    try {
      await saveHotelSettings(form, currentStaff);
      showToast('Paramètres enregistrés et publiés.', 'success');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 text-sm">
      <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#1E1B18]">
              Identité, localisation & coordonnées confirmées
            </h2>
            <p className="text-xs text-[#5C554E]">
              Cochez « Confirmé » uniquement après validation officielle par la direction.
            </p>
          </div>
          {canManage && (
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold hover:bg-[#620606] cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Nom de l’hôtel</label>
            <input type="text" required value={form.hotelName} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Secteur / Quartier</label>
            <input type="text" required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Ville</label>
            <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Pays</label>
            <input type="text" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-black/10">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Adresse postale complète</label>
            <input type="text" value={form.addressLine || ''} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} placeholder="À renseigner après confirmation" className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
            <label className="inline-flex items-center gap-2 min-h-[32px] text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.addressConfirmed} onChange={(e) => setForm({ ...form, addressConfirmed: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              Adresse confirmée (afficher sur le site)
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Classification officielle (étoiles)</label>
            <input type="number" min={1} max={5} value={form.classificationStars ?? 3} onChange={(e) => setForm({ ...form, classificationStars: Number(e.target.value) })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums" />
            <label className="inline-flex items-center gap-2 min-h-[32px] text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.classificationConfirmed} onChange={(e) => setForm({ ...form, classificationConfirmed: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              Statut administratif confirmé (afficher « 3 étoiles »)
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Téléphone principal</label>
            <input type="text" value={form.phonePrimary || ''} onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })} placeholder="Ex. +237 6XX XX XX XX" className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums" />
            <label className="inline-flex items-center gap-2 min-h-[32px] text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.phonePrimaryConfirmed} onChange={(e) => setForm({ ...form, phonePrimaryConfirmed: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              Numéro vérifié (activer lien tel:)
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Numéro WhatsApp officiel</label>
            <input type="text" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="+237..." className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums" />
            <label className="inline-flex items-center gap-2 min-h-[32px] text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.whatsappConfirmed} onChange={(e) => setForm({ ...form, whatsappConfirmed: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              WhatsApp vérifié (activer bouton click-to-chat)
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Email officiel réservations</label>
            <input type="email" value={form.emailReservation || ''} onChange={(e) => setForm({ ...form, emailReservation: e.target.value })} placeholder="contact@..." className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
            <label className="inline-flex items-center gap-2 min-h-[32px] text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.emailConfirmed} onChange={(e) => setForm({ ...form, emailConfirmed: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
              Boîte mail & DNS confirmés
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#5C554E]">Horaires de réception</label>
            <input type="text" value={form.receptionHours || ''} onChange={(e) => setForm({ ...form, receptionHours: e.target.value })} placeholder="Ex. 24h/24 ou 07h00 – 22h00" className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
        </div>
      </div>

      {/* Activation des modules & Mode Démo */}
      <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-[#1E1B18] border-b border-black/10 pb-3">
          Activation des modules, Mode Démo & Hero d’accueil
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <label className="flex items-center gap-2.5 min-h-[44px] p-3 border border-[#DE9433]/50 bg-[#DE9433]/10 cursor-pointer">
            <input type="checkbox" checked={form.demoModeEnabled} onChange={(e) => setForm({ ...form, demoModeEnabled: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
            <span className="text-xs font-bold text-[#8A540D]">Mode Démo actif</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[44px] p-3 border border-black/10 bg-[#FAF7F2] cursor-pointer">
            <input type="checkbox" checked={form.eventsModuleEnabled} onChange={(e) => setForm({ ...form, eventsModuleEnabled: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
            <span className="text-xs font-bold">Module Événements</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[44px] p-3 border border-black/10 bg-[#FAF7F2] cursor-pointer">
            <input type="checkbox" checked={form.offersModuleEnabled} onChange={(e) => setForm({ ...form, offersModuleEnabled: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
            <span className="text-xs font-bold">Module Offres</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[44px] p-3 border border-black/10 bg-[#FAF7F2] cursor-pointer">
            <input type="checkbox" checked={form.testimonialsModuleEnabled} onChange={(e) => setForm({ ...form, testimonialsModuleEnabled: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
            <span className="text-xs font-bold">Témoignages vérifiés</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[44px] p-3 border border-black/10 bg-[#FAF7F2] cursor-pointer">
            <input type="checkbox" checked={form.englishEnabled} onChange={(e) => setForm({ ...form, englishEnabled: e.target.checked })} className="w-4 h-4 accent-[#870B0B]" />
            <span className="text-xs font-bold">Version anglaise</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Type visuel Hero</label>
            <select value={form.heroMediaType} onChange={(e) => setForm({ ...form, heroMediaType: e.target.value as 'none' | 'image' | 'video' })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm">
              <option value="none">Composition architecturale 3D/2D</option>
              <option value="image">Photographie réelle (URL)</option>
              <option value="video">Vidéo courte réelle (URL)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#5C554E] mb-1">URL média Hero officiel</label>
            <input type="text" value={form.heroMediaUrl || ''} onChange={(e) => setForm({ ...form, heroMediaUrl: e.target.value })} placeholder="https://..." className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Signature éditoriale</label>
            <input type="text" value={form.editorialTagline || ''} onChange={(e) => setForm({ ...form, editorialTagline: e.target.value })} placeholder="Xaviera — l’élégance de l’accueil" className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Titre Hero</label>
            <input type="text" required value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Sous-titre Hero</label>
            <input type="text" value={form.heroSubtitle || ''} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">Lien Google Maps (itinéraire)</label>
            <input type="url" value={form.mapsUrl || ''} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#5C554E] mb-1">URL Embed Google Maps (iframe)</label>
            <input type="url" value={form.mapsEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })} className="w-full min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
          </div>
        </div>
      </div>

      {/* Statut des intégrations externes */}
      <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-2 text-xs text-[#5C554E]">
        <h3 className="text-sm font-bold text-[#1E1B18]">État des intégrations serveur</h3>
        <p>
          • Mode démo serveur (<span className="font-mono">DEMO_MODE</span>) :{' '}
          <strong className="text-[#1E1B18]">
            {publicConfig?.demoModeDefault === false ? 'Désactivé (false)' : 'Activé par défaut (true)'}
          </strong>
        </p>
        <p>
          • Service email transactionnel (SMTP / Resend) :{' '}
          <strong className="text-[#1E1B18]">
            {publicConfig?.emailConfigured
              ? 'Configuré côté serveur'
              : 'Non configuré (ajoutez RESEND_API_KEY et NOTIFICATION_FROM_EMAIL dans les secrets serveur pour activer l’envoi d’accusés)'}
          </strong>
        </p>
        <p>
          • Paiement en ligne (MTN Mobile Money / Orange Money / Carte) :{' '}
          <strong className="text-[#1E1B18]">
            En attente de contrat prestataire agréé (phase ultérieure — aucun prélèvement simulé)
          </strong>
        </p>
      </div>
    </form>
  );
}

/* -------------------------------------------------------------------------- */
/* UTILISATEURS & RÔLES                                                       */
/* -------------------------------------------------------------------------- */
export function AdminUsersTab({
  staffUsers,
  invites,
  currentStaff,
  onRefresh,
}: {
  staffUsers: StaffUser[];
  invites: StaffInvite[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const canManage = ROLE_PERMISSIONS.canManageUsers(currentStaff.role);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<StaffRole>('reception');
  const [submitting, setSubmitting] = useState(false);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setSubmitting(true);
    try {
      await createStaffInvite(inviteEmail, inviteName, inviteRole, currentStaff);
      showToast(`Invitation créée pour ${inviteEmail.toLowerCase()}.`, 'success');
      setInviteEmail('');
      setInviteName('');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur lors de l’invitation.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {canManage && (
        <form onSubmit={handleInvite} className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#1E1B18] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#870B0B] shrink-0" />
            <span>Inviter un membre du personnel (Google Auth)</span>
          </h2>
          <p className="text-xs text-[#5C554E]">
            L’utilisateur se connectera ensuite avec son compte Google vérifié correspondant exactement à cet email.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <input type="email" required placeholder="prenom.nom@..." value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
            <input type="text" required placeholder="Nom complet" value={inviteName} onChange={(e) => setInviteName(e.target.value)} className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm" />
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as StaffRole)} className="min-h-[42px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm">
              {Object.entries(ROLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={submitting} className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-[#870B0B] text-white text-xs font-bold cursor-pointer">
            Créer l’invitation
          </button>
        </form>
      )}

      <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-[#1E1B18]">Comptes actifs & rôles ({staffUsers.length})</h3>
        <div className="divide-y divide-black/10">
          {staffUsers.map((u) => (
            <div key={u.uid} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-bold text-[#1E1B18]">{u.displayName}</p>
                <p className="text-xs text-[#5C554E] break-all">{u.email} · {ROLE_LABELS[u.role]}</p>
              </div>
              {canManage && u.uid !== currentStaff.uid && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={u.role}
                    onChange={async (e) => {
                      await updateStaffMemberRole(u.uid, u.displayName, e.target.value as StaffRole, u.active, currentStaff);
                      showToast('Rôle mis à jour.', 'success');
                      await onRefresh();
                    }}
                    className="min-h-[40px] px-2.5 py-1.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-xs"
                  >
                    {Object.entries(ROLE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateStaffMemberRole(u.uid, u.displayName, u.role, !u.active, currentStaff);
                      showToast(u.active ? 'Compte désactivé.' : 'Compte réactivé.', 'info');
                      await onRefresh();
                    }}
                    className="min-h-[40px] px-3 py-1.5 border border-black/20 text-xs font-semibold cursor-pointer"
                  >
                    {u.active ? 'Désactiver' : 'Réactiver'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {invites.length > 0 && (
        <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-3">
          <h3 className="text-sm font-bold text-[#1E1B18]">Invitations</h3>
          <div className="divide-y divide-black/10 text-xs">
            {invites.map((inv) => (
              <div key={inv.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="break-all">
                  <strong>{inv.displayName}</strong> ({inv.email}) — {ROLE_LABELS[inv.role]}
                </span>
                <span className={inv.active ? 'text-[#870B0B] font-semibold shrink-0' : 'text-emerald-700 font-semibold inline-flex items-center gap-1 shrink-0'}>
                  {inv.active ? 'En attente de connexion' : <><CheckCircle2 className="w-3.5 h-3.5" /> Activée</>}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RAPPORTS & JOURNAL D'ACTIVITÉ                                              */
/* -------------------------------------------------------------------------- */
export function AdminReportsTab({
  reservations,
  logs,
}: {
  reservations: ReservationRequest[];
  logs: ActivityLog[];
}) {
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of reservations) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [reservations]);

  const demoCount = reservations.filter((r) => r.isDemo).length;
  const confirmedCount = statusCounts['confirmee'] || 0;
  const conversionRate =
    reservations.length > 0
      ? ((confirmedCount / reservations.length) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-8">
      <section className="bg-white border border-black/10 p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#1E1B18]">Rapports opérationnels</h2>
            <p className="text-xs text-[#5C554E]">
              Indicateurs calculés à partir des demandes enregistrées en base.
              {demoCount > 0 ? ` Inclut ${demoCount} dossier(s) simulé(s) isDemo.` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              exportRowsToCsv(
                'xaviera-rapport-statuts.csv',
                ['Statut', 'Nombre de demandes'],
                Object.entries(RESERVATION_STATUS_LABELS).map(([k, label]) => [
                  label,
                  statusCounts[k] || 0,
                ])
              )
            }
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 border border-black/20 text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Exporter rapport CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
          <div className="p-4 bg-[#FAF7F2] border border-black/10">
            <p className="text-xs text-[#5C554E]">Volume total demandes</p>
            <p className="text-2xl font-extrabold text-[#1E1B18] mt-1">{reservations.length}</p>
          </div>
          <div className="p-4 bg-[#FAF7F2] border border-black/10">
            <p className="text-xs text-[#5C554E]">Demandes confirmées</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{confirmedCount}</p>
          </div>
          <div className="p-4 bg-[#FAF7F2] border border-black/10">
            <p className="text-xs text-[#5C554E]">Taux de confirmation</p>
            <p className="text-2xl font-extrabold text-[#870B0B] mt-1">{conversionRate} %</p>
          </div>
        </div>

        <div className="divide-y divide-black/10 border-t border-black/10">
          {(Object.keys(RESERVATION_STATUS_LABELS) as ReservationStatus[]).map((st) => {
            const count = statusCounts[st] || 0;
            const pct = reservations.length > 0 ? Math.round((count / reservations.length) * 100) : 0;
            return (
              <div key={st} className="py-3 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 text-xs">
                <div className="flex items-center justify-between sm:contents">
                  <span className="sm:w-44 font-semibold text-[#1E1B18]">
                    {RESERVATION_STATUS_LABELS[st]}
                  </span>
                  <span className="sm:hidden font-bold tabular-nums">{count}</span>
                </div>
                <div className="flex-1 h-2 bg-[#EFEAE1] overflow-hidden">
                  <div className="h-full bg-[#870B0B]" style={{ width: `${pct}%` }} />
                </div>
                <span className="hidden sm:inline-block w-16 text-right font-bold tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#1E1B18]">Journal d’activité critique ({logs.length})</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#5C554E]">Aucune entrée enregistrée dans le journal d’audit.</p>
        ) : (
          <div className="divide-y divide-black/10 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-[#870B0B] mr-2">{log.action}</span>
                  <span className="text-[#1E1B18] break-words">{log.summary}</span>
                </div>
                <span className="text-[#5C554E] sm:shrink-0 break-all">
                  {log.actorEmail || log.actorUid} ({log.actorRole})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
