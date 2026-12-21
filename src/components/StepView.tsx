import type { ChoiceDigit, StepNumber, StepOptions } from '../types/palette';
import { PaletteRow } from './PaletteRow';

export interface StepViewProps {
  /** Numéro de l'étape courante (1 à 4). */
  readonly step: StepNumber;
  /** Les 5 propositions de palette à afficher verticalement. */
  readonly options: StepOptions;
  /** Callback invoqué au clic sur une palette. */
  readonly onSelect: (digit: ChoiceDigit) => void;
}

const STEP_PROMPTS: Readonly<Record<StepNumber, string>> = {
  1: 'Choisissez l’ambiance générale qui correspond le mieux à la brasserie.',
  2: 'Affinez votre choix ou conservez la palette actuelle (ligne 1).',
  3: 'Précisez la tonalité et l’équilibre des couleurs (ligne 1 inchangée).',
  4: 'Dernier réglage fin avant d’obtenir votre numéro de palette.',
};

/**
 * Vue principale d'une étape : affiche une consigne sobre suivie des 5 lignes
 * empilées verticalement pour permettre une comparaison directe sur un écran desktop.
 */
export function StepView({ step, options, onSelect }: StepViewProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 px-4 py-3 sm:min-h-0 sm:px-6 sm:py-3.5 lg:px-8">
      <div className="flex shrink-0 items-baseline justify-between gap-4">
        <p className="text-sm font-medium text-[var(--ui-text-primary)] sm:text-[15px]">
          {STEP_PROMPTS[step]}
        </p>
        <span className="hidden shrink-0 text-xs text-[var(--ui-text-secondary)] lg:inline">
          De gauche à droite : de la couleur la plus présente à la plus ponctuelle
        </span>
      </div>

      <div
        className="flex flex-1 flex-col gap-2.5 sm:grid sm:min-h-0 sm:grid-rows-5 sm:gap-3"
        role="group"
        aria-label={`Choix de palettes — Étape ${step} sur 4`}
      >
        {options.map((option) => (
          <PaletteRow
            key={`${step}-${option.digit}`}
            option={option}
            step={step}
            onSelect={onSelect}
          />
        ))}
      </div>
    </main>
  );
}
