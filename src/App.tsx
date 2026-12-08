import React, { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { HotelProvider } from './context/HotelContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/ToastProvider';
import { PublicLayout } from './components/PublicLayout';
import { SmoothScrollManager } from './components/SmoothScrollManager';
import { PreloaderCurtain } from './components/PreloaderCurtain';
import { EditorialCursor } from './components/EditorialCursor';
import { HomePage } from './pages/HomePage';
import { HotelPage } from './pages/HotelPage';
import { RoomsPage } from './pages/RoomsPage';
import { RoomDetailPage } from './pages/RoomDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ContactPage } from './pages/ContactPage';
import { ReservationPage } from './pages/ReservationPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Code-splitting des modules riches et du back-office pour optimiser le chargement initial
const EventsPage = React.lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const OffersPage = React.lazy(() =>
  import('./pages/OffersPage').then((m) => ({ default: m.OffersPage }))
);
const GalleryPage = React.lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const AdminPage = React.lazy(() =>
  import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF7F2] px-6">
      <div className="space-y-3 text-center">
        <div className="w-24 h-[1px] bg-[#DE9433] mx-auto animate-pulse" />
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#5C554E]">
          Chargement
        </p>
      </div>
    </div>
  );
}

function PublicRoutesShell() {
  return (
    <PublicLayout>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hotel" element={<HotelPage />} />
          <Route path="/chambres" element={<RoomsPage />} />
          <Route path="/chambres/:slug" element={<RoomDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/evenements" element={<EventsPage />} />
          <Route path="/offres" element={<OffersPage />} />
          <Route path="/galerie" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/reservation" element={<ReservationPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/confidentialite" element={<PrivacyPage />} />
          <Route path="/conditions" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <HotelProvider>
            <AuthProvider>
              <BrowserRouter>
                <SmoothScrollManager />
                <PreloaderCurtain />
                <EditorialCursor />
                <Suspense fallback={<RouteLoadingFallback />}>
                  <Routes>
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="*" element={<PublicRoutesShell />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </AuthProvider>
          </HotelProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
