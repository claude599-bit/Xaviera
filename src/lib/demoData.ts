import {
  EventRequest,
  EventSpace,
  FaqItem,
  GalleryItem,
  OfferItem,
  PageContent,
  ReservationRequest,
  RoomCategory,
  ServiceItem,
  TestimonialItem,
} from '../types/hotel';

export const DEMO_ROOMS: RoomCategory[] = [
  {
    id: 'demo_room_1',
    slug: 'chambre-essentielle',
    title: 'Chambre Essentielle',
    shortDescription:
      'Un espace fonctionnel et lumineux pensé pour les séjours de passage et déplacements professionnels à Yaoundé.',
    description:
      'Conçue dans un esprit sobre et chaleureux, la Chambre Essentielle réunit une literie confortable, un coin bureau calme et une lumière naturelle douce. Idéale pour un séjour court ou un voyage d’affaires dans le secteur Tropicana.',
    capacityAdults: 2,
    capacityChildren: 0,
    surfaceSqm: 24,
    bedType: '1 grand lit double (Queen)',
    amenities: [
      'Climatisation individuelle',
      'Connexion Wi-Fi (à confirmer)',
      'Bureau d’appoint & lampe de lecture',
      'Salle d’eau privative',
      'Télévision écran plat',
    ],
    conditions:
      'Données et tarif de démonstration à valider par la direction de Xaviera Hôtel avant publication commerciale définitive.',
    priceIndicative: '38 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/room-essentielle-1.webp',
    galleryUrls: [
      '/assets/demo/room-essentielle-1.webp',
      '/assets/demo/room-essentielle-2.webp',
      '/assets/demo/room-detail-window.webp',
      '/assets/demo/arch-facade-2.webp',
    ],
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_room_2',
    slug: 'chambre-essentielle-twin',
    title: 'Chambre Essentielle Twin',
    shortDescription:
      'Deux lits individuels soignés dans une atmosphère apaisante, adaptée aux collègues ou séjours partagés.',
    description:
      'La Chambre Essentielle Twin offre une configuration à deux lits jumeaux avec linge hôtelier soigné, éclairage tamisé et rangements fonctionnels. Une option pratique pour les déplacements professionnels en duo ou séjours familiaux courts.',
    capacityAdults: 2,
    capacityChildren: 1,
    surfaceSqm: 26,
    bedType: '2 lits simples jumeaux',
    amenities: [
      'Climatisation individuelle',
      'Linge de lit hôtelier',
      'Espace penderie & rangements',
      'Salle d’eau privative',
      'Eau minérale de courtoisie (à confirmer)',
    ],
    conditions:
      'Données et tarif de démonstration à valider par la direction de Xaviera Hôtel avant mise en production.',
    priceIndicative: '42 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/room-essentielle-2.webp',
    galleryUrls: [
      '/assets/demo/room-essentielle-2.webp',
      '/assets/demo/room-essentielle-1.webp',
      '/assets/demo/room-detail-window.webp',
    ],
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_room_3',
    slug: 'chambre-confort-tropicana',
    title: 'Chambre Confort Tropicana',
    shortDescription:
      'Volume généreux, teintes chaudes et literie King Size pour un repos complet au calme.',
    description:
      'La Chambre Confort Tropicana associe boiseries contemporaines, éclairage d’ambiance et literie King Size. Elle propose un espace détente distinct pour lire ou préparer ses rendez-vous dans la sérénité.',
    capacityAdults: 2,
    capacityChildren: 1,
    surfaceSqm: 30,
    bedType: '1 lit King Size',
    amenities: [
      'Climatisation silencieuse',
      'Espace détente avec fauteuil',
      'Bureau de travail dédié',
      'Coffre-fort individuel (à confirmer)',
      'Plateau de courtoisie (à confirmer)',
    ],
    conditions:
      'Catégorie illustrative de démonstration. Les équipements exacts et le tarif final sont confirmés lors de la réponse de la réception.',
    priceIndicative: '52 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/room-confort-1.webp',
    galleryUrls: [
      '/assets/demo/room-confort-1.webp',
      '/assets/demo/room-confort-2.webp',
      '/assets/demo/room-detail-window.webp',
      '/assets/demo/arch-facade-2.webp',
    ],
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_room_4',
    slug: 'chambre-superieure-lumiere',
    title: 'Chambre Supérieure Lumière',
    shortDescription:
      'Finitions raffinées, large ouverture vitrée et confort prolongé pour les séjours de moyenne durée.',
    description:
      'Pensée pour les voyageurs exigeants et les séjours de plusieurs nuits, la Chambre Supérieure Lumière privilégie l’espace, les matériaux nobles et la tranquillité. L’organisation intérieure facilite autant le repos que le travail à distance.',
    capacityAdults: 2,
    capacityChildren: 2,
    surfaceSqm: 36,
    bedType: '1 très grand lit King Size',
    amenities: [
      'Literie supérieure grand format',
      'Coin salon & table basse',
      'Bureau ergonomique & prises accessibles',
      'Mini-réfrigérateur (à confirmer)',
      'Douche à l’italienne',
    ],
    conditions:
      'Tarif et descriptif indicatifs en mode démonstration. Soumis à validation officielle de Xaviera Hôtel.',
    priceIndicative: '65 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/room-superieure-2.webp',
    galleryUrls: [
      '/assets/demo/room-superieure-2.webp',
      '/assets/demo/room-superieure-1.webp',
      '/assets/demo/room-confort-2.webp',
      '/assets/demo/room-detail-window.webp',
    ],
    published: true,
    sortOrder: 4,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_room_5',
    slug: 'suite-junior-xaviera',
    title: 'Suite Junior Xaviera',
    shortDescription:
      'Espace nuit et salon d’accueil séparés offrant intimité, confort et fluidité de réception.',
    description:
      'La Suite Junior Xaviera déploie un salon lumineux prolongé par une chambre spacieuse aux tonalités ivoire et bordeaux. Elle convient particulièrement aux cadres en mission, couples et familles recherchant plus d’aisance.',
    capacityAdults: 3,
    capacityChildren: 2,
    surfaceSqm: 48,
    bedType: '1 lit King Size + banquette salon',
    amenities: [
      'Salon privé séparé',
      'Double point d’éclairage architectural',
      'Espace bagages dédié',
      'Salle de bain spacieuse',
      'Accueil personnalisé à la réception',
    ],
    conditions:
      'Fiche de présentation de démonstration. Capacité d’accueil enfant/lit supplémentaire et tarif à confirmer par l’établissement.',
    priceIndicative: '88 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/room-suite-1.webp',
    galleryUrls: [
      '/assets/demo/room-suite-1.webp',
      '/assets/demo/room-suite-2.webp',
      '/assets/demo/room-suite-3.webp',
      '/assets/demo/room-superieure-2.webp',
    ],
    published: true,
    sortOrder: 5,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_room_6',
    slug: 'suite-signature-direction',
    title: 'Suite Signature Direction',
    shortDescription:
      'Notre suite la plus ample pour accueillir hôtes de marque, séjours direction et moments privilégiés.',
    description:
      'La Suite Signature Direction réunit un grand salon de réception, une chambre principale feutrée et des finitions haut de gamme aux accents dorés. Elle offre un cadre réservé, discret et attentif au cœur de Tropicana.',
    capacityAdults: 4,
    capacityChildren: 2,
    surfaceSqm: 68,
    bedType: 'Suite King Size + grand salon privé',
    amenities: [
      'Grand salon de réception privé',
      'Table de réunion / dîner en suite',
      'Dressing séparé',
      'Priorité d’assistance réception',
      'Conditions d’accueil sur mesure (à confirmer)',
    ],
    conditions:
      'Tarif et prestations présentés à titre illustratif dans le cadre de la démonstration de préproduction.',
    priceIndicative: '115 000',
    priceCurrency: 'FCFA',
    coverImageUrl: '/assets/demo/arch-facade-1.webp',
    galleryUrls: [
      '/assets/demo/arch-facade-1.webp',
      '/assets/demo/room-suite-1.webp',
      '/assets/demo/room-suite-2.webp',
      '/assets/demo/room-suite-3.webp',
      '/assets/demo/arch-facade-2.webp',
    ],
    published: true,
    sortOrder: 6,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_SERVICES: ServiceItem[] = [
  {
    id: 'demo_srv_1',
    slug: 'accueil-reception-permanente',
    category: 'autre',
    title: 'Accueil & Réception attentive',
    shortDescription:
      'Une équipe présente pour orienter vos arrivées, organiser vos demandes et veiller au calme de votre séjour.',
    description:
      'Dès votre arrivée à Tropicana, la réception coordonne les formalités d’accueil, les demandes particulières et le suivi de vos séjours avec discrétion et réactivité.',
    iconName: 'ConciergeBell',
    hours: 'Horaires exacts d’ouverture et permanence à confirmer par l’hôtel',
    conditions:
      'Contenu de démonstration à valider par Xaviera Hôtel : horaires d’arrivée/départ et procédures d’accueil communiqués à la réservation.',
    priceInfo: 'Inclus pour les hôtes résidents',
    imageUrl: '/assets/demo/arch-facade-2.webp',
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_2',
    slug: 'petit-dejeuner-matinal',
    category: 'restauration',
    title: 'Petit-déjeuner Matinal',
    shortDescription:
      'Une formule matinale conviviale composée de boissons chaudes, fruits frais et préparations du jour.',
    description:
      'Conçu pour bien démarrer vos journées de travail ou de visite à Yaoundé, le service du matin privilégie la fraîcheur, la rapidité et le calme en salle.',
    iconName: 'Coffee',
    hours: 'Créneau matinal indicatif (à confirmer)',
    conditions:
      'Prestation de démonstration : inclusion dans le tarif chambre ou supplément éventuel à confirmer avec la direction.',
    priceInfo: 'Tarif à confirmer',
    imageUrl: '/assets/demo/service-breakfast-1.webp',
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_3',
    slug: 'restaurant-table-xaviera',
    category: 'restauration',
    title: 'Restaurant & Table Xaviera',
    shortDescription:
      'Une table chaleureuse mettant à l’honneur cuisine camerounaise soignée et classiques internationaux.',
    description:
      'Salle lumineuse adaptée aussi bien aux déjeuners d’affaires qu’aux dîners calmes en soirée. La carte définitive et les horaires de service sont gérés depuis le back-office.',
    iconName: 'Utensils',
    hours: 'Déjeuner et dîner — horaires à confirmer',
    conditions:
      'Service présenté en démonstration. Ouverture au public extérieur et carte complète à valider par la direction.',
    priceInfo: 'À la carte (grille à valider)',
    imageUrl: '/assets/demo/service-restaurant-1.webp',
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_4',
    slug: 'salon-bar-lounge',
    category: 'bar',
    title: 'Salon & Bar Lounge',
    shortDescription:
      'Un comptoir feutré pour vos pauses café, rafraîchissements et rendez-vous informels en fin de journée.',
    description:
      'Dans le prolongement du hall, le salon bar propose un cadre reposant pour échanger entre collègues ou se détendre après une journée en ville.',
    iconName: 'Wine',
    hours: 'Horaires d’ouverture à confirmer',
    conditions:
      'Service de démonstration soumis à validation des horaires et conditions d’accès par la direction.',
    priceInfo: 'Selon carte du bar',
    imageUrl: '/assets/demo/service-bar.webp',
    published: true,
    sortOrder: 4,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_5',
    slug: 'espace-piscine-detente',
    category: 'piscine',
    title: 'Espace Piscine & Détente',
    shortDescription:
      'Un bassin en plein air et une terrasse aménagée pour savourer la quiétude en fin d’après-midi.',
    description:
      'Lieu de respiration à l’écart de l’agitation urbaine, l’espace détente est pensé pour le repos des résidents et moments conviviaux maîtrisés.',
    iconName: 'Waves',
    hours: 'Accès journée — règlement intérieur à confirmer',
    conditions:
      'Présenté en démonstration uniquement : l’existence, les horaires et conditions d’accès extérieurs sont à confirmer avant lancement.',
    priceInfo: 'Accès résidents (conditions à valider)',
    imageUrl: '/assets/demo/service-pool-1.webp',
    published: true,
    sortOrder: 5,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_6',
    slug: 'connectivite-espace-affaires',
    category: 'affaires',
    title: 'Connectivité Wi-Fi & Espace Affaires',
    shortDescription:
      'Connexion sans fil et espace calme adaptés aux réunions préparatoires, appels vidéo et travail nomade.',
    description:
      'Parce que nombre de nos visiteurs séjournent à Yaoundé pour des missions professionnelles, la continuité de connexion et la sérénité des espaces sont au cœur de l’attention.',
    iconName: 'Wifi',
    hours: 'Accessible en continu pour les résidents',
    conditions:
      'Débit, couverture par zone et disponibilité d’impression/secrétariat à confirmer auprès de la réception.',
    priceInfo: 'Inclus (modalités à confirmer)',
    imageUrl: '/assets/demo/event-meeting-2.webp',
    published: true,
    sortOrder: 6,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_7',
    slug: 'stationnement-securise',
    category: 'autre',
    title: 'Stationnement privé',
    shortDescription:
      'Emplacements dédiés pour faciliter l’arrivée des voyageurs véhiculés et des participants aux réunions.',
    description:
      'Un accès organisé permet de stationner en toute tranquillité lors de vos séjours individuels ou visites professionnelles dans le secteur Tropicana.',
    iconName: 'Car',
    hours: 'Accès selon horaires de l’établissement',
    conditions:
      'Capacité de places et modalités de surveillance à confirmer par Xaviera Hôtel.',
    priceInfo: 'Sous réserve de disponibilité',
    imageUrl: '/assets/demo/room-suite-2.webp',
    published: true,
    sortOrder: 7,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_srv_8',
    slug: 'navette-transferts-aeroport',
    category: 'transfert',
    title: 'Assistance & Transferts sur demande',
    shortDescription:
      'Mise en relation et organisation de transferts vers l’aéroport international de Yaoundé-Nsimalen.',
    description:
      'Sur demande formulée à l’avance dans votre dossier de réservation, la réception vous informe des solutions d’accompagnement et de transport disponibles.',
    iconName: 'Plane',
    hours: 'Sur réservation préalable uniquement',
    conditions:
      'Service de démonstration : tarifs de course, horaires et disponibilité véhicule à confirmer avant prise en charge.',
    priceInfo: 'Sur devis / à confirmer',
    imageUrl: '/assets/demo/service-pool-2.webp',
    published: true,
    sortOrder: 8,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_EVENT_SPACES: EventSpace[] = [
  {
    id: 'demo_evt_1',
    slug: 'scenario-mariage-ceremonie',
    title: 'Mariages & Cérémonies privées',
    description:
      'Accompagnement de dîners de mariage, réceptions familiales et cérémonies sur mesure dans un cadre soigné à Tropicana. Les capacités d’accueil exactes, configurations de tables et espaces précis restent à confirmer avec la direction de Xaviera Hôtel.',
    equipment: [
      'Mise en place personnalisée (à confirmer)',
      'Service restauration sur devis',
      'Accueil des invités & hébergement dédié',
    ],
    conditions:
      'Scénario de démonstration : capacités en nombre d’invités, superficie de salle et prestations techniques à valider obligatoirement par la direction avant engagement.',
    imageUrl: '/assets/demo/event-wedding-1.webp',
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_evt_2',
    slug: 'scenario-anniversaire-reception',
    title: 'Anniversaires & Réceptions privées',
    description:
      'Format convivial pour célébrer un anniversaire, un dîner familial ou une remise de distinction dans une atmosphère chaleureuse et privée. Capacités et options de menu à confirmer auprès de l’établissement.',
    equipment: [
      'Ambiance salon ou dîner assis',
      'Formules cocktails & pauses sucrées (sur demande)',
      'Coordination avec l’organisateur',
    ],
    conditions:
      'Scénario illustratif de démonstration. Capacités exactes, horaires limites et conditions de privatisation à confirmer.',
    imageUrl: '/assets/demo/service-dining-wine.webp',
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_evt_3',
    slug: 'scenario-reunion-professionnelle',
    title: 'Réunions professionnelles & Comités',
    description:
      'Cadre calme et structuré pour vos comités de direction, entretiens et séances de travail à Yaoundé. Disposition en U ou table de conseil, pauses café et déjeuner d’affaires configurables après confirmation de la salle.',
    equipment: [
      'Disposition en U ou conseil (selon salle)',
      'Vidéoprojecteur / écran (à confirmer)',
      'Pauses café & accueil participants',
    ],
    conditions:
      'Présentation de démonstration : superficie exacte, capacité par disposition et matériel audiovisuel inclus à confirmer avec la réception.',
    imageUrl: '/assets/demo/event-meeting-1.webp',
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_evt_4',
    slug: 'scenario-conference-seminaire',
    title: 'Conférences, Ateliers & Séminaires',
    description:
      'Organisation de journées d’étude, ateliers sectoriels ou séminaires résidentiels associant séances plénières, restauration et hébergement des intervenants. Capacité maximale et équipements techniques à confirmer.',
    equipment: [
      'Accueil en journée d’étude',
      'Sonorisation & micro (à confirmer)',
      'Forfait séminaire avec chambres',
    ],
    conditions:
      'Module événementiel en démonstration : aucune capacité chiffrée n’est publiée sans validation écrite préalable de la direction.',
    imageUrl: '/assets/demo/event-meeting-2.webp',
    published: true,
    sortOrder: 4,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_GALLERY: GalleryItem[] = [
  {
    id: 'demo_gal_1',
    category: 'facade',
    title: 'Lignes architecturales & accueil extérieur',
    altText: 'Architecture contemporaine et lumineuse de suite hôtelière (visuel de démonstration)',
    caption: 'Visuel de démonstration — façade officielle à photographier',
    mediaType: 'image',
    mediaUrl: '/assets/demo/arch-facade-1.webp',
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_2',
    category: 'facade',
    title: 'Bassin et architecture au crépuscule',
    altText: 'Vue extérieure d’hôtel avec bassin illuminé en soirée (visuel de démonstration)',
    caption: 'Visuel d’ambiance extérieure (démonstration)',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-pool-1.webp',
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_3',
    category: 'accueil',
    title: 'Salon d’accueil et lumière tamisée',
    altText: 'Salon boutique d’hôtel avec éclairage chaleureux (visuel de démonstration)',
    caption: 'Atmosphère d’accueil (visuel de démonstration)',
    mediaType: 'image',
    mediaUrl: '/assets/demo/arch-facade-2.webp',
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_4',
    category: 'accueil',
    title: 'Espace de réception & détente',
    altText: 'Salon contemporain clair pour accueillir les hôtes (visuel de démonstration)',
    caption: 'Espace d’attente calme (visuel de démonstration)',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-suite-2.webp',
    published: true,
    sortOrder: 4,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_5',
    category: 'accueil',
    title: 'Service café et attention matinale',
    altText: 'Préparation de café d’accueil en salon (visuel de démonstration)',
    caption: 'Instant d’accueil matinal (visuel de démonstration)',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-coffee.webp',
    published: true,
    sortOrder: 5,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_6',
    category: 'chambres',
    title: 'Chambre Essentielle — lumière du jour',
    altText: 'Chambre lumineuse avec baie vitrée et literie claire (visuel de démonstration)',
    caption: 'Aperçu illustratif — Chambre Essentielle',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-essentielle-1.webp',
    published: true,
    sortOrder: 6,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_7',
    category: 'chambres',
    title: 'Linge blanc et literie soignée',
    altText: 'Lit double préparé avec draps blancs (visuel de démonstration)',
    caption: 'Aperçu illustratif — préparation des chambres',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-essentielle-2.webp',
    published: true,
    sortOrder: 7,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_8',
    category: 'chambres',
    title: 'Chambre Confort — atmosphère soir',
    altText: 'Chambre contemporaine avec lampes chaudes (visuel de démonstration)',
    caption: 'Aperçu illustratif — Chambre Confort Tropicana',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-confort-1.webp',
    published: true,
    sortOrder: 8,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_9',
    category: 'chambres',
    title: 'Harmonie textile et confort hôtelier',
    altText: 'Lit hôtelier avec coussins texturés et tons chauds (visuel de démonstration)',
    caption: 'Aperçu illustratif — finitions de literie',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-confort-2.webp',
    published: true,
    sortOrder: 9,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_10',
    category: 'chambres',
    title: 'Chambre Supérieure — tête de lit habillée',
    altText: 'Chambre supérieure aux lignes soignées (visuel de démonstration)',
    caption: 'Aperçu illustratif — Chambre Supérieure',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-superieure-1.webp',
    published: true,
    sortOrder: 10,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_11',
    category: 'chambres',
    title: 'Touches dorées et boiseries chaleureuses',
    altText: 'Chambre raffinée aux accents dorés et bois foncé (visuel de démonstration)',
    caption: 'Aperçu illustratif — détail décoratif',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-superieure-2.webp',
    published: true,
    sortOrder: 11,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_12',
    category: 'chambres',
    title: 'Suite Junior — volume ouvert',
    altText: 'Suite spacieuse à architecture ouverte (visuel de démonstration)',
    caption: 'Aperçu illustratif — Suite Junior Xaviera',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-suite-1.webp',
    published: true,
    sortOrder: 12,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_13',
    category: 'restauration',
    title: 'Salle du restaurant Xaviera',
    altText: 'Intérieur de restaurant hôtelier aux teintes chaudes (visuel de démonstration)',
    caption: 'Aperçu illustratif — Restaurant & Table',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-restaurant-1.webp',
    published: true,
    sortOrder: 13,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_14',
    category: 'restauration',
    title: 'Table dressée pour le dîner',
    altText: 'Service du soir et dressage soigné en salle (visuel de démonstration)',
    caption: 'Aperçu illustratif — service du soir',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-restaurant-2.webp',
    published: true,
    sortOrder: 14,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_15',
    category: 'restauration',
    title: 'Petit-déjeuner lumineux',
    altText: 'Petit-déjeuner convivial servi en lumière naturelle (visuel de démonstration)',
    caption: 'Aperçu illustratif — Petit-déjeuner Matinal',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-breakfast-1.webp',
    published: true,
    sortOrder: 15,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_16',
    category: 'restauration',
    title: 'Fruits frais et vitalité du matin',
    altText: 'Assiette matinale de fruits frais (visuel de démonstration)',
    caption: 'Aperçu illustratif — sélection matinale',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-breakfast-2.webp',
    published: true,
    sortOrder: 16,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_17',
    category: 'restauration',
    title: 'Comptoir bar & rafraîchissements',
    altText: 'Préparation de boissons au comptoir bar en soirée (visuel de démonstration)',
    caption: 'Aperçu illustratif — Salon & Bar Lounge',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-bar.webp',
    published: true,
    sortOrder: 17,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_18',
    category: 'espaces',
    title: 'Terrasse détente au bord de l’eau',
    altText: 'Chaises longues et terrasse détente extérieure (visuel de démonstration)',
    caption: 'Aperçu illustratif — Espace Détente',
    mediaType: 'image',
    mediaUrl: '/assets/demo/service-pool-2.webp',
    published: true,
    sortOrder: 18,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_19',
    category: 'espaces',
    title: 'Lumière du matin sur fenêtre ouverte',
    altText: 'Fenêtre ouverte laissant entrer la lumière matinale en chambre (visuel de démonstration)',
    caption: 'Détail d’atmosphère paisible (démonstration)',
    mediaType: 'image',
    mediaUrl: '/assets/demo/room-detail-window.webp',
    published: true,
    sortOrder: 19,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_20',
    category: 'evenements',
    title: 'Salle de réunion et comité d’entreprise',
    altText: 'Salle de réunion aménagée pour séminaires (visuel de démonstration)',
    caption: 'Aperçu illustratif — Réunion professionnelle',
    mediaType: 'image',
    mediaUrl: '/assets/demo/event-meeting-1.webp',
    published: true,
    sortOrder: 20,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_gal_21',
    category: 'evenements',
    title: 'Dressage pour réception & cérémonie',
    altText: 'Tables et bancs préparés pour une réception (visuel de démonstration)',
    caption: 'Aperçu illustratif — Mariage & Réception',
    mediaType: 'image',
    mediaUrl: '/assets/demo/event-wedding-1.webp',
    published: true,
    sortOrder: 21,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_OFFERS: OfferItem[] = [
  {
    id: 'demo_offer_1',
    slug: 'forfait-sejour-affaires-tropicana',
    kind: 'offer',
    category: 'Séjour Affaires',
    title: 'Forfait Séjour Affaires à Yaoundé',
    summary:
      'Formule illustrative dédiée aux séjours professionnels de 3 nuits et plus avec accueil personnalisé et facturation claire.',
    body:
      'Pensé pour les cadres, consultants et partenaires en déplacement dans la capitale, ce forfait de démonstration illustre comment Xaviera Hôtel peut structurer des séjours longue durée avec petit-déjeuner matinal et accès espace de travail calme.',
    conditions:
      'Offre de démonstration non contractuelle — tarifs, remises éventuelles et prestations incluses à valider par la direction.',
    validFrom: '2026-12-01',
    validUntil: '2027-06-30',
    publishedAt: '2026-12-01',
    imageUrl: '/assets/demo/room-superieure-2.webp',
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_offer_2',
    slug: 'parenthese-week-end-detente',
    kind: 'offer',
    category: 'Week-end & Détente',
    title: 'Parenthèse Week-end & Petit-déjeuner',
    summary:
      'Une invitation au repos du vendredi au dimanche incluant hébergement en chambre Confort ou Supérieure et matinée détendue.',
    body:
      'Profitez d’un week-end au calme dans le secteur Tropicana : accueil soigné, chambre préparée et table du matin conviviale. Idéal pour faire une pause ou accueillir des proches de passage à Yaoundé.',
    conditions:
      'Offre de démonstration — disponibilité, tarif week-end et heure de départ tardif à confirmer auprès de la réception.',
    validFrom: '2026-12-01',
    validUntil: '2027-06-30',
    publishedAt: '2026-12-03',
    imageUrl: '/assets/demo/service-breakfast-1.webp',
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_offer_3',
    slug: 'accueil-groupes-delegations-sur-devis',
    kind: 'offer',
    category: 'Groupes & Délégations',
    title: 'Accueil Délégations & Séjours Groupes',
    summary:
      'Centralisation des demandes multi-chambres pour associations, entreprises, familles et organisateurs d’événements.',
    body:
      'Lorsque vous coordonnez l’arrivée de plusieurs participants à Yaoundé, la réception étudie la répartition des chambres par catégorie et prépare une proposition unifiée adaptée à vos dates.',
    conditions:
      'Sur devis personnalisé uniquement. Tarification dégressive éventuelle à valider par la direction de Xaviera Hôtel.',
    validFrom: '2026-12-01',
    validUntil: '2027-09-30',
    publishedAt: '2026-12-05',
    imageUrl: '/assets/demo/event-meeting-1.webp',
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_news_1',
    slug: 'xaviera-elegance-accueil-tropicana',
    kind: 'news',
    category: 'Vie de l’hôtel',
    title: 'Xaviera — l’élégance de l’accueil au cœur de Tropicana',
    summary:
      'Comment l’attention portée à la lumière, à la sobriété architecturale et à la clarté du service façonne chaque séjour.',
    body:
      'À Tropicana, l’hospitalité commence dès la qualité de l’écoute. Notre plateforme numérique prolonge cet accueil : présenter fidèlement nos espaces, répondre sans ambiguïté sur les disponibilités et préparer chaque arrivée avec soin.\n\nCet article éditorial illustre la rubrique Journal & Actualités que l’équipe marketing de Xaviera Hôtel pourra enrichir librement depuis l’administration.',
    publishedAt: '2026-12-06',
    imageUrl: '/assets/demo/arch-facade-2.webp',
    published: true,
    sortOrder: 10,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_news_2',
    slug: 'preparer-sejour-professionnel-yaounde',
    kind: 'news',
    category: 'Guide pratique',
    title: 'Préparer son déplacement professionnel à Yaoundé',
    summary:
      'Conseils pratiques pour anticiper vos dates d’arrivée, vos transferts et vos besoins de travail calme dans le secteur Tropicana.',
    body:
      'Un voyage d’affaires réussi repose sur des repères simples : confirmation claire des horaires de réception, espaces adaptés pour relire ses dossiers et proximité des axes principaux de Yaoundé.\n\nLors de votre demande en ligne, précisez vos horaires prévus ou vos besoins particuliers afin que l’équipe d’accueil organise au mieux votre dossier.',
    publishedAt: '2026-11-28',
    imageUrl: '/assets/demo/room-confort-1.webp',
    published: true,
    sortOrder: 11,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_news_3',
    slug: 'organiser-reunion-ou-reception-privee',
    kind: 'news',
    category: 'Événements',
    title: 'Organiser une réunion ou une réception privée en toute clarté',
    summary:
      'De la définition du format aux besoins techniques : les étapes clés pour obtenir un devis événementiel adapté.',
    body:
      'Qu’il s’agisse d’un comité restreint, d’un séminaire ou d’une réception familiale, la précision du cahier des charges garantit un déroulement serein.\n\nNotre formulaire événementiel permet d’indiquer date, plage horaire, effectif estimé et souhaits de restauration afin de recevoir un retour structuré de la direction.',
    publishedAt: '2026-11-18',
    imageUrl: '/assets/demo/event-wedding-1.webp',
    published: true,
    sortOrder: 12,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_news_4',
    slug: 'matins-paisibles-art-de-vivre',
    kind: 'news',
    category: 'Art de vivre',
    title: 'Des matins paisibles autour d’une table accueillante',
    summary:
      'Retour sur l’importance d’un service matinal soigné et de lieux calmes pour bien amorcer sa journée à Yaoundé.',
    body:
      'Avant de rejoindre le centre administratif ou les quartiers d’affaires de Yaoundé, prendre le temps d’un café et d’un petit-déjeuner équilibré change le rythme d’une journée.\n\nArticle de démonstration destiné à présenter le format éditorial du Journal Xaviera Hôtel.',
    publishedAt: '2026-11-09',
    imageUrl: '/assets/demo/service-breakfast-2.webp',
    published: true,
    sortOrder: 13,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_FAQS: FaqItem[] = [
  {
    id: 'demo_faq_1',
    category: 'Réservation & confirmation',
    question: 'L’envoi du formulaire en ligne vaut-il confirmation immédiate de ma chambre ?',
    answer:
      'Non. Chaque envoi génère une demande de réservation identifiée par un code de suivi (ex. XAV-2026-...) avec le statut « En attente de confirmation ». La réception vérifie la disponibilité exacte et vous confirme personnellement les conditions et le tarif validé.',
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_2',
    category: 'Arrivée & départ',
    question: 'Quels sont les horaires habituels d’arrivée (check-in) et de départ (check-out) ?',
    answer:
      'Information à confirmer auprès de la réception : les horaires officiels d’arrivée, de départ et les éventuelles modalités d’arrivée tardive vous sont précisés dans l’email ou l’appel de confirmation de votre dossier.',
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_3',
    category: 'Tarifs & paiement',
    question: 'Les tarifs affichés en FCFA en version de démonstration sont-ils contractuels ?',
    answer:
      'En mode démonstration, les montants affichés sont purement illustratifs et non contractuels. Seul le tarif indiqué par la réception dans votre confirmation écrite engage l’établissement. Information à confirmer auprès de la réception.',
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_4',
    category: 'Tarifs & paiement',
    question: 'Quels moyens de règlement sont acceptés sur place ?',
    answer:
      'Information à confirmer auprès de la réception : les moyens de paiement acceptés à l’hôtel (espèces en FCFA, paiement mobile, virement ou carte bancaire) et les conditions éventuelles d’acompte sont communiqués lors du traitement de votre demande.',
    published: true,
    sortOrder: 4,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_5',
    category: 'Séjour & enfants',
    question: 'Les enfants peuvent-ils séjourner dans la chambre des parents ou avec un lit d’appoint ?',
    answer:
      'Certaines catégories comme la Chambre Confort, la Chambre Supérieure et nos Suites sont dimensionnées pour accueillir des enfants. L’âge limite de gratuité et la disponibilité d’un lit supplémentaire sont une information à confirmer auprès de la réception.',
    published: true,
    sortOrder: 5,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_6',
    category: 'Accès & stationnement',
    question: 'Où se situe exactement l’hôtel et propose-t-il un stationnement ?',
    answer:
      'Xaviera Hôtel est situé dans le secteur Tropicana à Yaoundé. Les indications précises d’accès, le point GPS exact et la disponibilité de places de stationnement sont communiqués lors de votre prise de contact ou après confirmation par la direction.',
    published: true,
    sortOrder: 6,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_7',
    category: 'Annulation & modification',
    question: 'Comment modifier ou annuler une demande de séjour ?',
    answer:
      'Il suffit de recontacter la réception en rappelant votre référence de dossier (XAV-...). Les délais et frais éventuels d’annulation relèvent des conditions internes — information à confirmer auprès de la réception.',
    published: true,
    sortOrder: 7,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_faq_8',
    category: 'Données personnelles',
    question: 'Comment sont utilisées les coordonnées renseignées dans les formulaires ?',
    answer:
      'Vos données sont collectées uniquement pour étudier et répondre à votre demande d’hébergement ou d’événement. Elles ne sont ni revendues ni affichées publiquement et restent accessibles uniquement aux membres habilités de l’hôtel.',
    published: true,
    sortOrder: 8,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'demo_testi_1',
    authorName: 'Camille N. (Aperçu démo)',
    authorContext: 'Séjour professionnel — Douala / Yaoundé',
    quote:
      'Accueil attentif dès notre arrivée à Tropicana et échanges rapides avec la réception pour organiser nos trois nuits de mission.',
    stayDate: 'Aperçu de démonstration',
    verifiedByManagement: false,
    published: true,
    sortOrder: 1,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_testi_2',
    authorName: 'Jean-Marc B. (Aperçu démo)',
    authorContext: 'Séjour privé en famille',
    quote:
      'Une chambre calme, lumineuse et bien tenue, avec un suivi clair avant même notre arrivée sur place.',
    stayDate: 'Aperçu de démonstration',
    verifiedByManagement: false,
    published: true,
    sortOrder: 2,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  {
    id: 'demo_testi_3',
    authorName: 'Aïcha M. (Aperçu démo)',
    authorContext: 'Coordination d’atelier professionnel',
    quote:
      'Une préparation sérieuse et transparente de notre demande de réunion, de l’accueil des participants jusqu’aux pauses de la journée.',
    stayDate: 'Aperçu de démonstration',
    verifiedByManagement: false,
    published: true,
    sortOrder: 3,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
];

export const DEMO_PAGES: Record<string, PageContent> = {
  accueil: {
    id: 'accueil',
    slug: 'accueil',
    title: 'Xaviera — l’élégance de l’accueil à Tropicana, Yaoundé',
    subtitle:
      'Une hospitalité calme, attentive et transparente pour vos séjours d’affaires, escapades privées et réceptions sur mesure.',
    body:
      'Situé dans le secteur Tropicana à Yaoundé, Xaviera Hôtel a été imaginé comme un lieu de respiration alliant sobriété architecturale, confort contemporain et accueil humain.\n\nChaque demande transmise via notre plateforme est étudiée personnellement par notre équipe de réception afin de vous proposer une réponse fiable, claire et adaptée à vos besoins.',
    seoTitle: 'Xaviera Hôtel | Tropicana, Yaoundé — Accueil & Réservations',
    seoDescription:
      'Découvrez Xaviera Hôtel dans le secteur Tropicana à Yaoundé : chambres, prestations hôtelières, demandes de séjour et devis événementiels.',
    published: true,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
  hotel: {
    id: 'hotel',
    slug: 'hotel',
    title: 'L’esprit Xaviera Hôtel',
    subtitle: 'Chaleur de l’accueil camerounais et rigueur hôtelière contemporaine à Tropicana.',
    body:
      'Xaviera Hôtel cultive une hospitalité sincère reposant sur la qualité de l’accueil, le respect du calme et la transparence des informations communiquées à chaque voyageur.\n\nNotre organisation s’adresse aussi bien aux voyageurs individuels et clients professionnels qu’aux familles et organisateurs d’événements à Yaoundé. Les éléments de présentation actuellement marqués en mode démonstration sont destinés à faciliter la validation interne avec la direction avant la mise en ligne commerciale.',
    seoTitle: 'À propos de Xaviera Hôtel | Tropicana, Yaoundé',
    seoDescription:
      'Présentation, valeurs d’hospitalité et localisation de Xaviera Hôtel à Tropicana, Yaoundé.',
    published: true,
    isDemo: true,
    updatedBy: 'demo_seed',
  },
};

export const DEMO_RESERVATIONS: Array<Omit<ReservationRequest, 'createdAt' | 'updatedAt'> & { id: string }> = [
  {
    id: 'demo_res_1',
    referenceCode: 'XAV-2026-DEMO01',
    checkIn: '2026-12-18',
    checkOut: '2026-12-21',
    adults: 2,
    children: 0,
    roomsCount: 1,
    roomCategorySlug: 'chambre-confort-tropicana',
    roomCategoryTitle: 'Chambre Confort Tropicana',
    fullName: 'Alain Mbarga (Test Démo)',
    phone: '+237 690 00 01 01',
    email: 'demo.mbarga@example.com',
    country: 'Cameroun',
    preferredContact: 'whatsapp',
    specialRequests: 'Arrivée souhaitée en fin d’après-midi (demande de démonstration).',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'nouvelle',
    isDemo: true,
  },
  {
    id: 'demo_res_2',
    referenceCode: 'XAV-2026-DEMO02',
    checkIn: '2026-12-22',
    checkOut: '2026-12-25',
    adults: 1,
    children: 0,
    roomsCount: 1,
    roomCategorySlug: 'chambre-superieure-lumiere',
    roomCategoryTitle: 'Chambre Supérieure Lumière',
    fullName: 'Claire Ondoua (Test Démo)',
    phone: '+237 677 00 02 02',
    email: 'demo.ondoua@example.com',
    country: 'Cameroun',
    preferredContact: 'email',
    specialRequests: 'Besoin d’un espace calme pour visioconférences matinales.',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'en_traitement',
    internalNotes: 'Dossier simulé en cours de vérification de disponibilité.',
    isDemo: true,
  },
  {
    id: 'demo_res_3',
    referenceCode: 'XAV-2026-DEMO03',
    checkIn: '2027-01-05',
    checkOut: '2027-01-09',
    adults: 2,
    children: 1,
    roomsCount: 1,
    roomCategorySlug: 'suite-junior-xaviera',
    roomCategoryTitle: 'Suite Junior Xaviera',
    fullName: 'Patrice Fotso (Test Démo)',
    phone: '+237 699 00 03 03',
    email: 'demo.fotso@example.com',
    country: 'France',
    preferredContact: 'email',
    specialRequests: 'Transfert aéroport souhaité à préciser.',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'infos_requises',
    internalNotes: 'En attente du numéro de vol de démonstration.',
    isDemo: true,
  },
  {
    id: 'demo_res_4',
    referenceCode: 'XAV-2026-DEMO04',
    checkIn: '2027-01-12',
    checkOut: '2027-01-15',
    adults: 2,
    children: 0,
    roomsCount: 2,
    roomCategorySlug: 'chambre-essentielle-twin',
    roomCategoryTitle: 'Chambre Essentielle Twin',
    fullName: 'Nadine Tchoupo (Test Démo)',
    phone: '+237 655 00 04 04',
    email: 'demo.tchoupo@example.com',
    country: 'Cameroun',
    preferredContact: 'telephone',
    specialRequests: 'Mission d’audit 2 collaborateurs.',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'option_proposee',
    quotedPrice: '42 000 FCFA / nuit (démo)',
    responseSummary: 'Option simulée maintenue 48h en attente de validation.',
    internalNotes: 'Exemple d’option proposée pour présentation du workflow réception.',
    isDemo: true,
  },
  {
    id: 'demo_res_5',
    referenceCode: 'XAV-2026-DEMO05',
    checkIn: '2027-01-18',
    checkOut: '2027-01-20',
    adults: 2,
    children: 0,
    roomsCount: 1,
    roomCategorySlug: 'suite-signature-direction',
    roomCategoryTitle: 'Suite Signature Direction',
    fullName: 'Samuel Etoundi (Test Démo)',
    phone: '+237 691 00 05 05',
    email: 'demo.etoundi@example.com',
    country: 'Côte d’Ivoire',
    preferredContact: 'email',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'confirmee',
    quotedPrice: '115 000 FCFA / nuit (démo)',
    responseSummary: 'Exemple de dossier confirmé manuellement par la direction.',
    internalNotes: 'Dossier démo confirmé — aucune réservation réelle associée.',
    isDemo: true,
  },
  {
    id: 'demo_res_6',
    referenceCode: 'XAV-2026-DEMO06',
    checkIn: '2027-02-02',
    checkOut: '2027-02-04',
    adults: 1,
    children: 0,
    roomsCount: 1,
    roomCategorySlug: 'chambre-essentielle',
    roomCategoryTitle: 'Chambre Essentielle',
    fullName: 'Hélène Kamga (Test Démo)',
    phone: '+237 670 00 06 06',
    email: 'demo.kamga@example.com',
    country: 'Cameroun',
    preferredContact: 'whatsapp',
    privacyAccepted: true,
    source: 'demo_seed',
    status: 'nouvelle',
    isDemo: true,
  },
];

export const DEMO_EVENT_REQUESTS: Array<Omit<EventRequest, 'createdAt' | 'updatedAt'> & { id: string }> = [
  {
    id: 'demo_evreq_1',
    referenceCode: 'EVT-2026-DEMO01',
    eventType: 'Séminaire / Journée d’étude',
    eventDate: '2027-01-25',
    timeSlot: '08h30 – 17h00',
    attendeesCount: 28,
    roomLayout: 'En U',
    cateringNeeds: '2 pauses café + déjeuner assis (exemple démo)',
    technicalNeeds: 'Écran de projection et connexion Wi-Fi',
    indicativeBudget: 'À définir sur devis',
    fullName: 'Marc Essomba (Test Démo)',
    phone: '+237 692 00 07 07',
    email: 'demo.essomba@example.com',
    privacyAccepted: true,
    status: 'en_etude',
    internalNotes: 'Prospect de démonstration à supprimer avant mise en production.',
    isDemo: true,
  },
  {
    id: 'demo_evreq_2',
    referenceCode: 'EVT-2026-DEMO02',
    eventType: 'Réception privée / Anniversaire',
    eventDate: '2027-02-14',
    timeSlot: '18h30 – 23h00',
    attendeesCount: 45,
    roomLayout: 'Banquet',
    cateringNeeds: 'Dîner de réception privé (exemple démo)',
    fullName: 'Béatrice Ndomo (Test Démo)',
    phone: '+237 675 00 08 08',
    email: 'demo.ndomo@example.com',
    privacyAccepted: true,
    status: 'nouvelle',
    internalNotes: 'Demande événementielle fictive pour démonstration du back-office.',
    isDemo: true,
  },
];

export interface DemoCountsSummary {
  rooms: number;
  services: number;
  eventSpaces: number;
  offers: number;
  newsArticles: number;
  gallery: number;
  faqs: number;
  testimonials: number;
  reservations: number;
  eventRequests: number;
  totalCatalogAndContent: number;
}

export function getDemoCountsSummary(overrides?: Partial<{
  rooms: RoomCategory[];
  services: ServiceItem[];
  eventSpaces: EventSpace[];
  offers: OfferItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  reservations: ReservationRequest[];
  eventRequests: EventRequest[];
}>): DemoCountsSummary {
  const r = overrides?.rooms ?? DEMO_ROOMS;
  const s = overrides?.services ?? DEMO_SERVICES;
  const e = overrides?.eventSpaces ?? DEMO_EVENT_SPACES;
  const o = overrides?.offers ?? DEMO_OFFERS;
  const g = overrides?.gallery ?? DEMO_GALLERY;
  const f = overrides?.faqs ?? DEMO_FAQS;
  const t = overrides?.testimonials ?? DEMO_TESTIMONIALS;
  const res = overrides?.reservations ?? (DEMO_RESERVATIONS as unknown as ReservationRequest[]);
  const evr = overrides?.eventRequests ?? (DEMO_EVENT_REQUESTS as unknown as EventRequest[]);

  const rooms = r.filter((x) => x.isDemo).length;
  const services = s.filter((x) => x.isDemo).length;
  const eventSpaces = e.filter((x) => x.isDemo).length;
  const offers = o.filter((x) => x.isDemo && x.kind !== 'news').length;
  const newsArticles = o.filter((x) => x.isDemo && x.kind === 'news').length;
  const gallery = g.filter((x) => x.isDemo).length;
  const faqs = f.filter((x) => x.isDemo).length;
  const testimonials = t.filter((x) => x.isDemo).length;
  const reservations = res.filter((x) => x.isDemo).length;
  const eventRequests = evr.filter((x) => x.isDemo).length;

  return {
    rooms,
    services,
    eventSpaces,
    offers,
    newsArticles,
    gallery,
    faqs,
    testimonials,
    reservations,
    eventRequests,
    totalCatalogAndContent: rooms + services + eventSpaces + offers + newsArticles + gallery + faqs + testimonials,
  };
}

export interface DemoChecklistRow {
  area: string;
  currentDemoState: string;
  requiredBeforeLaunch: string;
}

export const DEMO_REPLACE_CHECKLIST: DemoChecklistRow[] = [
  {
    area: 'Chambres & Tarifs (6 catégories)',
    currentDemoState: 'Tarifs FCFA (38 000–115 000), surfaces et photos stock de démonstration',
    requiredBeforeLaunch: 'Remplacer par les catégories officielles, tarifs validés, surfaces exactes et photos réelles',
  },
  {
    area: 'Prestations & Services (8 fiches)',
    currentDemoState: 'Horaires, tarifs et disponibilité marqués « à confirmer »',
    requiredBeforeLaunch: 'Ne conserver publiés que les services réellement actifs avec leurs horaires et prix officiels',
  },
  {
    area: 'Événements & Espaces (4 scénarios)',
    currentDemoState: 'Capacités chiffrées et superficies volontairement non renseignées',
    requiredBeforeLaunch: 'Renseigner les salles réelles, capacités par disposition et équipements validés ou désactiver le module',
  },
  {
    area: 'Galerie & Visuels (21 photos)',
    currentDemoState: 'Images locales /assets/demo/*.webp (voir /assets/demo/demo-assets-manifest.json)',
    requiredBeforeLaunch: 'Remplacer toutes les images stock par les photographies haute résolution de Xaviera Hôtel',
  },
  {
    area: 'Coordonnées, Adresse & Classification',
    currentDemoState: 'Numéro d’annuaire (+237 694 66 84 87) non confirmé, email et adresse exacte en attente',
    requiredBeforeLaunch: 'Confirmer téléphone, WhatsApp, email, adresse GPS exacte et statut 3 étoiles dans Paramètres',
  },
  {
    area: 'Offres, Journal & FAQ (7 articles + 8 FAQ)',
    currentDemoState: 'Textes éditoriaux de démonstration et réponses de principe',
    requiredBeforeLaunch: 'Valider les offres commerciales, horaires check-in/out, conditions d’annulation et moyens de paiement',
  },
  {
    area: 'Témoignages & Demandes tests',
    currentDemoState: '3 témoignages fictifs d’aperçu + 6 réservations et 2 devis marqués isDemo',
    requiredBeforeLaunch: 'Purger toutes les données isDemo depuis /admin, désactiver le Mode Démo et définir DEMO_MODE=false',
  },
];
