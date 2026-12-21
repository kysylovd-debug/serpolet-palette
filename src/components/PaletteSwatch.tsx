import { needsLightSwatchBorder } from '../lib/color/contrast';
import type { HexColor } from '../types/palette';

export interface PaletteSwatchProps {
  /** Couleur hexadécimale exacte du carré. */
  readonly color: HexColor;
  /** Libellé court du rôle (ex. `Fond principal`). */
  readonly label: string;
  /** Affiche le code HEX discret sous le libellé (écran final uniquement). */
  readonly showHex: boolean;
  /** Taille adaptée à une ligne de comparaison ou au récapitulatif final. */
  readonly size: 'row' | 'summary';
}

/**
 * Carré de couleur plein avec bordure neutre `1px` renforcée si la couleur
 * est claire, suivi du libellé de rôle et (en mode final uniquement) du HEX.
 */
export function PaletteSwatch({
  color,
  label,
  showHex,
  size,
}: PaletteSwatchProps) {
  const isLight = needsLightSwatchBorder(color);
  const borderColor = isLight
    ? 'var(--swatch-border-light)'
    : 'var(--swatch-border-default)';

  if (size === 'summary') {
    return (
      <div className="flex min-w-0 flex-col gap-2.5">
        <div
          className="h-28 w-full sm:h-44 lg:h-52"
          style={{
            backgroundColor: color,
            borderRadius: 'var(--radius-swatch)',
            border: `1px solid ${borderColor}`,
          }}
          role="img"
          aria-label={`${label} : ${color}`}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-xs font-medium text-[var(--ui-text-primary)] sm:text-[13px]">
            {label}
          </span>
          {showHex && (
            <span className="font-mono-tabular select-all text-xs tracking-wide text-[var(--ui-text-muted)]">
              {color}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div
        className="palette-swatch-box h-14 w-full min-h-0 flex-1 sm:h-auto sm:min-h-[3.25rem]"
        style={{
          backgroundColor: color,
          borderRadius: 'var(--radius-swatch)',
          border: `1px solid ${borderColor}`,
        }}
        aria-hidden="true"
      />
      <span className="block truncate text-left text-[10px] leading-tight font-medium text-[var(--ui-text-secondary)] sm:text-xs">
        {label}
      </span>
    </div>
  );
}
