import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_HOTEL_SETTINGS } from '../lib/constants';
import {
  DEMO_EVENT_SPACES,
  DEMO_FAQS,
  DEMO_GALLERY,
  DEMO_OFFERS,
  DEMO_PAGES,
  DEMO_ROOMS,
  DEMO_SERVICES,
  DEMO_TESTIMONIALS,
} from '../lib/demoData';
import {
  fetchPublishedEventSpaces,
  fetchPublishedFaqs,
  fetchPublishedGallery,
  fetchPublishedOffers,
  fetchPublishedPages,
  fetchPublishedRooms,
  fetchPublishedServices,
  fetchPublishedTestimonials,
  fetchPublicSettingsWithMeta,
} from '../lib/firestorePublic';
import {
  EventSpace,
  FaqItem,
  GalleryItem,
  HotelSettings,
  OfferItem,
  PageContent,
  RoomCategory,
  ServiceItem,
  TestimonialItem,
} from '../types/hotel';

export type Language = 'fr' | 'en';
export type CookieConsentState = 'pending' | 'essential' | 'accepted';

interface HotelContextValue {
  settings: HotelSettings;
  isDemoMode: boolean;
  rooms: RoomCategory[];
  services: ServiceItem[];
  eventSpaces: EventSpace[];
  offers: OfferItem[];
  newsArticles: OfferItem[];
  allOffersAndNews: OfferItem[];
  gallery: GalleryItem[];
  pages: Record<string, PageContent>;
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  loading: boolean;
  error: string | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  cookieConsent: CookieConsentState;
  setCookieConsent: (state: CookieConsentState) => void;
  refreshPublicData: () => Promise<void>;
}

const HotelContext = createContext<HotelContextValue | undefined>(undefined);

const CONSENT_STORAGE_KEY = 'xaviera_cookie_consent_v1';

async function fetchServerDemoDefault(): Promise<boolean> {
  try {
    const res = await fetch('/api/public-config');
    if (!res.ok) return true;
    const json = (await res.json()) as { demoModeDefault?: boolean };
    return typeof json.demoModeDefault === 'boolean' ? json.demoModeDefault : true;
  } catch {
    return true;
  }
}

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<HotelSettings>(DEFAULT_HOTEL_SETTINGS);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [rooms, setRooms] = useState<RoomCategory[]>(DEMO_ROOMS);
  const [services, setServices] = useState<ServiceItem[]>(DEMO_SERVICES);
  const [eventSpaces, setEventSpaces] = useState<EventSpace[]>(DEMO_EVENT_SPACES);
  const [allOffersAndNews, setAllOffersAndNews] = useState<OfferItem[]>(DEMO_OFFERS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEMO_GALLERY);
  const [pages, setPages] = useState<Record<string, PageContent>>(DEMO_PAGES);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEMO_FAQS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEMO_TESTIMONIALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguageState] = useState<Language>('fr');
  const [cookieConsent, setCookieConsentState] = useState<CookieConsentState>(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === 'essential' || saved === 'accepted') return saved;
    } catch {
      // ignore storage errors
    }
    return 'pending';
  });

  const setCookieConsent = useCallback((state: CookieConsentState) => {
    setCookieConsentState(state);
    try {
      if (state === 'pending') {
        localStorage.removeItem(CONSENT_STORAGE_KEY);
      } else {
        localStorage.setItem(CONSENT_STORAGE_KEY, state);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLanguage = useCallback(
    (lang: Language) => {
      if (lang === 'en' && !settings.englishEnabled) {
        setLanguageState('fr');
        return;
      }
      setLanguageState(lang);
    },
    [settings.englishEnabled]
  );

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        serverDemoDefault,
        settingsResult,
        loadedRooms,
        loadedServices,
        loadedEventSpaces,
        loadedOffers,
        loadedGallery,
        loadedPages,
        loadedFaqs,
        loadedTestimonials,
      ] = await Promise.all([
        fetchServerDemoDefault(),
        fetchPublicSettingsWithMeta(),
        fetchPublishedRooms(),
        fetchPublishedServices(),
        fetchPublishedEventSpaces(),
        fetchPublishedOffers(),
        fetchPublishedGallery(),
        fetchPublishedPages(),
        fetchPublishedFaqs(),
        fetchPublishedTestimonials(),
      ]);

      const { settings: loadedSettings, hasPersistedSettings } = settingsResult;
      const resolvedDemoMode = hasPersistedSettings
        ? loadedSettings.demoModeEnabled !== false && serverDemoDefault
        : serverDemoDefault;

      const resolvedSettings: HotelSettings = {
        ...loadedSettings,
        demoModeEnabled: resolvedDemoMode,
      };

      setSettings(resolvedSettings);
      setIsDemoMode(resolvedDemoMode);

      if (resolvedDemoMode) {
        setRooms(loadedRooms.length > 0 ? loadedRooms : DEMO_ROOMS);
        setServices(loadedServices.length > 0 ? loadedServices : DEMO_SERVICES);
        setEventSpaces(loadedEventSpaces.length > 0 ? loadedEventSpaces : DEMO_EVENT_SPACES);
        setAllOffersAndNews(loadedOffers.length > 0 ? loadedOffers : DEMO_OFFERS);
        setGallery(loadedGallery.length > 0 ? loadedGallery : DEMO_GALLERY);
        setPages(Object.keys(loadedPages).length > 0 ? { ...DEMO_PAGES, ...loadedPages } : DEMO_PAGES);
        setFaqs(loadedFaqs.length > 0 ? loadedFaqs : DEMO_FAQS);
        setTestimonials(loadedTestimonials.length > 0 ? loadedTestimonials : DEMO_TESTIMONIALS);
      } else {
        // Mode production : exclusion stricte de tout contenu isDemo === true
        setRooms(loadedRooms.filter((item) => !item.isDemo));
        setServices(loadedServices.filter((item) => !item.isDemo));
        setEventSpaces(loadedEventSpaces.filter((item) => !item.isDemo));
        setAllOffersAndNews(loadedOffers.filter((item) => !item.isDemo));
        setGallery(loadedGallery.filter((item) => !item.isDemo));
        const cleanPages: Record<string, PageContent> = {};
        for (const [slug, page] of Object.entries(loadedPages)) {
          if (!page.isDemo) {
            cleanPages[slug] = page;
          }
        }
        setPages(cleanPages);
        setFaqs(loadedFaqs.filter((item) => !item.isDemo));
        setTestimonials(loadedTestimonials.filter((item) => !item.isDemo));
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger les données de Xaviera Hôtel.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const offers = allOffersAndNews.filter((item) => item.kind !== 'news');
  const newsArticles = allOffersAndNews.filter((item) => item.kind === 'news');

  return (
    <HotelContext.Provider
      value={{
        settings,
        isDemoMode,
        rooms,
        services,
        eventSpaces,
        offers,
        newsArticles,
        allOffersAndNews,
        gallery,
        pages,
        faqs,
        testimonials,
        loading,
        error,
        language,
        setLanguage,
        cookieConsent,
        setCookieConsent,
        refreshPublicData,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) {
    throw new Error('useHotel must be used inside HotelProvider');
  }
  return ctx;
}
