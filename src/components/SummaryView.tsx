import { useEffect, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  Check,
  Copy,
} from '@phosphor-icons/react';
import { COLOR_ROLES } from '../lib/color/roots';
import type { PaletteColors } from '../types/palette';
import { PaletteSwatch } from './PaletteSwatch';

export interface SummaryViewProps {
  /** Code déterministe à 5 chiffres (ex. `14231`). */
  readonly code: string;
  /** Palette finale exacte correspondant au code. */
  readonly palette: PaletteColors;
  /** Revient à l'étape 5 pour ajuster uniquement la répartition des rôles. */
  readonly onBack: () => void;
  /** Réinitialise entièrement le questionnaire à l'étape 1. */
  readonly onRestart: () => void;
}

/** Copie un texte dans le presse-papiers avec fallback compatible anciens navigateurs. */
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback ci-dessous
    }
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Écran récapitulatif final : présente le code à 5 chiffres en très grand format,
 * le bouton de copie, la palette définitive avec ses codes HEX discrets, ainsi que
 * les actions Retour et Recommencer.
 */
export function SummaryView({
  code,
  palette,
  onBack,
  onRestart,
}: SummaryViewProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeoutId = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  async function handleCopy() {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
    }
  }

  return (
    <main className="step-enter mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center gap-8 px-4 py-8 sm:gap-10 sm:px-6 lg:px-8">
      {/* Bloc code à 5 chiffres + copie en un clic */}
      <section
        className="flex flex-col items-start justify-between gap-6 border-b pb-8 sm:flex-row sm:items-end"
        style={{ borderColor: 'var(--ui-border)' }}
        aria-label="Numéro de palette retenu"
      >
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[var(--ui-text-secondary)] sm:text-sm">
            Numéro de votre palette
          </p>
          <p
            className="font-mono-tabular select-all text-5xl font-semibold leading-none tracking-[0.16em] text-[var(--ui-text-primary)] sm:text-6xl"
            data-testid="palette-code"
          >
            {code}
          </p>
          <p className="max-w-[52ch] pt-1 text-sm text-[var(--ui-text-secondary)]">
            Copiez ce numéro à 5 chiffres et envoyez-le pour valider vos couleurs.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap px-5 text-sm font-medium"
            style={{
              borderRadius: 'var(--radius-control)',
              backgroundColor: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-fg)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                'var(--btn-primary-bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--btn-primary-bg)';
            }}
          >
            {copied ? (
              <>
                <Check size={16} weight="bold" aria-hidden="true" />
                <span>Copié !</span>
              </>
            ) : (
              <>
                <Copy size={16} weight="bold" aria-hidden="true" />
                <span>Copier le numéro</span>
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? `Numéro ${code} copié dans le presse-papiers.` : ''}
          </span>
        </div>
      </section>

      {/* Palette définitive en grand format */}
      <section aria-label="Détail de la palette définitive">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 lg:gap-5">
          {COLOR_ROLES.map((role) => (
            <PaletteSwatch
              key={role.key}
              color={palette[role.key]}
              label={role.label}
              showHex={true}
              size="summary"
            />
          ))}
        </div>
      </section>

      {/* Actions de navigation */}
      <div
        className="flex flex-wrap items-center gap-3 border-t pt-6"
        style={{ borderColor: 'var(--ui-border)' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border px-4 text-sm font-medium"
          style={{
            borderRadius: 'var(--radius-control)',
            borderColor: 'var(--btn-secondary-border)',
            backgroundColor: 'var(--btn-secondary-bg)',
            color: 'var(--btn-secondary-fg)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              'var(--btn-secondary-bg-hover)';
            e.currentTarget.style.borderColor = 'var(--row-border-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--btn-secondary-bg)';
            e.currentTarget.style.borderColor = 'var(--btn-secondary-border)';
          }}
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          <span>Retour</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap border px-4 text-sm font-medium"
          style={{
            borderRadius: 'var(--radius-control)',
            borderColor: 'var(--btn-secondary-border)',
            backgroundColor: 'var(--btn-secondary-bg)',
            color: 'var(--btn-secondary-fg)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              'var(--btn-secondary-bg-hover)';
            e.currentTarget.style.borderColor = 'var(--row-border-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--btn-secondary-bg)';
            e.currentTarget.style.borderColor = 'var(--btn-secondary-border)';
          }}
        >
          <ArrowCounterClockwise size={15} weight="bold" aria-hidden="true" />
          <span>Recommencer</span>
        </button>
      </div>
    </main>
  );
}
