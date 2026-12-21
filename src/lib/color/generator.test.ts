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

function allStep4Paths(): SelectionPath[] {
  const paths: SelectionPath[] = [];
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

function allCompletePaths(): CompleteSelectionPath[] {
  const paths: CompleteSelectionPath[] = [];
  for (const d1 of DIGITS) {
    for (const d2 of DIGITS) {
      for (const d3 of DIGITS) {
        for (const d4 of DIGITS) {
          for (const d5 of DIGITS) {
            paths.push([d1, d2, d3, d4, d5]);
          }
        }
      }
    }
  }
  return paths;
}

function allColorDecisionNodes(): SelectionPath[] {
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

function sortedHexList(palette: PaletteColors): string[] {
  return [
    palette.background,
    palette.surface,
    palette.text,
    palette.secondary,
    palette.accent,
  ].sort();
}

describe('parsePaletteCode & formatPaletteCode (5 digits)', () => {
  it('accepts valid 5-digit codes in range 1..5', () => {
    expect(parsePaletteCode('11111')).toEqual([1, 1, 1, 1, 1]);
    expect(parsePaletteCode('14231')).toEqual([1, 4, 2, 3, 1]);
    expect(parsePaletteCode('42553')).toEqual([4, 2, 5, 5, 3]);
    expect(parsePaletteCode('25555')).toEqual([2, 5, 5, 5, 5]);
    expect(parsePaletteCode(' 14231 ')).toEqual([1, 4, 2, 3, 1]);
    expect(formatPaletteCode([1, 4, 2, 3, 1])).toBe('14231');
    expect(formatPaletteCode([4, 2, 5, 5, 3])).toBe('42553');
  });

  it('rejects invalid and legacy 4-digit codes strictly', () => {
    expect(parsePaletteCode(null)).toBeNull();
    expect(parsePaletteCode('')).toBeNull();
    expect(parsePaletteCode('2555')).toBeNull();
    expect(parsePaletteCode('1111')).toBeNull();
    expect(parsePaletteCode('01234')).toBeNull();
    expect(parsePaletteCode('12346')).toBeNull();
    expect(parsePaletteCode('123456')).toBeNull();
    expect(parsePaletteCode('abcde')).toBeNull();
  });
});

describe('Step 1 polarities and non-blue Option 4', () => {
  it('provides 3 light directions (1-3) and 2 distinct dark directions (4-5)', () => {
    const step1 = getStepOptions([]);
    expect(step1).toHaveLength(5);

    // Options 1, 2, 3 : fond clair + texte sombre
    for (const digit of [1, 2, 3] as const) {
      const p = step1[digit - 1]!.colors;
      expect(hexToOklch(p.background).l, `root ${digit} bg`).toBeGreaterThan(
        0.85,
      );
      expect(hexToOklch(p.text).l, `root ${digit} text`).toBeLessThan(0.35);
    }

    // Options 4 et 5 : fond sombre + texte clair
    for (const digit of [4, 5] as const) {
      const p = step1[digit - 1]!.colors;
      expect(hexToOklch(p.background).l, `root ${digit} bg`).toBeLessThan(0.35);
      expect(hexToOklch(p.text).l, `root ${digit} text`).toBeGreaterThan(0.85);
    }

    // Option 4 ne contient aucune couleur bleue (teinte OKLCH dans [205°, 285°] avec chroma > 0.015)
    const option4 = step1[3]!.colors;
    for (const [role, hex] of Object.entries(option4)) {
      const lch = hexToOklch(hex as PaletteColors['background']);
      const isBlue = lch.c > 0.015 && lch.h >= 205 && lch.h <= 285;
      expect(
        isBlue,
        `Option 4 role ${role} (${hex}) should not be blue (h=${lch.h.toFixed(1)}, c=${lch.c.toFixed(3)})`,
      ).toBe(false);
    }

    // Options 4 et 5 nettement distinctes
    expect(palettePerceptualDistance(step1[3]!.colors, step1[4]!.colors)).toBeGreaterThanOrEqual(
      0.08,
    );
  });
});

describe('Step 2 polarity split rule', () => {
  it('offers 1 identical + 2 light + 2 inverted dark WCAG-AA palettes for roots 1, 2 and 3', () => {
    for (const rootDigit of [1, 2, 3] as const) {
      const options = getStepOptions([rootDigit]);
      const root = ROOT_PALETTES[rootDigit - 1]!;

      // Choix 1 identique à l'étape 1
      expect(options[0].isCurrentChoice).toBe(true);
      expect(options[0].badgeText).toBe('Palette actuelle');
      expect(options[0].colors).toEqual(root);

      // Choix 2 et 3 restent clairs
      for (const idx of [1, 2] as const) {
        const p = options[idx]!.colors;
        expect(
          hexToOklch(p.background).l,
          `root ${rootDigit} step2 choice ${idx + 1} bg`,
        ).toBeGreaterThan(0.82);
        expect(
          hexToOklch(p.text).l,
          `root ${rootDigit} step2 choice ${idx + 1} text`,
        ).toBeLessThan(0.35);
      }

      // Choix 4 et 5 sont en fond sombre + texte clair et conformes WCAG AA
      for (const idx of [3, 4] as const) {
        const p = options[idx]!.colors;
        expect(
          hexToOklch(p.background).l,
          `root ${rootDigit} step2 choice ${idx + 1} bg`,
        ).toBeLessThan(0.4);
        expect(
          hexToOklch(p.text).l,
          `root ${rootDigit} step2 choice ${idx + 1} text`,
        ).toBeGreaterThan(0.85);
        expect(
          contrastRatio(p.text, p.background),
          `root ${rootDigit} step2 choice ${idx + 1} text/bg`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(p.text, p.surface),
          `root ${rootDigit} step2 choice ${idx + 1} text/surface`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(p.secondary, p.background),
          `root ${rootDigit} step2 choice ${idx + 1} secondary/bg`,
        ).toBeGreaterThanOrEqual(4.5);
      }

      // Les 2 versions sombres sont nettement distinctes l'une de l'autre
      expect(
        palettePerceptualDistance(options[3]!.colors, options[4]!.colors),
        `root ${rootDigit} dark 4 vs 5`,
      ).toBeGreaterThanOrEqual(0.035);
    }
  });

  it('keeps dark polarity on all 5 choices for roots 4 and 5', () => {
    for (const rootDigit of [4, 5] as const) {
      const options = getStepOptions([rootDigit]);
      const root = ROOT_PALETTES[rootDigit - 1]!;

      expect(options[0].isCurrentChoice).toBe(true);
      expect(options[0].colors).toEqual(root);

      for (const opt of options) {
        expect(
          hexToOklch(opt.colors.background).l,
          `root ${rootDigit} step2 choice ${opt.digit} bg`,
        ).toBeLessThan(0.4);
        expect(
          hexToOklch(opt.colors.text).l,
          `root ${rootDigit} step2 choice ${opt.digit} text`,
        ).toBeGreaterThan(0.82);
      }
    }
  });
});

describe('specification examples and determinism', () => {
  it('resolves exact spec examples 11111, 14231, 42553 and 25555', () => {
    const p11111 = resolvePaletteCode('11111');
    const p14231 = resolvePaletteCode('14231');
    const p42553 = resolvePaletteCode('42553');
    const p25555 = resolvePaletteCode('25555');

    expect(p11111).toEqual(ROOT_PALETTES[0]);
    expect(p14231).toEqual(resolvePalettePath([1, 4, 2, 3, 1]));
    expect(p14231).toEqual(resolvePalettePath([1, 4, 2, 3]));
    expect(hexToOklch(p14231!.background).l).toBeLessThan(0.4);

    expect(p42553).toEqual(resolvePalettePath([4, 2, 5, 5, 3]));
    expect(sortedHexList(p42553!)).toEqual(
      sortedHexList(resolvePalettePath([4, 2, 5, 5])),
    );

    expect(p25555).toEqual(resolvePalettePath([2, 5, 5, 5, 5]));
    expect(sortedHexList(p25555!)).toEqual(
      sortedHexList(resolvePalettePath([2, 5, 5, 5])),
    );
  });

  it('preserves exact HEX equality for choice 1 on all 780 refinement screens (steps 2-5)', () => {
    const colorNodes = allColorDecisionNodes().filter((n) => n.length > 0);
    const step4Nodes = allStep4Paths();
    const allRefinementNodes = [...colorNodes, ...step4Nodes];
    expect(allRefinementNodes).toHaveLength(780);

    for (const node of allRefinementNodes) {
      const parent = resolvePalettePath(node);
      const options = getStepOptions(node);
      expect(options[0].digit).toBe(1);
      expect(options[0].isCurrentChoice).toBe(true);
      expect(options[0].badgeText).toBe('Palette actuelle');
      expect(options[0].colors).toEqual(parent);

      for (let i = 1; i < 5; i++) {
        expect(options[i]!.isCurrentChoice).toBe(false);
        expect(options[i]!.digit).toBe(i + 1);
      }
    }
  });
});

describe('exhaustive invariants across steps 1-4 (625 color palettes & 156 screens)', () => {
  const step4Paths = allStep4Paths();
  const nodes = allColorDecisionNodes();

  it('enforces WCAG AA/AAA contrast, surface separation, polarity preservation and anti-neon caps', () => {
    expect(step4Paths).toHaveLength(625);

    for (const path of step4Paths) {
      const p = resolvePalettePath(path);
      const code = path.join('');

      // Polarité conservée de l'étape 2 à l'étape 4
      const step2BgL = hexToOklch(resolvePalettePath(path.slice(0, 2)).background).l;
      const step4BgL = hexToOklch(p.background).l;
      expect(step4BgL < 0.5, `[${code}] polarity preserved`).toBe(
        step2BgL < 0.5,
      );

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

  it('guarantees visual distinction between all 5 options on all 156 color decision screens', () => {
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

describe('exhaustive invariants for Step 5 permutations (3,125 complete palettes)', () => {
  const step4Paths = allStep4Paths();
  const completePaths = allCompletePaths();

  it('generates exactly 3,125 deterministic complete codes', () => {
    expect(completePaths).toHaveLength(3125);
    const seenCodes = new Set<string>();
    for (const path of completePaths) {
      const code = formatPaletteCode(path);
      expect(seenCodes.has(code)).toBe(false);
      seenCodes.add(code);
    }
    expect(seenCodes.size).toBe(3125);
  });

  it('reuses exact same 5 HEX colors, keeps all 5 choices distinct, labels every row and meets WCAG AA >= 4.5 on all 3,125 final palettes', () => {
    for (const parentPath of step4Paths) {
      const parentPalette = resolvePalettePath(parentPath);
      const parentHexes = sortedHexList(parentPalette);
      const options = getStepOptions(parentPath);
      const prefix = parentPath.join('');

      expect(options).toHaveLength(5);

      for (let i = 0; i < 5; i++) {
        const opt = options[i]!;
        expect(
          opt.badgeText && opt.badgeText.length > 0,
          `[${prefix}${opt.digit}] missing badgeText`,
        ).toBe(true);

        // Exact same multiset of 5 HEX colors
        expect(
          sortedHexList(opt.colors),
          `[${prefix}${opt.digit}] colors altered at step 5`,
        ).toEqual(parentHexes);

        // Contraste WCAG AA garanti entre texte principal et fond principal
        expect(
          contrastRatio(opt.colors.text, opt.colors.background),
          `[${prefix}${opt.digit}] text/background contrast`,
        ).toBeGreaterThanOrEqual(4.5);

        // Cohérence avec resolvePaletteCode
        expect(resolvePaletteCode(`${prefix}${opt.digit}`)).toEqual(opt.colors);
      }

      // Zéro doublon visuel sur les 625 écrans d'étape 5
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          const a = options[i]!.colors;
          const b = options[j]!.colors;
          expect(
            arePalettesEqual(a, b),
            `Duplicate permutation on step 5 screen ${prefix} (${i + 1} vs ${j + 1})`,
          ).toBe(false);
          expect(
            palettePerceptualDistance(a, b),
            `Too close on step 5 screen ${prefix} (${i + 1} vs ${j + 1})`,
          ).toBeGreaterThanOrEqual(0.02);
        }
      }
    }
  });
});
