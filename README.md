# Xaviera Hôtel — Plateforme Digitale Officielle

Plateforme web officielle de **Xaviera Hôtel** (secteur Tropicana, Yaoundé, Cameroun), regroupant le site public éditorial, le parcours de demande de réservation et de devis événementiel, l'API serveur Node.js/Express et le back-office sécurisé multi-rôles.

---

## 1. Principes directeurs & Mode Démonstration

- **Exactitude & transparence (« Ne rien inventer »)** : seuls le nom officiel (*Xaviera Hôtel*) et le secteur confirmé (*Tropicana, Yaoundé, Cameroun*) sont tenus pour acquis. Les drapeaux de confirmation (`addressConfirmed`, `phonePrimaryConfirmed`, `whatsappConfirmed`, `emailConfirmed`, `classificationConfirmed`) restent à `false` tant que la direction ne les a pas validés dans `/admin`.
- **Mode Démonstration isolé (`DEMO_MODE`)** :
  - En préproduction / présentation, la plateforme active par défaut un **jeu de données de démonstration isolé (`isDemo: true`)** (6 catégories de chambres avec multi-vues, 8 prestations, 4 scénarios événementiels sans capacités inventées, 21 visuels de galerie, 3 offres + 4 articles Journal, 8 FAQ, 3 avis marqués non vérifiés, 6 demandes de réservation et 2 demandes événementielles simulées).
  - Un bandeau global **« Mode démonstration — Contenus, visuels et tarifs illustratifs en attente de validation officielle par Xaviera Hôtel »** ainsi que des étiquettes explicites accompagnent chaque donnée simulée sur le site public et dans `/admin`.
  - Depuis l’onglet **Vue d’ensemble** ou **Paramètres** de `/admin` (rôle `super_admin`), il est possible :
    1. d’injecter ou réactualiser les données de démonstration dans Firestore (idempotent) ;
    2. d’exporter la checklist CSV de mise en production ;
    3. d’exécuter la **purge sélective (`isDemo === true`)** après double confirmation textuelle (`SUPPRIMER DEMO`) sans toucher aux vraies données créées par l’hôtel ;
    4. de basculer `demoModeEnabled` sur `false`.
- **Demande de réservation (phase 1)** : les formulaires publics enregistrent une *demande* accompagnée d’une référence unique (`XAV-YYYY-XXXXXX` ou `EVT-YYYY-XXXXXX`). La disponibilité et le tarif restent explicitement soumis à validation de la réception.
- **Identité visuelle 2025** : logo maître officiel conservé intact avec zone de protection, rouge bordeaux `#870B0B`, orange doré `#DE9433`, tons neutres chauds (`#FAF7F2`, `#1E1B18`) et typographie Montserrat.

---

## 2. Visuels de démonstration & Remplacement média

Les visuels de préproduction sont stockés localement en WebP optimisé sous `/public/assets/demo/` (format principal `1200×900` et variante mobile `*-sm.webp` en `640×480`) avec chargement responsive (`srcSet` / `sizes`) via `ArchitecturalMedia` :

- **Manifeste de provenance** : `/public/assets/demo/demo-assets-manifest.json` recense chaque fichier, sa catégorie, sa source/licence, son auteur, son usage illustratif et l’actif réel de remplacement attendu par Xaviera Hôtel.
- **Avant ouverture au public** : remplacez chaque visuel `/assets/demo/*.webp` par les photographies haute définition officielles de l’établissement via le back-office (`/admin`) ou votre stockage objet.

---

## 3. Architecture technique

- **Frontend** : React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Motion (`MotionConfig reducedMotion="user"`), Three.js (scène architecturale inspirée du monogramme « X » et du motif losange avec repli 2D automatique si `prefers-reduced-motion` ou appareil limité, plus sélecteur « Scène 3D / Photo réelle » en mode démo).
- **Backend (`server.ts`)** : Node.js 22+ & Express sur le port `3000` :
  - `POST /api/reservation-validate` : validation Zod, protection honeypot, limitation de débit par IP (10 requêtes / 15 min), génération cryptographique de référence `XAV-...` et notification email optionnelle.
  - `POST /api/event-validate` : validation Zod, anti-spam, limitation de débit, génération `EVT-...` et notification email optionnelle.
  - `GET /api/public-config` & `GET /api/health` : état public (`emailConfigured`, `demoModeDefault`, métadonnées établissement) sans exposition de secret.
  - `GET /sitemap.xml` & `GET /robots.txt` : générés dynamiquement (incluant `/evenements`, hors `/admin` et `/api/`).
- **Base de données & Authentification** : Firebase Firestore (base nommée configurée dans `firebase-applet-config.json`) et Firebase Authentication (Google Sign-In).

---

## 4. Configuration & Variables d’environnement

Copiez `.env.example` ou configurez les secrets côté serveur (ne jamais commiter de clé secrète dans le dépôt) :

