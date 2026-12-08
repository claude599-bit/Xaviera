import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_RATE_DISCLAIMER } from '../lib/constants';
import { reservationFormSchema } from '../lib/validation';
import { submitReservationRequestAtomically } from '../lib/firestorePublic';
import { PreferredContact } from '../types/hotel';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function computeTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return computeTodayIso();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function resolveInitialDates(rawArrivee: string | null, rawDepart: string | null) {
  const today = computeTodayIso();
  const validIn =
    rawArrivee && ISO_DATE_RE.test(rawArrivee) && rawArrivee >= today ? rawArrivee : today;
  const validOut =
    rawDepart && ISO_DATE_RE.test(rawDepart) && rawDepart > validIn
      ? rawDepart
      : addDaysIso(validIn, 1);
  return { validIn, validOut };
}

function computeNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut || checkOut <= checkIn) return 0;
  const start = new Date(`${checkIn}T00:00:00Z`).getTime();
  const end = new Date(`${checkOut}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((end - start) / 86400000));
}

export function ReservationPage() {
  const { rooms, settings, isDemoMode } = useHotel();
  const [searchParams] = useSearchParams();
  const searchParamsKey = searchParams.toString();

  const initialDates = resolveInitialDates(
    searchParams.get('arrivee'),
    searchParams.get('depart')
  );
  const rawAdults = Number(searchParams.get('adultes'));
  const initialAdults =
    Number.isFinite(rawAdults) && rawAdults >= 1
      ? Math.min(Math.floor(rawAdults), settings.maxGuestsPerRequest)
      : 1;
  const preselectedSlug = searchParams.get('chambre') || '';

  const [checkIn, setCheckIn] = useState(initialDates.validIn);
  const [checkOut, setCheckOut] = useState(initialDates.validOut);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(0);
  const [roomsCount, setRoomsCount] = useState(1);
  const [roomCategorySlug, setRoomCategorySlug] = useState(preselectedSlug);

  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    const arrivee = params.get('arrivee');
    const depart = params.get('depart');
    const adultes = params.get('adultes');
    const chambre = params.get('chambre');

    if (arrivee || depart) {
      const nextDates = resolveInitialDates(arrivee, depart);
      setCheckIn(nextDates.validIn);
      setCheckOut(nextDates.validOut);
    }
    if (adultes) {
      const parsedAdults = Number(adultes);
      if (Number.isFinite(parsedAdults) && parsedAdults >= 1) {
        setAdults(Math.min(Math.floor(parsedAdults), settings.maxGuestsPerRequest));
      }
    }
    if (chambre !== null) {
      setRoomCategorySlug(chambre);
    }
  }, [searchParamsKey, settings.maxGuestsPerRequest]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Cameroun');
  const [preferredContact, setPreferredContact] = useState<PreferredContact>('telephone');
  const [specialRequests, setSpecialRequests] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.slug === roomCategorySlug),
    [rooms, roomCategorySlug]
  );

  const nights = computeNights(checkIn, checkOut);

  const whatsappInquiryUrl = useMemo(() => {
    if (!settings.whatsappConfirmed || !settings.whatsappNumber) return null;
    const cleanPhone = settings.whatsappNumber.replace(/[^0-9]/g, '');
    if (!cleanPhone) return null;
    const msg = [
      `Bonjour ${settings.hotelName},`,
      `Je souhaite vérifier la disponibilité pour un séjour :`,
      `- Arrivée : ${checkIn}`,
      `- Départ : ${checkOut} (${nights} nuit${nights > 1 ? 's' : ''})`,
      `- Voyageurs : ${adults} adulte(s)${children > 0 ? `, ${children} enfant(s)` : ''}`,
      `- Chambres : ${roomsCount}`,
      selectedRoom ? `- Catégorie souhaitée : ${selectedRoom.title}` : null,
      confirmedRef ? `- Référence dossier : ${confirmedRef}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  }, [
    settings.whatsappConfirmed,
    settings.whatsappNumber,
    settings.hotelName,
    checkIn,
    checkOut,
    nights,
    adults,
    children,
    roomsCount,
    selectedRoom,
    confirmedRef,
  ]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    if (roomsCount > settings.maxRoomsPerRequest) {
      setFieldErrors({
        roomsCount: `Maximum ${settings.maxRoomsPerRequest} chambres par demande en ligne.`,
      });
      return;
    }

    if (adults + children > settings.maxGuestsPerRequest) {
      setFieldErrors({
        adults: `Maximum ${settings.maxGuestsPerRequest} personnes par demande en ligne.`,
      });
      return;
    }

    const parsed = reservationFormSchema.safeParse({
      checkIn,
      checkOut,
      adults,
      children,
      roomsCount,
      roomCategorySlug: roomCategorySlug || undefined,
      roomCategoryTitle: selectedRoom?.title || undefined,
      fullName,
      phone,
      email,
      country: country || undefined,
      preferredContact,
      specialRequests: specialRequests || undefined,
      privacyAccepted,
      websiteTrap,
    });

    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const validateRes = await fetch('/api/reservation-validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const validateJson = await validateRes.json();
      if (!validateRes.ok || !validateJson.referenceCode) {
        throw new Error(
          validateJson.error || 'La validation serveur de la demande a échoué.'
        );
      }

      const referenceCode: string = validateJson.referenceCode;

      await submitReservationRequestAtomically({
        referenceCode,
        checkIn: parsed.data.checkIn,
        checkOut: parsed.data.checkOut,
        adults: parsed.data.adults,
        children: parsed.data.children,
        roomsCount: parsed.data.roomsCount,
        roomCategorySlug: parsed.data.roomCategorySlug,
        roomCategoryTitle: parsed.data.roomCategoryTitle,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        country: parsed.data.country,
        preferredContact: parsed.data.preferredContact,
        specialRequests: parsed.data.specialRequests,
        source: 'site_public',
      });

      setConfirmedRef(referenceCode);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Impossible de transmettre votre demande pour le moment.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedRef) {
    return (
      <>
        <SeoHead
          title={`Demande enregistrée (${confirmedRef}) — ${settings.hotelName}`}
          description="Confirmation de réception de votre demande de séjour à Xaviera Hôtel."
          canonicalPath="/reservation"
        />
        <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="bg-white border border-black/15 p-8 sm:p-10 space-y-6">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433]">
                  Demande de réservation — En attente de confirmation
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1B18] mt-1">
                  Référence dossier :{' '}
                  <span className="text-[#870B0B] tabular-nums">{confirmedRef}</span>
                </h1>
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#870B0B]/20 p-5 text-sm text-[#1E1B18] leading-relaxed font-medium">
              Votre demande a bien été transmise. Notre équipe doit confirmer la disponibilité et le tarif officiel. Cette demande ne constitue pas encore une réservation ferme.
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-y border-black/10 py-5">
              <div>
                <dt className="text-xs text-[#5C554E] uppercase tracking-wider">Arrivée</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{checkIn}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C554E] uppercase tracking-wider">Départ</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {checkOut} ({nights} {nights > 1 ? 'nuits' : 'nuit'})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C554E] uppercase tracking-wider">Occupants</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {adults} adulte{adults > 1 ? 's' : ''}
                  {children > 0 ? `, ${children} enfant${children > 1 ? 's' : ''}` : ''} · {roomsCount} chambre{roomsCount > 1 ? 's' : ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C554E] uppercase tracking-wider">Canal de réponse</dt>
                <dd className="font-semibold mt-0.5 capitalize">{preferredContact}</dd>
              </div>
              {selectedRoom && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#5C554E] uppercase tracking-wider">Catégorie souhaitée</dt>
                  <dd className="font-semibold mt-0.5">{selectedRoom.title}</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="px-6 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606]"
              >
                Retour à l’accueil
              </Link>
              {whatsappInquiryUrl && (
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B]"
                >
                  <MessageCircle className="w-4 h-4 text-[#870B0B]" />
                  Suivi WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setConfirmedRef(null);
                  setSpecialRequests('');
                }}
                className="px-6 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B] cursor-pointer"
              >
                Effectuer une autre demande
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title={`Demande de réservation — ${settings.hotelName}`}
        description={`Adressez une demande de disponibilité et de tarif à la réception de ${settings.hotelName} à ${settings.district}, ${settings.city}.`}
        canonicalPath="/reservation"
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
        <div className="max-w-2xl mb-8 sm:mb-12 border-b border-black/10 pb-8 sm:pb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
            Réception directe · {settings.district}, {settings.city}
          </p>
          <SplitTextReveal
            text="Demande de réservation"
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4"
          />
          <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
            Complétez les informations de votre séjour. Notre équipe vérifie la disponibilité auprès du service réception et vous adresse une confirmation officielle.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Colonne Formulaire */}
          <div className="lg:col-span-8 space-y-6 sm:space-y-8">
            {submitError && (
              <div
                role="alert"
                className="bg-[#870B0B]/10 border border-[#870B0B]/30 p-4 flex items-start gap-3 text-sm text-[#870B0B]"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Étape 1 : Dates et composition */}
            <section className="bg-white border border-black/10 p-5 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#1E1B18] border-b border-black/10 pb-3">
                01. Dates et composition du séjour
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label htmlFor="res-checkin" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Date d’arrivée *
                  </label>
                  <input
                    id="res-checkin"
                    type="date"
                    min={computeTodayIso()}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                  {fieldErrors.checkIn && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.checkIn}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-checkout" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Date de départ *
                  </label>
                  <input
                    id="res-checkout"
                    type="date"
                    min={checkIn || computeTodayIso()}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                  {fieldErrors.checkOut && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.checkOut}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div>
                  <label htmlFor="res-adults" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Adultes *
                  </label>
                  <input
                    id="res-adults"
                    type="number"
                    min={1}
                    max={settings.maxGuestsPerRequest}
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                  {fieldErrors.adults && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.adults}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-children" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Enfants
                  </label>
                  <input
                    id="res-children"
                    type="number"
                    min={0}
                    max={settings.maxGuestsPerRequest}
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="res-rooms" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Nombre de chambres *
                  </label>
                  <input
                    id="res-rooms"
                    type="number"
                    min={1}
                    max={settings.maxRoomsPerRequest}
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Number(e.target.value))}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                  {fieldErrors.roomsCount && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.roomsCount}</p>
                  )}
                </div>
              </div>

              {rooms.length > 0 && (
                <div>
                  <label htmlFor="res-category" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Catégorie souhaitée (facultatif)
                  </label>
                  <select
                    id="res-category"
                    value={roomCategorySlug}
                    onChange={(e) => setRoomCategorySlug(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                  >
                    <option value="">À préciser avec la réception</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.slug}>
                        {r.title}
                        {r.priceIndicative
                          ? ` (${r.priceIndicative} ${r.priceCurrency || 'FCFA'}${
                              r.isDemo || isDemoMode ? ' — indicatif démo' : ''
                            })`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* Étape 2 : Coordonnées */}
            <section className="bg-white border border-black/10 p-5 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#1E1B18] border-b border-black/10 pb-3">
                02. Vos coordonnées
              </h2>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="res-trap">Ne pas remplir</label>
                <input
                  id="res-trap"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteTrap}
                  onChange={(e) => setWebsiteTrap(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label htmlFor="res-fullname" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Nom complet *
                  </label>
                  <input
                    id="res-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Prénom et nom"
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-phone" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Téléphone *
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+237 6..."
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                  />
                  {fieldErrors.phone && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label htmlFor="res-email" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Adresse email *
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="nom@exemple.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-country" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                    Pays de résidence (facultatif)
                  </label>
                  <input
                    id="res-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-2">
                  Préférence de contact *
                </span>
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  {(
                    [
                      { value: 'telephone', label: 'Téléphone' },
                      { value: 'whatsapp', label: 'WhatsApp' },
                      { value: 'email', label: 'Email' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 border text-xs font-semibold cursor-pointer ${
                        preferredContact === opt.value
                          ? 'bg-[#870B0B] text-white border-[#870B0B]'
                          : 'bg-[#FAF7F2] text-[#1E1B18] border-black/15'
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferredContact"
                        value={opt.value}
                        checked={preferredContact === opt.value}
                        onChange={() => setPreferredContact(opt.value)}
                        className="sr-only"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="res-notes" className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Demandes particulières (facultatif)
                </label>
                <textarea
                  id="res-notes"
                  rows={3}
                  maxLength={1500}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Heure d’arrivée estimée, besoin particulier, précisions sur le séjour..."
                  className="w-full px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 text-xs text-[#3D3732] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#870B0B] shrink-0"
                  />
                  <span>
                    J’accepte que mes informations soient traitées par {settings.hotelName} uniquement pour étudier ma demande de séjour, conformément à la{' '}
                    <Link to="/confidentialite" className="underline text-[#870B0B]">
                      politique de confidentialité
                    </Link>
                    . *
                  </span>
                </label>
                {fieldErrors.privacyAccepted && (
                  <p className="text-xs text-[#870B0B] mt-1.5">{fieldErrors.privacyAccepted}</p>
                )}
              </div>
            </section>
          </div>

          {/* Colonne Récapitulatif */}
          <aside className="lg:col-span-4 bg-white border border-black/10 p-5 sm:p-8 lg:sticky lg:top-24 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#DE9433]">
              <Calendar className="w-4 h-4" />
              03. Récapitulatif
            </div>

            <dl className="divide-y divide-black/10 text-sm">
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C554E]">Arrivée</dt>
                <dd className="font-semibold tabular-nums">{checkIn || '—'}</dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C554E]">Départ</dt>
                <dd className="font-semibold tabular-nums">{checkOut || '—'}</dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C554E]">Durée</dt>
                <dd className="font-semibold tabular-nums">
                  {nights > 0 ? `${nights} ${nights > 1 ? 'nuits' : 'nuit'}` : 'Dates à vérifier'}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C554E]">Personnes</dt>
                <dd className="font-semibold tabular-nums">
                  {adults} adulte{adults > 1 ? 's' : ''}
                  {children > 0 ? `, ${children} enf.` : ''}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C554E]">Chambres</dt>
                <dd className="font-semibold tabular-nums">{roomsCount}</dd>
              </div>
              {selectedRoom && (
                <div className="py-3 flex justify-between gap-2">
                  <dt className="text-[#5C554E]">Catégorie</dt>
                  <dd className="text-right">
                    <span className="font-semibold block">{selectedRoom.title}</span>
                    {selectedRoom.priceIndicative && (
                      <span className="text-xs text-[#870B0B] font-bold block mt-0.5 tabular-nums">
                        {selectedRoom.priceIndicative} {selectedRoom.priceCurrency || 'FCFA'}
                      </span>
                    )}
                    {(selectedRoom.isDemo || isDemoMode) && (
                      <span className="text-[10px] text-[#8A540D] block mt-0.5">
                        {DEMO_RATE_DISCLAIMER}
                      </span>
                    )}
                  </dd>
                </div>
              )}
            </dl>

            <div className="bg-[#FAF7F2] border border-black/10 p-4 text-xs text-[#5C554E] leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#870B0B] shrink-0 mt-0.5" />
              <span>
                Demande de réservation — En attente de confirmation. La disponibilité et le tarif restent à confirmer par notre réception. Aucun prélèvement bancaire n’est effectué à cette étape.
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Transmission en cours...' : 'Envoyer la demande'}
              <ArrowRight className="w-4 h-4" />
            </button>

            {whatsappInquiryUrl && (
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-black/20 text-xs font-semibold text-[#1E1B18] hover:border-[#870B0B]"
              >
                <MessageCircle className="w-4 h-4 text-[#870B0B]" />
                Renseignements WhatsApp préremplis
              </a>
            )}
          </aside>
        </form>
      </div>
    </>
  );
}
