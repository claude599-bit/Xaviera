import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_HOTEL_SETTINGS } from './constants';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  EventSpace,
  FaqItem,
  GalleryItem,
  HotelSettings,
  OfferItem,
  PageContent,
  RoomCategory,
  ServiceItem,
  TestimonialItem,
} from '../types/hotel';

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

export async function fetchPublicSettingsWithMeta(): Promise<{
  settings: HotelSettings;
  hasPersistedSettings: boolean;
}> {
  try {
    const snap = await getDoc(doc(db, 'hotelSettings', 'main'));
    if (!snap.exists()) {
      return { settings: DEFAULT_HOTEL_SETTINGS, hasPersistedSettings: false };
    }
    return {
      settings: { ...DEFAULT_HOTEL_SETTINGS, ...(snap.data() as Partial<HotelSettings>) },
      hasPersistedSettings: true,
    };
  } catch (error) {
    console.warn('Chargement des paramètres généraux impossible :', error);
    return { settings: DEFAULT_HOTEL_SETTINGS, hasPersistedSettings: false };
  }
}

export async function fetchPublicSettings(): Promise<HotelSettings> {
  const { settings } = await fetchPublicSettingsWithMeta();
  return settings;
}

export async function fetchPublishedRooms(): Promise<RoomCategory[]> {
  try {
    const q = query(collection(db, 'roomCategories'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoomCategory, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roomCategories');
  }
}

export async function fetchPublishedServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function fetchPublishedEventSpaces(): Promise<EventSpace[]> {
  try {
    const q = query(collection(db, 'eventSpaces'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventSpace, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'eventSpaces');
  }
}

export async function fetchPublishedOffers(): Promise<OfferItem[]> {
  try {
    const q = query(collection(db, 'offers'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    const today = new Date().toISOString().slice(0, 10);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OfferItem, 'id'>) }));
    return sortByOrder(
      items.filter((offer) => !offer.validUntil || offer.validUntil >= today)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'offers');
  }
}

export async function fetchPublishedGallery(): Promise<GalleryItem[]> {
  try {
    const q = query(collection(db, 'galleryItems'), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'galleryItems');
  }
}

export async function fetchPublishedPages(): Promise<Record<string, PageContent>> {
  try {
    const q = query(collection(db, 'pages'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    const map: Record<string, PageContent> = {};
    for (const d of snap.docs) {
      const item = { id: d.id, ...(d.data() as Omit<PageContent, 'id'>) };
      map[item.slug] = item;
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'pages');
  }
}

export async function fetchPublishedFaqs(): Promise<FaqItem[]> {
  try {
    const q = query(collection(db, 'faqs'), where('published', '==', true), limit(60));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
}

export async function fetchPublishedTestimonials(): Promise<TestimonialItem[]> {
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('published', '==', true),
      where('verifiedByManagement', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) })));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'testimonials');
  }
}

export function makeSafeFirestoreId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${randomPart}`;
}

export async function submitReservationRequestAtomically(payload: {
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
  preferredContact: 'email' | 'telephone' | 'whatsapp';
  specialRequests?: string;
  source?: string;
}): Promise<string> {
  const docId = makeSafeFirestoreId('res');
  const notifId = makeSafeFirestoreId('notif');
  const batch = writeBatch(db);

  const reqDocData: Record<string, unknown> = {
    referenceCode: payload.referenceCode,
    checkIn: payload.checkIn,
    checkOut: payload.checkOut,
    adults: payload.adults,
    children: payload.children,
    roomsCount: payload.roomsCount,
    fullName: payload.fullName,
    phone: payload.phone,
    email: payload.email,
    preferredContact: payload.preferredContact,
    privacyAccepted: true,
    status: 'nouvelle',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.roomCategorySlug) reqDocData.roomCategorySlug = payload.roomCategorySlug;
  if (payload.roomCategoryTitle) reqDocData.roomCategoryTitle = payload.roomCategoryTitle;
  if (payload.country) reqDocData.country = payload.country;
  if (payload.specialRequests) reqDocData.specialRequests = payload.specialRequests;
  if (payload.source) reqDocData.source = payload.source;

  batch.set(doc(db, 'reservationRequests', docId), reqDocData);
  batch.set(doc(db, 'notifications', notifId), {
    type: 'reservation_created',
    referenceCode: payload.referenceCode,
    relatedCollection: 'reservationRequests',
    relatedId: docId,
    title: `Nouvelle demande de réservation (${payload.referenceCode})`,
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reservationRequests/${docId}`);
  }
}

export async function submitEventRequestAtomically(payload: {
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
}): Promise<string> {
  const docId = makeSafeFirestoreId('evt');
  const notifId = makeSafeFirestoreId('notif');
  const batch = writeBatch(db);

  const evtDocData: Record<string, unknown> = {
    referenceCode: payload.referenceCode,
    eventType: payload.eventType,
    eventDate: payload.eventDate,
    timeSlot: payload.timeSlot,
    attendeesCount: payload.attendeesCount,
    fullName: payload.fullName,
    phone: payload.phone,
    email: payload.email,
    privacyAccepted: true,
    status: 'nouvelle',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (payload.roomLayout) evtDocData.roomLayout = payload.roomLayout;
  if (payload.cateringNeeds) evtDocData.cateringNeeds = payload.cateringNeeds;
  if (payload.technicalNeeds) evtDocData.technicalNeeds = payload.technicalNeeds;
  if (payload.indicativeBudget) evtDocData.indicativeBudget = payload.indicativeBudget;
  if (payload.attachmentNote) evtDocData.attachmentNote = payload.attachmentNote;

  batch.set(doc(db, 'eventRequests', docId), evtDocData);
  batch.set(doc(db, 'notifications', notifId), {
    type: 'event_created',
    referenceCode: payload.referenceCode,
    relatedCollection: 'eventRequests',
    relatedId: docId,
    title: `Nouvelle demande de devis événementiel (${payload.referenceCode})`,
    read: false,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `eventRequests/${docId}`);
  }
}