| Variable | Rôle | Défaut / Obligatoire |
| --- | --- | --- |
| `DEMO_MODE` | Active (`"true"`) ou désactive (`"false"`) le mode démonstration côté serveur | `"true"` en préprod, `"false"` en prod |
| `APP_URL` | URL publique canonique HTTPS (utilisée pour `sitemap.xml` / `robots.txt`) | Recommandé en prod |
| `RESEND_API_KEY` | Clé API Resend pour les accusés de réception et alertes email | Optionnel |
| `NOTIFICATION_FROM_EMAIL` | Adresse d’expédition vérifiée (ex. `reservations@xavierahotel.com`) | Optionnel |
| `RECEPTION_NOTIFICATION_EMAIL` | Boîte de réception recevant les alertes de nouvelles demandes | Optionnel |

---

## 5. Accès au Back-Office (`/admin`) et Rôles RBAC

Aucune inscription publique n’est autorisée sur `/admin`.

1. **Premier Administrateur (`super_admin`)** :
   - Connectez-vous sur `/admin` via Google avec l’adresse de démarrage autorisée (`i2msupdecocameroun@gmail.com`).
   - Le profil `super_admin` est automatiquement initialisé dans `/users/{uid}` et journalisé dans `activityLogs`.
2. **Inviter des collaborateurs** :
   - Depuis **Utilisateurs & Rôles** dans `/admin`, le `super_admin` crée une invitation (`staffInvites`) en précisant l’adresse Google du collaborateur et son rôle.
   - Lors de sa première connexion Google sur `/admin`, le collaborateur réclame automatiquement son invitation et obtient exactement le rôle attribué.
3. **Matrice des 5 rôles** :
   - `super_admin` : accès complet, paramètres globaux, gestion Démo (injection/purge `isDemo`), gestion des utilisateurs, suppression.
   - `manager` (Direction) : gestion des demandes, validation des contenus, rapports et journaux.
   - `reception` : traitement des demandes de réservation et de devis, notes internes, historique et export CSV.
   - `marketing` : gestion des chambres, prestations, galerie, offres & Journal (`kind: 'offer' | 'news'`), FAQ, pages et SEO (aucun accès aux données PII clients ni aux paramètres).
   - `viewer` (Lecture seule) : consultation des demandes, statistiques et journaux sans modification.

---

## 6. Règles de sécurité, Index Firestore & Tests

- Règles déployées depuis `firestore.rules` (validées via `npx eslint firestore.rules`).
- Index composites documentés dans `firestore.indexes.json`.
- Modèle de données complet dans `firebase-blueprint.json`.
- Scénarios de tests de sécurité dans `firestore.rules.test.ts` et tests unitaires exécutables par :
  ```bash
  npx tsx --test tests/validation.test.ts
  ```

---

## 7. Commandes locales & Vérification

```bash
npm install
npm run lint                   # Vérification TypeScript
npm run dev                    # Lance Express + Vite sur http://localhost:3000
npm run build                  # Compile le frontend dans dist/
NODE_ENV=production npm start  # Lance le serveur Node.js de production
```

---

## 8. Mise en production & Bascule hors Mode Démo

1. **Hébergement Cloud Run / Node.js 22+** :
   - Exécuter `npm run build` lors du build d’image, puis `npm start` (`NODE_ENV=production`, port `3000` ou `PORT` injecté).
2. **Domaine officiel & HTTPS** :
   - Configurer le domaine canonique (ex. `https://xavierahotel.com`), activer le certificat TLS/HTTPS et rediriger `www` vers le domaine canonique.
   - Définir `APP_URL` avec l’URL canonique exacte et ajouter le domaine dans **Firebase Authentication → Settings → Authorized domains**.
3. **Checklist Go / No-Go & Purge Démo avant ouverture publique** :
   - [ ] Coordonnées officielles vérifiées (adresse Tropicana exacte, téléphone principal, WhatsApp, email officiel, lien Maps) et cases « Confirmé » cochées dans `/admin`.
   - [ ] Classification officielle (`***`) confirmée ou retirée dans `/admin`.
   - [ ] Chambres réelles, tarifs FCFA validés (ou mention « Sur demande »), prestations, espaces événementiels et photographies authentiques publiés en remplacement des fichiers `/assets/demo/*`.
   - [ ] Statuts, procédure de réponse et notifications de la réception validés sur `/admin`.
   - [ ] Purge sélective des enregistrements `isDemo === true` exécutée depuis `/admin` (mot-clé `SUPPRIMER DEMO`), puis `demoModeEnabled` basculé sur `false` et variable `DEMO_MODE="false"` appliquée côté serveur.
   - [ ] Politique de confidentialité, durée de conservation et tests mobiles/clavier/Search Console (`/sitemap.xml`) validés.
