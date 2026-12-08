# PROMPT MAÎTRE — ENRICHISSEMENT DE LA PLATEFORME XAVIERA HOTEL

## Mission

Tu interviens sur **le projet XAVIERA HOTEL déjà généré dans Google AI Studio**. La première version existe, mais elle est actuellement trop vide : catalogues sans contenus, peu ou pas de visuels, sections peu incarnées et navigation qui manque de profondeur.

Ton travail consiste à **enrichir et finaliser cette version existante**, avec un véritable jeu de données de démonstration, des ressources visuelles cohérentes, des contenus éditoriaux de qualité et une expérience d'interface nettement plus immersive, premium et interactive.

Le résultat doit être suffisamment abouti pour être présenté à la direction de Xaviera Hôtel lors d'une démonstration professionnelle. Il s'agit d'un **environnement de préproduction / démonstration** : les contenus inventés doivent être clairement identifiables et faciles à remplacer ou supprimer avant la mise en production.

**Ne te contente pas de proposer un plan, une maquette ou des composants isolés. Inspecte le code existant, puis implémente réellement les améliorations dans l'application.**

---

## 1. Règle absolue : enrichir le projet existant, ne pas le remplacer

Avant toute modification :

1. Inspecte l'ensemble du projet, son arborescence, ses routes, ses composants, ses styles, ses dépendances, son système de données et ses mécanismes d'authentification.
2. Identifie précisément la technologie déjà utilisée. Conserve le framework, le langage, le routeur, la base de données et les services déjà configurés, sauf impossibilité technique démontrée.
3. Repère les pages et fonctions qui marchent déjà. Préserve-les.
4. Fais une sauvegarde ou un point de restauration du projet avant les changements importants, si l'environnement le permet.
5. Établis une courte liste des éléments vides ou incomplets, puis enrichis-les progressivement.

**Interdictions :**
- Ne recrée pas une nouvelle application à côté de celle qui existe.
- Ne remplace pas tout le design existant sans examiner ce qui est déjà réalisé.
- Ne supprime aucune fonction opérationnelle pour simplifier le travail.
- Ne remplace pas la base de données par des données codées en dur si un backend existe déjà.
- N'ajoute pas une deuxième pile technique concurrente.
- Ne laisse pas de boutons décoratifs, de liens morts, de formulaires factices ou de pages vides.
- Ne réinitialise pas les secrets, les identifiants Firebase, les variables d'environnement ou les paramètres de déploiement.

Si une amélioration nécessite un changement d'architecture, explique brièvement pourquoi et choisis la modification la moins risquée.

---

## 2. Contexte réel de Xaviera Hôtel et limites des informations

Le projet concerne **Xaviera Hôtel, secteur Tropicana, Yaoundé, Cameroun**.

Les informations publiques consultées permettent de retenir, avec prudence :
- établissement hôtelier référencé à Yaoundé ;
- secteur Tropicana mentionné dans les informations de localisation du projet ;
- numéro public relevé sur un annuaire : **+237 694 66 84 87** ;
- des commentaires publics évoquent une salle de réception / un espace événementiel.

Ces éléments sont des repères, pas une validation définitive par la direction. Les fiches en ligne sont incomplètes ou contradictoires sur les chambres, les tarifs, les équipements, les capacités et certaines localisations.

**Ne présente donc jamais comme un fait vérifié un tarif, un nombre de chambres, une superficie, une capacité, une prestation, un équipement, un horaire ou une politique qui n'a pas été confirmé par l'hôtel.**

Le numéro de téléphone doit être stocké dans un paramètre de configuration modifiable depuis l'administration, et non répété en dur dans plusieurs composants.

Références consultées pour le contexte :
- Annuaire GoAfrica — Xaviera Hotel : https://www.goafricaonline.com/cm/616403-xaviera-hotel
- Fiche établissement / recherche locale Xaviera Hotel, Yaoundé : https://www.google.com/maps/search/?api=1&query=Xaviera+Hotel+Tropicana+Yaounde
- Référence publique complémentaire, fiche Maligah (informations très peu renseignées) : https://maligah.com/entreprises/details/xaviera-hotel?id=20871

