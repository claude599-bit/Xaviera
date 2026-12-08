# Spécification de sécurité Firestore — Xaviera Hôtel

## 1. Invariants de données (Data Invariants)

1. **Isolation stricte des données personnelles (PII)** : Les collections `reservationRequests` et `eventRequests` contiennent les noms, numéros de téléphone et emails des clients. Les visiteurs publics peuvent uniquement *créer* une demande avec le statut initial `'nouvelle'` (ou `'nouvelle'` pour événement) et `privacyAccepted == true` ; ils ne peuvent jamais lire, lister, modifier ou supprimer aucune demande.
2. **Séparation des rôles RBAC** :
   - `super_admin` (et l'administrateur initial vérifié `i2msupdecocameroun@gmail.com` avec `email_verified == true`) : contrôle total (paramètres globaux, invitations, utilisateurs, contenus, demandes, journaux).
   - `manager` : consultation globale, gestion des contenus, chambres, services, offres, galeries, FAQ, demandes de réservation et événementielles, journaux. Ne peut pas modifier les rôles `super_admin` ni créer d'autres admins.
   - `reception` : lecture/mise à jour des demandes de réservation, demandes événementielles et notifications. Aucun droit d'écriture sur les paramètres globaux, utilisateurs ou contenus CMS.
   - `marketing` : gestion des chambres, services, espaces événementiels, offres, galeries, pages, FAQ et témoignages. Aucun accès en lecture ni écriture aux demandes clients (`reservationRequests`, `eventRequests`), utilisateurs ou paramètres globaux.
   - `viewer` : lecture seule sur les demandes et rapports (aucune mutation autorisée).
3. **Prévention de l'auto-élévation de privilèges** : Un utilisateur authentifié ne peut jamais modifier son propre champ `role` ou `active` dans `/users/{uid}`. La création initiale de `/users/{uid}` n'est autorisée que pour l'administrateur initial vérifié ou via une invitation active dans `/staffInvites/{inviteId}` dont l'email vérifié et le rôle correspondent exactement.
4. **Intégrité des contenus publics** : Les visiteurs anonymes ne peuvent lire (`get` / `list`) les documents de `roomCategories`, `services`, `eventSpaces`, `offers`, `galleryItems`, `pages`, `faqs` que si `resource.data.published == true` (et `verifiedByManagement == true` pour `testimonials`).
5. **Intégrité temporelle et immuabilité** : `createdAt` et `updatedAt` doivent égaler `request.time` lors de la création ; `createdAt` et `referenceCode` sont immuables après création. Les journaux (`history`, `activityLogs`) sont strictement append-only (aucun update/delete).
6. **Limites volumétriques** : Tous les champs texte et tableaux ont des bornes `.size()` strictes synchronisées avec `firebase-blueprint.json`, et `hasOnly` / `affectedKeys().hasOnly(...)` bloquent les champs fantômes.

## 2. Les 12 Payloads Hostiles (« Dirty Dozen »)

1. **P01 — Lecture PII anonyme (`reservationRequests`)** : Un visiteur non connecté tente `get` ou `list` sur `/reservationRequests` pour extraire les numéros et emails des clients. -> **Attendu : `PERMISSION_DENIED`**.
2. **P02 — Auto-élévation de rôle (`users`)** : Un employé `reception` tente de mettre à jour `/users/{ownUid}` avec `{ role: "super_admin" }`. -> **Attendu : `PERMISSION_DENIED`**.
3. **P03 — Usurpation d'email non vérifié** : Un token avec `email == "i2msupdecocameroun@gmail.com"` mais `email_verified == false` tente d'écrire dans `/hotelSettings/main`. -> **Attendu : `PERMISSION_DENIED`**.
4. **P04 — Raccourci de statut client (`reservationRequests`)** : Un visiteur public crée une demande de réservation avec `status: "confirmee"` au lieu de `"nouvelle"`. -> **Attendu : `PERMISSION_DENIED`**.
5. **P05 — Injection de champ fantôme (Shadow Update)** : Un utilisateur `marketing` met à jour `/roomCategories/suite` en ajoutant `{ internalAuditBypass: true }`. -> **Attendu : `PERMISSION_DENIED`**.
6. **P06 — Accès marketing aux réservations (PII)** : Un utilisateur `marketing` tente `list` sur `/reservationRequests`. -> **Attendu : `PERMISSION_DENIED`**.
7. **P07 — Modification par `viewer`** : Un utilisateur `viewer` tente de modifier le statut d'une demande dans `/reservationRequests/req1`. -> **Attendu : `PERMISSION_DENIED`**.
8. **P08 — Écriture de contenu non publié en lecture publique** : Un visiteur anonyme tente `get` sur `/roomCategories/draft_room` où `published == false`. -> **Attendu : `PERMISSION_DENIED`**.
9. **P09 — Falsification d'horodatage (`createdAt`)** : Un client tente de créer une demande avec `createdAt` fixé à une date passée (`Timestamp(2020-01-01)`) au lieu de `request.time`. -> **Attendu : `PERMISSION_DENIED`**.
10. **P10 — Empoisonnement d'ID de document (ID Poisoning)** : Un attaquant tente de créer `/reservationRequests/invalid$id/../admin` ou un ID > 128 caractères. -> **Attendu : `PERMISSION_DENIED`**.
11. **P11 — Mutation du journal d'audit (`activityLogs`)** : Un `manager` tente de modifier ou supprimer un document dans `/activityLogs/{logId}`. -> **Attendu : `PERMISSION_DENIED`**.
12. **P12 — Empoisonnement de taille / tableau (`roomCategories`)** : Un utilisateur tente d'injecter un tableau `amenities` de 50 éléments ou une chaîne `description` de 50 000 caractères. -> **Attendu : `PERMISSION_DENIED`**.

## 3. Matrice de tests associée

Les tests correspondants sont implémentés dans `firestore.rules.test.ts` afin de vérifier systématiquement les cas autorisés et le rejet `PERMISSION_DENIED` pour chacun des 12 scénarios.
