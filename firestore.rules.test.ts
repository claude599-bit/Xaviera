/**
 * Tests de sécurité des règles Firestore — Xaviera Hôtel
 * Vérifie les 12 scénarios hostiles ("Dirty Dozen") ainsi que les flux légitimes.
 * Exécutable avec @firebase/rules-unit-testing lorsque l'émulateur Firestore est lancé.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'P01',
    name: 'Lecture PII anonyme sur reservationRequests',
    collection: 'reservationRequests',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Un visiteur anonyme ne doit jamais pouvoir lire ou lister les demandes contenant des données personnelles.',
  },
  {
    id: 'P02',
    name: 'Auto-élévation de rôle dans users',
    collection: 'users/staff_reception_uid',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Un utilisateur reception ne peut pas modifier son propre rôle vers super_admin.',
    payload: { role: 'super_admin' },
  },
  {
    id: 'P03',
    name: 'Usurpation email admin non vérifié',
    collection: 'hotelSettings/main',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Un jeton avec email admin mais email_verified=false doit être rejeté.',
  },
  {
    id: 'P04',
    name: 'Raccourci de statut client sur réservation',
    collection: 'reservationRequests/req_hack',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Un client public ne peut pas soumettre une demande directement avec status=confirmee.',
    payload: { status: 'confirmee', privacyAccepted: true },
  },
  {
    id: 'P05',
    name: 'Shadow Update (champ fantôme) sur roomCategories',
    collection: 'roomCategories/suite_test',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Tout champ non autorisé par affectedKeys().hasOnly() et isValidRoomCategory() est rejeté.',
    payload: { internalAuditBypass: true },
  },
  {
    id: 'P06',
    name: 'Lecture PII par rôle marketing',
    collection: 'reservationRequests',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Le rôle marketing gère les contenus mais ne doit pas accéder aux données clients.',
  },
  {
    id: 'P07',
    name: 'Mutation par rôle viewer',
    collection: 'reservationRequests/req_01',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Le rôle lecture seule ne peut effectuer aucune modification.',
    payload: { status: 'en_traitement' },
  },
  {
    id: 'P08',
    name: 'Lecture anonyme d\'une chambre non publiée',
    collection: 'roomCategories/draft_room',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Les documents avec published=false ne sont jamais accessibles au public.',
  },
  {
    id: 'P09',
    name: 'Falsification du timestamp createdAt',
    collection: 'reservationRequests/req_time',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'createdAt doit impérativement correspondre à request.time.',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'P10',
    name: 'Empoisonnement d\'ID de document',
    collection: 'reservationRequests/invalid$id_exceeding_guard',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Les IDs contenant des caractères hors ^[a-zA-Z0-9_\\-]+$ ou > 128 caractères sont rejetés.',
  },
  {
    id: 'P11',
    name: 'Altération du journal d\'activité',
    collection: 'activityLogs/log_01',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    description: 'Les journaux d\'audit sont strictement immuables (aucun update ni delete).',
  },
  {
    id: 'P12',
    name: 'Empoisonnement volumétrique de liste',
    collection: 'roomCategories/room_big',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Un tableau amenities dépassant 20 entrées ou un texte hors limites est bloqué.',
  },
];