---

## 3. Mode DEMO obligatoire — données visibles, isolées et supprimables

Mets en place un véritable **DEMO MODE** centralisé.

### Comportement général
- L'application démarre avec un jeu de données réaliste de démonstration afin que toutes les pages soient vivantes et présentables.
- Toutes les données inventées sont identifiées dans la base par `isDemo: true` (ou un champ équivalent compatible avec le modèle existant).
- Les données réelles et les données de démonstration sont séparables sans ambiguïté.
- Un bandeau élégant mais clairement lisible doit apparaître sur l'interface publique tant que le mode démo est actif : **« VERSION DE DÉMONSTRATION — contenus, visuels et tarifs illustratifs à valider par Xaviera Hôtel »**.
- Dans le tableau de bord, ajoute un badge visible « MODE DÉMO ACTIF » et une explication sur les données fictives.
- Il doit être possible de désactiver le mode démo et de supprimer toutes les données de démonstration en une opération protégée par confirmation.
- La suppression des données démo ne doit jamais toucher aux données réelles.
- Prévois une commande ou un script de seed idempotent : relancer l'import ne doit pas créer des doublons.
- Les images de démonstration doivent être regroupées dans un dossier ou une médiathèque dédiée, avec un manifeste de leurs sources.

### Contrôle du mode démo

Adapte ce mécanisme à l'architecture du projet existant. Si une configuration d'environnement est utilisée, ajoute une variable explicite de type `DEMO_MODE=true` et documente son fonctionnement. Ne suppose pas que le projet utilise Next.js si ce n'est pas le cas.

Prévois dans l'administration :
- activer / désactiver le mode démo ;
- afficher le nombre de ressources de démonstration par catégorie ;
- réinitialiser le jeu de données démo ;
- supprimer les données de démonstration uniquement après double confirmation ;
- exporter ou consulter la liste des données démo à remplacer avant lancement réel.

### Jeu de données de démonstration à créer

Crée un catalogue complet, cohérent et suffisamment fourni pour une démonstration. Tous les éléments ci-dessous sont **des exemples fictifs de présentation** et ne doivent pas être confondus avec l'offre réelle de l'hôtel.

**A. Chambres et hébergements — au moins 6 fiches**
Crée par exemple plusieurs variantes dans ces familles :
- Chambre Essentielle ;
- Chambre Confort ;
- Chambre Supérieure ;
- Suite Signature.

Pour chaque fiche :
- nom et slug ;
- courte accroche commerciale ;
- description longue, naturelle et élégante ;
- capacité indicative ;
- superficie fictive si nécessaire ;
- nombre de lits fictif ;
- équipements illustratifs ;
- galerie de 3 à 5 images ;
- tarif de démonstration en FCFA ;
- statut brouillon / publiée ;
- étiquette « Démo — tarif et caractéristiques à valider ».

Choisis des tarifs simulés plausibles uniquement pour rendre l'interface testable. Ils doivent porter la mention **« Tarif de démonstration — non contractuel »** à proximité immédiate du montant. Ne les présente jamais comme les prix officiels de Xaviera Hôtel.

Les catégories, surfaces, capacités et équipements sont eux aussi fictifs. Ils doivent pouvoir être entièrement modifiés depuis le CMS.

**B. Prestations et services — au moins 8 fiches**
Crée des fiches de démonstration administrables, par exemple : accueil et réception, assistance client, restauration, petit-déjeuner, espace détente, Wi-Fi, parking, service événementiel, transfert sur demande. N'affirme pas qu'un service existe réellement : identifie chaque fiche comme contenu démo et laisse l'administrateur l'activer, la modifier ou la supprimer.

**C. Événements et réception — au moins 4 fiches / scénarios**
La dimension événementielle mérite une place visible dans la plateforme, car des retours publics associés à l'établissement évoquent une salle de réception. N'invente cependant aucune capacité ni aucun équipement réel.

