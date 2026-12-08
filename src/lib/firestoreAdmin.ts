import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_HOTEL_SETTINGS } from './constants';
import {
  DEMO_EVENT_REQUESTS,
  DEMO_EVENT_SPACES,
  DEMO_FAQS,
  DEMO_GALLERY,
  DEMO_OFFERS,
  DEMO_PAGES,
  DEMO_RESERVATIONS,
  DEMO_ROOMS,
  DEMO_SERVICES,
  DEMO_TESTIMONIALS,
} from './demoData';
import { db, handleFirestoreError, OperationType } from './firebase';
import { makeSafeFirestoreId } from './firestorePublic';
import {
  ActivityLog,
  EventRequest,
  EventSpace,
  EventStatus,
  FaqItem,
  GalleryItem,
  HotelSettings,
  NotificationItem,
  OfferItem,
  PageContent,
  ReservationRequest,
  ReservationStatus,
  RoomCategory,
  ServiceItem,
  StaffInvite,
  StaffRole,
  StaffUser,
  StatusHistoryEntry,
  TestimonialItem,
} from '../types/hotel';

export async function logActivity(params: {
  actorUid: string;
  actorEmail?: string;
  actorRole: string;
  action: string;
  targetCollection?: string;
  targetId?: string;
  summary: string;
}): Promise<void> {
  const id = makeSafeFirestoreId('log');
  try {
    await setDoc(doc(db, 'activityLogs', id), {
      actorUid: params.actorUid,
      ...(params.actorEmail ? { actorEmail: params.actorEmail } : {}),
      actorRole: params.actorRole,
      action: params.action,
      ...(params.targetCollection ? { targetCollection: params.targetCollection } : {}),
      ...(params.targetId ? { targetId: params.targetId } : {}),
      summary: params.summary.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Journalisation impossible :', err);
  }
}

export async function fetchAllAdminCollection<T>(
  colName: string,
  orderField: string = 'createdAt',
  direction: 'asc' | 'desc' = 'desc',
  maxRows = 100
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), orderBy(orderField, direction), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) } as T));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

