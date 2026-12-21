import { ArrowRight, Check } from '@phosphor-icons/react';
import { COLOR_ROLES } from '../lib/color/roots';
import type { ChoiceDigit, PaletteOption, StepNumber } from '../types/palette';
import { PaletteSwatch } from './PaletteSwatch';

export type PaletteSelectionState = 'idle' | 'selected' | 'dimmed';

export interface PaletteRowProps {
  /** Option de palette (numéro 1 à 5 + 5 couleurs + indicateur/libellé optionnel). */
  readonly option: PaletteOption;
  /** Étape courante (1 à 5), utilisée pour le libellé accessible. */
  readonly step: StepNumber;
  /** État visuel de la ligne pendant la phase de confirmation. */
  readonly selectionState: PaletteSelectionState;
  /** Verrouille la ligne pendant la confirmation anti-double-clic. */
  readonly isTransitioning: boolean;
  /** Callback appelé quand l'utilisateur sélectionne cette ligne. */
  readonly onSelect: (digit: ChoiceDigit) => void;
}

/**
 * Ligne cliquable présentant une palette complète (5 carrés ordonnés de gauche
 * à droite selon leur présence sur le site), avec survol desktop sobre et
 * confirmation visuelle brève au clic sans aucune altération des couleurs.
 */
export function PaletteRow({
  option,
  step,
  selectionState,
  isTransitioning,
  onSelect,
}: PaletteRowProps) {
  const isSelected = selectionState === 'selected';
  const ariaLabel = option.badgeText
    ? `Étape ${step} sur 5, choix ${option.digit} sur 5 — ${option.badgeText}`
    : `Étape ${step} sur 5, choix ${option.digit} sur 5`;

  return (
    <button
      type="button"
      data-state={selectionState}
      aria-disabled={isTransitioning}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      onClick={() => {
        if (isTransitioning) return;
        onSelect(option.digit);
      }}
      className="palette-row flex h-full min-h-[104px] w-full flex-col justify-center gap-2 border px-3 py-2.5 text-left sm:min-h-0 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3"
      style={{ borderRadius: 'var(--radius-row)' }}
    >
      {/* En-tête mobile / rail numéro desktop */}
      <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-40 sm:flex-col sm:items-start sm:justify-center sm:gap-1.5">
        <div className="flex items-center gap-2">
          <span
            className="palette-row-num font-mono-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center border text-xs font-semibold leading-none sm:text-sm"
            style={{ borderRadius: 'var(--radius-badge)' }}
          >
            {isSelected ? (
              <Check
                size={14}
                weight="bold"
                className="confirm-pop"
                aria-hidden="true"
              />
            ) : (
              option.digit
            )}
          </span>
        </div>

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

      {/* Indicateur d'action / confirmation (desktop uniquement) */}
      <div
        className="palette-row-arrow hidden shrink-0 items-center justify-center pl-1 sm:flex"
        aria-hidden="true"
      >
        {isSelected ? (
          <Check size={16} weight="bold" className="confirm-pop" />
        ) : (
          <ArrowRight size={16} weight="bold" />
        )}
      </div>
    </button>
  );
}