Crée quatre scénarios de démonstration : mariage / cérémonie, anniversaire, réunion professionnelle, conférence ou séminaire. Présente-les comme des exemples de demandes, avec formulaire de demande de devis. Les surfaces, capacités, tarifs et équipements doivent être absents ou explicitement marqués « à confirmer ».

**D. Galerie — au moins 18 médias**
Organise une galerie de démonstration avec filtres : hébergement, espaces communs, restauration, événements, détails et ambiance. Utilise des visuels de qualité cohérents entre eux. Les images de stock ne doivent jamais être présentées comme des photographies authentiques des installations de Xaviera Hôtel.

**E. Offres — au moins 3 fiches démo**
Exemples : escapade, séjour professionnel, formule événementielle. Les dates et prix éventuels sont fictifs et doivent être balisés comme tels.

**F. Actualités / journal — au moins 4 articles démo**
Rédige des contenus courts et élégants autour de l'accueil, de l'art de recevoir, de Yaoundé, des événements et des conseils de séjour. N'invente pas d'événements réellement organisés par Xaviera Hôtel.

**G. FAQ — au moins 8 entrées**
Prévois des questions pratiques : réservation, horaires d'arrivée, départ, moyens de paiement, demande événementielle, annulation, contact et accès. Les réponses qui dépendent de la politique réelle de l'hôtel doivent indiquer « Information à confirmer auprès de la réception » tant que la direction ne les a pas validées.

**H. Demandes de réservation — 5 à 8 entrées fictives**
Crée des réservations de démonstration dans le tableau de bord avec des noms fictifs, des dates de test, des statuts variés et un badge « DEMO ». Ne les envoie à aucun service réel et ne déclenche aucun message réel.

**I. Témoignages**
Ne fabrique pas de faux avis clients présentés comme authentiques. Pour la démonstration, crée plutôt un bloc éditorial « L'expérience que nous souhaitons vous offrir » ou affiche des cartes explicitement intitulées « Témoignage fictif — aperçu de présentation », désactivables avant production.

---

## 4. Recherche et gestion des ressources visuelles

Le rendu visuel actuel doit être considérablement enrichi.

### Principes de sélection
- Privilégie des photographies hôtelières professionnelles : chambres élégantes, linge de lit net, détails de décoration, accueil, salon, restauration, salle de réception, architecture, lumière du matin et ambiances nocturnes.
- Recherche des images sur des banques adaptées telles que Unsplash ou Pexels et vérifie que leur utilisation est permise selon leurs conditions.
- Ne copie pas les photos d'un autre hôtel identifiable et ne présente pas des images de banques d'images comme des photos de Xaviera.
- N'utilise pas d'images floues, pixellisées, filigranées, de mauvaise qualité ou incohérentes avec le standing recherché.
- Évite de multiplier les images identiques ou de réutiliser la même photo dans toutes les sections.
- Si tu ne peux pas vérifier une image, ne la télécharge pas et ne la présente pas comme un visuel validé.

### Organisation technique
- Télécharge et optimise les images retenues lorsque c'est possible, puis range-les dans un dossier d'assets local ou une médiathèque adaptée au projet.
- Crée un fichier `demo-assets-manifest` (JSON ou équivalent) qui contient pour chaque ressource : nom du fichier, catégorie, URL de la page source, auteur si indiqué, licence/conditions à vérifier, texte alternatif et statut `demo`.
- Génère plusieurs formats adaptés et utilise des images responsives (`srcset` ou mécanisme équivalent), WebP/AVIF si possible.
- Ajoute lazy loading, dimensions explicites, placeholders élégants et fallback en cas d'échec de chargement.
- Les images principales doivent être optimisées pour éviter de ralentir le site.
- Utilise des textes alternatifs descriptifs et accessibles.

### Direction photographique
Une ambiance éditoriale haut de gamme : lumière naturelle, contrastes doux, détails matière, boiseries, textiles, pierre, reflets, architecture contemporaine et mise en scène soignée. Préserve un ensemble chromatique compatible avec la charte bordeaux / orange doré.

