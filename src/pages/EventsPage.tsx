import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Users, Maximize2, ArrowRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { DEMO_SERVICE_TAG } from '../lib/constants';
import { eventRequestFormSchema } from '../lib/validation';
import { submitEventRequestAtomically } from '../lib/firestorePublic';
import { ArchitecturalMedia } from '../components/ArchitecturalMedia';
import { SplitTextReveal } from '../components/CinematicPrimitives';
import { SeoHead } from '../components/SeoHead';

export function EventsPage() {
  const { settings, isDemoMode, eventSpaces, loading } = useHotel();

  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [attendeesCount, setAttendeesCount] = useState(20);
  const [roomLayout, setRoomLayout] = useState('');
  const [cateringNeeds, setCateringNeeds] = useState('');
  const [technicalNeeds, setTechnicalNeeds] = useState('');
  const [indicativeBudget, setIndicativeBudget] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [attachmentNote, setAttachmentNote] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  function selectScenarioForQuote(title: string) {
    setEventType(title);
    const formEl = document.getElementById('event-quote-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  if (!loading && !settings.eventsModuleEnabled) {
    return (
      <>
        <SeoHead
          title={`Événements non activés — ${settings.hotelName}`}
          description="Le module réunions et événements n'est pas activé pour le moment."
        />
        <div className="max-w-[720px] mx-auto px-4 py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-3">
            Module en attente de validation
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E1B18] mb-4">
            Espaces événementiels non publiés
          </h1>
          <p className="text-sm text-[#5C554E] leading-relaxed mb-8">
            La direction de {settings.hotelName} n’a pas encore activé l’offre publique de réunions et réceptions.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-[#870B0B] text-white text-sm font-bold"
          >
            Retour à l’accueil
          </Link>
        </div>
      </>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    const parsed = eventRequestFormSchema.safeParse({
      eventType,
      eventDate,
      timeSlot,
      attendeesCount,
      roomLayout: roomLayout || undefined,
      cateringNeeds: cateringNeeds || undefined,
      technicalNeeds: technicalNeeds || undefined,
      indicativeBudget: indicativeBudget || undefined,
      fullName,
      phone,
      email,
      attachmentNote: attachmentNote || undefined,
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
      const res = await fetch('/api/event-validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok || !json.referenceCode) {
        throw new Error(json.error || 'Validation serveur impossible.');
      }

      await submitEventRequestAtomically({
        referenceCode: json.referenceCode,
        eventType: parsed.data.eventType,
        eventDate: parsed.data.eventDate,
        timeSlot: parsed.data.timeSlot,
        attendeesCount: parsed.data.attendeesCount,
        roomLayout: parsed.data.roomLayout,
        cateringNeeds: parsed.data.cateringNeeds,
        technicalNeeds: parsed.data.technicalNeeds,
        indicativeBudget: parsed.data.indicativeBudget,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        attachmentNote: parsed.data.attachmentNote,
      });

      setConfirmedRef(json.referenceCode);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Erreur lors de la soumission du devis.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SeoHead
        title={`Réunions & événements — ${settings.hotelName}`}
        description={`Espaces disponibles et demande de devis événementiel à ${settings.hotelName}, ${settings.district}, ${settings.city}.`}
        canonicalPath="/evenements"
      />

      <div className="max-w-[1360px] 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20 space-y-10 sm:space-y-14">
        <div className="max-w-2xl border-b border-black/10 pb-8 sm:pb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
            Événements professionnels & privés
          </p>
          <SplitTextReveal
            text="Réunions & événements"
            as="h1"
            immediate
            className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold text-[#1E1B18] leading-[1.06] mb-4"
          />
          <p className="text-sm sm:text-base text-[#5C554E] leading-relaxed">
            {isDemoMode
              ? 'Scénarios d’aménagement présentés à titre de démonstration. Les surfaces, équipements et jauges officielles sont à confirmer avec la direction avant tout engagement.'
              : 'Consultez les espaces confirmés et adressez votre demande de devis. Chaque demande est étudiée par notre équipe avant validation.'}
          </p>
        </div>

        {eventSpaces.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-9">
            {eventSpaces.map((space) => {
              const isSpaceDemo = Boolean(space.isDemo || isDemoMode);
              return (
                <article
                  key={space.id}
                  data-cursor="Devis"
                  className="bg-white border border-black/10 flex flex-col justify-between group hover:border-[#870B0B]/40 transition-colors"
                >
                  <div>
                    <ArchitecturalMedia
                      src={space.imageUrl}
                      alt={space.title}
                      label={space.title}
                      demoCaption={isSpaceDemo ? 'Visuel de démonstration' : undefined}
                      sizes="(max-width: 768px) 100vw, 48vw"
                    />
                    <div className="p-5 sm:p-7 space-y-3">
                      {isSpaceDemo && (
                        <p className="text-[11px] font-semibold text-[#8A540D]">
                          {DEMO_SERVICE_TAG}
                        </p>
                      )}
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] group-hover:text-[#870B0B] transition-colors">
                        {space.title}
                      </h2>
                      <p className="text-sm text-[#5C554E] leading-relaxed">{space.description}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-[#1E1B18] pt-3 border-t border-black/10 tabular-nums">
                        {space.surfaceSqm ? (
                          <span className="inline-flex items-center gap-1">
                            <Maximize2 className="w-3.5 h-3.5 text-[#DE9433]" />
                            {space.surfaceSqm} m²
                          </span>
                        ) : null}
                        {space.capacityTheater ? (
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#870B0B]" />
                            Théâtre : {space.capacityTheater}
                          </span>
                        ) : null}
                        {space.capacityBanquet ? (
                          <span>Banquet : {space.capacityBanquet}</span>
                        ) : null}
                        {!space.surfaceSqm && !space.capacityTheater && !space.capacityBanquet && (
                          <span className="text-[#8A540D] font-medium">
                            Capacités et configurations à confirmer avec la direction
                          </span>
                        )}
                      </div>
                      {space.equipment && space.equipment.length > 0 && (
                        <p className="text-xs text-[#5C554E]">
                          Équipements envisagés : {space.equipment.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-5 sm:px-7 py-4 bg-[#FAF7F2] border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-[#5C554E]">
                      {space.conditions || 'Devis personnalisé sur demande'}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectScenarioForQuote(space.title)}
                      className="min-h-[40px] text-xs font-bold uppercase tracking-wider text-[#870B0B] hover:underline inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      Demander un devis pour ce format
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {confirmedRef ? (
          <div className="max-w-2xl bg-white border border-black/15 p-8 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0" />
              <div>
                <h2 className="text-xl font-extrabold text-[#1E1B18]">
                  Demande de devis enregistrée :{' '}
                  <span className="text-[#870B0B] tabular-nums">{confirmedRef}</span>
                </h2>
                <p className="text-sm text-[#5C554E] mt-2 leading-relaxed">
                  Votre dossier a été transmis à l’équipe événementielle. Cette demande ne constitue pas une réservation automatique de salle : un devis détaillé vous sera adressé après étude de disponibilité.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form
            id="event-quote-form"
            onSubmit={handleSubmit}
            noValidate
            className="max-w-3xl bg-white border border-black/10 p-5 sm:p-8 space-y-6"
          >
            <h2 className="text-xl font-bold text-[#1E1B18] border-b border-black/10 pb-3">
              Demande de devis événementiel
            </h2>

            {submitError && (
              <div
                role="alert"
                className="bg-[#870B0B]/10 border border-[#870B0B]/30 p-4 text-sm text-[#870B0B] flex gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Type d’événement *
                </label>
                <input
                  type="text"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  placeholder="Séminaire, atelier, réception..."
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                {fieldErrors.eventType && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.eventType}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Date souhaitée *
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                />
                {fieldErrors.eventDate && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.eventDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Plage horaire *
                </label>
                <input
                  type="text"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  placeholder="Ex. 08h30 - 17h00"
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                {fieldErrors.timeSlot && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.timeSlot}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Participants estimés *
                </label>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={attendeesCount}
                  onChange={(e) => setAttendeesCount(Number(e.target.value))}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Configuration souhaitée
                </label>
                <input
                  type="text"
                  value={roomLayout}
                  onChange={(e) => setRoomLayout(e.target.value)}
                  placeholder="En U, théâtre, banquet..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Budget indicatif
                </label>
                <input
                  type="text"
                  value={indicativeBudget}
                  onChange={(e) => setIndicativeBudget(e.target.value)}
                  placeholder="Optionnel"
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Besoins restauration
                </label>
                <input
                  type="text"
                  value={cateringNeeds}
                  onChange={(e) => setCateringNeeds(e.target.value)}
                  placeholder="Pause café, déjeuner..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Matériel technique souhaité
                </label>
                <input
                  type="text"
                  value={technicalNeeds}
                  onChange={(e) => setTechnicalNeeds(e.target.value)}
                  placeholder="Vidéoprojecteur, sonorisation..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-2 border-t border-black/10">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Nom complet *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                {fieldErrors.fullName && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.fullName}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm tabular-nums"
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.phone}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
                />
                {fieldErrors.email && (
                  <p className="text-xs text-[#870B0B] mt-1">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C554E] mb-1.5">
                Précisions complémentaires ou lien vers cahier des charges
              </label>
              <textarea
                rows={2}
                value={attachmentNote}
                onChange={(e) => setAttachmentNote(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-black/20 bg-[#FAF7F2] text-base sm:text-sm"
              />
            </div>

            <label className="flex items-start gap-3 text-xs text-[#3D3732] cursor-pointer">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#870B0B] shrink-0"
              />
              <span>
                J’accepte le traitement de ces données pour l’établissement de mon devis, conformément à la{' '}
                <Link to="/confidentialite" className="underline text-[#870B0B]">
                  politique de confidentialité
                </Link>
                . *
              </span>
            </label>
            {fieldErrors.privacyAccepted && (
              <p className="text-xs text-[#870B0B]">{fieldErrors.privacyAccepted}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Envoi en cours...' : 'Demander un devis'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </>
  );
}
