import { describe, expect, it } from 'vitest';
import type {
  ChoiceDigit,
  CompleteSelectionPath,
  PaletteColors,
  SelectionPath,
} from '../../types/palette';
import { CHROMA_CAPS, contrastRatio } from './contrast';
import {
  formatPaletteCode,
  getStepOptions,
  parsePaletteCode,
  resolvePaletteCode,
  resolvePalettePath,
} from './generator';
import { hexToOklch, palettePerceptualDistance } from './oklch';
import { ROOT_PALETTES } from './roots';

const DIGITS: readonly ChoiceDigit[] = [1, 2, 3, 4, 5];

function allCompletePaths(): CompleteSelectionPath[] {
  const paths: CompleteSelectionPath[] = [];
  for (const d1 of DIGITS) {
    for (const d2 of DIGITS) {
      for (const d3 of DIGITS) {
        for (const d4 of DIGITS) {
          paths.push([d1, d2, d3, d4]);
        }
      }
    }
  }
  return paths;
}

function allDecisionNodes(): SelectionPath[] {
  const nodes: SelectionPath[] = [[]];
  for (const d1 of DIGITS) {
    nodes.push([d1]);
    for (const d2 of DIGITS) {
      nodes.push([d1, d2]);
      for (const d3 of DIGITS) {
        nodes.push([d1, d2, d3]);
      }
    }
  }
  return nodes;
}

function arePalettesEqual(a: PaletteColors, b: PaletteColors): boolean {
  return (
    a.background === b.background &&
    a.surface === b.surface &&
    a.text === b.text &&
    a.secondary === b.secondary &&
    a.accent === b.accent
  );
}

describe('parsePaletteCode & formatPaletteCode', () => {
  it('accepts valid 4-digit codes in range 1..5', () => {
    expect(parsePaletteCode('1111')).toEqual([1, 1, 1, 1]);
    expect(parsePaletteCode('2555')).toEqual([2, 5, 5, 5]);
    expect(parsePaletteCode('3141')).toEqual([3, 1, 4, 1]);
    expect(parsePaletteCode(' 1112 ')).toEqual([1, 1, 1, 2]);
    expect(formatPaletteCode([2, 5, 5, 5])).toBe('2555');
  });

  it('rejects invalid codes strictly', () => {
    expect(parsePaletteCode(null)).toBeNull();
    expect(parsePaletteCode('')).toBeNull();
    expect(parsePaletteCode('0123')).toBeNull();
    expect(parsePaletteCode('1236')).toBeNull();
    expect(parsePaletteCode('123')).toBeNull();
    expect(parsePaletteCode('12345')).toBeNull();
    expect(parsePaletteCode('abcd')).toBeNull();
  });
});

describe('specification examples and determinism', () => {
  it('resolves exact spec examples 1111, 1112, 2555 and 3141', () => {
    const p1111 = resolvePaletteCode('1111');
    const p1112 = resolvePaletteCode('1112');
    const p2555 = resolvePaletteCode('2555');
    const p3141 = resolvePaletteCode('3141');

    expect(p1111).toEqual(ROOT_PALETTES[0]);
    expect(p1112).not.toBeNull();
    expect(arePalettesEqual(p1111!, p1112!)).toBe(false);

    expect(p2555).toEqual(resolvePalettePath([2, 5, 5, 5]));
    expect(p2555).toEqual(resolvePaletteCode('2555'));

    // 3141: choice 1 at step 2 equals root 3; choice 1 at step 4 equals [3,1,4]
    const step2From3 = getStepOptions([3]);
    expect(step2From3[0].isCurrentChoice).toBe(true);
    expect(step2From3[0].colors).toEqual(ROOT_PALETTES[2]);

    const p314 = resolvePalettePath([3, 1, 4]);
    const step4From314 = getStepOptions([3, 1, 4]);
    expect(step4From314[0].isCurrentChoice).toBe(true);
    expect(step4From314[0].colors).toEqual(p314);
    expect(p3141).toEqual(p314);
  });

  it('preserves exact HEX equality for choice 1 on all 155 refinement screens', () => {
    const nodes = allDecisionNodes().filter((n) => n.length > 0);
    expect(nodes).toHaveLength(155);

    for (const node of nodes) {
      const parent = resolvePalettePath(node);
      const options = getStepOptions(node);
      expect(options[0].digit).toBe(1);
      expect(options[0].isCurrentChoice).toBe(true);
      expect(options[0].colors).toEqual(parent);
      for (let i = 1; i < 5; i++) {
        expect(options[i]!.isCurrentChoice).toBe(false);
        expect(options[i]!.digit).toBe(i + 1);
      }
    }
  });
});

