import { useCallback, useEffect, useMemo, useState } from 'react';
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

  const isComplete = history.length === 5;
  const currentView: StepNumber | 'summary' = isComplete
    ? 'summary'
    : ((history.length + 1) as StepNumber);

  const isStep1Light = history[0] !== undefined && history[0] <= 3;

  useEffect(() => {
    syncUrlCode(history);
  }, [history]);

  const handleSelect = useCallback((digit: ChoiceDigit) => {
    setHistory((prev) => {
      if (prev.length >= 5) return prev;
      return [...prev, digit];
    });
  }, []);

  const handleBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      return prev.slice(0, prev.length - 1);
    });
  }, []);

  const handleRestart = useCallback(() => {
    setHistory([]);
  }, []);

  // Raccourcis clavier 1–5 pour sélectionner rapidement une palette
  useEffect(() => {
    if (isComplete) return;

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
  }, [isComplete, handleSelect]);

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
            onSelect={handleSelect}
          />
        )
      )}
    </div>
  );
}

export default App;