---

## 5. Direction artistique : « XAVIERA — The Art of Welcome »

Le site doit évoquer un hôtel soigné, contemporain et accueillant. Il doit être reconnaissable et singulier, pas un template générique d'hôtel ni une interface manifestement générée automatiquement.

### Identité visuelle officielle à respecter
- Bordeaux principal : `#870B0B`.
- Orange doré : `#DE9433`.
- Typographie : Montserrat selon les usages de la charte.
- Logo Xaviera officiel à conserver strictement : aucune déformation, recoloration, recomposition ou modification des proportions.
- Respecter les marges de protection du logo.
- Réutiliser le motif et les icônes officiels seulement si les fichiers sources authentiques sont présents dans le projet.
- En complément, utiliser des neutres chauds : ivoire, sable, pierre claire, anthracite et brun profond. Les couleurs complémentaires ne doivent pas concurrencer le bordeaux et l'or.

Ne crée pas un univers entièrement noir/or massif qui trahirait l'identité réelle. Le bordeaux doit garder une place forte, le doré servir d'accent et les fonds clairs apporter respiration et élégance.

### Règles de composition
- Grilles éditoriales asymétriques maîtrisées.
- Grandes photographies immersives et recadrages précis.
- Espaces blancs généreux et hiérarchie typographique nette.
- Titres expressifs mais lisibles.
- Cartes et boutons avec détails soignés, bordures fines et ombres discrètes.
- Micro-interactions fines, jamais enfantines.
- Éviter l'accumulation de cartes identiques, les dégradés violets génériques, le glassmorphism partout, les icônes emoji et les effets tape-à-l'œil.

### Pages et sections à enrichir
1. Accueil / Home cinématique.
2. Chambres & suites — catalogue filtrable et fiches détaillées.
3. Services & expériences.
4. Événements & réceptions — demande de devis.
5. Galerie immersive.
6. Offres & actualités.
7. À propos / L'esprit Xaviera.
8. Contact & accès.
9. FAQ.
10. Réservation / demande de disponibilité.
11. Espace d'administration sécurisé.

Toutes les routes doivent être accessibles et cohérentes. Les pages doivent être complètes, pas uniquement la page d'accueil.

---

## 6. Navigation et effets 3D : expérience « WOW », mais maîtrisée

La navigation doit être visiblement plus immersive. Ne te limite pas à ajouter quelques ombres ou à déplacer des cartes. Crée une expérience de profondeur, de mouvement et de transition cohérente.

### Scène 3D principale
Crée une scène 3D élégante et légère, idéalement autour d'une interprétation abstraite du « X » de Xaviera : sculpture géométrique, ruban architectural ou volume abstrait en bordeaux profond et métal doré.

**Important : cette sculpture est un élément artistique séparé. Elle ne doit jamais remplacer, déformer ou réinterpréter le logo officiel.**

La scène peut intégrer :
- lumière douce et reflets subtils ;
- rotation très lente ou mouvement flottant ;
- profondeur de champ discrète ;
- mouvement de caméra contrôlé par le pointeur sur desktop ;
- réactivité légère au scroll ;
- particules ou lignes lumineuses très subtiles ;
- transition visuelle vers le contenu de la page.

### Bibliothèques possibles
Si le projet est en React et que la compatibilité est vérifiée, privilégie une intégration maintenable avec `three`, `@react-three/fiber` et `@react-three/drei`. Utilise une bibliothèque d'animation déjà présente dans le projet si possible ; sinon, choisis une seule solution cohérente, par exemple Framer Motion ou GSAP, plutôt que d'empiler les dépendances.

N'ajoute pas une technologie 3D sans vérifier sa compatibilité avec la version actuelle de React et le bundler. Charge les scènes 3D à la demande et en différé.

