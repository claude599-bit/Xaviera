import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle, Clock, ExternalLink, CalendarCheck } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const { settings } = useHotel();

  const whatsappHref =
    settings.whatsappConfirmed && settings.whatsappNumber
      ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
          `Bonjour ${settings.hotelName}, je souhaite obtenir des renseignements pour un séjour.`
        )}`
      : null;

  return (
    <>
      <SeoHead
        title={`Contact & accès — ${settings.hotelName}`}
        description={`Coordonnées officielles et accès à ${settings.hotelName} dans le secteur ${settings.district} à ${settings.city}.`}
        canonicalPath="/contact"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-10 border-b border-black/10 pb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#DE9433] mb-2">
            Accueil & localisation
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1B18] mb-3">
            Contact & accès
          </h1>
          <p className="text-sm sm:text-base text-[#5C554E]">
            Retrouvez les coordonnées et repères d’accès de {settings.hotelName} à {settings.district}, {settings.city}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white border border-black/10 p-8 space-y-6">
            <h2 className="text-lg font-bold text-[#1E1B18]">Coordonnées de l’établissement</h2>

            <dl className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#5C554E]">
                    Localisation
                  </dt>
                  <dd className="font-semibold text-[#1E1B18] mt-1">
                    {settings.addressConfirmed && settings.addressLine
                      ? settings.addressLine
                      : `Secteur ${settings.district}, ${settings.city}, ${settings.country}`}
                  </dd>
                  {!settings.addressConfirmed && (
                    <p className="text-xs text-[#5C554E] mt-1">
                      L’adresse postale détaillée et le point GPS exact sont en cours de validation par la direction.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#5C554E]">
                    Téléphone
                  </dt>
                  {settings.phonePrimaryConfirmed && settings.phonePrimary ? (
                    <dd className="mt-1 space-y-1 tabular-nums">
                      <a
                        href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
                        className="font-semibold text-[#1E1B18] hover:text-[#870B0B] block"
                      >
                        {settings.phonePrimary}
                      </a>
                      {settings.phoneSecondary && (
                        <a
                          href={`tel:${settings.phoneSecondary.replace(/\s+/g, '')}`}
                          className="text-[#5C554E] hover:text-[#870B0B] block"
                        >
                          {settings.phoneSecondary}
                        </a>
                      )}
                    </dd>
                  ) : (
                    <dd className="mt-1 space-y-1">
                      {settings.phonePrimary && (
                        <p className="font-semibold text-[#1E1B18] tabular-nums">
                          {settings.phonePrimary}{' '}
                          <span className="text-xs font-normal text-[#8A540D]">
                            (numéro d’annuaire à confirmer)
                          </span>
                        </p>
                      )}
                      <p className="text-xs text-[#5C554E]">
                        Ligne directe en cours de validation par l’établissement. Utilisez le formulaire de réservation pour joindre la réception.
                      </p>
                    </dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#5C554E]">
                    Email réservations
                  </dt>
                  {settings.emailConfirmed && settings.emailReservation ? (
                    <dd className="mt-1">
                      <a
                        href={`mailto:${settings.emailReservation}`}
                        className="font-semibold text-[#1E1B18] hover:text-[#870B0B]"
                      >
                        {settings.emailReservation}
                      </a>
                    </dd>
                  ) : (
                    <dd className="text-xs text-[#5C554E] mt-1">
                      Adresse email officielle en cours de validation DNS par l’établissement.
                    </dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#870B0B] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#5C554E]">
                    WhatsApp réception
                  </dt>
                  {whatsappHref ? (
                    <dd className="mt-1">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#870B0B] hover:underline tabular-nums"
                      >
                        {settings.whatsappNumber}
                      </a>
                    </dd>
                  ) : (
                    <dd className="text-xs text-[#5C554E] mt-1">
                      Canal WhatsApp en attente de confirmation par la direction.
                    </dd>
                  )}
                </div>
              </div>

              {settings.receptionHours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#DE9433] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#5C554E]">
                      Horaires de réception
                    </dt>
                    <dd className="font-semibold text-[#1E1B18] mt-1">
                      {settings.receptionHours}
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-black/10 flex flex-wrap gap-3">
              <Link
                to="/reservation"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606]"
              >
                <CalendarCheck className="w-4 h-4" />
                Envoyer une demande
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B]"
                >
                  <MessageCircle className="w-4 h-4 text-[#870B0B]" />
                  Écrire sur WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-black/10 p-8 space-y-5">
            <h2 className="text-lg font-bold text-[#1E1B18]">Plan d’accès & itinéraire</h2>

            {settings.mapsEmbedUrl ? (
              <div className="aspect-[16/10] border border-black/10 overflow-hidden bg-[#EFEAE1]">
                <iframe
                  title={`Carte de localisation de ${settings.hotelName}`}
                  src={settings.mapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="aspect-[16/10] bg-[#FAF7F2] border border-black/10 flex flex-col items-center justify-center p-6 text-center">
                <MapPin className="w-7 h-7 text-[#870B0B] mb-3" />
                <p className="text-sm font-bold text-[#1E1B18]">
                  Secteur {settings.district}, {settings.city}
                </p>
                <p className="text-xs text-[#5C554E] mt-1 max-w-sm leading-relaxed">
                  Le lien cartographique précis est activé dès validation de l’emplacement exact par la direction.
                </p>
              </div>
            )}

            {settings.mapsUrl && (
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#870B0B] hover:underline"
              >
                Ouvrir le repère {settings.district} sur Google Maps
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
