import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import { eventRequestFormSchema, reservationFormSchema } from './src/lib/validation.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Limitation de débit en mémoire par fenêtre glissante (protection anti-abus sur formulaires publics)
const rateLimitStore = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;

function checkRateLimit(clientIp: string, bucket: string): boolean {
  const now = Date.now();
  const key = `${bucket}:${clientIp}`;
  const existing = rateLimitStore.get(key) ?? [];
  const recent = existing.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (recent.length >= RATE_MAX_REQUESTS) {
    rateLimitStore.set(key, recent);
    return false;
  }

  recent.push(now);
  rateLimitStore.set(key, recent);

  if (rateLimitStore.size > 2000) {
    for (const [k, timestamps] of rateLimitStore.entries()) {
      const valid = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (valid.length === 0) {
        rateLimitStore.delete(k);
      } else {
        rateLimitStore.set(k, valid);
      }
    }
  }

  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function generateReadableReference(prefix: 'XAV' | 'EVT'): string {
  const year = new Date().getUTCFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `${prefix}-${year}-${suffix}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isEmailServiceConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.NOTIFICATION_FROM_EMAIL);
}

async function sendTransactionalEmail(params: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFICATION_FROM_EMAIL;
  if (!apiKey || !from || params.to.length === 0) {
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: params.to,
        subject: params.subject,
        html: params.html,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });
    return response.ok;
  } catch (err) {
    console.warn('Envoi email transactionnel impossible:', err);
    return false;
  }
}

function resolveBaseUrl(req: Request): string {
  const configured = process.env.APP_URL;
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // ignore malformed APP_URL
    }
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // En-têtes de sécurité (sans X-Frame-Options pour préserver l'aperçu iframe AI Studio)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'xaviera-hotel-platform',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/public-config', (_req: Request, res: Response) => {
    res.json({
      emailConfigured: isEmailServiceConfigured(),
      demoModeDefault: process.env.DEMO_MODE !== 'false',
      hotelName: 'Xaviera Hôtel',
      district: 'Tropicana',
      city: 'Yaoundé',
      country: 'Cameroun',
    });
  });

  app.post('/api/reservation-validate', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp, 'reservation')) {
      res.status(429).json({
        error:
          'Trop de demandes envoyées depuis cette connexion. Merci de patienter quelques minutes avant de réessayer.',
      });
      return;
    }

    const parsed = reservationFormSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message || 'Données de demande de réservation invalides.',
      });
      return;
    }

    if (parsed.data.websiteTrap && parsed.data.websiteTrap.length > 0) {
      res.status(400).json({ error: 'Requête rejetée par le contrôle anti-spam.' });
      return;
    }

    const referenceCode = generateReadableReference('XAV');
    let emailSent = false;

    if (isEmailServiceConfigured()) {
      const data = parsed.data;
      const clientEmailSent = await sendTransactionalEmail({
        to: [data.email],
        subject: `Demande de séjour enregistrée (${referenceCode}) — Xaviera Hôtel`,
        html: `
          <div style="font-family: Montserrat, Arial, sans-serif; color: #1E1B18; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #870B0B;">Xaviera Hôtel — Tropicana, Yaoundé</h2>
            <p>Bonjour ${escapeHtml(data.fullName)},</p>
            <p>Nous avons bien enregistré votre <strong>demande de réservation</strong> sous la référence <strong>${referenceCode}</strong>.</p>
            <p style="background: #FAF7F2; border-left: 3px solid #DE9433; padding: 12px;">
              <strong>Important :</strong> Cet enregistrement ne constitue pas encore une réservation ferme. La disponibilité et le tarif applicables doivent être vérifiés et confirmés par notre réception.
            </p>
            <ul>
              <li><strong>Arrivée :</strong> ${escapeHtml(data.checkIn)}</li>
              <li><strong>Départ :</strong> ${escapeHtml(data.checkOut)}</li>
              <li><strong>Occupants :</strong> ${data.adults} adulte(s), ${data.children} enfant(s)</li>
              <li><strong>Nombre de chambres :</strong> ${data.roomsCount}</li>
              ${data.roomCategoryTitle ? `<li><strong>Catégorie souhaitée :</strong> ${escapeHtml(data.roomCategoryTitle)}</li>` : ''}
            </ul>
            <p>Notre équipe vous recontactera via votre canal préféré (${escapeHtml(data.preferredContact)}).</p>
          </div>
        `,
      });

      const receptionEmail = process.env.RECEPTION_NOTIFICATION_EMAIL;
      let staffEmailSent = false;
      if (receptionEmail) {
        staffEmailSent = await sendTransactionalEmail({
          to: [receptionEmail],
          replyTo: data.email,
          subject: `[Réception] Nouvelle demande ${referenceCode} — ${data.fullName}`,
          html: `
            <div style="font-family: Montserrat, Arial, sans-serif; color: #1E1B18;">
              <h3 style="color: #870B0B;">Nouvelle demande de réservation (${referenceCode})</h3>
              <p><strong>Client :</strong> ${escapeHtml(data.fullName)} (${escapeHtml(data.phone)} / ${escapeHtml(data.email)})</p>
              <p><strong>Séjour :</strong> du ${escapeHtml(data.checkIn)} au ${escapeHtml(data.checkOut)} — ${data.roomsCount} chambre(s), ${data.adults} adulte(s), ${data.children} enfant(s)</p>
              ${data.roomCategoryTitle ? `<p><strong>Catégorie :</strong> ${escapeHtml(data.roomCategoryTitle)}</p>` : ''}
              ${data.specialRequests ? `<p><strong>Demandes particulières :</strong> ${escapeHtml(data.specialRequests)}</p>` : ''}
              <p>Connectez-vous au back-office (/admin) pour traiter et historiser cette demande.</p>
            </div>
          `,
        });
      }
      emailSent = clientEmailSent || staffEmailSent;
    }

    res.status(200).json({
      ok: true,
      referenceCode,
      emailSent,
    });
  });

  app.post('/api/event-validate', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp, 'event')) {
      res.status(429).json({
        error:
          'Trop de demandes envoyées depuis cette connexion. Merci de patienter quelques minutes avant de réessayer.',
      });
      return;
    }

    const parsed = eventRequestFormSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message || 'Données de demande événementielle invalides.',
      });
      return;
    }

    if (parsed.data.websiteTrap && parsed.data.websiteTrap.length > 0) {
      res.status(400).json({ error: 'Requête rejetée par le contrôle anti-spam.' });
      return;
    }

    const referenceCode = generateReadableReference('EVT');
    let emailSent = false;

    if (isEmailServiceConfigured()) {
      const data = parsed.data;
      const clientEmailSent = await sendTransactionalEmail({
        to: [data.email],
        subject: `Demande de devis événementiel (${referenceCode}) — Xaviera Hôtel`,
        html: `
          <div style="font-family: Montserrat, Arial, sans-serif; color: #1E1B18; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #870B0B;">Xaviera Hôtel — Tropicana, Yaoundé</h2>
            <p>Bonjour ${escapeHtml(data.fullName)},</p>
            <p>Votre demande de devis pour un événement (<strong>${escapeHtml(data.eventType)}</strong>) a été enregistrée sous la référence <strong>${referenceCode}</strong>.</p>
            <p>Date souhaitée : ${escapeHtml(data.eventDate)} (${escapeHtml(data.timeSlot)}) — ${data.attendeesCount} participant(s) estimé(s).</p>
            <p>Notre équipe commerciale étudiera la disponibilité des espaces et vous répondra avec une proposition adaptée.</p>
          </div>
        `,
      });

      const receptionEmail = process.env.RECEPTION_NOTIFICATION_EMAIL;
      let staffEmailSent = false;
      if (receptionEmail) {
        staffEmailSent = await sendTransactionalEmail({
          to: [receptionEmail],
          replyTo: data.email,
          subject: `[Événement] Nouveau devis demandé ${referenceCode} — ${data.fullName}`,
          html: `
            <div style="font-family: Montserrat, Arial, sans-serif; color: #1E1B18;">
              <h3 style="color: #870B0B;">Nouvelle demande événementielle (${referenceCode})</h3>
              <p><strong>Organisateur :</strong> ${escapeHtml(data.fullName)} (${escapeHtml(data.phone)} / ${escapeHtml(data.email)})</p>
              <p><strong>Type :</strong> ${escapeHtml(data.eventType)} le ${escapeHtml(data.eventDate)} (${escapeHtml(data.timeSlot)})</p>
              <p><strong>Participants :</strong> ${data.attendeesCount}</p>
              <p>Connectez-vous au back-office (/admin) pour assurer le suivi commercial.</p>
            </div>
          `,
        });
      }
      emailSent = clientEmailSent || staffEmailSent;
    }

    res.status(200).json({
      ok: true,
      referenceCode,
      emailSent,
    });
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Point de terminaison API introuvable.' });
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
        '',
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const routes = [
      '/',
      '/hotel',
      '/chambres',
      '/services',
      '/evenements',
      '/offres',
      '/galerie',
      '/contact',
      '/reservation',
      '/faq',
      '/confidentialite',
      '/conditions',
    ];
    const today = new Date().toISOString().slice(0, 10);
    const urlsXml = routes
      .map(
        (route) => `  <url>
    <loc>${escapeHtml(baseUrl + route)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application non compilée. Exécutez npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Xaviera Hôtel démarré sur http://0.0.0.0:${PORT} (${IS_PRODUCTION ? 'production' : 'développement'})`);
  });
}

startServer().catch((err) => {
  console.error('Erreur critique au démarrage du serveur:', err);
  process.exit(1);
});
