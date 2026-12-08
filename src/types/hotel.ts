export type StaffRole = 'super_admin' | 'manager' | 'reception' | 'marketing' | 'viewer';

export type ReservationStatus =
  | 'nouvelle'
  | 'en_traitement'
  | 'infos_requises'
  | 'option_proposee'
  | 'confirmee'
  | 'refusee'
  | 'annulee'
  | 'terminee';

export type EventStatus =
  | 'nouvelle'
  | 'en_etude'
  | 'devis_preparation'
  | 'devis_envoye'
  | 'acceptee'
  | 'refusee'
  | 'cloturee';

export type ServiceCategory =
  | 'restauration'
  | 'bar'
  | 'piscine'
  | 'bien_etre'
  | 'transfert'
  | 'affaires'
  | 'autre';

export type GalleryCategory =
  | 'facade'
  | 'accueil'
  | 'chambres'
  | 'restauration'
  | 'espaces'
  | 'evenements';

export type PreferredContact = 'email' | 'telephone' | 'whatsapp';

export interface HotelSettings {
  hotelName: string;
  district: string;
  city: string;
  country: string;
  addressLine?: string;
  addressConfirmed: boolean;
  classificationStars?: number;
  classificationConfirmed: boolean;
  phonePrimary?: string;
  phonePrimaryConfirmed: boolean;
  phoneSecondary?: string;
  whatsappNumber?: string;
  whatsappConfirmed: boolean;
  emailReservation?: string;
  emailConfirmed: boolean;
  receptionHours?: string;
  mapsUrl?: string;
  mapsEmbedUrl?: string;
  eventsModuleEnabled: boolean;
  offersModuleEnabled: boolean;
  testimonialsModuleEnabled: boolean;
  englishEnabled: boolean;
  demoModeEnabled: boolean;
  demoSeededAt?: string;
  editorialTagline?: string;
  maxRoomsPerRequest: number;
  maxGuestsPerRequest: number;
  socialInstagram?: string;
  socialFacebook?: string;
  socialLinkedin?: string;
  analyticsMeasurementId?: string;
  metaPixelId?: string;
  heroMediaUrl?: string;
  heroMediaType: 'none' | 'image' | 'video';
  heroTitle: string;
  heroSubtitle?: string;
  retentionDays: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  inviteId?: string;
  invitedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffInvite {
  id: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  claimedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdBy: string;
}

export interface RoomCategory {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  capacityAdults: number;
  capacityChildren: number;
  surfaceSqm?: number;
  bedType?: string;
  amenities: string[];
  conditions?: string;
  priceIndicative?: string;
  priceCurrency?: string;
  coverImageUrl?: string;
  galleryUrls?: string[];
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  category: ServiceCategory;
  title: string;
  shortDescription: string;
  description: string;
  iconName?: string;
  hours?: string;
  conditions?: string;
  priceInfo?: string;
  imageUrl?: string;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface EventSpace {
  id: string;
  slug: string;
  title: string;
  description: string;
  capacityTheater?: number;
  capacityBanquet?: number;
  capacityUShape?: number;
  surfaceSqm?: number;
  equipment?: string[];
  conditions?: string;
  imageUrl?: string;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface OfferItem {
  id: string;
  slug: string;
  kind?: 'offer' | 'news';
  category?: string;
  title: string;
  summary: string;
  body?: string;
  conditions?: string;
  validFrom?: string;
  validUntil?: string;
  publishedAt?: string;
  imageUrl?: string;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  title: string;
  altText: string;
  caption?: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface PageContent {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  isDemo?: boolean;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorContext?: string;
  quote: string;
  stayDate?: string;
  verifiedByManagement: boolean;
  published: boolean;
  sortOrder: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy: string;
}

export interface ReservationRequest {
  id: string;
  referenceCode: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  roomCategorySlug?: string;
  roomCategoryTitle?: string;
  fullName: string;
  phone: string;
  email: string;
  country?: string;
  preferredContact: PreferredContact;
  specialRequests?: string;
  privacyAccepted: boolean;
  source?: string;
  status: ReservationStatus;
  internalNotes?: string;
  assignedToUid?: string;
  assignedToName?: string;
  quotedPrice?: string;
  responseSummary?: string;
  firstRespondedAt?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface StatusHistoryEntry {
  id: string;
  fromStatus: string;
  toStatus: string;
  note?: string;
  changedByUid: string;
  changedByName: string;
  createdAt?: unknown;
}

export interface EventRequest {
  id: string;
  referenceCode: string;
  eventType: string;
  eventDate: string;
  timeSlot: string;
  attendeesCount: number;
  roomLayout?: string;
  cateringNeeds?: string;
  technicalNeeds?: string;
  indicativeBudget?: string;
  fullName: string;
  phone: string;
  email: string;
  attachmentNote?: string;
  privacyAccepted: boolean;
  status: EventStatus;
  internalNotes?: string;
  assignedToUid?: string;
  assignedToName?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface NotificationItem {
  id: string;
  type: 'reservation_created' | 'event_created';
  referenceCode: string;
  relatedCollection: 'reservationRequests' | 'eventRequests';
  relatedId: string;
  title: string;
  read: boolean;
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail?: string;
  actorRole: string;
  action: string;
  targetCollection?: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}