### Interactions à mettre en œuvre
- transitions de pages fluides ;
- apparition progressive des sections au scroll ;
- parallaxe douce des images ;
- cartes de chambres avec légère inclinaison 3D au survol ;
- galerie en lightbox avec transitions et navigation clavier ;
- menus et sous-menus animés ;
- boutons avec micro-réactions tactiles/visuelles ;
- effets de profondeur sur le hero et certains visuels ;
- curseur personnalisé uniquement si cela apporte réellement quelque chose, et jamais au détriment de l'accessibilité.

### Performance et accessibilité de la 3D
- Prévoir un rendu alternatif 2D de haute qualité si WebGL n'est pas disponible.
- Désactiver ou réduire les mouvements selon `prefers-reduced-motion`.
- Sur mobile, privilégier une animation plus légère ou une image 2D.
- Limiter la résolution du canvas, les particules et les effets coûteux.
- Ne jamais bloquer l'accès au catalogue ou à la réservation à cause d'une scène 3D.
- Vérifier la fluidité sur smartphone Android milieu de gamme et connexion mobile moyenne.
- Respecter les contrastes, le focus clavier et les zones tactiles.

**La règle : l'immersion doit servir l'hospitalité et la découverte, pas gêner la réservation.**

---

## 7. Parcours de réservation réellement fonctionnel

Le visiteur doit pouvoir effectuer une demande complète, même si l'hôtel ne dispose pas encore d'un moteur de disponibilité connecté.

### Formulaire
- date d'arrivée ;
- date de départ ;
- nombre d'adultes ;
- nombre d'enfants, si pertinent ;
- type de chambre souhaité ;
- nombre de chambres ;
- nom et prénom ;
- téléphone ;
- adresse e-mail ;
- commentaire / demandes particulières.

### Traitement
- validation des champs ;
- contrôle de cohérence des dates ;
- récapitulatif avant envoi ;
- enregistrement en base de données ;
- statut initial « En attente de confirmation » ;
- notification visible dans le tableau de bord ;
- confirmation claire au visiteur.

Ne simule pas une disponibilité en temps réel si aucun inventaire réel n'est connecté. Ne confirme pas automatiquement une chambre. Utilise les termes « Demande de réservation » et « En attente de confirmation ».

Ajoute un bouton WhatsApp avec message prérempli et numéro géré par configuration. N'envoie jamais de messages automatiques réels pour les réservations de test.

Crée un formulaire distinct de demande de devis pour les événements.

---

## 8. Administration / CMS : une plateforme réellement gérable

Le back-office doit être aussi soigné que le site public. Il doit utiliser une interface de gestion claire, structurée et sécurisée.

Prévoir les modules suivants :

- **Vue d'ensemble :** demandes, chambres, services, contenus, événements et activité récente. Toutes les statistiques démo sont marquées « données simulées ».
- **Chambres :** créer, consulter, modifier, publier, dépublier, archiver, organiser les photos, modifier les caractéristiques et les tarifs.
- **Services :** gestion des prestations, descriptions, icônes et visuels.
- **Événements :** demandes de devis, suivi des prospects et statuts.
- **Galerie :** téléversement, classement, légendes, texte alternatif, ordre d'affichage et suppression.
- **Réservations :** consultation, filtres, statuts, notes internes et historique.
- **Offres / actualités :** éditeur, brouillon, publication et date de publication.
- **FAQ :** gestion complète des questions et réponses.
- **Témoignages :** activation uniquement après validation des avis authentiques.
- **Paramètres :** coordonnées, liens sociaux, logo, informations pratiques, texte de pied de page et mode démo.
- **Utilisateurs et rôles :** accès sécurisé selon les rôles existants ou à mettre en place proprement.

Les écrans d'administration doivent réellement écrire et lire depuis le backend existant. Aucun bouton CRUD ne doit être purement décoratif.

---

## 9. Exigences techniques et qualité

Adapte les choix à la pile existante. Si Firebase est déjà utilisé, conserve Firebase et structure correctement Firestore, Storage et Authentication. Si un autre backend est déjà configuré, ne le remplace pas sans raison.

