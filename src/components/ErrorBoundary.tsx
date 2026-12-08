import React from 'react';
import { OFFICIAL_LOGO_URL } from '../lib/constants';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#1E1B18] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-black/10 p-8 text-center">
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Xaviera Hôtel"
              className="h-16 w-auto mx-auto mb-6 object-contain"
            />
            <h1 className="text-xl font-bold text-[#870B0B] mb-3">
              Interruption temporaire de l’affichage
            </h1>
            <p className="text-sm text-[#5C554E] leading-relaxed mb-6">
              Une erreur technique s’est produite lors du chargement de cette vue. Vous pouvez recharger la page ou revenir à l’accueil.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#870B0B] text-white text-sm font-semibold hover:bg-[#620606] transition-colors cursor-pointer"
              >
                Recharger la page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 border border-black/15 text-sm font-semibold text-[#1E1B18] hover:border-[#870B0B] transition-colors"
              >
                Retour à l’accueil
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
