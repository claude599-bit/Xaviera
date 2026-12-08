import { z } from 'zod';

export const slugRegex = /^[a-z0-9-]+$/;
export const dateIsoRegex = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function isSafeHttpOrLocalUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/assets/') || url.startsWith('/')) return !url.startsWith('//');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const reservationFormSchema = z
  .object({
    checkIn: z.string().regex(dateIsoRegex, "Date d'arrivée invalide."),
    checkOut: z.string().regex(dateIsoRegex, 'Date de départ invalide.'),
    adults: z.coerce.number().int().min(1, 'Au moins 1 adulte requis.').max(50, 'Maximum 50 adultes.'),
    children: z.coerce.number().int().min(0).max(50, 'Maximum 50 enfants.'),
    roomsCount: z.coerce.number().int().min(1, 'Au moins 1 chambre requise.').max(50, 'Maximum 50 chambres.'),
    roomCategorySlug: z.string().max(100).optional(),
    roomCategoryTitle: z.string().max(140).optional(),
    fullName: z.string().trim().min(2, 'Veuillez indiquer votre nom complet.').max(140),
    phone: z
      .string()
      .trim()
      .min(6, 'Veuillez indiquer un numéro de téléphone joignable.')
      .max(40),
    email: z.string().trim().email('Adresse email invalide.').max(160),
    country: z.string().trim().max(80).optional(),
    preferredContact: z.enum(['email', 'telephone', 'whatsapp']),
    specialRequests: z.string().trim().max(1500).optional(),
    privacyAccepted: z.literal(true, {
      message: 'Vous devez accepter la notice de confidentialité pour transmettre votre demande.',
    }),
    websiteTrap: z.string().max(0).optional(),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: 'La date de départ doit être postérieure à la date d’arrivée.',
    path: ['checkOut'],
  });

export type ReservationFormValues = z.infer<typeof reservationFormSchema>;

export const eventRequestFormSchema = z.object({
  eventType: z.string().trim().min(2, "Précisez le type d'événement.").max(120),
  eventDate: z.string().regex(dateIsoRegex, "Date d'événement invalide."),
  timeSlot: z.string().trim().min(2, 'Précisez la plage horaire souhaitée.').max(80),
  attendeesCount: z.coerce.number().int().min(1, 'Au moins 1 participant.').max(2000),
  roomLayout: z.string().trim().max(100).optional(),
  cateringNeeds: z.string().trim().max(500).optional(),
  technicalNeeds: z.string().trim().max(500).optional(),
  indicativeBudget: z.string().trim().max(120).optional(),
  fullName: z.string().trim().min(2, 'Veuillez indiquer votre nom complet.').max(140),
  phone: z.string().trim().min(6, 'Numéro de téléphone requis.').max(40),
  email: z.string().trim().email('Adresse email invalide.').max(160),
  attachmentNote: z.string().trim().max(500).optional(),
  privacyAccepted: z.literal(true, {
    message: 'Vous devez accepter la notice de confidentialité.',
  }),
  websiteTrap: z.string().max(0).optional(),
});

export type EventRequestFormValues = z.infer<typeof eventRequestFormSchema>;

export const roomCategorySchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(slugRegex, 'Slug en minuscules, chiffres et tirets uniquement.'),
  title: z.string().trim().min(2).max(140),
  shortDescription: z.string().trim().max(300),
  description: z.string().trim().max(4000),
  capacityAdults: z.coerce.number().int().min(1).max(20),
  capacityChildren: z.coerce.number().int().min(0).max(20),
  surfaceSqm: z.coerce.number().min(0).max(1000).optional(),
  bedType: z.string().trim().max(120).optional(),
  amenities: z.array(z.string().trim().max(80)).max(20),
  conditions: z.string().trim().max(1200).optional(),
  priceIndicative: z.string().trim().max(80).optional(),
  priceCurrency: z.string().trim().max(12).optional(),
  coverImageUrl: z.string().trim().max(500).refine(isSafeHttpOrLocalUrl, 'URL invalide.').optional(),
  galleryUrls: z.array(z.string().trim().max(500).refine(isSafeHttpOrLocalUrl, 'URL invalide.')).max(12).optional(),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isDemo: z.boolean().optional(),
});

export const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(slugRegex, 'Slug invalide.'),
  category: z.enum(['restauration', 'bar', 'piscine', 'bien_etre', 'transfert', 'affaires', 'autre']),
  title: z.string().trim().min(2).max(140),
  shortDescription: z.string().trim().max(300),
  description: z.string().trim().max(4000),
  iconName: z.string().trim().max(60).optional(),
  hours: z.string().trim().max(160).optional(),
  conditions: z.string().trim().max(1000).optional(),
  priceInfo: z.string().trim().max(120).optional(),
  imageUrl: z.string().trim().max(500).refine(isSafeHttpOrLocalUrl, 'URL invalide.').optional(),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isDemo: z.boolean().optional(),
});

export const offerItemSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(slugRegex, 'Slug invalide.'),
  kind: z.enum(['offer', 'news']).optional(),
  category: z.string().trim().max(80).optional(),
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().max(500),
  body: z.string().trim().max(8000).optional(),
  conditions: z.string().trim().max(2000).optional(),
  validFrom: z.string().trim().max(30).optional(),
  validUntil: z.string().trim().max(30).optional(),
  publishedAt: z.string().trim().max(30).optional(),
  imageUrl: z.string().trim().max(500).refine(isSafeHttpOrLocalUrl, 'URL invalide.').optional(),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isDemo: z.boolean().optional(),
});