describe('exhaustive invariants across all 625 palettes and 156 screens', () => {
  const paths = allCompletePaths();
  const nodes = allDecisionNodes();

  it('generates exactly 625 deterministic complete palettes', () => {
    expect(paths).toHaveLength(625);
    const seenCodes = new Set<string>();

    for (const path of paths) {
      const code = formatPaletteCode(path);
      expect(seenCodes.has(code)).toBe(false);
      seenCodes.add(code);

      const firstRun = resolvePalettePath(path);
      const secondRun = resolvePaletteCode(code);
      expect(secondRun).toEqual(firstRun);
    }

    expect(seenCodes.size).toBe(625);
  });

  it('enforces WCAG AA/AAA contrast, surface separation, and anti-neon chroma caps on all 625 palettes', () => {
    for (const path of paths) {
      const p = resolvePalettePath(path);
      const code = formatPaletteCode(path);

      // Contraste WCAG
      expect(
        contrastRatio(p.text, p.background),
        `[${code}] text/background`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(p.text, p.surface),
        `[${code}] text/surface`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(p.secondary, p.background),
        `[${code}] secondary/background`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(p.secondary, p.surface),
        `[${code}] secondary/surface`,
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        contrastRatio(p.accent, p.background),
        `[${code}] accent/background`,
      ).toBeGreaterThanOrEqual(3.0);
      expect(
        Math.max(
          contrastRatio(p.accent, '#FFFFFF'),
          contrastRatio(p.accent, '#171717'),
        ),
        `[${code}] accent button label`,
      ).toBeGreaterThanOrEqual(4.5);

      // Séparation nette fond / cartes
      const bgLch = hexToOklch(p.background);
      const surfLch = hexToOklch(p.surface);
      expect(
        Math.abs(bgLch.l - surfLch.l),
        `[${code}] surface separation`,
      ).toBeGreaterThanOrEqual(0.03);

      // Plafonds anti-fluo (chroma OKLCH)
      expect(bgLch.c, `[${code}] bg chroma`).toBeLessThanOrEqual(
        CHROMA_CAPS.background + 0.004,
      );
      expect(
        hexToOklch(p.accent).c,
        `[${code}] accent chroma`,
      ).toBeLessThanOrEqual(CHROMA_CAPS.accent + 0.005);
    }
  });

  it('guarantees visual distinction between all 5 options on all 156 decision screens', () => {
    expect(nodes).toHaveLength(156);
    const minDistByStep: Readonly<Record<number, number>> = {
      1: 0.08,
      2: 0.025,
      3: 0.015,
      4: 0.01,
    };

    for (const node of nodes) {
      const step = node.length + 1;
      const threshold = minDistByStep[step]!;
      const options = getStepOptions(node);
      const label = node.length === 0 ? 'root' : node.join('');

      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          const a = options[i]!.colors;
          const b = options[j]!.colors;
          expect(
            arePalettesEqual(a, b),
            `Duplicate palette on screen ${label} (${i + 1} vs ${j + 1})`,
          ).toBe(false);
          const dist = palettePerceptualDistance(a, b);
          expect(
            dist,
            `Too close on screen ${label} (${i + 1} vs ${j + 1}): ${dist.toFixed(4)}`,
          ).toBeGreaterThanOrEqual(threshold);
        }
      }
    }
  });
});
