import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  ConciergeBell,
  Sparkles,
  Tag,
  Image as ImageIcon,
  FileText,
  Settings,
  Users,
  BarChart3,
  LogOut,
  Bell,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Circle,
  Database,
  Trash2,
  Download,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHotel } from '../../context/HotelContext';
import { OFFICIAL_LOGO_URL, ROLE_LABELS, ROLE_PERMISSIONS } from '../../lib/constants';
import { DEMO_REPLACE_CHECKLIST, getDemoCountsSummary } from '../../lib/demoData';
import {
  exportRowsToCsv,
  fetchAllAdminCollection,
  fetchAllStaffInvites,
  fetchAllStaffUsers,
  markNotificationRead,
  purgeAllDemoDataFromFirestore,
  seedDemoDatasetToFirestore,
  toggleDemoModeInSettings,
} from '../../lib/firestoreAdmin';
import {
  ActivityLog,
  EventRequest,
  EventSpace,
  FaqItem,
  GalleryItem,
  NotificationItem,
  OfferItem,
  PageContent,
  ReservationRequest,
  RoomCategory,
  ServiceItem,
  StaffInvite,
  StaffUser,
  TestimonialItem,
} from '../../types/hotel';
import { SeoHead } from '../../components/SeoHead';
import { useToast } from '../../components/ToastProvider';
import { AdminReservationsTab } from './AdminReservationsTab';
import {
  AdminEventsTab,
  AdminGalleryTab,
  AdminOffersTab,
  AdminRoomsTab,
  AdminServicesTab,
} from './AdminCatalogTab';
import { AdminContentTab } from './AdminContentTab';
import {
  AdminReportsTab,
  AdminSettingsTab,
  AdminUsersTab,
} from './AdminSettingsUsersTab';

type AdminTab =
  | 'dashboard'
  | 'reservations'
  | 'rooms'
  | 'services'
  | 'events'
  | 'offers'
  | 'gallery'
  | 'content'
  | 'settings'
  | 'users'
  | 'reports';

