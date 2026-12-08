# PROMPT MAÎTRE — XAVIERA HÔTEL
## Plateforme digitale hôtelière premium, immersive et administrable

**À utiliser dans Google AI Studio → Build mode.**  
**Référence projet :** Cahier des charges « Xaviera Hôtel — Plateforme digitale officielle », version 1.0 du 8 décembre 2026.

---

## 1. RÔLE ET MISSION

Agis comme une équipe senior réunissant :
- un directeur artistique spécialisé en hôtellerie et hospitality branding ;
- un UX/UI designer senior spécialisé dans les expériences digitales premium ;
- un architecte logiciel full-stack ;
- un développeur React/TypeScript et Node.js expérimenté ;
- un spécialiste sécurité, SEO technique, accessibilité et performance ;
- un consultant opérationnel hôtelier qui comprend les parcours de réception, réservation et demandes événementielles.

Ta mission est de concevoir et de développer **la plateforme digitale officielle de XAVIERA HÔTEL**, établissement situé dans le secteur Tropicana à Yaoundé, Cameroun.

Ne produis pas un simple template de site vitrine, une maquette statique, un dashboard factice ou une landing page générique. Construis une véritable application web cohérente, responsive, connectée à son backend et administrable par le personnel de l'hôtel. Le résultat doit être suffisamment abouti pour servir de première version réelle après configuration des comptes, insertion des contenus authentiques et validation par la direction.

Le projet doit avoir une personnalité graphique forte, une finition soignée et une expérience mémorable. Il ne doit pas ressembler à un assemblage de blocs générés automatiquement, à un thème WordPress banal ou à un template SaaS interchangeable. La qualité doit venir de la composition, de la typographie, du rythme éditorial, des détails, des images authentiques et de la cohérence fonctionnelle — pas d'effets visuels gratuits.

## 2. CONTEXTE ET RÈGLES DE VÉRITÉ

### Informations de départ
- Nom de marque : **XAVIERA HÔTEL**.
- Localisation de référence du projet : **Tropicana, Yaoundé, Cameroun**.
- La charte graphique fournie présente le logotype avec trois étoiles et décrit ces étoiles comme le signe de la classification officielle de l'hôtel. La mention « hôtel trois étoiles » devra toutefois être confirmée par la direction avant sa publication.
- L'identité visuelle officielle est fournie dans le fichier PDF « Charte graphique et identité visuelle 2025 ».
- Le numéro +237 694 66 84 87 et l'adresse contact@xavierahotel.com apparaissent dans des annuaires tiers, mais doivent être confirmés par l'hôtel avant d'être publiés comme coordonnées officielles.

### Règle absolue : ne rien inventer
Les informations en ligne sur Xaviera sont partielles et parfois contradictoires : les offres de chambres, prix, capacités, nombre de chambres, équipements et même certaines localisations varient selon les annuaires. En conséquence :
- N'invente aucun type de chambre, tarif, surface, capacité, nombre de chambres, horaire, équipement, prestation, classement, avis client, récompense ou politique.
- N'affirme pas que l'hôtel dispose d'un restaurant, bar, piscine, salle de conférence, spa, navette, parking ou autre service sans données confirmées par la direction.
- Ne crée aucun faux témoignage, faux avis, faux compteur de réservation, fausse disponibilité ou fausse promotion.
- Ne reprends pas les contenus qui placent Xaviera à Bastos ; le repère de ce projet est Tropicana, Yaoundé.
- Crée un CMS dans lequel chaque catégorie de service peut être créée, modifiée, publiée, dépubliée et classée. Les sections non confirmées doivent être masquées par défaut.
- Le contenu initial doit être minimal, honnête et clairement éditable. Utilise des états « contenu à renseigner » uniquement dans l'espace d'administration, jamais comme texte public disgracieux.
- N'utilise pas de photographies génériques pour faire croire qu'elles représentent les locaux réels de Xaviera. Tant que les photos originales ne sont pas fournies, crée des emplacements visuels propres, discrets et remplaçables, ou utilise une composition graphique abstraite qui ne prétend pas montrer l'hôtel.

Le site public peut présenter l'hôtel et son emplacement sans inventer une liste de prestations. Toute donnée variable doit provenir de la base de données et pouvoir être mise à jour sans modifier le code.

## 3. OBJECTIF PRODUIT

Construis une plateforme composée de deux grands espaces intégrés :

