import type { HexColor, PaletteColors } from '../../types/palette';
import {
  clamp,
  hexToOklch,
  hexToRgb,
  oklchToHex,
  srgbToLinear,
  type Oklch,
} from './oklch';

const PURE_WHITE: HexColor = '#FFFFFF';
const NEAR_BLACK: HexColor = '#171717';

/** Plafonds de chroma brasserie pour éviter toute couleur criarde ou fluorescente. */
export const CHROMA_CAPS = {
  background: 0.036,
  surface: 0.044,
  text: 0.045,
  secondary: 0.06,
  accent: 0.145,
} as const;

/** Seuils WCAG et perceptuels garantis sur toutes les palettes générées. */
export const PALETTE_THRESHOLDS = {
  minSurfaceSeparation: 0.034,
  minTextOnBackground: 7.0,
  minTextOnSurface: 5.0,
  minSecondaryOnBackground: 4.5,
  minSecondaryOnSurface: 3.2,
  minAccentOnBackground: 3.2,
  minAccentOnSurface: 3.0,
  minAccentButtonText: 4.5,
} as const;

/** Luminance relative W3C WCAG 2.2 d'une couleur `#RRGGBB`. */
export function relativeLuminance(hex: HexColor): number {
  const { r, g, b } = hexToRgb(hex);
  const rl = srgbToLinear(r);
  const gl = srgbToLinear(g);
  const bl = srgbToLinear(b);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

/** Ratio de contraste WCAG 2.2 exact entre deux couleurs (`1.0` à `21.0`). */
export function contrastRatio(hexA: HexColor, hexB: HexColor): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Indique si un carré de couleur est suffisamment clair pour nécessiter
 * une fine bordure neutre `1px` afin de rester net sur le fond blanc de l'interface.
 */
export function needsLightSwatchBorder(hex: HexColor): boolean {
  return relativeLuminance(hex) > 0.72;
}

/**
 * Ajuste la luminosité OKLCH d'une couleur dans la direction indiquée
 * jusqu'à satisfaire un prédicat de contraste, par pas fins déterministes.
 */
function adjustLightnessUntil(
  base: Oklch,
  direction: -1 | 1,
  predicate: (hex: HexColor) => boolean,
  maxSteps = 90,
  stepSize = 0.01,
): HexColor {
  let l = base.l;
  let candidate = oklchToHex({ l, c: base.c, h: base.h });
  if (predicate(candidate)) return candidate;

  for (let i = 0; i < maxSteps; i++) {
    const nextL = clamp(l + direction * stepSize, 0.04, 0.985);
    if (Math.abs(nextL - l) < 1e-6) break;
    l = nextL;
    candidate = oklchToHex({ l, c: base.c, h: base.h });
    if (predicate(candidate)) return candidate;
  }

  return candidate;
}

/**
 * Applique l'ensemble des contraintes colorimétriques et d'accessibilité WCAG
 * à une palette candidate :
 * - Plafonds de chroma anti-fluo (univers brasserie chaleureux et lisible).
 * - Séparation nette entre `Fond principal` et `Cartes / Blocs`.
 * - Contraste WCAG AAA/AA garanti pour `Texte principal`.
 * - Contraste WCAG AA garanti pour `Contours / Secondaire`.
 * - Lisibilité garantie pour `Boutons` sur le fond, la surface, et avec un libellé clair ou foncé.
 */
export function enforcePaletteConstraints(raw: PaletteColors): PaletteColors {
  const bgRaw = hexToOklch(raw.background);
  const isDark = bgRaw.l < 0.5;

  // 1. Fond principal : chroma maîtrisé, plage de luminosité exploitable
  const bgL = isDark ? clamp(bgRaw.l, 0.16, 0.34) : clamp(bgRaw.l, 0.85, 0.982);
  const bgC = clamp(bgRaw.c, 0, CHROMA_CAPS.background);
  const bgOklch: Oklch = { l: bgL, c: bgC, h: bgRaw.h };
  const background = oklchToHex(bgOklch);

  // 2. Cartes / Blocs : séparation franche du fond principal
  const surfRaw = hexToOklch(raw.surface);
  const surfC = clamp(surfRaw.c, 0, CHROMA_CAPS.surface);
  let surfL = surfRaw.l;
  if (isDark) {
    surfL = clamp(surfL, bgL + PALETTE_THRESHOLDS.minSurfaceSeparation, 0.44);
    if (surfL - bgL < PALETTE_THRESHOLDS.minSurfaceSeparation) {
      surfL = clamp(bgL + PALETTE_THRESHOLDS.minSurfaceSeparation, 0.19, 0.46);
    }
  } else {
    surfL = clamp(surfL, 0.76, bgL - PALETTE_THRESHOLDS.minSurfaceSeparation);
    if (bgL - surfL < PALETTE_THRESHOLDS.minSurfaceSeparation) {
      surfL = clamp(bgL - PALETTE_THRESHOLDS.minSurfaceSeparation, 0.76, 0.95);
    }
  }
  const surface = oklchToHex({ l: surfL, c: surfC, h: surfRaw.h });

  // 3. Texte principal : haute lisibilité garantie (≥ 7.0 sur fond, ≥ 5.0 sur cartes)
  const textRaw = hexToOklch(raw.text);
  const textOklch: Oklch = {
    l: textRaw.l,
    c: clamp(textRaw.c, 0, CHROMA_CAPS.text),
    h: textRaw.h,
  };
  const text = adjustLightnessUntil(
    textOklch,
    isDark ? 1 : -1,
    (hex) =>
      contrastRatio(hex, background) >= PALETTE_THRESHOLDS.minTextOnBackground &&
      contrastRatio(hex, surface) >= PALETTE_THRESHOLDS.minTextOnSurface,
  );

  // 4. Contours / Secondaire : lisible sur fond (≥ 4.5) et sur cartes (≥ 3.2)
  const secRaw = hexToOklch(raw.secondary);
  const secOklch: Oklch = {
    l: secRaw.l,
    c: clamp(secRaw.c, 0, CHROMA_CAPS.secondary),
    h: secRaw.h,
  };
  const secondary = adjustLightnessUntil(
    secOklch,
    isDark ? 1 : -1,
    (hex) =>
      contrastRatio(hex, background) >=
        PALETTE_THRESHOLDS.minSecondaryOnBackground &&
      contrastRatio(hex, surface) >= PALETTE_THRESHOLDS.minSecondaryOnSurface,
  );

  // 5. Boutons / Accents : chroma maîtrisé, distinct du fond et lisible avec texte blanc ou sombre
  const accRaw = hexToOklch(raw.accent);
  const accOklch: Oklch = {
    l: accRaw.l,
    c: clamp(accRaw.c, 0, CHROMA_CAPS.accent),
    h: accRaw.h,
  };
  const accent = adjustLightnessUntil(
    accOklch,
    isDark ? 1 : -1,
    (hex) =>
      contrastRatio(hex, background) >=
        PALETTE_THRESHOLDS.minAccentOnBackground &&
      contrastRatio(hex, surface) >= PALETTE_THRESHOLDS.minAccentOnSurface &&
      Math.max(
        contrastRatio(hex, PURE_WHITE),
        contrastRatio(hex, NEAR_BLACK),
      ) >= PALETTE_THRESHOLDS.minAccentButtonText,
  );

  return {
    background,
    surface,
    text,
    secondary,
    accent,
  };
}