export function AdminPage() {
  const { authReady, firebaseUser, staffProfile, authError, isAuthorizedStaff, signInWithGoogle, signOut } =
    useAuth();
  const { settings, isDemoMode, refreshPublicData } = useHotel();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [loadingData, setLoadingData] = useState(false);

  const [reservations, setReservations] = useState<ReservationRequest[]>([]);
  const [eventRequests, setEventRequests] = useState<EventRequest[]>([]);
  const [rooms, setRooms] = useState<RoomCategory[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [eventSpaces, setEventSpaces] = useState<EventSpace[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [pages, setPages] = useState<PageContent[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);
  const [invites, setInvites] = useState<StaffInvite[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  const [seedingDemo, setSeedingDemo] = useState(false);
  const [togglingDemo, setTogglingDemo] = useState(false);
  const [purgeDialogOpen, setPurgeDialogOpen] = useState(false);
  const [purgeConfirmText, setPurgeConfirmText] = useState('');
  const [purgingDemo, setPurgingDemo] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!staffProfile) return;
    setLoadingData(true);
    try {
      const role = staffProfile.role;
      const tasks: Promise<void>[] = [];

      if (ROLE_PERMISSIONS.canViewReservations(role)) {
        tasks.push(
          fetchAllAdminCollection<ReservationRequest>('reservationRequests', 'createdAt', 'desc', 100).then(setReservations),
          fetchAllAdminCollection<EventRequest>('eventRequests', 'createdAt', 'desc', 100).then(setEventRequests)
        );
      }

      if (ROLE_PERMISSIONS.canManageReservations(role)) {
        tasks.push(
          fetchAllAdminCollection<NotificationItem>('notifications', 'createdAt', 'desc', 30).then(setNotifications)
        );
      }

      tasks.push(
        fetchAllAdminCollection<RoomCategory>('roomCategories', 'sortOrder', 'asc', 50).then(setRooms),
        fetchAllAdminCollection<ServiceItem>('services', 'sortOrder', 'asc', 50).then(setServices),
        fetchAllAdminCollection<EventSpace>('eventSpaces', 'sortOrder', 'asc', 30).then(setEventSpaces),
        fetchAllAdminCollection<OfferItem>('offers', 'sortOrder', 'asc', 50).then(setOffers),
        fetchAllAdminCollection<GalleryItem>('galleryItems', 'sortOrder', 'asc', 100).then(setGallery),
        fetchAllAdminCollection<PageContent>('pages', 'slug', 'asc', 30).then(setPages),
        fetchAllAdminCollection<FaqItem>('faqs', 'sortOrder', 'asc', 60).then(setFaqs),
        fetchAllAdminCollection<TestimonialItem>('testimonials', 'sortOrder', 'asc', 30).then(setTestimonials)
      );

      if (role === 'super_admin' || role === 'manager') {
        tasks.push(fetchAllStaffUsers().then(setStaffUsers));
      }

      if (role === 'super_admin') {
        tasks.push(fetchAllStaffInvites().then(setInvites));
      }

      if (ROLE_PERMISSIONS.canViewLogs(role)) {
        tasks.push(
          fetchAllAdminCollection<ActivityLog>('activityLogs', 'createdAt', 'desc', 80).then(setLogs)
        );
      }

      await Promise.all(tasks);
      await refreshPublicData();
    } finally {
      setLoadingData(false);
    }
  }, [staffProfile, refreshPublicData]);

  useEffect(() => {
    if (isAuthorizedStaff && staffProfile) {
      void loadAdminData();
    }
  }, [isAuthorizedStaff, staffProfile, loadAdminData]);

  const firestoreDemoCounts = useMemo(
    () =>
      getDemoCountsSummary({
        rooms,
        services,
        eventSpaces,
        offers,
        gallery,
        faqs,
        testimonials,
        reservations,
        eventRequests,
      }),
    [rooms, services, eventSpaces, offers, gallery, faqs, testimonials, reservations, eventRequests]
  );

  const totalFirestoreDemoDocs =
    firestoreDemoCounts.totalCatalogAndContent +
    firestoreDemoCounts.reservations +
    firestoreDemoCounts.eventRequests;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-sm text-[#5C554E]">
        Vérification de session en cours...
      </div>
    );
  }

  if (!firebaseUser || !isAuthorizedStaff || !staffProfile) {
    return (
      <>
        <SeoHead
          title="Espace d’administration — Xaviera Hôtel"
          description="Accès réservé au personnel autorisé de Xaviera Hôtel."
          canonicalPath="/admin"
        />
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full bg-white border border-black/15 p-6 sm:p-8 space-y-6 text-center">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Xaviera Hôtel"
              className="h-14 sm:h-16 w-auto mx-auto object-contain"
            />
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433]">
                Back-office sécurisé
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1B18]">
                Administration Xaviera Hôtel
              </h1>
              <p className="text-xs text-[#5C554E] leading-relaxed">
                Accès réservé au personnel habilité (direction, réception, marketing). Authentification obligatoire par compte Google vérifié.
              </p>
            </div>

            {authError && (
              <div role="alert" className="bg-[#870B0B]/10 border border-[#870B0B]/30 p-3.5 text-xs text-[#870B0B] text-left flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full min-h-[46px] py-3 px-4 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] transition-colors cursor-pointer"
            >
              Se connecter avec Google
            </button>

            {firebaseUser && (
              <button
                type="button"
                onClick={signOut}
                className="w-full min-h-[42px] py-2 px-3 border border-black/15 text-xs font-semibold text-[#5C554E] cursor-pointer break-all"
              >
                Changer de compte ({firebaseUser.email})
              </button>
            )}

            <div className="pt-4 border-t border-black/10">
              <Link to="/" className="inline-flex items-center min-h-[40px] px-3 text-xs font-semibold text-[#870B0B] hover:underline">
                Retour au site public
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const role = staffProfile.role;
  const isManagerOrAbove = role === 'super_admin' || role === 'manager';
  const canManageSettings = ROLE_PERMISSIONS.canManageSettings(role);
  const unreadNotifs = notifications.filter((n) => !n.read);

  const menuItems: { id: AdminTab; label: string; icon: React.ReactNode; visible: boolean }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard className="w-4 h-4" />, visible: true },
    { id: 'reservations', label: 'Réservations', icon: <CalendarCheck className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canViewReservations(role) },
    { id: 'rooms', label: 'Chambres', icon: <BedDouble className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) },
    { id: 'services', label: 'Services', icon: <ConciergeBell className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) },
    { id: 'events', label: 'Événements', icon: <Sparkles className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) || ROLE_PERMISSIONS.canViewReservations(role) },
    { id: 'offers', label: 'Offres & Journal', icon: <Tag className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) },
    { id: 'gallery', label: 'Galerie', icon: <ImageIcon className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) },
    { id: 'content', label: 'Contenus & FAQ', icon: <FileText className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canEditContent(role) },
    { id: 'reports', label: 'Rapports & Audit', icon: <BarChart3 className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canViewReports(role) },
    { id: 'users', label: 'Utilisateurs & rôles', icon: <Users className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canManageUsers(role) },
    { id: 'settings', label: 'Paramètres hôtel', icon: <Settings className="w-4 h-4" />, visible: ROLE_PERMISSIONS.canManageSettings(role) },
  ];

  const newResCount = reservations.filter((r) => r.status === 'nouvelle').length;
  const pendingResCount = reservations.filter((r) =>
    ['en_traitement', 'infos_requises', 'option_proposee'].includes(r.status)
  ).length;
  const confirmedResCount = reservations.filter((r) => r.status === 'confirmee').length;
  const hasDemoReservations = reservations.some((r) => r.isDemo);
  const hasDemoRooms = rooms.some((r) => r.isDemo);

  const launchChecklist = [
    { label: 'Adresse postale et lien carte confirmés', done: settings.addressConfirmed },
    { label: 'Téléphone principal vérifié', done: settings.phonePrimaryConfirmed },
    { label: 'Boîte email officielle vérifiée', done: settings.emailConfirmed },
    { label: 'Au moins une catégorie réelle publiée (hors démo)', done: rooms.some((r) => r.published && !r.isDemo) },
    { label: 'Au moins un média réel publié en galerie (hors démo)', done: gallery.some((g) => g.published && !g.isDemo) },
    { label: 'Toutes les données isDemo purgées avant lancement', done: totalFirestoreDemoDocs === 0 && !isDemoMode },
  ];

  async function handleSeedDemo() {
    if (!staffProfile || !isManagerOrAbove) return;
    setSeedingDemo(true);
    try {
      const res = await seedDemoDatasetToFirestore(staffProfile);
      showToast(`Jeu démo injecté / réinitialisé (${res.writtenCount} documents).`, 'success');
      await loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur lors du seeding démo.', 'error');
    } finally {
      setSeedingDemo(false);
    }
  }

  async function handleToggleDemoMode() {
    if (!staffProfile || !canManageSettings) return;
    setTogglingDemo(true);
    try {
      const nextState = !isDemoMode;
      await toggleDemoModeInSettings(nextState, settings, staffProfile);
      showToast(
        nextState ? 'Mode démonstration activé.' : 'Mode production activé (contenus démo masqués).',
        'info'
      );
      await loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour du mode.', 'error');
    } finally {
      setTogglingDemo(false);
    }
  }

  async function handlePurgeDemo() {
    if (!staffProfile || !isManagerOrAbove) return;
    if (purgeConfirmText.trim().toUpperCase() !== 'SUPPRIMER DEMO') {
      showToast('Veuillez saisir exactement « SUPPRIMER DEMO » pour confirmer.', 'error');
      return;
    }
    setPurgingDemo(true);
    try {
      const res = await purgeAllDemoDataFromFirestore(staffProfile);
      showToast(
        `Purge terminée : ${res.deletedCount} document(s) démo supprimé(s). Données réelles préservées.`,
        'success'
      );
      setPurgeDialogOpen(false);
      setPurgeConfirmText('');
      await loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur lors de la purge démo.', 'error');
    } finally {
      setPurgingDemo(false);
    }
  }

  function handleExportChecklist() {
    exportRowsToCsv(
      'checklist-lancement-xaviera.csv',
      ['Rubrique', 'État actuel (Démo / Préproduction)', 'Action requise avant mise en ligne'],
      DEMO_REPLACE_CHECKLIST.map((row) => [
        row.area,
        row.currentDemoState,
        row.requiredBeforeLaunch,
      ])
    );
  }

  return (
    <>
      <SeoHead
        title="Administration — Xaviera Hôtel"
        description="Back-office de gestion de Xaviera Hôtel."
        canonicalPath="/admin"
      />

      <div className="min-h-screen bg-[#FAF7F2] flex flex-col lg:flex-row">
        {/* Sidebar (compact bar on mobile/tablet, full vertical sidebar on lg+) */}
        <aside className="lg:w-64 xl:w-72 shrink-0 bg-[#1A1715] text-[#FAF7F2] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-black/15">
          <div>
            <div className="p-3.5 sm:p-4 lg:p-5 border-b border-white/10 flex items-center justify-between lg:block gap-3">
              <div className="flex items-center gap-3 lg:block min-w-0">
                <div className="bg-[#FAF7F2] px-3 py-1.5 sm:px-4 sm:py-2.5 inline-block lg:mb-3 shrink-0">
                  <img src={OFFICIAL_LOGO_URL} alt="Xaviera Hôtel" className="h-7 sm:h-8 lg:h-9 w-auto object-contain" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold text-[#DE9433] truncate">{ROLE_LABELS[role]}</p>
                  <p className="text-xs text-white/75 truncate mt-0.5">{staffProfile.displayName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 lg:hidden shrink-0">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center w-10 h-10 border border-white/15 text-[#D6CFC5] hover:text-white"
                  title="Voir le site public"
                  aria-label="Voir le site public"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center justify-center w-10 h-10 border border-white/15 text-[#D6CFC5] hover:text-white cursor-pointer"
                  title="Déconnexion"
                  aria-label="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <nav className="px-3 py-2.5 lg:p-3 flex lg:flex-col gap-1.5 lg:gap-1 overflow-x-auto" aria-label="Menu administration">
              {menuItems
                .filter((m) => m.visible)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 min-h-[42px] px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[#870B0B] text-white'
                        : 'text-[#D6CFC5] hover:bg-white/10'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
            </nav>
          </div>

          <div className="hidden lg:block p-4 border-t border-white/10 space-y-2 text-xs">
            <Link
              to="/"
              className="flex items-center gap-2 text-[#D6CFC5] hover:text-white py-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Voir le site public
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-2 text-[#D6CFC5] hover:text-white py-1.5 w-full text-left cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Déconnexion
            </button>
          </div>
        </aside>

        {/* Contenu principal Back-office */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white border-b border-black/10 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-sm">
              <ShieldCheck className="w-4 h-4 text-[#870B0B] shrink-0" />
              <span className="font-bold text-[#1E1B18]">
                {menuItems.find((m) => m.id === activeTab)?.label}
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                  isDemoMode
                    ? 'bg-[#DE9433]/15 text-[#8A540D] border-[#DE9433]/40'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {isDemoMode ? 'Mode Démo actif' : 'Mode Production'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {unreadNotifs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('reservations')}
                  className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-bold text-[#870B0B] bg-[#870B0B]/10 px-3 py-1.5 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span className="tabular-nums">{unreadNotifs.length} nouvelle(s)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => void loadAdminData()}
                className="min-h-[38px] px-2.5 text-xs font-semibold text-[#5C554E] hover:text-[#1E1B18] cursor-pointer"
              >
                {loadingData ? 'Actualisation...' : 'Actualiser'}
              </button>
            </div>
          </header>

          <main className="p-4 sm:p-6 lg:p-8 flex-1 space-y-6">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
                  {ROLE_PERMISSIONS.canViewReservations(role) && (
                    <>
                      <div className="bg-white border border-black/10 p-5">
                        <p className="text-xs text-[#5C554E] uppercase tracking-wider font-semibold">Nouvelles demandes</p>
                        <p className="text-3xl font-extrabold text-[#870B0B] mt-2">{newResCount}</p>
                        {hasDemoReservations && (
                          <p className="text-[11px] text-[#8A540D] mt-1">données simulées incluses</p>
                        )}
                      </div>
                      <div className="bg-white border border-black/10 p-5">
                        <p className="text-xs text-[#5C554E] uppercase tracking-wider font-semibold">En cours de suivi</p>
                        <p className="text-3xl font-extrabold text-[#DE9433] mt-2">{pendingResCount}</p>
                        {hasDemoReservations && (
                          <p className="text-[11px] text-[#8A540D] mt-1">données simulées incluses</p>
                        )}
                      </div>
                      <div className="bg-white border border-black/10 p-5">
                        <p className="text-xs text-[#5C554E] uppercase tracking-wider font-semibold">Séjours confirmés</p>
                        <p className="text-3xl font-extrabold text-emerald-700 mt-2">{confirmedResCount}</p>
                        {hasDemoReservations && (
                          <p className="text-[11px] text-[#8A540D] mt-1">données simulées incluses</p>
                        )}
                      </div>
                    </>
                  )}
                  <div className="bg-white border border-black/10 p-5">
                    <p className="text-xs text-[#5C554E] uppercase tracking-wider font-semibold">Chambres publiées</p>
                    <p className="text-3xl font-extrabold text-[#1E1B18] mt-2">
                      {rooms.filter((r) => r.published).length}
                    </p>
                    {hasDemoRooms && (
                      <p className="text-[11px] text-[#8A540D] mt-1">données simulées incluses</p>
                    )}
                  </div>
                </div>

                {/* Panneau Mode Démonstration & Données de préproduction */}
                <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-black/10 pb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#1E1B18] flex items-center gap-2">
                        <Database className="w-4 h-4 text-[#870B0B] shrink-0" />
                        <span>Mode Démonstration & Données de préproduction</span>
                      </h2>
                      <p className="text-xs text-[#5C554E] mt-1">
                        Isole les contenus illustratifs (<span className="font-mono">isDemo: true</span>) sans affecter vos données réelles.
                        {settings.demoSeededAt ? ` Dernier seed Firestore : ${settings.demoSeededAt.slice(0, 10)}.` : ''}
                      </p>
                    </div>
                    {canManageSettings ? (
                      <button
                        type="button"
                        disabled={togglingDemo}
                        onClick={handleToggleDemoMode}
                        className={`min-h-[42px] px-4 py-2 text-xs font-bold border transition-colors cursor-pointer sm:whitespace-nowrap text-center ${
                          isDemoMode
                            ? 'bg-[#1E1B18] text-white border-[#1E1B18] hover:bg-[#870B0B] hover:border-[#870B0B]'
                            : 'bg-[#870B0B] text-white border-[#870B0B]'
                        }`}
                      >
                        {togglingDemo
                          ? 'Mise à jour...'
                          : isDemoMode
                          ? 'Désactiver le Mode Démo (Production)'
                          : 'Activer le Mode Démo'}
                      </button>
                    ) : (
                      <span className="text-xs text-[#5C554E]">
                        Bascule Mode Démo réservée au Super Administrateur
                      </span>
                    )}
                  </div>

                  {/* Compteurs Firestore isDemo */}
                  <div>
                    <p className="text-xs font-semibold text-[#5C554E] mb-3">
                      Éléments <span className="font-mono">isDemo: true</span> actuellement persistés en base Firestore ({totalFirestoreDemoDocs} document{totalFirestoreDemoDocs > 1 ? 's' : ''}) :
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-xs tabular-nums">
                      {[
                        { label: 'Chambres', count: firestoreDemoCounts.rooms },
                        { label: 'Services', count: firestoreDemoCounts.services },
                        { label: 'Événements', count: firestoreDemoCounts.eventSpaces },
                        { label: 'Offres', count: firestoreDemoCounts.offers },
                        { label: 'Journal', count: firestoreDemoCounts.newsArticles },
                        { label: 'Galerie', count: firestoreDemoCounts.gallery },
                        { label: 'FAQ', count: firestoreDemoCounts.faqs },
                        { label: 'Témoignages', count: firestoreDemoCounts.testimonials },
                        { label: 'Réservations démo', count: firestoreDemoCounts.reservations },
                        { label: 'Devis démo', count: firestoreDemoCounts.eventRequests },
                      ].map((item) => (
                        <div key={item.label} className="bg-[#FAF7F2] border border-black/10 p-3">
                          <span className="text-[#5C554E] block">{item.label}</span>
                          <span className="text-lg font-extrabold text-[#1E1B18] mt-0.5 block">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {isManagerOrAbove && (
                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                      <button
                        type="button"
                        disabled={seedingDemo}
                        onClick={handleSeedDemo}
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 bg-[#870B0B] text-white text-xs font-bold hover:bg-[#620606] disabled:opacity-60 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${seedingDemo ? 'animate-spin' : ''}`} />
                        {seedingDemo
                          ? 'Injection en cours...'
                          : 'Injecter / Réinitialiser le jeu démo en Firestore'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPurgeDialogOpen((v) => !v)}
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 border border-[#870B0B]/40 text-[#870B0B] text-xs font-bold hover:bg-[#870B0B]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Purger uniquement les données démo
                      </button>

                      <button
                        type="button"
                        onClick={handleExportChecklist}
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 border border-black/20 text-[#1E1B18] text-xs font-bold hover:border-[#870B0B] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Exporter checklist lancement (CSV)
                      </button>
                    </div>
                  )}

                  {purgeDialogOpen && isManagerOrAbove && (
                    <div className="bg-[#870B0B]/5 border border-[#870B0B]/30 p-4 space-y-3 text-xs">
                      <p className="font-bold text-[#870B0B]">
                        Confirmation requise — Suppression sélective des données isDemo === true
                      </p>
                      <p className="text-[#3D3732] leading-relaxed">
                        Cette opération supprime exclusivement les documents marqués <span className="font-mono">isDemo: true</span> dans Firestore et préserve toutes les demandes, chambres, services et pages réelles. Saisissez <strong>SUPPRIMER DEMO</strong> pour exécuter :
                      </p>
                      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                        <input
                          type="text"
                          value={purgeConfirmText}
                          onChange={(e) => setPurgeConfirmText(e.target.value)}
                          placeholder="SUPPRIMER DEMO"
                          className="min-h-[42px] px-3 py-2 border border-black/20 bg-white font-mono text-base sm:text-xs"
                        />
                        <button
                          type="button"
                          disabled={purgingDemo}
                          onClick={handlePurgeDemo}
                          className="min-h-[42px] px-4 py-2 bg-[#870B0B] text-white font-bold hover:bg-[#620606] cursor-pointer"
                        >
                          {purgingDemo ? 'Purge en cours...' : 'Confirmer la purge démo'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPurgeDialogOpen(false);
                            setPurgeConfirmText('');
                          }}
                          className="min-h-[42px] px-3 py-2 border border-black/15 text-[#5C554E] cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Notifications non lues */}
                {unreadNotifs.length > 0 && (
                  <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-3">
                    <h2 className="text-sm font-bold text-[#1E1B18]">Alertes réception récentes</h2>
                    <div className="divide-y divide-black/10 text-xs">
                      {unreadNotifs.map((n) => (
                        <div key={n.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                          <span className="font-semibold text-[#1E1B18]">{n.title}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await markNotificationRead(n.id);
                              await loadAdminData();
                            }}
                            className="self-start sm:self-auto min-h-[36px] text-[#870B0B] font-bold hover:underline cursor-pointer shrink-0"
                          >
                            Marquer comme lu
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Checklist de validation avant mise en ligne */}
                <div className="bg-white border border-black/10 p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-bold text-[#1E1B18]">
                      Checklist de validation direction avant mise en production
                    </h2>
                    {!isManagerOrAbove && (
                      <button
                        type="button"
                        onClick={handleExportChecklist}
                        className="inline-flex items-center gap-1.5 min-h-[38px] text-xs font-bold text-[#870B0B] hover:underline cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Exporter CSV
                      </button>
                    )}
                  </div>
                  <ul className="space-y-2.5 text-sm">
                    {launchChecklist.map((item, idx) => (
                      <li key={idx} className="flex items-start sm:items-center gap-2.5">
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#DE9433] shrink-0 mt-0.5 sm:mt-0" />
                        )}
                        <span className={item.done ? 'text-[#1E1B18]' : 'text-[#5C554E]'}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-black/10 overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-black/10 bg-[#FAF7F2] text-[#5C554E] uppercase tracking-wider">
                          <th className="py-2 px-3 font-bold">Domaine</th>
                          <th className="py-2 px-3 font-bold">Contenu démo actuel</th>
                          <th className="py-2 px-3 font-bold">Validation attendue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {DEMO_REPLACE_CHECKLIST.map((row) => (
                          <tr key={row.area}>
                            <td className="py-2.5 px-3 font-semibold text-[#1E1B18] align-top">
                              {row.area}
                            </td>
                            <td className="py-2.5 px-3 text-[#5C554E] align-top">
                              {row.currentDemoState}
                            </td>
                            <td className="py-2.5 px-3 text-[#3D3732] align-top">
                              {row.requiredBeforeLaunch}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reservations' && ROLE_PERMISSIONS.canViewReservations(role) && (
              <AdminReservationsTab
                reservations={reservations}
                staffUsers={staffUsers}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'rooms' && ROLE_PERMISSIONS.canEditContent(role) && (
              <AdminRoomsTab
                rooms={rooms}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'services' && ROLE_PERMISSIONS.canEditContent(role) && (
              <AdminServicesTab
                services={services}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'events' && (
              <AdminEventsTab
                eventSpaces={eventSpaces}
                eventRequests={eventRequests}
                eventsModuleEnabled={settings.eventsModuleEnabled}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'offers' && ROLE_PERMISSIONS.canEditContent(role) && (
              <AdminOffersTab
                offers={offers}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'gallery' && ROLE_PERMISSIONS.canEditContent(role) && (
              <AdminGalleryTab
                gallery={gallery}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'content' && ROLE_PERMISSIONS.canEditContent(role) && (
              <AdminContentTab
                pages={pages}
                faqs={faqs}
                testimonials={testimonials}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'reports' && ROLE_PERMISSIONS.canViewReports(role) && (
              <AdminReportsTab reservations={reservations} logs={logs} />
            )}

            {activeTab === 'users' && ROLE_PERMISSIONS.canManageUsers(role) && (
              <AdminUsersTab
                staffUsers={staffUsers}
                invites={invites}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'settings' && ROLE_PERMISSIONS.canManageSettings(role) && (
              <AdminSettingsTab
                settings={settings}
                currentStaff={staffProfile}
                onRefresh={loadAdminData}
              />
            )}
          </main>
        </div>
      </div>
    </>
  );
}