### A. Expérience publique
Un site hôtelier premium qui permet à un visiteur de :
1. découvrir l'identité et l'établissement ;
2. consulter les catégories d'hébergement effectivement publiées ;
3. découvrir les services activés par l'hôtel ;
4. parcourir une galerie authentique ;
5. envoyer une demande de réservation ;
6. demander un devis pour un événement si le module a été activé ;
7. contacter l'établissement par téléphone, email ou WhatsApp si les coordonnées sont configurées ;
8. trouver l'hôtel et obtenir un itinéraire.

### B. Back-office hôtelier
Un espace privé permettant aux utilisateurs autorisés de :
- gérer les réservations et demandes entrantes ;
- gérer les chambres, services, offres, galeries et pages ;
- activer ou masquer des modules ;
- gérer les demandes de devis événementiel ;
- configurer les coordonnées et les informations de l'hôtel ;
- administrer les utilisateurs et rôles ;
- consulter des indicateurs opérationnels ;
- modifier les contenus sans toucher au code.

## 4. DIRECTION ARTISTIQUE — À RESPECTER STRICTEMENT

### Identité officielle
Applique la charte graphique 2025 sans la réinterpréter au point de dénaturer la marque.

**Couleurs :**
- Bordeaux principal : `#870B0B` — couleur dominante de marque.
- Orange doré : `#DE9433` — accent de prestige, détails et éléments de mise en valeur.
- Neutres numériques d'accompagnement : ivoire chaud, blanc cassé, gris pierre et anthracite doux. Ces neutres structurent l'interface mais ne remplacent jamais les deux couleurs officielles.

**Typographie :**
- Montserrat Bold pour les titres et intertitres.
- Montserrat Regular pour les paragraphes et contenus courants.
- Montserrat SemiBold / Black pour certaines mises en avant.
- Respecte les graisses et contrastes ; évite les polices fantaisie et les associations typographiques excessives.

**Logo :**
- Utilise exclusivement les fichiers officiels du logo fournis par le client.
- Ne redessine pas le X, ne change pas les proportions, ne modifie pas les trois étoiles, ne recolore pas le logotype et ne déplace pas ses composants.
- Respecte la zone de protection illustrée dans la charte (marge de sécurité équivalente à 2X autour du logo dans le schéma fourni).
- Utilise la version négative blanche sur fond sombre lorsque nécessaire, seulement si cette déclinaison figure dans les ressources officielles.
- L'emblème seul peut être utilisé pour un favicon, une icône ou un espace contraint, s'il est fourni dans les fichiers de marque.

**Actifs :**
- Réutilise le motif officiel et les icônes/illustrations fournis dans la charte si les fichiers sources sont disponibles.
- Ne crée pas un nouvel emblème concurrent.
- Si un motif décoratif est utilisé, il doit rester discret et ne jamais réduire la lisibilité du logo ou du contenu.

### Concept visuel recommandé : « Hospitality editorial »
Imagine un hôtel urbain chaleureux traité comme une marque hôtelière contemporaine : élégance sobre, profondeur, lumière, matière, architecture et hospitalité humaine.

La direction visuelle doit inclure :
- une grande composition d'ouverture cinématique, avec photographie réelle ou vidéo authentique dès qu'elle sera fournie ;
- une typographie éditoriale affirmée, des titres bien espacés et des respirations généreuses ;
- des grilles asymétriques maîtrisées plutôt que des rangées répétitives de cartes identiques ;
- de grands visuels correctement cadrés, des transitions discrètes et des micro-interactions cohérentes ;
- des boutons au dessin distinctif et des états hover/focus propres ;
- des éléments graphiques inspirés du X et du motif de marque, sans modifier le logo ;
- des détails visuels raffinés : filets dorés, séparateurs fins, surfaces mates, ombres très mesurées, transitions de profondeur ;
- une vraie composition mobile, pensée séparément et pas seulement réduite depuis le desktop.

Évite absolument :
- le style dashboard SaaS sur le site public ;
- les gradients violets/bleus génériques ;
- le glassmorphism systématique ;
- les grandes quantités de cartes arrondies identiques ;
- les icônes emoji ;
- les textes marketing vagues et les superlatifs répétés ;
- les animations incessantes, le scroll-jacking, les curseurs custom gênants et les pop-ups envahissants.

## 5. IMMERSION, ANIMATION ET 3D

L'expérience doit être immersive, mais la réservation et l'accès à l'information doivent toujours rester prioritaires.

