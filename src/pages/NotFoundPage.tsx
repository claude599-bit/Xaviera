import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page introuvable — Xaviera Hôtel"
        description="La page demandée n'existe pas ou n'est pas activée."
      />
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#870B0B] mb-3">
          Erreur 404
        </p>
        <h1 className="font-display text-[clamp(2rem,5vw,3.15rem)] font-semibold text-[#1E1B18] mb-4 leading-[1.08]">
          Page introuvable ou non activée
        </h1>
        <p className="text-sm text-[#5C554E] leading-relaxed mb-8">
          Cette adresse n’est pas disponible sur la plateforme publique de Xaviera Hôtel.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 bg-[#870B0B] text-white text-sm font-bold hover:bg-[#620606]"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l’accueil
          </Link>
          <Link
            to="/reservation"
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 border border-black/20 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B]"
          >
            Demander une réservation
          </Link>
        </div>
      </div>
    </>
  );
}
