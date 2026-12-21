import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { StepView } from './components/StepView';
import { SummaryView } from './components/SummaryView';
import {
  formatPaletteCode,
  getStepOptions,
  parsePaletteCode,
  resolvePalettePath,
} from './lib/color/generator';
import type {
  ChoiceDigit,
  CompleteSelectionPath,
  SelectionPath,
  StepNumber,
} from './types/palette';

/** Durée de la confirmation visuelle avant le passage à l'étape suivante. */
const CONFIRM_DURATION_MS = 280;

function readInitialPathFromUrl(): SelectionPath {
  const params = new URLSearchParams(window.location.search);
  const parsed = parsePaletteCode(params.get('code'));
  return parsed ?? [];
}

function syncUrlCode(path: SelectionPath): void {
  const url = new URL(window.location.href);
  if (path.length === 5) {
    url.searchParams.set(
      'code',
      formatPaletteCode(path as CompleteSelectionPath),
    );
  } else {
    url.searchParams.delete('code');
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(null, '', next);
  }
}

export function App() {
  const [history, setHistory] = useState<SelectionPath>(readInitialPathFromUrl);
  const [pendingDigit, setPendingDigit] = useState<ChoiceDigit | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const isTransitioning = pendingDigit !== null;
  const isComplete = history.length === 5;
  const currentView: StepNumber | 'summary' = isComplete
    ? 'summary'
    : ((history.length + 1) as StepNumber);

  const isStep1Light = history[0] !== undefined && history[0] <= 3;

  const clearPendingTransition = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setPendingDigit(null);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    syncUrlCode(history);
  }, [history]);

  const handleSelect = useCallback(
    (digit: ChoiceDigit) => {
      if (transitionTimerRef.current !== null || history.length >= 5) return;

      setPendingDigit(digit);
      transitionTimerRef.current = window.setTimeout(() => {
        transitionTimerRef.current = null;
        setPendingDigit(null);
        setHistory((prev) => {
          if (prev.length >= 5) return prev;
          return [...prev, digit];
        });
      }, CONFIRM_DURATION_MS);
    },
    [history.length],
  );

  const handleBack = useCallback(() => {
    clearPendingTransition();
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      return prev.slice(0, prev.length - 1);
    });
  }, [clearPendingTransition]);

  const handleRestart = useCallback(() => {
    clearPendingTransition();
    setHistory([]);
  }, [clearPendingTransition]);

  // Raccourcis clavier 1–5 pour sélectionner rapidement une palette (verrouillés pendant la confirmation)
  useEffect(() => {
    if (isComplete || isTransitioning) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (
        event.key === '1' ||
        event.key === '2' ||
        event.key === '3' ||
        event.key === '4' ||
        event.key === '5'
      ) {
        event.preventDefault();
        handleSelect(Number(event.key) as ChoiceDigit);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isComplete, isTransitioning, handleSelect]);

  const stepOptions = useMemo(() => {
    if (isComplete) return null;
    return getStepOptions(history);
  }, [history, isComplete]);

  const finalResult = useMemo(() => {
    if (!isComplete) return null;
    const completePath = history as CompleteSelectionPath;
    return {
      code: formatPaletteCode(completePath),
      palette: resolvePalettePath(completePath),
    };
  }, [history, isComplete]);

  return (
    <div
      className={
        isComplete
          ? 'flex min-h-[100dvh] flex-col bg-[var(--ui-canvas)]'
          : 'flex min-h-[100dvh] flex-col bg-[var(--ui-canvas)] sm:h-[100dvh]'
      }
    >
      <Header
        view={currentView}
        canGoBack={history.length > 0}
        onBack={handleBack}
      />

      {finalResult ? (
        <SummaryView
          code={finalResult.code}
          palette={finalResult.palette}
          onBack={handleBack}
          onRestart={handleRestart}
        />
      ) : (
        stepOptions && (
          <StepView
            step={currentView as StepNumber}
            options={stepOptions}
            isStep1Light={isStep1Light}
            pendingDigit={pendingDigit}
            isTransitioning={isTransitioning}
            onSelect={handleSelect}
          />
        )
      )}
    </div>
  );
}

export default App;
