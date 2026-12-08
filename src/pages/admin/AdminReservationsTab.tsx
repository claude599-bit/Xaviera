import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Search, Clock, FileText } from 'lucide-react';
import {
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_STYLES,
  ROLE_PERMISSIONS,
} from '../../lib/constants';
import {
  exportRowsToCsv,
  fetchReservationHistory,
  updateReservationStatusAndDetails,
} from '../../lib/firestoreAdmin';
import {
  ReservationRequest,
  ReservationStatus,
  StaffUser,
  StatusHistoryEntry,
} from '../../types/hotel';
import { useToast } from '../../components/ToastProvider';

interface AdminReservationsTabProps {
  reservations: ReservationRequest[];
  staffUsers: StaffUser[];
  currentStaff: StaffUser;
  onRefresh: () => Promise<void>;
}

const ALL_STATUSES: ReservationStatus[] = [
  'nouvelle',
  'en_traitement',
  'infos_requises',
  'option_proposee',
  'confirmee',
  'refusee',
  'annulee',
  'terminee',
];

export function AdminReservationsTab({
  reservations,
  staffUsers,
  currentStaff,
  onRefresh,
}: AdminReservationsTabProps) {
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<StatusHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [nextStatus, setNextStatus] = useState<ReservationStatus>('nouvelle');
  const [assignedToUid, setAssignedToUid] = useState('');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [responseSummary, setResponseSummary] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [historyNote, setHistoryNote] = useState('');
  const [saving, setSaving] = useState(false);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const canEdit = ROLE_PERMISSIONS.canManageReservations(currentStaff.role);

  function selectReservation(id: string) {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.referenceCode.toLowerCase().includes(q) ||
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q)
      );
    });
  }, [reservations, searchTerm, statusFilter]);

  const selected = useMemo(
    () => reservations.find((r) => r.id === selectedId) || null,
    [reservations, selectedId]
  );

  useEffect(() => {
    if (!selected) return;
    setNextStatus(selected.status);
    setAssignedToUid(selected.assignedToUid || currentStaff.uid);
    setQuotedPrice(selected.quotedPrice || '');
    setResponseSummary(selected.responseSummary || '');
    setInternalNotes(selected.internalNotes || '');
    setHistoryNote('');

    let active = true;
    setLoadingHistory(true);
    fetchReservationHistory('reservationRequests', selected.id)
      .then((items) => {
        if (active) setHistory(items);
      })
      .catch(() => {
        if (active) setHistory([]);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [selected, currentStaff.uid]);

  async function handleSave() {
    if (!selected || !canEdit) return;
    setSaving(true);
    try {
      const assignedUser = staffUsers.find((u) => u.uid === assignedToUid);
      await updateReservationStatusAndDetails({
        id: selected.id,
        current: selected,
        nextStatus,
        internalNotes,
        quotedPrice,
        responseSummary,
        assignedToUid,
        assignedToName: assignedUser?.displayName || currentStaff.displayName,
        noteForHistory: historyNote,
        actor: currentStaff,
      });
      showToast(`Dossier ${selected.referenceCode} mis à jour.`, 'success');
      await onRefresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erreur lors de la mise à jour.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      `xaviera-reservations-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Référence',
        'Statut',
        'Données démo',
        'Client',
        'Téléphone',
        'Email',
        'Arrivée',
        'Départ',
        'Adultes',
        'Enfants',
        'Chambres',
        'Catégorie',
        'Tarif validé',
        'Assigné à',
      ],
      filtered.map((r) => [
        r.referenceCode,
        RESERVATION_STATUS_LABELS[r.status],
        r.isDemo ? 'Oui' : 'Non',
        r.fullName,
        r.phone,
        r.email,
        r.checkIn,
        r.checkOut,
        r.adults,
        r.children,
        r.roomsCount,
        r.roomCategoryTitle || '',
        r.quotedPrice || '',
        r.assignedToName || '',
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-black/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-[#5C554E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher référence, nom, email..."
              className="w-full min-h-[44px] pl-9 pr-3 py-2 border border-black/15 bg-[#FAF7F2] text-base sm:text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReservationStatus | 'all')}
            className="min-h-[44px] px-3 py-2 border border-black/15 bg-[#FAF7F2] text-base sm:text-sm"
          >
            <option value="all">Tous les statuts ({reservations.length})</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {RESERVATION_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 border border-black/20 text-xs font-bold text-[#1E1B18] hover:border-[#870B0B] whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Exporter CSV ({filtered.length})
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-black/10 overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-8 sm:p-10 text-center text-sm text-[#5C554E]">
              Aucune demande de réservation ne correspond aux critères sélectionnés.
            </div>
          ) : (
            <>
              {/* Vue cartes tactile (< 768px) */}
              <div className="md:hidden divide-y divide-black/10">
                {filtered.map((req) => (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => selectReservation(req.id)}
                    className={`w-full text-left p-4 space-y-2 transition-colors cursor-pointer ${
                      selectedId === req.id ? 'bg-[#870B0B]/5' : 'hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#870B0B]">
                        {req.isDemo && (
                          <span className="px-1.5 py-0.5 text-[9px] font-sans font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                            DEMO
                          </span>
                        )}
                        <span>{req.referenceCode}</span>
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold border whitespace-nowrap ${
                          RESERVATION_STATUS_STYLES[req.status]
                        }`}
                      >
                        {RESERVATION_STATUS_LABELS[req.status]}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#1E1B18]">{req.fullName}</p>
                      <p className="text-xs text-[#5C554E] tabular-nums">{req.phone}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3D3732] tabular-nums">
                      <span>{req.checkIn} → {req.checkOut}</span>
                      <span className="text-[#5C554E]">
                        {req.roomsCount} ch. · {req.adults} ad.
                        {req.children > 0 ? ` + ${req.children} enf.` : ''}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Vue tableau (>= 768px) */}
              <table className="hidden md:table w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-black/10 bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#5C554E]">
                    <th className="py-3 px-4 font-bold">Référence</th>
                    <th className="py-3 px-4 font-bold">Client</th>
                    <th className="py-3 px-4 font-bold">Séjour</th>
                    <th className="py-3 px-4 font-bold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {filtered.map((req) => (
                    <tr
                      key={req.id}
                      onClick={() => selectReservation(req.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedId === req.id ? 'bg-[#870B0B]/5' : 'hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#870B0B] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {req.isDemo && (
                            <span className="px-1.5 py-0.5 text-[9px] font-sans font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                              DEMO
                            </span>
                          )}
                          <span>{req.referenceCode}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#1E1B18]">{req.fullName}</p>
                        <p className="text-xs text-[#5C554E] tabular-nums">{req.phone}</p>
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums text-[#3D3732] whitespace-nowrap">
                        <p>{req.checkIn} → {req.checkOut}</p>
                        <p className="text-[#5C554E]">
                          {req.roomsCount} ch. · {req.adults} ad.
                          {req.children > 0 ? ` + ${req.children} enf.` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-semibold border whitespace-nowrap ${
                            RESERVATION_STATUS_STYLES[req.status]
                          }`}
                        >
                          {RESERVATION_STATUS_LABELS[req.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        <div ref={detailPanelRef} className="xl:col-span-5 bg-white border border-black/10 p-4 sm:p-6 space-y-6 scroll-mt-4">
          {!selected ? (
            <div className="py-10 sm:py-12 text-center text-sm text-[#5C554E]">
              <FileText className="w-7 h-7 mx-auto mb-3 text-[#DE9433]" />
              Sélectionnez une demande dans la liste pour consulter ses détails, l’assigner ou modifier son statut.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {selected.isDemo && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase bg-[#DE9433]/20 text-[#8A540D] border border-[#DE9433]/40">
                        DEMO — Données simulées
                      </span>
                    )}
                    <p className="font-mono text-xs font-bold text-[#870B0B]">
                      {selected.referenceCode}
                    </p>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1E1B18] mt-1">
                    {selected.fullName}
                  </h3>
                  <p className="text-xs text-[#5C554E] mt-1 break-all">
                    {selected.email} · {selected.phone} · Préférence : {selected.preferredContact}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF7F2] p-4 border border-black/10 tabular-nums">
                <div>
                  <dt className="text-[#5C554E]">Dates</dt>
                  <dd className="font-bold text-[#1E1B18] mt-0.5">
                    {selected.checkIn} → {selected.checkOut}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C554E]">Occupation</dt>
                  <dd className="font-bold text-[#1E1B18] mt-0.5">
                    {selected.adults} ad. / {selected.children} enf. · {selected.roomsCount} ch.
                  </dd>
                </div>
                {selected.roomCategoryTitle && (
                  <div className="sm:col-span-2">
                    <dt className="text-[#5C554E]">Catégorie demandée</dt>
                    <dd className="font-bold text-[#1E1B18] mt-0.5">{selected.roomCategoryTitle}</dd>
                  </div>
                )}
                {selected.specialRequests && (
                  <div className="sm:col-span-2 pt-2 border-t border-black/10">
                    <dt className="text-[#5C554E]">Demandes particulières</dt>
                    <dd className="text-[#1E1B18] mt-0.5 leading-relaxed">
                      {selected.specialRequests}
                    </dd>
                  </div>
                )}
              </dl>

              {canEdit ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                        Statut du dossier
                      </label>
                      <select
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value as ReservationStatus)}
                        className="w-full min-h-[44px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {RESERVATION_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                        Assigné à
                      </label>
                      <select
                        value={assignedToUid}
                        onChange={(e) => setAssignedToUid(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                      >
                        {staffUsers.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                      Tarif proposé / validé (FCFA)
                    </label>
                    <input
                      type="text"
                      value={quotedPrice}
                      onChange={(e) => setQuotedPrice(e.target.value)}
                      placeholder="Ex. 45 000 FCFA / nuit"
                      className="w-full min-h-[44px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                      Synthèse de réponse client
                    </label>
                    <textarea
                      rows={2}
                      value={responseSummary}
                      onChange={(e) => setResponseSummary(e.target.value)}
                      placeholder="Conditions, échéance d'option ou instructions officielles transmises..."
                      className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                      Notes internes réception
                    </label>
                    <textarea
                      rows={2}
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      className="w-full px-3 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1">
                      Commentaire d’historique (optionnel)
                    </label>
                    <input
                      type="text"
                      value={historyNote}
                      onChange={(e) => setHistoryNote(e.target.value)}
                      placeholder="Motif du changement de statut..."
                      className="w-full min-h-[44px] px-3 py-2 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSave}
                    className="w-full min-h-[46px] py-2.5 px-4 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? 'Enregistrement...' : 'Enregistrer le traitement'}
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-[#FAF7F2] border border-black/10 text-xs text-[#5C554E]">
                  Mode lecture seule : vous pouvez consulter ce dossier sans le modifier.
                </div>
              )}

              <div className="pt-4 border-t border-black/10 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C554E] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#DE9433]" />
                  Historique des statuts
                </h4>
                {loadingHistory ? (
                  <p className="text-xs text-[#5C554E]">Chargement de l’historique...</p>
                ) : history.length === 0 ? (
                  <p className="text-xs text-[#5C554E]">Aucune transition enregistrée pour le moment.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {history.map((h) => (
                      <li key={h.id} className="p-2.5 bg-[#FAF7F2] border border-black/10">
                        <p className="font-semibold text-[#1E1B18]">
                          {h.fromStatus} → {h.toStatus}
                        </p>
                        {h.note && <p className="text-[#5C554E] mt-0.5">{h.note}</p>}
                        <p className="text-[11px] text-[#5C554E] mt-1">Par {h.changedByName}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