Exigences :
- types et modèles de données cohérents ;
- validation côté client et côté serveur lorsque possible ;
- règles d'accès strictes pour l'administration ;
- aucune clé secrète dans le code client ;
- gestion des états chargement / vide / erreur / succès ;
- gestion des erreurs réseau ;
- sauvegarde des formulaires en cas d'erreur si possible ;
- pagination ou chargement progressif si le catalogue grandit ;
- métadonnées SEO par page ;
- Open Graph et aperçu social ;
- favicon et icônes de marque ;
- balisage sémantique ;
- accessibilité clavier et lecteurs d'écran ;
- responsive mobile, tablette et ordinateur ;
- optimisation Core Web Vitals ;
- compression et chargement différé des médias ;
- journaux d'erreur utiles, sans exposer de données personnelles.

Ne mets pas de mots de passe de démonstration ou de comptes administrateurs secrets dans le frontend. Si des identifiants de test sont nécessaires, documente une procédure locale de création et impose leur changement avant production.

---

## 10. Contenu rédactionnel : une voix humaine et crédible

Tous les textes doivent être rédigés en français naturel, fluide et élégant, avec un ton chaleureux, professionnel et accueillant.

Évite :
- les slogans génériques répétés ;
- les superlatifs non prouvés (« le meilleur hôtel », « luxe absolu », « expérience 5 étoiles ») ;
- le jargon marketing ;
- les formulations robotiques ;
- les paragraphes vagues qui ne décrivent rien ;
- les faux témoignages ou fausses récompenses.

Adopte une écriture sobre, sensorielle et concrète. Le vocabulaire doit évoquer l'accueil, le confort, la tranquillité, le séjour et l'art de recevoir, sans attribuer à l'hôtel des prestations non confirmées.

Proposition de territoire éditorial : **« Xaviera — l'élégance de l'accueil »**. Ce territoire est une proposition de travail, pas un slogan officiel : il doit rester modifiable dans le CMS.

---

## 11. Vérifications obligatoires avant de terminer

Ne considère pas le travail terminé tant que les points suivants ne sont pas vérifiés :

1. Toutes les pages principales contiennent des données et des visuels de démonstration.
2. Aucun catalogue important n'est vide.
3. Les fiches chambres s'ouvrent et leurs galeries fonctionnent.
4. La recherche et les filtres fonctionnent réellement.
5. Le formulaire de demande de réservation fonctionne de bout en bout.
6. Les demandes événementielles arrivent dans l'administration.
7. Les contenus peuvent être ajoutés, modifiés, publiés et supprimés.
8. Le mode démo est clairement visible et ses données sont identifiables.
9. La suppression des données démo ne touche aucune donnée réelle.
10. Les liens, boutons, menus et appels à l'action fonctionnent.
11. La navigation est fluide au clavier et sur mobile.
12. La scène 3D possède un fallback 2D et ne bloque pas la page.
13. Les images sont optimisées et disposent de textes alternatifs.
14. Les erreurs de console et de build sont corrigées.
15. Les informations non vérifiées ne sont pas présentées comme des faits.

Teste les parcours avec les données de démonstration et corrige les bugs trouvés.

---

## 12. Résultat attendu et compte rendu

À la fin, livre une application enrichie et exécutable dans le projet courant. Puis fournis un compte rendu très concret :

- fichiers et composants principaux modifiés ;
- pages et sections enrichies ;
- nombre de fiches démo créées par catégorie ;
- ressources visuelles ajoutées et emplacement du manifeste des sources ;
- effets 3D / animations intégrés ;
- fonctionnalités testées ;
- éventuelles limites ou éléments qui nécessitent une validation de la direction ;
- étapes exactes pour désactiver le mode démo, supprimer les données de démonstration et préparer le lancement réel.

Ne prétends pas qu'une fonction est opérationnelle si elle n'a pas été implémentée et testée.

## Instruction finale

**Commence par auditer le projet existant, puis enrichis-le directement. Ne réécris pas l'application depuis zéro. Le résultat doit être une plateforme hôtelière élégante, immersive, riche en contenus de démonstration, réellement navigable, administrable et suffisamment aboutie pour une présentation professionnelle à la direction de Xaviera Hôtel.**