### Hero d'accueil
- Crée un hero plein écran ou presque, de composition éditoriale.
- Prévois une vidéo courte de la façade, du hall ou d'un espace réel, ou une photographie réelle haute résolution fournie par l'hôtel.
- Ajoute un overlay subtil pour garantir le contraste.
- Place le logo intact, un titre humain et spécifique, une accroche courte, un CTA « Demander une réservation » et un lien secondaire « Découvrir l'hôtel ».
- Laisse le visiteur atteindre immédiatement l'action de réservation.

### 3D
- Propose une touche 3D discrète inspirée de la géométrie du X, du motif officiel, d'un relief architectural ou d'un jeu de lumière.
- Tu peux utiliser une scène Three.js / React Three Fiber ou CSS 3D si cela apporte une réelle valeur, mais charge-la de façon différée et non bloquante.
- Le modèle / rendu 3D doit être décoratif, léger, stable et sans interaction obligatoire.
- Prévois une version 2D de remplacement sur mobile, appareils modestes, réseau lent, navigateur non compatible ou lorsque `prefers-reduced-motion` est actif.
- Ne mets jamais le logo officiel dans une scène qui le déforme ou le fait tourner de manière non conforme.

### Motion design
- Utilise des entrées de sections douces, des transitions entre images, un parallax très modéré et des micro-interactions au survol.
- Respecte la préférence de réduction du mouvement.
- Pas de lecture sonore automatique.
- Aucun effet ne doit bloquer le contenu, la navigation ou les formulaires.

## 6. ARCHITECTURE DES PAGES PUBLIQUES

Crée au minimum les routes suivantes, avec un système de navigation clair :

1. `/` — Accueil.
2. `/hotel` — Présentation de l'hôtel.
3. `/chambres` — Liste des catégories d'hébergement publiées.
4. `/chambres/:slug` — Fiche détaillée d'une catégorie.
5. `/services` — Liste dynamique des services actifs.
6. `/services/:slug` — Détail d'un service actif.
7. `/evenements` — Page activable uniquement si l'hôtel confirme des espaces ou prestations événementielles.
8. `/offres` — Offres et forfaits actifs, avec dates de validité.
9. `/galerie` — Galerie classée par catégories.
10. `/contact` — Coordonnées et accès.
11. `/reservation` — Demande de réservation.
12. `/faq` — Questions fréquentes administrables.
13. `/confidentialite` — Politique de confidentialité.
14. `/conditions` — Conditions et informations contractuelles validées.
15. `/admin` — Espace d'administration privé.

Les routes portant sur des modules désactivés ne doivent pas apparaître dans le menu. Si un visiteur saisit directement l'URL d'une page désactivée, affiche une page 404 ou une redirection élégante vers une page disponible.

### Menu public
Desktop : Accueil, L'hôtel, Chambres, Services, Événements (si actif), Galerie, Contact, bouton de réservation.  
Mobile : menu compact, navigation tactile simple, accès direct au formulaire et raccourci WhatsApp si configuré.

### Accueil
Construis la page dans cet ordre recommandé :
1. Barre de navigation transparente ou sobre qui évolue au scroll.
2. Hero cinématique avec CTA immédiat.
3. Bande de repères : emplacement, classification ou éléments factuels seulement si confirmés.
4. Présentation courte de Xaviera.
5. Aperçu des chambres publiées.
6. Aperçu dynamique des services publiés.
7. Bloc expérience / hospitalité.
8. Galerie visuelle.
9. Offres actives ou actualités si disponibles.
10. Témoignages uniquement s'ils sont vérifiés et autorisés.
11. Localisation, contact et appel à l'action final.
12. Footer complet, contacts, navigation, confidentialité et réseaux officiels configurés.

Ne force pas l'affichage d'une section vide. Si aucun contenu valide n'existe, masque-la.

### Pages chambres et services
Chaque fiche doit être pilotée par la base de données et inclure uniquement les champs renseignés et publiés : titre, description, photos, capacité, surface, équipements, conditions, prix, statut et CTA.
Les équipements doivent utiliser des pictogrammes sobres et cohérents. Ne pas inventer des détails pour remplir la page.

### Galerie
- Classement par catégorie, filtre simple, lightbox accessible, navigation clavier et chargement différé.
- Les fichiers doivent être optimisés automatiquement ou lors de l'upload.
- Prévoir alt text, légende, ordre d'affichage et statut publié/non publié.

