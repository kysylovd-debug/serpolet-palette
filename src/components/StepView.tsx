import type { ChoiceDigit, StepNumber, StepOptions } from '../types/palette';
import { PaletteRow, type PaletteSelectionState } from './PaletteRow';

export interface StepViewProps {
  /** Numéro de l'étape courante (1 à 5). */
  readonly step: StepNumber;
  /** Les 5 propositions de palette à afficher verticalement. */
  readonly options: StepOptions;
  /** Indique si la direction choisie à l'étape 1 était claire (utile à l'étape 2). */
  readonly isStep1Light?: boolean;
  /** Choix actuellement en cours de confirmation visuelle (`null` au repos). */
  readonly pendingDigit: ChoiceDigit | null;
  /** Vrai pendant toute la durée de la confirmation anti-double-clic. */
  readonly isTransitioning: boolean;
  /** Callback invoqué au clic sur une palette. */
  readonly onSelect: (digit: ChoiceDigit) => void;
}

function getStepPrompt(step: StepNumber, isStep1Light: boolean): string {
  switch (step) {
    case 1:
      return 'Choisissez l’ambiance générale qui correspond le mieux à la brasserie (3 thèmes clairs, 2 thèmes sombres).';
    case 2:
      return isStep1Light
        ? 'Affinez en version claire (lignes 2–3), testez en version sombre (lignes 4–5) ou gardez la ligne 1.'
        : 'Affinez votre thème sombre ou conservez la palette actuelle (ligne 1).';
    case 3:
      return 'Précisez la tonalité et l’équilibre des couleurs (ligne 1 inchangée).';
    case 4:
      return 'Réglage fin des nuances avant de choisir la répartition des rôles.';
    case 5:
      return 'Mêmes 5 couleurs : choisissez comment elles sont réparties sur le site.';
  }
}

/**
 * Vue principale d'une étape : affiche une consigne sobre suivie des 5 lignes
 * empilées verticalement pour permettre une comparaison directe sur un écran desktop.
 */
export function StepView({
  step,
  options,
  isStep1Light = false,
  pendingDigit,
  isTransitioning,
  onSelect,
}: StepViewProps) {
  return (
    <main
      key={step}
      className="step-enter mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 px-4 py-3 sm:min-h-0 sm:px-6 sm:py-3.5 lg:px-8"
    >
      <div className="flex shrink-0 items-baseline justify-between gap-4">
        <p className="text-sm font-medium text-[var(--ui-text-primary)] sm:text-[15px]">
          {getStepPrompt(step, isStep1Light)}
        </p>
        <span className="hidden shrink-0 text-xs text-[var(--ui-text-secondary)] lg:inline">
          De gauche à droite : de la couleur la plus présente à la plus ponctuelle
        </span>
      </div>

      <div
        className="flex flex-1 flex-col gap-2.5 sm:grid sm:min-h-0 sm:grid-rows-5 sm:gap-3"
        role="group"
        aria-label={`Choix de palettes — Étape ${step} sur 5`}
      >
        {options.map((option) => {
          const selectionState: PaletteSelectionState =
            pendingDigit === null
              ? 'idle'
              : pendingDigit === option.digit
                ? 'selected'
                : 'dimmed';

          return (
            <PaletteRow
              key={`${step}-${option.digit}`}
              option={option}
              step={step}
              selectionState={selectionState}
              isTransitioning={isTransitioning}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </main>
  );
}
