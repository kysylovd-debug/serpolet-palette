import { CaretRight } from '@phosphor-icons/react';
import { COLOR_ROLES } from '../lib/color/roots';
import type { ChoiceDigit, PaletteOption, StepNumber } from '../types/palette';
import { PaletteSwatch } from './PaletteSwatch';

export interface PaletteRowProps {
  /** Option de palette (numéro 1 à 5 + 5 couleurs + indicateur/libellé optionnel). */
  readonly option: PaletteOption;
  /** Étape courante (1 à 5), utilisée pour le libellé accessible. */
  readonly step: StepNumber;
  /** Callback appelé quand l'utilisateur sélectionne cette ligne. */
  readonly onSelect: (digit: ChoiceDigit) => void;
}

/**
 * Ligne cliquable présentant une palette complète (5 carrés ordonnés de gauche
 * à droite selon leur présence sur le site). État hover instantané, sans animation.
 */
export function PaletteRow({ option, step, onSelect }: PaletteRowProps) {
  const ariaLabel = option.badgeText
    ? `Étape ${step} sur 5, choix ${option.digit} sur 5 — ${option.badgeText}`
    : `Étape ${step} sur 5, choix ${option.digit} sur 5`;

  return (
    <button
      type="button"
      onClick={() => onSelect(option.digit)}
      aria-label={ariaLabel}
      className="group flex h-full min-h-[104px] w-full flex-col justify-center gap-2 border border-[var(--row-border)] bg-[var(--row-bg)] px-3 py-2.5 text-left hover:border-[var(--row-border-hover)] hover:bg-[var(--row-bg-hover)] sm:min-h-0 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3"
      style={{ borderRadius: 'var(--radius-row)' }}
    >
      {/* En-tête mobile / rail numéro desktop */}
      <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-40 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5">
        <span className="font-mono-tabular text-sm font-semibold leading-none text-[var(--ui-text-primary)] sm:text-base">
          {option.digit}
        </span>

        {option.isCurrentChoice ? (
          <span
            className="inline-flex items-center whitespace-nowrap border px-1.5 py-0.5 text-[10px] font-medium leading-tight tracking-tight sm:text-[11px]"
            style={{
              borderRadius: 'var(--radius-badge)',
              backgroundColor: 'var(--badge-bg)',
              borderColor: 'var(--badge-border)',
              color: 'var(--badge-fg)',
            }}
          >
            {option.badgeText ?? 'Palette actuelle'}
          </span>
        ) : option.badgeText ? (
          <span className="truncate text-[10px] font-medium leading-snug text-[var(--ui-text-secondary)] sm:whitespace-normal sm:text-[11px]">
            {option.badgeText}
          </span>
        ) : (
          <span
            className="hidden text-[11px] leading-tight text-transparent sm:block"
            aria-hidden="true"
          >
            &nbsp;
          </span>
        )}
      </div>

      {/* Les 5 carrés ordonnés (Fond principal → Cartes → Texte → Contours → Boutons) */}
      <div className="grid min-h-0 w-full flex-1 grid-cols-5 gap-2 self-stretch sm:gap-3 lg:gap-4">
        {COLOR_ROLES.map((role) => (
          <PaletteSwatch
            key={role.key}
            color={option.colors[role.key]}
            label={role.label}
            showHex={false}
            size="row"
          />
        ))}
      </div>

      {/* Flèche de sélection discrète (desktop uniquement) */}
      <div
        className="hidden shrink-0 items-center justify-center pl-1 text-[var(--ui-text-disabled)] group-hover:text-[var(--ui-text-primary)] sm:flex"
        aria-hidden="true"
      >
        <CaretRight size={16} weight="bold" />
      </div>
    </button>
  );
}