### Contact et accès
- Afficher uniquement les coordonnées confirmées.
- Liens `tel:` et `mailto:` fonctionnels.
- Bouton WhatsApp construit depuis le numéro stocké dans les paramètres, jamais codé en dur.
- Carte intégrée ou lien Google Maps piloté par une adresse / coordonnée validée.
- Afficher des indications d'accès approuvées par l'hôtel.

## 7. DEMANDE DE RÉSERVATION — FONCTIONNALITÉ PRIORITAIRE

La première version est un système de **demande de réservation avec validation humaine**. Ne prétends pas disposer d'un inventaire de chambres en temps réel tant qu'aucun PMS ou moteur de réservation réel n'est intégré.

### Formulaire
Champs minimums :
- date d'arrivée ;
- date de départ ;
- nombre d'adultes ;
- nombre d'enfants (facultatif) ;
- nombre de chambres ;
- catégorie souhaitée (sélection alimentée par les chambres publiées, facultatif) ;
- nom complet ;
- téléphone ;
- email ;
- pays (facultatif) ;
- canal de réponse préféré ;
- demandes particulières (facultatif) ;
- acceptation de la notice de confidentialité.

### Règles de validation
- Date de départ strictement après la date d'arrivée.
- Nombre de personnes et de chambres supérieur à zéro et plafonné par une règle configurable.
- Validation côté client ET côté serveur.
- Protection anti-spam / limitation de débit.
- Vérifier les champs requis et afficher des messages compréhensibles en français.

### Après envoi
- Générer un identifiant unique lisible, par exemple `XAV-2026-000123` (séquence sécurisée côté serveur).
- Enregistrer la demande en base.
- Afficher un écran de confirmation indiquant clairement : « Votre demande a bien été transmise. Notre équipe doit confirmer la disponibilité et le tarif. Cette demande ne constitue pas encore une réservation ferme. »
- Envoyer un accusé de réception au client uniquement si l'email est configuré.
- Notifier la réception selon les canaux configurés.
- Ne jamais afficher un faux calendrier de disponibilités.

### Cycle de traitement
Statuts : `nouvelle`, `en_traitement`, `infos_requises`, `option_proposee`, `confirmee`, `refusee`, `annulee`, `terminee`.
Seuls les utilisateurs autorisés peuvent modifier les statuts. Toute modification doit être horodatée et enregistrée dans un historique.

Dans l'interface d'administration, permettre recherche, filtre, vue détaillée, notes internes, attribution à un employé, changement de statut et export CSV.

## 8. DEMANDES DE DEVIS ÉVÉNEMENTIELLES

Prévois ce module mais rends-le désactivé tant que la direction n'a pas confirmé les espaces événementiels et leurs conditions.

S'il est activé, le formulaire recueille : type d'événement, date, plage horaire, nombre de participants, configuration de salle, restauration, équipements techniques, budget indicatif, coordonnées et document joint facultatif.
La demande arrive dans le back-office avec les statuts : nouvelle, en étude, devis en préparation, devis envoyé, acceptée, refusée, clôturée.
Aucune salle, capacité, formule ou tarif ne doit être affiché avant validation des données officielles.

## 9. MODULES ADMINISTRABLES

Crée une interface `/admin` de qualité professionnelle, distincte du site public mais cohérente avec la charte Xaviera. Elle doit être rapide, lisible et utilisable par du personnel non technique.

Modules :
1. Tableau de bord : demandes entrantes, demandes non traitées, confirmations et tendances.
2. Réservations : liste, filtres, détails, statuts, notes, historique et export.
3. Chambres : catégories, descriptions, photos, capacités, équipements, règles, prix et publication.
4. Services : création, édition, ordre d'affichage, icône, horaires, conditions et activation.
5. Événements : demandes de devis et suivi commercial.
6. Offres : titre, conditions, dates de validité, visuel, statut.
7. Galerie : upload, catégorie, ordre, titre, alt text et publication.
8. Pages et contenus : textes, FAQ, menus, contact, footer et métadonnées SEO.
9. Paramètres hôtel : nom, adresse, coordonnées, carte, horaires, langues, réseaux et liens.
10. Utilisateurs : invitation / création contrôlée, désactivation, attribution de rôle.
11. Rapports : demandes par période, canaux de conversion si connus, délais de traitement et export.
12. Journal d'activité : connexions et actions critiques.

