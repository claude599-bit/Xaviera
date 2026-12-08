import { EventStatus, GalleryCategory, HotelSettings, ReservationStatus, ServiceCategory, StaffRole } from '../types/hotel';

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/Xaviera_Hotel_Logo_4K_Transparent_f3a25990.png';

export const BOOTSTRAP_ADMIN_EMAIL = 'i2msupdecocameroun@gmail.com';

export const DEMO_BANNER_TEXT =
  'VERSION DE DÉMONSTRATION — contenus, visuels et tarifs illustratifs à valider par Xaviera Hôtel';

export const DEMO_RATE_DISCLAIMER = 'Tarif de démonstration — non contractuel';
export const DEMO_ROOM_TAG = 'Démo — tarif et caractéristiques à valider';
export const DEMO_SERVICE_TAG = 'Contenu de démonstration à valider par l’hôtel';
export const DEMO_TESTIMONIAL_TAG = 'Témoignage fictif — aperçu de présentation';

export const DEFAULT_HOTEL_SETTINGS: HotelSettings = {
  hotelName: 'Xaviera Hôtel',
  district: 'Tropicana',
  city: 'Yaoundé',
  country: 'Cameroun',
  addressLine: '',
  addressConfirmed: false,
  classificationStars: 3,
  classificationConfirmed: false,
  phonePrimary: '+237 694 66 84 87',
  phonePrimaryConfirmed: false,
  phoneSecondary: '',
  whatsappNumber: '+237 694 66 84 87',
  whatsappConfirmed: false,
  emailReservation: '',
  emailConfirmed: false,
  receptionHours: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Xaviera+Hotel+Tropicana+Yaounde',
  mapsEmbedUrl: '',
  eventsModuleEnabled: true,
  offersModuleEnabled: true,
  testimonialsModuleEnabled: false,
  englishEnabled: false,
  demoModeEnabled: true,
  editorialTagline: 'Xaviera — l’élégance de l’accueil',
  maxRoomsPerRequest: 10,
  maxGuestsPerRequest: 20,
  socialInstagram: '',
  socialFacebook: '',
  socialLinkedin: '',
  analyticsMeasurementId: '',
  metaPixelId: '',
  heroMediaUrl: '',
  heroMediaType: 'none',
  heroTitle: 'L’art de recevoir à Tropicana, Yaoundé',
  heroSubtitle:
    'Une adresse contemporaine et chaleureuse pensée pour vos séjours professionnels, vos déplacements privés et vos réceptions à Yaoundé.',
  retentionDays: 365,
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  nouvelle: 'Nouvelle',
  en_traitement: 'En cours de traitement',
  infos_requises: 'Informations requises',
  option_proposee: 'Option proposée',
  confirmee: 'Confirmée',
  refusee: 'Refusée',
  annulee: 'Annulée',
  terminee: 'Terminée',
};

export const RESERVATION_STATUS_STYLES: Record<ReservationStatus, string> = {
  nouvelle: 'bg-[#870B0B]/10 text-[#870B0B] border-[#870B0B]/25',
  en_traitement: 'bg-[#DE9433]/15 text-[#8A540D] border-[#DE9433]/35',
  infos_requises: 'bg-amber-50 text-amber-800 border-amber-200',
  option_proposee: 'bg-sky-50 text-sky-800 border-sky-200',
  confirmee: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  refusee: 'bg-stone-100 text-stone-700 border-stone-300',
  annulee: 'bg-stone-100 text-stone-600 border-stone-200',
  terminee: 'bg-neutral-100 text-neutral-700 border-neutral-300',
};

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  nouvelle: 'Nouvelle',
  en_etude: 'En étude',
  devis_preparation: 'Devis en préparation',
  devis_envoye: 'Devis envoyé',
  acceptee: 'Acceptée',
  refusee: 'Refusée',
  cloturee: 'Clôturée',
};

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  restauration: 'Restauration',
  bar: 'Bar & Salon',
  piscine: 'Piscine & Détente',
  bien_etre: 'Bien-être',
  transfert: 'Transfert & Accueil',
  affaires: 'Espaces d’affaires',
  autre: 'Prestation hôtelière',
};

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  facade: 'Façade & architecture',
  accueil: 'Accueil & détails',
  chambres: 'Hébergement',
  restauration: 'Restauration & bar',
  espaces: 'Espaces & ambiance',
  evenements: 'Événements & réception',
};

export const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'Super Administrateur',
  manager: 'Direction / Manager',
  reception: 'Réception / Réservations',
  marketing: 'Marketing / Contenu',
  viewer: 'Lecture seule',
};

export const ROLE_PERMISSIONS = {
  canViewReservations: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager' || role === 'reception' || role === 'viewer',
  canManageReservations: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager' || role === 'reception',
  canEditContent: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager' || role === 'marketing',
  canDeleteContent: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager',
  canManageSettings: (role?: StaffRole) => role === 'super_admin',
  canManageUsers: (role?: StaffRole) => role === 'super_admin',
  canViewReports: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager' || role === 'viewer',
  canViewLogs: (role?: StaffRole) =>
    role === 'super_admin' || role === 'manager' || role === 'viewer',
};