export async function fetchAllStaffUsers(): Promise<StaffUser[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StaffUser);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchAllStaffInvites(): Promise<StaffInvite[]> {
  try {
    const q = query(collection(db, 'staffInvites'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffInvite, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staffInvites');
  }
}

export async function fetchReservationHistory(
  col: 'reservationRequests' | 'eventRequests',
  docId: string
): Promise<StatusHistoryEntry[]> {
  const path = `${col}/${docId}/history`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StatusHistoryEntry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReservationStatusAndDetails(params: {
  id: string;
  current: ReservationRequest;
  nextStatus: ReservationStatus;
  internalNotes: string;
  quotedPrice: string;
  responseSummary: string;
  assignedToUid: string;
  assignedToName: string;
  noteForHistory: string;
  actor: StaffUser;
}): Promise<void> {
  const ref = doc(db, 'reservationRequests', params.id);
  const patch: Record<string, unknown> = {
    status: params.nextStatus,
    internalNotes: params.internalNotes,
    quotedPrice: params.quotedPrice,
    responseSummary: params.responseSummary,
    assignedToUid: params.assignedToUid,
    assignedToName: params.assignedToName,
    updatedAt: serverTimestamp(),
    updatedBy: params.actor.uid,
  };
  if (!params.current.firstRespondedAt && params.nextStatus !== 'nouvelle') {
    patch.firstRespondedAt = new Date().toISOString();
  }

  try {
    await updateDoc(ref, patch);
    if (params.nextStatus !== params.current.status || params.noteForHistory.trim()) {
      await setDoc(doc(db, `reservationRequests/${params.id}/history`, makeSafeFirestoreId('hist')), {
        fromStatus: params.current.status,
        toStatus: params.nextStatus,
        note: params.noteForHistory.trim() || `Mise à jour vers ${params.nextStatus}`,
        changedByUid: params.actor.uid,
        changedByName: params.actor.displayName,
        createdAt: serverTimestamp(),
      });
    }
    await logActivity({
      actorUid: params.actor.uid,
      actorEmail: params.actor.email,
      actorRole: params.actor.role,
      action: 'reservation_updated',
      targetCollection: 'reservationRequests',
      targetId: params.id,
      summary: `Demande ${params.current.referenceCode} : ${params.current.status} → ${params.nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reservationRequests/${params.id}`);
  }
}

export async function updateEventRequestStatusAndDetails(params: {
  id: string;
  current: EventRequest;
  nextStatus: EventStatus;
  internalNotes: string;
  assignedToUid: string;
  assignedToName: string;
  noteForHistory: string;
  actor: StaffUser;
}): Promise<void> {
  const ref = doc(db, 'eventRequests', params.id);
  try {
    await updateDoc(ref, {
      status: params.nextStatus,
      internalNotes: params.internalNotes,
      assignedToUid: params.assignedToUid,
      assignedToName: params.assignedToName,
      updatedAt: serverTimestamp(),
      updatedBy: params.actor.uid,
    });
    if (params.nextStatus !== params.current.status || params.noteForHistory.trim()) {
      await setDoc(doc(db, `eventRequests/${params.id}/history`, makeSafeFirestoreId('hist')), {
        fromStatus: params.current.status,
        toStatus: params.nextStatus,
        note: params.noteForHistory.trim() || `Mise à jour vers ${params.nextStatus}`,
        changedByUid: params.actor.uid,
        changedByName: params.actor.displayName,
        createdAt: serverTimestamp(),
      });
    }
    await logActivity({
      actorUid: params.actor.uid,
      actorEmail: params.actor.email,
      actorRole: params.actor.role,
      action: 'event_request_updated',
      targetCollection: 'eventRequests',
      targetId: params.id,
      summary: `Devis ${params.current.referenceCode} : ${params.current.status} → ${params.nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `eventRequests/${params.id}`);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

export async function saveRoomCategory(
  id: string | null,
  data: Omit<RoomCategory, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('room');
  try {
    if (id) {
      await updateDoc(doc(db, 'roomCategories', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'roomCategories', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: id ? 'room_updated' : 'room_created',
      targetCollection: 'roomCategories',
      targetId,
      summary: `${id ? 'Modification' : 'Création'} chambre : ${data.title} (publiée: ${data.published ? 'oui' : 'non'})`,
    });
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `roomCategories/${targetId}`);
  }
}

export async function saveServiceItem(
  id: string | null,
  data: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('srv');
  try {
    if (id) {
      await updateDoc(doc(db, 'services', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'services', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: id ? 'service_updated' : 'service_created',
      targetCollection: 'services',
      targetId,
      summary: `${id ? 'Modification' : 'Création'} service : ${data.title}`,
    });
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `services/${targetId}`);
  }
}

export async function saveEventSpace(
  id: string | null,
  data: Omit<EventSpace, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('space');
  try {
    if (id) {
      await updateDoc(doc(db, 'eventSpaces', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'eventSpaces', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: id ? 'event_space_updated' : 'event_space_created',
      targetCollection: 'eventSpaces',
      targetId,
      summary: `${id ? 'Modification' : 'Création'} espace événementiel : ${data.title}`,
    });
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `eventSpaces/${targetId}`);
  }
}

export async function saveOfferItem(
  id: string | null,
  data: Omit<OfferItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('offer');
  try {
    if (id) {
      await updateDoc(doc(db, 'offers', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'offers', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: id ? 'offer_updated' : 'offer_created',
      targetCollection: 'offers',
      targetId,
      summary: `${id ? 'Modification' : 'Création'} offre : ${data.title}`,
    });
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `offers/${targetId}`);
  }
}

export async function saveGalleryItem(
  id: string | null,
  data: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('gal');
  try {
    if (id) {
      await updateDoc(doc(db, 'galleryItems', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'galleryItems', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: id ? 'gallery_updated' : 'gallery_created',
      targetCollection: 'galleryItems',
      targetId,
      summary: `${id ? 'Modification' : 'Ajout'} média galerie : ${data.title}`,
    });
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `galleryItems/${targetId}`);
  }
}

export async function savePageContent(
  data: Omit<PageContent, 'id' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<void> {
  try {
    await setDoc(doc(db, 'pages', data.slug), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: actor.uid,
    });
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'page_updated',
      targetCollection: 'pages',
      targetId: data.slug,
      summary: `Mise à jour de la page « ${data.slug} »`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pages/${data.slug}`);
  }
}

export async function saveFaqItem(
  id: string | null,
  data: Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('faq');
  try {
    if (id) {
      await updateDoc(doc(db, 'faqs', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'faqs', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `faqs/${targetId}`);
  }
}

export async function saveTestimonialItem(
  id: string | null,
  data: Omit<TestimonialItem, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
  actor: StaffUser
): Promise<string> {
  const targetId = id || makeSafeFirestoreId('testi');
  try {
    if (id) {
      await updateDoc(doc(db, 'testimonials', targetId), {
        ...data,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    } else {
      await setDoc(doc(db, 'testimonials', targetId), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      });
    }
    return targetId;
  } catch (error) {
    handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `testimonials/${targetId}`);
  }
}

export async function deleteAdminDoc(
  colName: string,
  id: string,
  label: string,
  actor: StaffUser
): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: `${colName}_deleted`,
      targetCollection: colName,
      targetId: id,
      summary: `Suppression (${colName}) : ${label}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function saveHotelSettings(
  settings: HotelSettings,
  actor: StaffUser
): Promise<void> {
  try {
    const cleanPayload: Record<string, unknown> = {
      hotelName: settings.hotelName,
      district: settings.district,
      city: settings.city,
      country: settings.country,
      addressLine: settings.addressLine || '',
      addressConfirmed: settings.addressConfirmed,
      classificationStars: settings.classificationStars ?? 3,
      classificationConfirmed: settings.classificationConfirmed,
      phonePrimary: settings.phonePrimary || '',
      phonePrimaryConfirmed: settings.phonePrimaryConfirmed,
      phoneSecondary: settings.phoneSecondary || '',
      whatsappNumber: settings.whatsappNumber || '',
      whatsappConfirmed: settings.whatsappConfirmed,
      emailReservation: settings.emailReservation || '',
      emailConfirmed: settings.emailConfirmed,
      receptionHours: settings.receptionHours || '',
      mapsUrl: settings.mapsUrl || '',
      mapsEmbedUrl: settings.mapsEmbedUrl || '',
      eventsModuleEnabled: settings.eventsModuleEnabled,
      offersModuleEnabled: settings.offersModuleEnabled,
      testimonialsModuleEnabled: settings.testimonialsModuleEnabled,
      englishEnabled: settings.englishEnabled,
      demoModeEnabled: settings.demoModeEnabled ?? true,
      demoSeededAt: settings.demoSeededAt || '',
      editorialTagline: settings.editorialTagline || DEFAULT_HOTEL_SETTINGS.editorialTagline || '',
      maxRoomsPerRequest: settings.maxRoomsPerRequest,
      maxGuestsPerRequest: settings.maxGuestsPerRequest,
      socialInstagram: settings.socialInstagram || '',
      socialFacebook: settings.socialFacebook || '',
      socialLinkedin: settings.socialLinkedin || '',
      analyticsMeasurementId: settings.analyticsMeasurementId || '',
      metaPixelId: settings.metaPixelId || '',
      heroMediaUrl: settings.heroMediaUrl || '',
      heroMediaType: settings.heroMediaType,
      heroTitle: settings.heroTitle,
      heroSubtitle: settings.heroSubtitle || '',
      retentionDays: settings.retentionDays,
      updatedAt: serverTimestamp(),
      updatedBy: actor.uid,
    };

    await setDoc(doc(db, 'hotelSettings', 'main'), cleanPayload);
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'settings_updated',
      targetCollection: 'hotelSettings',
      targetId: 'main',
      summary: 'Mise à jour des paramètres globaux de Xaviera Hôtel',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'hotelSettings/main');
  }
}

function stripUndefinedFields(record: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(record)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

export async function toggleDemoModeInSettings(
  enabled: boolean,
  currentSettings: HotelSettings,
  actor: StaffUser
): Promise<void> {
  await saveHotelSettings(
    {
      ...currentSettings,
      demoModeEnabled: enabled,
    },
    actor
  );
}

export async function seedDemoDatasetToFirestore(
  actor: StaffUser
): Promise<{ writtenCount: number }> {
  type SeedOp = { col: string; id: string; data: Record<string, unknown> };
  const ops: SeedOp[] = [];

  for (const room of DEMO_ROOMS) {
    const { id, ...rest } = room;
    ops.push({
      col: 'roomCategories',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const srv of DEMO_SERVICES) {
    const { id, ...rest } = srv;
    ops.push({
      col: 'services',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const evt of DEMO_EVENT_SPACES) {
    const { id, ...rest } = evt;
    ops.push({
      col: 'eventSpaces',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const offer of DEMO_OFFERS) {
    const { id, ...rest } = offer;
    ops.push({
      col: 'offers',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const gal of DEMO_GALLERY) {
    const { id, ...rest } = gal;
    ops.push({
      col: 'galleryItems',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const faq of DEMO_FAQS) {
    const { id, ...rest } = faq;
    ops.push({
      col: 'faqs',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const testi of DEMO_TESTIMONIALS) {
    const { id, ...rest } = testi;
    ops.push({
      col: 'testimonials',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const res of DEMO_RESERVATIONS) {
    const { id, ...rest } = res;
    ops.push({
      col: 'reservationRequests',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const evReq of DEMO_EVENT_REQUESTS) {
    const { id, ...rest } = evReq;
    ops.push({
      col: 'eventRequests',
      id,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  for (const page of Object.values(DEMO_PAGES)) {
    const { id, ...rest } = page;
    // Préserver les pages déjà validées par la direction (isDemo === false)
    try {
      const existingSnap = await getDoc(doc(db, 'pages', page.slug));
      if (existingSnap.exists() && existingSnap.data()?.isDemo === false) {
        continue;
      }
    } catch {
      // Ignorer si absent
    }
    ops.push({
      col: 'pages',
      id: id || page.slug,
      data: stripUndefinedFields({
        ...rest,
        isDemo: true,
        updatedAt: serverTimestamp(),
        updatedBy: actor.uid,
      }),
    });
  }

  try {
    const CHUNK_SIZE = 15;
    for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
      const chunk = ops.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const op of chunk) {
        batch.set(doc(db, op.col, op.id), op.data);
      }
      await batch.commit();
    }

    if (actor.role === 'super_admin') {
      const settingsSnap = await getDoc(doc(db, 'hotelSettings', 'main'));
      const baseSettings = settingsSnap.exists()
        ? { ...DEFAULT_HOTEL_SETTINGS, ...(settingsSnap.data() as Partial<HotelSettings>) }
        : DEFAULT_HOTEL_SETTINGS;
      await saveHotelSettings(
        {
          ...baseSettings,
          demoModeEnabled: true,
          demoSeededAt: new Date().toISOString(),
        },
        actor
      );
    }

    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'demo_dataset_seeded',
      summary: `Injection / réinitialisation idempotente du jeu de démonstration (${ops.length} documents isDemo).`,
    });

    return { writtenCount: ops.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'demo_seed_batch');
  }
}

export async function purgeAllDemoDataFromFirestore(
  actor: StaffUser
): Promise<{ deletedCount: number }> {
  const targetCollections = [
    'roomCategories',
    'services',
    'eventSpaces',
    'offers',
    'galleryItems',
    'pages',
    'faqs',
    'testimonials',
    'reservationRequests',
    'eventRequests',
  ];

  const refsToDelete: Array<{ col: string; id: string }> = [];

  try {
    for (const colName of targetCollections) {
      const q = query(collection(db, colName), where('isDemo', '==', true), limit(200));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        refsToDelete.push({ col: colName, id: d.id });
      }
    }

    const CHUNK_SIZE = 20;
    for (let i = 0; i < refsToDelete.length; i += CHUNK_SIZE) {
      const chunk = refsToDelete.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.delete(doc(db, item.col, item.id));
      }
      await batch.commit();
    }

    if (actor.role === 'super_admin') {
      const settingsSnap = await getDoc(doc(db, 'hotelSettings', 'main'));
      if (settingsSnap.exists()) {
        const baseSettings = {
          ...DEFAULT_HOTEL_SETTINGS,
          ...(settingsSnap.data() as Partial<HotelSettings>),
        };
        await saveHotelSettings(
          {
            ...baseSettings,
            demoModeEnabled: false,
            demoSeededAt: '',
          },
          actor
        );
      }
    }

    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'demo_dataset_purged',
      summary: `Purge sélective des données isDemo === true (${refsToDelete.length} documents supprimés, données réelles préservées).`,
    });

    return { deletedCount: refsToDelete.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'demo_purge_batch');
  }
}

export async function createStaffInvite(
  email: string,
  displayName: string,
  role: StaffRole,
  actor: StaffUser
): Promise<string> {
  const id = makeSafeFirestoreId('inv');
  try {
    await setDoc(doc(db, 'staffInvites', id), {
      email: email.trim().toLowerCase(),
      displayName: displayName.trim(),
      role,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: actor.uid,
    });
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'staff_invited',
      targetCollection: 'staffInvites',
      targetId: id,
      summary: `Invitation créée pour ${email.trim().toLowerCase()} (rôle : ${role})`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `staffInvites/${id}`);
  }
}

export async function updateStaffMemberRole(
  uid: string,
  displayName: string,
  role: StaffRole,
  active: boolean,
  actor: StaffUser
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName,
      role,
      active,
      updatedAt: serverTimestamp(),
    });
    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: 'staff_role_updated',
      targetCollection: 'users',
      targetId: uid,
      summary: `Modification compte ${displayName} → rôle ${role}, actif: ${active ? 'oui' : 'non'}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// Échappement CSV sécurisé contre l'injection de formules (=, +, -, @)
function escapeCsvCell(val: unknown): string {
  const raw = String(val ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${sanitized.replace(/"/g, '""')}"`;
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: unknown[][]
): void {
  const lines = [
    headers.map(escapeCsvCell).join(';'),
    ...rows.map((r) => r.map(escapeCsvCell).join(';')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export type { ActivityLog, NotificationItem };