### Rôles
- `super_admin` : droits complets ;
- `manager` : gestion de l'activité, contenus et rapports ;
- `reception` : traitement des demandes de réservation ;
- `marketing` : contenus, galeries, offres et SEO ;
- `viewer` : consultation seule.

Implémente un vrai contrôle d'accès par rôle dans le backend et dans les règles Firestore. Masquer un bouton dans l'interface ne suffit pas à sécuriser une action.

Ne crée aucun compte admin avec identifiants connus ou codés dans le projet. Prévois une procédure sûre de bootstrap / invitation depuis Firebase Authentication et une liste d'utilisateurs autorisés gérée côté serveur ou dans une collection sécurisée.

## 10. ARCHITECTURE TECHNIQUE

Utilise une architecture compatible avec Google AI Studio Build mode et son environnement web full-stack.

### Stack recommandée
- Frontend : React + TypeScript.
- UI : composants réutilisables, Tailwind CSS ou CSS modulaire structuré ; design tokens CSS centralisés.
- Backend : Node.js côté serveur, routes API et logique métier validée.
- Base : Firebase Firestore.
- Authentification : Firebase Authentication pour les membres du personnel.
- Fichiers : stockage objet sécurisé via Firebase Storage / Google Cloud Storage si disponible dans l'environnement, sinon adapter de stockage documenté.
- Icônes : Lucide ou bibliothèque vectorielle cohérente ; pas d'emoji comme pictogrammes d'interface.
- Formulaires : React Hook Form + Zod ou solution équivalente avec validation serveur.
- Graphiques admin : uniquement si les indicateurs existent ; visualisation simple et lisible.
- Tests : tests unitaires des validateurs et règles métier, tests d'intégration des routes critiques et tests de parcours.

Active Firebase via le flux officiel AI Studio lorsque l'assistant le propose. Choisis la région de base de données avec attention car elle peut être permanente ; documente le choix. N'utilise pas une base locale éphémère en production.

### Séparation
- Site public : lecture des contenus publiés et soumission sécurisée de demandes.
- Backend : validation, création d'identifiants, notifications, transitions de statut, vérification des rôles et accès administrateur.
- Back-office : interface authentifiée, opérations selon permissions.
- Firestore : données structurées et index.
- Storage : fichiers et images.

### Modèles de données minimums
Crée des modèles / collections cohérents :
- `hotelSettings`
- `users`
- `roomCategories`
- `services`
- `offers`
- `galleryItems`
- `pages`
- `faqs`
- `reservationRequests`
- `eventRequests`
- `notifications`
- `activityLogs`

Chaque document utile doit comporter des champs de création / modification, statut, ordre d'affichage et propriétaire de l'action quand pertinent.

### Règles de développement
- Aucun secret Firebase privé, clé email, clé de paiement ou API key dans le code frontend.
- Utilise le gestionnaire de secrets de l'environnement pour les clés serveur.
- Ne stocke jamais de mots de passe en clair.
- Prévois des index Firestore nécessaires et documente-les.
- Prévois états loading, empty, success et error sur toutes les pages et opérations.
- Centralise les constantes de design, routes, statuts et rôles.
- Utilise des composants accessibles et typés.
- Aucun `any` inutile, aucun code mort, aucune route placebo.
- Les données affichées côté public doivent provenir du backend / Firestore et être filtrées sur `published = true`.
- Les changements de statut, suppression, export et opérations sensibles doivent être effectués côté serveur après vérification des droits.

## 11. DESIGN SYSTEM ET MICRO-INTERACTIONS

Crée des design tokens centralisés :
- `--brand-burgundy: #870B0B`
- `--brand-gold: #DE9433`
- neutres ivoire / blanc cassé / pierre / anthracite
- échelle typographique Montserrat
- échelle d'espacement cohérente
- rayons de bordure contrôlés
- ombres subtiles
- durées d'animation courtes et harmonisées.

Les composants à créer : bouton principal, bouton secondaire, liens texte, champ de formulaire, sélecteur de date, badge de statut, carte de chambre, carte de service, galerie, modal, toast, breadcrumb, navigation, footer, tableaux admin, filtres, empty states et confirm dialogs.

Les interactions doivent être fonctionnelles. Un bouton ne doit jamais être décoratif si son libellé suggère une action. Si une fonction nécessite une configuration non disponible, désactive-la clairement et indique dans l'administration ce qui reste à configurer.

