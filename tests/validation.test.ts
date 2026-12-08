import fs from 'fs';
import path from 'path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  eventRequestFormSchema,
  isSafeHttpOrLocalUrl,
  offerItemSchema,
  reservationFormSchema,
  roomCategorySchema,
  serviceSchema,
} from '../src/lib/validation.ts';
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
} from '../src/lib/demoData.ts';
import { GALLERY_CATEGORY_LABELS } from '../src/lib/constants.ts';
import { DIRTY_DOZEN_CASES } from '../firestore.rules.test.ts';

describe('Validation métier — Xaviera Hôtel', () => {
  it('accepte une demande de réservation valide', () => {
    const res = reservationFormSchema.safeParse({
      checkIn: '2026-12-20',
      checkOut: '2026-12-23',
      adults: 2,
      children: 1,
      roomsCount: 1,
      fullName: 'Jean-Paul Mbarga',
      phone: '+237 690 00 00 00',
      email: 'client@exemple.cm',
      preferredContact: 'telephone',
      privacyAccepted: true,
      websiteTrap: '',
    });
    assert.equal(res.success, true);
  });

  it('rejette une date de départ antérieure ou égale à la date d’arrivée', () => {
    const res = reservationFormSchema.safeParse({
      checkIn: '2026-12-20',
      checkOut: '2026-12-20',
      adults: 1,
      children: 0,
      roomsCount: 1,
      fullName: 'Jean-Paul Mbarga',
      phone: '+237 690 00 00 00',
      email: 'client@exemple.cm',
      preferredContact: 'email',
      privacyAccepted: true,
      websiteTrap: '',
    });
    assert.equal(res.success, false);
  });

  it('rejette un champ anti-spam honeypot rempli', () => {
    const res = reservationFormSchema.safeParse({
      checkIn: '2026-12-20',
      checkOut: '2026-12-22',
      adults: 1,
      children: 0,
      roomsCount: 1,
      fullName: 'Bot Spam',
      phone: '+237 690 00 00 00',
      email: 'bot@exemple.com',
      preferredContact: 'email',
      privacyAccepted: true,
      websiteTrap: 'https://spam.example',
    });
    assert.equal(res.success, false);
  });

  it('rejette une demande sans acceptation de confidentialité', () => {
    const res = reservationFormSchema.safeParse({
      checkIn: '2026-12-20',
      checkOut: '2026-12-22',
      adults: 1,
      children: 0,
      roomsCount: 1,
      fullName: 'Client Test',
      phone: '+237 690 00 00 00',
      email: 'client@exemple.cm',
      preferredContact: 'whatsapp',
      privacyAccepted: false,
    });
    assert.equal(res.success, false);
  });

  it('valide une demande événementielle complète et rejette un effectif nul', () => {
    const valid = eventRequestFormSchema.safeParse({
      eventType: 'Séminaire direction',
      eventDate: '2027-01-15',
      timeSlot: '08h30 - 17h00',
      attendeesCount: 40,
      fullName: 'Clarisse Ndongo',
      phone: '+237 699 11 22 33',
      email: 'clarisse@organisation.cm',
      privacyAccepted: true,
      websiteTrap: '',
    });
    assert.equal(valid.success, true);

    const invalid = eventRequestFormSchema.safeParse({
      eventType: 'Réunion',
      eventDate: '2027-01-15',
      timeSlot: 'Matin',
      attendeesCount: 0,
      fullName: 'Clarisse Ndongo',
      phone: '+237 699 11 22 33',
      email: 'clarisse@organisation.cm',
      privacyAccepted: true,
    });
    assert.equal(invalid.success, false);
  });

  it('bloque les URLs dangereuses (XSS javascript:, data:, protocol-relative //)', () => {
    assert.equal(isSafeHttpOrLocalUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpOrLocalUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(isSafeHttpOrLocalUrl('//malicious.example/img.png'), false);
    assert.equal(isSafeHttpOrLocalUrl('https://xavierahotel.com/media/hall.webp'), true);
    assert.equal(isSafeHttpOrLocalUrl('/assets/aistudio/Xaviera_Hotel_Logo_4K_Transparent_f3a25990.png'), true);
  });

  it('applique la validation stricte des slugs et URLs pour chambres, services et offres/journal', () => {
    const badRoom = roomCategorySchema.safeParse({
      slug: 'Suite Royale!',
      title: 'Suite',
      shortDescription: 'Desc',
      description: 'Desc complète',
      capacityAdults: 2,
      capacityChildren: 0,
      amenities: ['Wi-Fi'],
      coverImageUrl: 'javascript:void(0)',
      published: false,
      sortOrder: 1,
    });
    assert.equal(badRoom.success, false);

    const goodService = serviceSchema.safeParse({
      slug: 'navette-aeroport',
      category: 'transfert',
      title: 'Transfert aéroport',
      shortDescription: 'Sur demande préalable.',
      description: 'Service de transfert organisé avec la réception.',
      published: true,
      sortOrder: 2,
    });
    assert.equal(goodService.success, true);

    const goodNews = offerItemSchema.safeParse({
      slug: 'journal-accueil-tropicana',
      kind: 'news',
      category: 'Vie de l’hôtel',
      title: 'Accueil à Tropicana',
      summary: 'Résumé éditorial',
      body: 'Contenu complet de l’article.',
      publishedAt: '2026-12-06',
      imageUrl: '/assets/demo/arch-facade-2.webp',
      published: true,
      sortOrder: 10,
      isDemo: true,
    });
    assert.equal(goodNews.success, true);
  });

  it('définit l’intégralité des 12 scénarios hostiles Firestore (Dirty Dozen)', () => {
    assert.equal(DIRTY_DOZEN_CASES.length, 12);
    const ids = new Set(DIRTY_DOZEN_CASES.map((c) => c.id));
    for (let i = 1; i <= 12; i += 1) {
      const id = `P${String(i).padStart(2, '0')}`;
      assert.equal(ids.has(id), true);
    }
    for (const c of DIRTY_DOZEN_CASES) {
      assert.equal(c.expected, 'PERMISSION_DENIED');
    }
  });
});

describe('Intégrité du Mode Démonstration & Actifs locaux', () => {
  const publicDir = path.resolve(process.cwd(), 'public');

  function assertLocalDemoAssetExists(url: string | undefined) {
    assert.ok(url && url.startsWith('/assets/demo/'), `URL démo invalide: ${url}`);
    const fullPath = path.join(publicDir, url.replace(/^\//, ''));
    assert.equal(fs.existsSync(fullPath), true, `Fichier manquant: ${fullPath}`);
    const smUrl = url.replace(/\.webp$/, '-sm.webp');
    const smPath = path.join(publicDir, smUrl.replace(/^\//, ''));
    assert.equal(fs.existsSync(smPath), true, `Variante mobile manquante: ${smPath}`);
  }

  it('respecte les volumétries et schémas des chambres, services et événements démo', () => {
    assert.ok(DEMO_ROOMS.length >= 6, 'Au moins 6 catégories de chambres démo attendues');
    for (const room of DEMO_ROOMS) {
      assert.equal(room.isDemo, true);
      assert.equal(roomCategorySchema.safeParse(room).success, true, `Room invalide: ${room.slug}`);
      assertLocalDemoAssetExists(room.coverImageUrl);
      const uniquePhotos = new Set([room.coverImageUrl, ...(room.galleryUrls || [])]);
      assert.ok(uniquePhotos.size >= 3 && uniquePhotos.size <= 5, `3 à 5 photos attendues pour ${room.slug}`);
      for (const img of room.galleryUrls || []) {
        assertLocalDemoAssetExists(img);
      }
    }

    assert.ok(DEMO_SERVICES.length >= 8, 'Au moins 8 prestations démo attendues');
    for (const service of DEMO_SERVICES) {
      assert.equal(service.isDemo, true);
      assert.equal(serviceSchema.safeParse(service).success, true, `Service invalide: ${service.slug}`);
      assertLocalDemoAssetExists(service.imageUrl);
    }

    assert.ok(DEMO_EVENT_SPACES.length >= 4, 'Au moins 4 scénarios événementiels démo attendus');
    for (const space of DEMO_EVENT_SPACES) {
      assert.equal(space.isDemo, true);
      assert.equal(space.capacityTheater, undefined);
      assert.equal(space.capacityBanquet, undefined);
      assert.equal(space.surfaceSqm, undefined);
      assertLocalDemoAssetExists(space.imageUrl);
    }
  });

  it('couvre les 6 catégories de galerie, les offres + articles Journal, FAQ, avis et dossiers simulés', () => {
    assert.ok(DEMO_GALLERY.length >= 18, 'Au moins 18 éléments galerie démo attendus');
    const galleryCats = new Set(DEMO_GALLERY.map((item) => item.category));
    for (const cat of Object.keys(GALLERY_CATEGORY_LABELS)) {
      assert.equal(galleryCats.has(cat as keyof typeof GALLERY_CATEGORY_LABELS), true, `Catégorie manquante: ${cat}`);
    }
    for (const item of DEMO_GALLERY) {
      assert.equal(item.isDemo, true);
      assertLocalDemoAssetExists(item.mediaUrl);
    }

    const offersOnly = DEMO_OFFERS.filter((o) => o.kind !== 'news');
    const newsOnly = DEMO_OFFERS.filter((o) => o.kind === 'news');
    assert.ok(offersOnly.length >= 3, 'Au moins 3 offres démo attendues');
    assert.ok(newsOnly.length >= 4, 'Au moins 4 articles Journal démo attendus');
    for (const entry of DEMO_OFFERS) {
      assert.equal(entry.isDemo, true);
      assert.equal(offerItemSchema.safeParse(entry).success, true, `Offer/News invalide: ${entry.slug}`);
      assertLocalDemoAssetExists(entry.imageUrl);
    }

    assert.ok(DEMO_FAQS.length >= 8, 'Au moins 8 FAQ démo attendues');
    assert.ok(DEMO_TESTIMONIALS.length >= 3, 'Au moins 3 témoignages démo attendus');
    for (const t of DEMO_TESTIMONIALS) {
      assert.equal(t.isDemo, true);
      assert.equal(t.verifiedByManagement, false);
    }

    assert.ok(DEMO_PAGES.accueil && DEMO_PAGES.hotel);
    assert.equal(DEMO_PAGES.accueil.isDemo, true);
    assert.equal(DEMO_PAGES.hotel.isDemo, true);

    assert.ok(DEMO_RESERVATIONS.length >= 5, 'Au moins 5 réservations démo attendues');
    for (const res of DEMO_RESERVATIONS) {
      assert.equal(res.isDemo, true);
      assert.match(res.referenceCode, /^XAV-\d{4}-[A-Z0-9]{6}$/);
    }

    assert.ok(DEMO_EVENT_REQUESTS.length >= 2, 'Au moins 2 demandes événementielles démo attendues');
    for (const evt of DEMO_EVENT_REQUESTS) {
      assert.equal(evt.isDemo, true);
      assert.match(evt.referenceCode, /^EVT-\d{4}-[A-Z0-9]{6}$/);
    }
  });

  it('expose un manifeste demo-assets-manifest.json valide dont chaque actif WebP existe sur disque', () => {
    const manifestPath = path.join(publicDir, 'assets/demo/demo-assets-manifest.json');
    assert.equal(fs.existsSync(manifestPath), true, 'demo-assets-manifest.json introuvable');
    const raw = fs.readFileSync(manifestPath, 'utf-8');
    const parsed = JSON.parse(raw) as {
      assets?: Array<{
        id: string;
        filename: string;
        smallFilename: string;
        publicUrl: string;
        smallUrl: string;
        license: string;
        sourcePageUrl: string;
        status: string;
      }>;
    };
    assert.ok(Array.isArray(parsed.assets) && parsed.assets.length >= 24);
    for (const asset of parsed.assets) {
      assert.equal(asset.status, 'demo');
      assert.ok(asset.license && asset.sourcePageUrl);
      assertLocalDemoAssetExists(asset.publicUrl);
      assert.equal(asset.smallUrl, asset.publicUrl.replace(/\.webp$/, '-sm.webp'));
    }
  });
});
