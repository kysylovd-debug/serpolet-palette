import { ArrowLeft } from '@phosphor-icons/react';
import type { StepNumber } from '../types/palette';

export interface HeaderProps {
  /** Étape courante (1 à 5) ou `'summary'` sur l'écran récapitulatif final. */
  readonly view: StepNumber | 'summary';
  /** Active le bouton Retour dès l'étape 2 et sur l'écran final. */
  readonly canGoBack: boolean;
  /** Callback déclenché lors d'un clic sur Retour. */
  readonly onBack: () => void;
}

const STEPS: readonly StepNumber[] = [1, 2, 3, 4, 5];

/**
 * En-tête compact, strictement neutre, affichant le titre, la progression
 * (5 segments plats) et le bouton Retour.
 */
export function Header({ view, canGoBack, onBack }: HeaderProps) {
  const completedCount = view === 'summary' ? 5 : view;
  const stepLabel =
    view === 'summary' ? 'Palette finale' : `Étape ${view} sur 5`;

  return (
    <header
      className="w-full shrink-0 border-b bg-[var(--ui-canvas)]"
      style={{
        height: 'var(--header-height)',
        borderColor: 'var(--ui-border)',
      }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-sm font-semibold tracking-tight text-[var(--ui-text-primary)] sm:text-[15px]">
            Le Serpolet
          </h1>
          <span
            aria-hidden="true"
            className="hidden text-sm text-[var(--ui-text-disabled)] sm:inline"
          >
            —
          </span>
          <span className="hidden truncate text-sm text-[var(--ui-text-secondary)] sm:inline">
            Choix de la palette
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5" aria-live="polite">
            <span className="whitespace-nowrap text-xs font-medium text-[var(--ui-text-secondary)] sm:text-[13px]">
              {stepLabel}
            </span>
            <div
              className="hidden items-center gap-1 sm:flex"
              aria-hidden="true"
            >
              {STEPS.map((step) => (
                <span
                  key={step}
                  className="block h-1.5 w-5"
                  style={{
                    borderRadius: '2px',
                    backgroundColor:
                      step <= completedCount
                        ? 'var(--progress-active)'
                        : 'var(--progress-inactive)',
                  }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border px-3 text-xs font-medium sm:h-9 sm:px-3.5 sm:text-[13px]"
            style={{
              borderRadius: 'var(--radius-control)',
              borderColor: canGoBack
                ? 'var(--btn-secondary-border)'
                : 'var(--ui-border)',
              backgroundColor: 'var(--btn-secondary-bg)',
              color: canGoBack
                ? 'var(--btn-secondary-fg)'
                : 'var(--ui-text-disabled)',
              cursor: canGoBack ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={(e) => {
              if (canGoBack) {
                e.currentTarget.style.backgroundColor =
                  'var(--btn-secondary-bg-hover)';
                e.currentTarget.style.borderColor = 'var(--row-border-hover)';
              }
            }}
            onMouseLeave={(e) => {
              if (canGoBack) {
                e.currentTarget.style.backgroundColor =
                  'var(--btn-secondary-bg)';
                e.currentTarget.style.borderColor =
                  'var(--btn-secondary-border)';
              }
            }}
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>Retour</span>
          </button>
        </div>
      </div>
    </header>
  );
}