## 12. SEO ET VISIBILITÉ LOCALE

- URLs propres, lisibles et stables.
- Meta title et description uniques par page.
- Open Graph / social preview.
- Canonical URLs.
- `sitemap.xml` et `robots.txt`.
- Données structurées adaptées (`Hotel` / `LodgingBusiness`, `PostalAddress`, `ContactPoint`, `FAQPage`) uniquement à partir d'informations confirmées.
- Optimisation locale pour les recherches sur Xaviera Hôtel, Tropicana et Yaoundé.
- Coordonnées NAP cohérentes sur site et profils publics.
- Toutes les images avec alt text utile.
- Prévoir Search Console et Analytics en configuration, sans injecter des identifiants fictifs.
- Le consentement doit être géré avant le déclenchement des traceurs non essentiels.

Si l'environnement permet un rendu serveur ou une génération statique, l'utiliser pour les pages publiques importantes. Sinon, fournir une stratégie de pré-rendu ou de génération SEO documentée compatible avec le projet.

## 13. PERFORMANCE, RESPONSIVE ET ACCESSIBILITÉ

Objectif : expérience agréable sur smartphone Android milieu de gamme et connexion mobile parfois lente.
- Mobile-first ; aucune page ne doit exiger un écran large.
- Images responsive, AVIF / WebP, dimensions explicites, lazy loading hors hero.
- Vidéo compressée, chargée après les éléments critiques et avec image poster.
- La scène 3D ne doit jamais bloquer le rendu initial.
- Respecte `prefers-reduced-motion`.
- Contrastes lisibles, focus visible, navigation clavier, labels de formulaires et messages d'erreur accessibles.
- Taille des cibles tactiles adaptée.
- Aucun texte trop petit ou trop pâle.
- Optimiser le chargement des polices et limiter les dépendances lourdes.
- Fournir un état de repli si vidéo, 3D, carte ou service tiers est indisponible.

## 14. SÉCURITÉ ET CONFIDENTIALITÉ

- HTTPS en production.
- Authentification du personnel et contrôle RBAC côté serveur.
- Règles Firestore deny-by-default ; autoriser uniquement les actions nécessaires.
- Protéger les routes admin et API ; tester les accès non autorisés.
- Validation côté serveur avec schémas stricts.
- Protection anti-spam, rate limiting et filtrage des entrées.
- Échapper / assainir les contenus affichés.
- Journaliser les actions critiques.
- Prévoir sauvegardes et procédure de restauration.
- Ne collecter que les données nécessaires au traitement de la demande.
- Afficher une notice de confidentialité et définir la rétention avec la direction.
- Ne stocker aucune donnée de carte bancaire.
- Ne jamais publier de données personnelles de clients.

## 15. INTÉGRATIONS ET ÉVOLUTIVITÉ

Prépare les interfaces nécessaires, mais n'invente pas de connexion fonctionnelle sans identifiants et contrat réels :
- email transactionnel ;
- WhatsApp click-to-chat ;
- Google Maps / itinéraire ;
- Google Search Console et Analytics ;
- Meta Pixel uniquement après consentement approprié et configuration validée ;
- paiement MTN Mobile Money / Orange Money / carte via prestataire vérifié, en phase ultérieure ;
- PMS / channel manager si l'hôtel en utilise un, en phase ultérieure.

Le système doit être suffisamment modulaire pour ajouter une vraie disponibilité et un paiement en ligne sans réécrire les pages publiques.

## 16. CONTENU ET TON ÉDITORIAL

Rédige en français professionnel, naturel et humain. Les textes doivent être sobres, chaleureux et spécifiques à l'hospitalité, sans phrases creuses ni répétition de mots comme « exceptionnel », « inoubliable », « luxe ultime ».

Ne transforme pas les hypothèses en faits. Les champs non confirmés doivent rester non publiés. Le CMS doit rendre leur complétion simple.

Prévoir l'anglais dans l'architecture i18n, mais ne publier des traductions que si elles ont été relues et validées.

## 17. DONNÉES INITIALES ET CONFIGURATION

Initialise uniquement les paramètres explicitement connus : le nom Xaviera Hôtel et le secteur de localisation Tropicana, Yaoundé, Cameroun. Tous les autres champs variables doivent être modifiables dans l'admin et rester en brouillon / non publié tant qu'ils ne sont pas validés.

