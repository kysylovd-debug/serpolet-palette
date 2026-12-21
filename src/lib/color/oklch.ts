import type { ColorRoleKey, HexColor, PaletteColors } from '../../types/palette';

/** Composantes sRGB normalisées dans `[0, 1]`. */
export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

/** Coordonnées perceptuelles OKLab (Björn Ottosson). */
export interface Oklab {
  readonly l: number;
  readonly a: number;
  readonly b: number;
}

/** Coordonnées cylindriques perceptuelles OKLCH (`l` ∈ [0,1], `c` >= 0, `h` ∈ [0,360)). */
export interface Oklch {
  readonly l: number;
  readonly c: number;
  readonly h: number;
}

const ROLE_WEIGHTS: Readonly<Record<ColorRoleKey, number>> = {
  background: 1.25,
  surface: 1.0,
  text: 0.9,
  secondary: 1.0,
  accent: 1.3,
};

/** Borne une valeur numérique dans l'intervalle `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/** Normalise un angle de teinte en degrés dans `[0, 360)`. */
export function wrapHue(hue: number): number {
  const mod = hue % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Déplace une teinte vers une cible en suivant l'arc le plus court,
 * sans dépasser `maxStepDeg`.
 */
export function hueTowards(
  currentHue: number,
  targetHue: number,
  maxStepDeg: number,
): number {
  const cur = wrapHue(currentHue);
  const tgt = wrapHue(targetHue);
  let diff = tgt - cur;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  const step = clamp(diff, -maxStepDeg, maxStepDeg);
  return wrapHue(cur + step);
}

/** Convertit une composante sRGB encodée `[0, 1]` vers l'espace linéaire. */
export function srgbToLinear(channel: number): number {
  const c = clamp(channel, 0, 1);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Convertit une composante linéaire `[0, 1]` vers l'espace sRGB encodé. */
export function linearToSrgb(channel: number): number {
  const c = clamp(channel, 0, 1);
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** Convertit une couleur hexadécimale `#RRGGBB` vers sRGB `[0, 1]`. */
export function hexToRgb(hex: HexColor): Rgb {
  const clean = hex.slice(1);
  const parsed = Number.parseInt(clean, 16);
  const r = ((parsed >> 16) & 0xff) / 255;
  const g = ((parsed >> 8) & 0xff) / 255;
  const b = (parsed & 0xff) / 255;
  return { r, g, b };
}

/** Convertit une couleur sRGB `[0, 1]` vers `#RRGGBB` en majuscules. */
export function rgbToHex(rgb: Rgb): HexColor {
  const toByte = (v: number): string =>
    Math.round(clamp(v, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toByte(rgb.r)}${toByte(rgb.g)}${toByte(rgb.b)}`;
}

/** Convertit sRGB `[0, 1]` vers OKLab (matrices exactes de Björn Ottosson). */
export function rgbToOklab(rgb: Rgb): Oklab {
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);

  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    l: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

/** Convertit OKLab vers sRGB linéaire (non borné, utilisé pour tester le gamut). */
function oklabToLinearRgbRaw(lab: Oklab): Rgb {
  const l_ = lab.l + 0.3963377774 * lab.a + 0.2158037573 * lab.b;
  const m_ = lab.l - 0.1055613458 * lab.a - 0.0638541728 * lab.b;
  const s_ = lab.l - 0.0894841775 * lab.a - 1.291485548 * lab.b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

/** Convertit OKLab vers sRGB encodé `[0, 1]`. */
export function oklabToRgb(lab: Oklab): Rgb {
  const lin = oklabToLinearRgbRaw(lab);
  return {
    r: linearToSrgb(lin.r),
    g: linearToSrgb(lin.g),
    b: linearToSrgb(lin.b),
  };
}

/** Vérifie si un triplet linéaire appartient strictement au gamut sRGB `[0, 1]`. */
function isInSrgbGamut(linear: Rgb): boolean {
  const eps = 1e-6;
  return (
    linear.r >= -eps &&
    linear.r <= 1 + eps &&
    linear.g >= -eps &&
    linear.g <= 1 + eps &&
    linear.b >= -eps &&
    linear.b <= 1 + eps
  );
}

/** Convertit OKLab vers OKLCH. */
export function oklabToOklch(lab: Oklab): Oklch {
  const c = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
  const h = c < 1e-6 ? 0 : wrapHue((Math.atan2(lab.b, lab.a) * 180) / Math.PI);
  return { l: lab.l, c, h };
}

/** Convertit OKLCH vers OKLab. */
export function oklchToOklab(lch: Oklch): Oklab {
  const rad = (lch.h * Math.PI) / 180;
  return {
    l: lch.l,
    a: lch.c * Math.cos(rad),
    b: lch.c * Math.sin(rad),
  };
}

/** Convertit directement une couleur `#RRGGBB` vers OKLCH. */
export function hexToOklch(hex: HexColor): Oklch {
  return oklabToOklch(rgbToOklab(hexToRgb(hex)));
}

/**
 * Convertit OKLCH vers `#RRGGBB` avec gamut-mapping par dichotomie sur le chroma
 * (16 itérations) pour préserver fidèlement la luminosité et la teinte sans clipping brutal.
 */
export function oklchToHex(lch: Oklch): HexColor {
  const l = clamp(lch.l, 0, 1);
  const cTarget = Math.max(0, lch.c);
  const h = wrapHue(lch.h);

  const direct = oklabToLinearRgbRaw(oklchToOklab({ l, c: cTarget, h }));
  if (isInSrgbGamut(direct)) {
    return rgbToHex({
      r: linearToSrgb(direct.r),
      g: linearToSrgb(direct.g),
      b: linearToSrgb(direct.b),
    });
  }

  let low = 0;
  let high = cTarget;
  for (let i = 0; i < 16; i++) {
    const mid = (low + high) / 2;
    const candidate = oklabToLinearRgbRaw(oklchToOklab({ l, c: mid, h }));
    if (isInSrgbGamut(candidate)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const mapped = oklabToLinearRgbRaw(oklchToOklab({ l, c: low, h }));
  return rgbToHex({
    r: linearToSrgb(mapped.r),
    g: linearToSrgb(mapped.g),
    b: linearToSrgb(mapped.b),
  });
}

/** Distance euclidienne perceptuelle OKLab entre deux couleurs hexadécimales. */
export function oklabDistance(hexA: HexColor, hexB: HexColor): number {
  const a = rgbToOklab(hexToRgb(hexA));
  const b = rgbToOklab(hexToRgb(hexB));
  const dl = a.l - b.l;
  const da = a.a - b.a;
  const db = a.b - b.b;
  return Math.sqrt(dl * dl + da * da + db * db);
}

/**
 * Distance perceptuelle combinée (RMS pondérée + composante maximale)
 * entre deux palettes complètes, utilisée pour valider qu'aucune paire
 * d'options d'un même écran n'est visuellement indiscernable.
 */
export function palettePerceptualDistance(
  a: PaletteColors,
  b: PaletteColors,
): number {
  const keys = Object.keys(ROLE_WEIGHTS) as ColorRoleKey[];
  let weightedSqSum = 0;
  let totalWeight = 0;
  let maxDist = 0;

  for (const key of keys) {
    const weight = ROLE_WEIGHTS[key];
    const dist = oklabDistance(a[key], b[key]);
    weightedSqSum += weight * dist * dist;
    totalWeight += weight;
    if (dist > maxDist) maxDist = dist;
  }

  const rms = Math.sqrt(weightedSqSum / totalWeight);
  return 0.65 * rms + 0.35 * maxDist;
}