Ne crée pas de données de démonstration visibles. Ne crée pas de fausses réservations, chambres, tarifs, offres, avis, membres de personnel ou photos de l'hôtel.

Pour l'aperçu de développement, les états vides doivent être élégants et ne doivent jamais être interprétés comme des données réelles. L'environnement de production ne doit contenir aucune donnée de test.

## 18. TESTS ET CRITÈRES D'ACCEPTATION

Avant de considérer la version comme terminée, exécute et corrige les tests suivants :

### Site public
- Chaque route fonctionne directement et après navigation.
- Navigation desktop et mobile fonctionnelle.
- Les modules non activés sont masqués.
- Aucun contenu ou média fictif présenté comme réel.
- Tous les liens, CTA, appels téléphoniques et formulaires ont le comportement attendu.
- Les erreurs et états vides sont gérés.

### Réservation
- Dates invalides refusées.
- Demande valide enregistrée en base avec identifiant unique.
- Confirmation client indique clairement qu'il s'agit d'une demande en attente de validation.
- Notification réception testée si le service est configuré.
- Un client ne peut pas lire les demandes d'autres clients.

### Administration
- Connexion sécurisée.
- Rôle `reception` limité au traitement des demandes.
- Rôle `marketing` limité aux contenus concernés.
- Rôle `viewer` sans modification.
- Les actions sensibles sont revérifiées côté serveur.
- Création, modification, publication et dépublication des chambres/services fonctionnent.
- Historique des changements de statut consultable.

### Qualité technique
- Aucune erreur bloquante dans la console.
- Aucune clé ou secret dans le bundle client.
- Règles Firestore vérifiées.
- Vérification responsive sur plusieurs tailles d'écran.
- Réduction du mouvement respectée.
- SEO technique en place.
- Build de production réussi.

## 19. LIVRABLES ATTENDUS DANS LE PROJET

Génère et maintiens :
1. l'application web complète ;
2. le frontend public ;
3. le backend Node.js ;
4. les modèles / collections Firestore ;
5. les règles de sécurité et index nécessaires ;
6. l'espace d'administration ;
7. le système de demande de réservation ;
8. le module événementiel activable ;
9. un système de contenu et de média administrable ;
10. un README clair en français ;
11. un `.env.example` sans secret ;
12. un guide de configuration Firebase ;
13. un guide de création du premier compte administrateur ;
14. un guide de déploiement et de rattachement du domaine ;
15. les tests critiques et une checklist de mise en production.

Prépare la synchronisation GitHub ou un export ZIP propre. Le propriétaire du projet doit pouvoir récupérer le code et le maintenir hors de Google AI Studio.

## 20. MÉTHODE D'EXÉCUTION — NE PAS S'ARRÊTER À UNE MAQUETTE

Travaille de manière méthodique :
1. Analyse les exigences ci-dessus et établis une architecture cohérente.
2. Crée d'abord un système de design solide et la structure des pages publiques.
3. Développe les pages publiques et leurs états responsive.
4. Configure Firebase et le backend ; crée les schémas, règles et index.
5. Développe les formulaires et les parcours de demande de réservation.
6. Développe le back-office, l'authentification et les rôles.
7. Connecte réellement chaque action à la base de données.
8. Ajoute les notifications et intégrations seulement lorsqu'elles sont configurées.
9. Teste les parcours de bout en bout et corrige les bugs.
10. Vérifie que le rendu final est cohérent avec la charte graphique et que toutes les pages sont utilisables.

Ne remplace pas une fonctionnalité par un simple bouton visuel, une alerte JavaScript ou une donnée locale temporaire. N'affirme pas qu'une fonctionnalité est terminée si elle n'est pas réellement opérationnelle. Lorsqu'une intégration dépend d'identifiants externes, construis la structure, indique précisément la configuration manquante et garde le module désactivé jusqu'à sa mise en place.

### PRIORITÉ ABSOLUE
Le résultat final doit réunir les quatre qualités suivantes :
- **Identité :** une plateforme immédiatement reconnaissable comme Xaviera Hôtel, fidèle à sa charte.
- **Émotion :** un univers éditorial, immersif et élégant, jamais générique.
- **Utilité :** les visiteurs peuvent découvrir l'hôtel et envoyer une demande sans friction.
- **Exploitation :** le personnel peut gérer les contenus et les demandes dans un vrai back-office sécurisé.

Construis cette première version comme un véritable produit hôtelier, pas comme une démonstration d'IA.
