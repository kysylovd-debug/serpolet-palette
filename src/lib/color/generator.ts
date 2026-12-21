import type {
  ChoiceDigit,
  CompleteSelectionPath,
  PaletteColors,
  SelectionPath,
  StepNumber,
  StepOptions,
} from '../../types/palette';
import { enforcePaletteConstraints } from './contrast';
import {
  clamp,
  hexToOklch,
  hueTowards,
  oklchToHex,
  wrapHue,
  type Oklch,
} from './oklch';
import { ROOT_PALETTES } from './roots';

/** Décompose une palette en coordonnées OKLCH. */
function toOklchPalette(palette: PaletteColors): {
  background: Oklch;
  surface: Oklch;
  text: Oklch;
  secondary: Oklch;
  accent: Oklch;
} {
  return {
    background: hexToOklch(palette.background),
    surface: hexToOklch(palette.surface),
    text: hexToOklch(palette.text),
    secondary: hexToOklch(palette.secondary),
    accent: hexToOklch(palette.accent),
  };
}

/** Reconstruit une palette hexadécimale puis applique toutes les garanties WCAG/brasserie. */
function finalizeOklchPalette(parts: {
  background: Oklch;
  surface: Oklch;
  text: Oklch;
  secondary: Oklch;
  accent: Oklch;
}): PaletteColors {
  return enforcePaletteConstraints({
    background: oklchToHex(parts.background),
    surface: oklchToHex(parts.surface),
    text: oklchToHex(parts.text),
    secondary: oklchToHex(parts.secondary),
    accent: oklchToHex(parts.accent),
  });
}

/**
 * Calcule une variation déterministe de l'étape 2 (affinage large).
 * `variationIndex` ∈ `{2, 3, 4, 5}`.
 */
function generateStep2Variation(
  parent: PaletteColors,
  variationIndex: 2 | 3 | 4 | 5,
): PaletteColors {
  const p = toOklchPalette(parent);
  const isDark = p.background.l < 0.5;

  switch (variationIndex) {
    case 2: {
      // Plus lumineux & aéré (en mode sombre : fond plus profond & laiton vif)
      if (isDark) {
        return finalizeOklchPalette({
          background: {
            l: clamp(p.background.l - 0.036, 0.16, 0.34),
            c: p.background.c * 0.65,
            h: p.background.h,
          },
          surface: {
            l: clamp(p.surface.l - 0.02, 0.2, 0.44),
            c: p.surface.c * 0.72,
            h: p.surface.h,
          },
          text: {
            l: clamp(p.text.l + 0.03, 0.85, 0.98),
            c: p.text.c * 0.7,
            h: p.text.h,
          },
          secondary: {
            l: clamp(p.secondary.l + 0.035, 0.55, 0.84),
            c: p.secondary.c * 0.75,
            h: p.secondary.h,
          },
          accent: {
            l: clamp(p.accent.l + 0.055, 0.55, 0.86),
            c: clamp(p.accent.c * 1.12, 0.05, 0.145),
            h: wrapHue(p.accent.h + 10),
          },
        });
      }
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + 0.032, 0.85, 0.98),
          c: p.background.c * 0.62,
          h: p.background.h,
        },
        surface: {
          l: clamp(p.surface.l + 0.038, 0.76, 0.945),
          c: p.surface.c * 0.68,
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l - 0.025, 0.12, 0.32),
          c: p.text.c * 0.75,
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l + 0.03, 0.35, 0.6),
          c: p.secondary.c * 0.7,
          h: p.secondary.h,
        },
        accent: {
          l: clamp(p.accent.l + 0.048, 0.32, 0.64),
          c: clamp(p.accent.c * 0.94, 0.04, 0.145),
          h: p.accent.h,
        },
      });
    }

    case 3: {
      // Plus soutenu & enveloppant (en mode sombre : cacao/ardoise plus doux & cuivré)
      if (isDark) {
        return finalizeOklchPalette({
          background: {
            l: clamp(p.background.l + 0.055, 0.16, 0.34),
            c: clamp(p.background.c + 0.012, 0, 0.036),
            h: wrapHue(p.background.h - 6),
          },
          surface: {
            l: clamp(p.surface.l + 0.062, 0.2, 0.44),
            c: clamp(p.surface.c + 0.014, 0, 0.044),
            h: wrapHue(p.surface.h - 6),
          },
          text: {
            l: clamp(p.text.l - 0.015, 0.84, 0.97),
            c: clamp(p.text.c + 0.008, 0, 0.045),
            h: p.text.h,
          },
          secondary: {
            l: clamp(p.secondary.l + 0.015, 0.55, 0.82),
            c: clamp(p.secondary.c + 0.012, 0, 0.06),
            h: wrapHue(p.secondary.h - 10),
          },
          accent: {
            l: clamp(p.accent.l - 0.028, 0.48, 0.82),
            c: clamp(p.accent.c + 0.018, 0.05, 0.145),
            h: wrapHue(p.accent.h - 18),
          },
        });
      }
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l - 0.044, 0.85, 0.98),
          c: clamp(p.background.c + 0.012, 0, 0.036),
          h: p.background.h,
        },
        surface: {
          l: clamp(p.surface.l - 0.052, 0.76, 0.945),
          c: clamp(p.surface.c + 0.014, 0, 0.044),
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l - 0.012, 0.1, 0.3),
          c: clamp(p.text.c + 0.006, 0, 0.045),
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l - 0.045, 0.3, 0.55),
          c: clamp(p.secondary.c + 0.012, 0, 0.06),
          h: p.secondary.h,
        },
        accent: {
          l: clamp(p.accent.l - 0.046, 0.24, 0.58),
          c: clamp(p.accent.c + 0.012, 0.04, 0.145),
          h: p.accent.h,
        },
      });
    }

    case 4: {
      // Glissement de teinte harmonique (cousine chromatique)
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? 0.014 : -0.012), 0.16, 0.98),
          c: clamp(p.background.c + 0.004, 0, 0.036),
          h: wrapHue(p.background.h + 16),
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.018 : -0.018), 0.2, 0.945),
          c: clamp(p.surface.c + 0.006, 0, 0.044),
          h: wrapHue(p.surface.h + 18),
        },
        text: {
          l: p.text.l,
          c: clamp(p.text.c + 0.004, 0, 0.045),
          h: wrapHue(p.text.h + 16),
        },
        secondary: {
          l: p.secondary.l,
          c: clamp(p.secondary.c + 0.006, 0, 0.06),
          h: wrapHue(p.secondary.h + 28),
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? 0.01 : -0.01), 0.28, 0.84),
          c: clamp(p.accent.c * 0.96, 0.04, 0.145),
          h: wrapHue(p.accent.h + 30),
        },
      });
    }

    case 5: {
      // Accent de caractère contrasté sur une base proche
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? -0.014 : 0.012), 0.16, 0.98),
          c: p.background.c * 0.85,
          h: wrapHue(p.background.h - 12),
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? -0.01 : 0.008), 0.2, 0.945),
          c: p.surface.c * 0.88,
          h: wrapHue(p.surface.h - 14),
        },
        text: {
          l: p.text.l,
          c: p.text.c * 0.88,
          h: wrapHue(p.text.h - 12),
        },
        secondary: {
          l: p.secondary.l,
          c: clamp(p.secondary.c + 0.004, 0, 0.06),
          h: wrapHue(p.secondary.h - 22),
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? 0.025 : -0.024), 0.28, 0.84),
          c: clamp(p.accent.c + 0.014, 0.04, 0.145),
          h: wrapHue(p.accent.h - 46),
        },
      });
    }
  }
}

/**
 * Calcule une variation déterministe de l'étape 3 (affinage intermédiaire).
 * `variationIndex` ∈ `{2, 3, 4, 5}`.
 */
function generateStep3Variation(
  parent: PaletteColors,
  variationIndex: 2 | 3 | 4 | 5,
): PaletteColors {
  const p = toOklchPalette(parent);
  const isDark = p.background.l < 0.5;

  switch (variationIndex) {
    case 2: {
      // Plus doux & feutré
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? 0.01 : 0.008), 0.16, 0.98),
          c: p.background.c * 0.58,
          h: p.background.h,
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.004 : 0.022), 0.2, 0.945),
          c: p.surface.c * 0.58,
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l + (isDark ? -0.012 : 0.018), 0.12, 0.96),
          c: p.text.c * 0.55,
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? -0.02 : 0.024), 0.34, 0.8),
          c: p.secondary.c * 0.58,
          h: p.secondary.h,
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? 0.032 : 0.03), 0.3, 0.84),
          c: p.accent.c * 0.74,
          h: p.accent.h,
        },
      });
    }

    case 3: {
      // Plus dense & contrasté
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? -0.018 : -0.016), 0.16, 0.98),
          c: clamp(p.background.c * 1.18 + 0.003, 0, 0.036),
          h: p.background.h,
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.024 : -0.026), 0.2, 0.945),
          c: clamp(p.surface.c * 1.2 + 0.004, 0, 0.044),
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l + (isDark ? 0.022 : -0.025), 0.08, 0.98),
          c: clamp(p.text.c * 1.15, 0, 0.045),
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.032 : -0.035), 0.26, 0.84),
          c: clamp(p.secondary.c * 1.18, 0, 0.06),
          h: p.secondary.h,
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? 0.028 : -0.04), 0.24, 0.86),
          c: clamp(p.accent.c * 1.22 + 0.01, 0.04, 0.145),
          h: p.accent.h,
        },
      });
    }

    case 4: {
      // Nuance plus chaude
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? 0.02 : -0.018), 0.16, 0.98),
          c: clamp(p.background.c + 0.009, 0, 0.036),
          h: hueTowards(p.background.h, 58, 18),
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.022 : -0.02), 0.2, 0.945),
          c: clamp(p.surface.c + 0.01, 0, 0.044),
          h: hueTowards(p.surface.h, 58, 18),
        },
        text: {
          l: p.text.l,
          c: clamp(p.text.c + 0.006, 0, 0.045),
          h: hueTowards(p.text.h, 50, 16),
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.01 : -0.012), 0.28, 0.82),
          c: clamp(p.secondary.c + 0.009, 0, 0.06),
          h: hueTowards(p.secondary.h, 52, 20),
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? -0.012 : -0.01), 0.26, 0.84),
          c: clamp(p.accent.c + 0.008, 0.04, 0.145),
          h: wrapHue(p.accent.h + 16),
        },
      });
    }

    case 5: {
      // Nuance plus fraîche / minérale
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? -0.016 : 0.016), 0.16, 0.98),
          c: clamp(p.background.c * 0.72 + 0.004, 0, 0.036),
          h: hueTowards(p.background.h, 225, 18),
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? -0.014 : 0.01), 0.2, 0.945),
          c: clamp(p.surface.c * 0.74 + 0.004, 0, 0.044),
          h: hueTowards(p.surface.h, 225, 18),
        },
        text: {
          l: p.text.l,
          c: clamp(p.text.c * 0.72 + 0.004, 0, 0.045),
          h: hueTowards(p.text.h, 230, 16),
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.012 : -0.01), 0.28, 0.82),
          c: clamp(p.secondary.c * 0.76 + 0.004, 0, 0.06),
          h: hueTowards(p.secondary.h, 225, 20),
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? 0.014 : -0.012), 0.26, 0.84),
          c: clamp(p.accent.c * 0.92, 0.04, 0.145),
          h: wrapHue(p.accent.h - 18),
        },
      });
    }
  }
}

/**
 * Calcule une micro-variation déterministe de l'étape 4 (affinage final).
 * `variationIndex` ∈ `{2, 3, 4, 5}`.
 *
 * Chaque variation ajuste un paramètre fin (profondeur du bouton, luminosité
 * du bouton, chaleur du fond ou neutralité des neutres) tout en garantissant
 * une différence nette à l'œil même si un bord de gamut/contraste est atteint.
 */
function generateStep4Variation(
  parent: PaletteColors,
  variationIndex: 2 | 3 | 4 | 5,
): PaletteColors {
  const p = toOklchPalette(parent);
  const isDark = p.background.l < 0.5;

  switch (variationIndex) {
    case 2: {
      // Bouton plus profond & contours appuyés
      const nextAccentL = clamp(p.accent.l - 0.056, 0.22, 0.82);
      const hueShift = nextAccentL === p.accent.l ? -10 : 0;
      return finalizeOklchPalette({
        background: p.background,
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.008 : -0.012), 0.2, 0.945),
          c: clamp(p.surface.c + 0.003, 0, 0.044),
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l + (isDark ? 0.012 : -0.014), 0.08, 0.98),
          c: p.text.c,
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.048 : -0.05), 0.24, 0.84),
          c: clamp(p.secondary.c + 0.008, 0, 0.06),
          h: p.secondary.h,
        },
        accent: {
          l: nextAccentL,
          c: clamp(p.accent.c + 0.014, 0.04, 0.145),
          h: wrapHue(p.accent.h + hueShift),
        },
      });
    }

    case 3: {
      // Bouton plus lumineux & cartes éclaircies
      const targetAccentL = isDark
        ? clamp(p.accent.l + 0.058, 0.45, 0.88)
        : clamp(p.accent.l + 0.056, 0.3, 0.66);
      // Garde anti-plafond sur fond clair : si le contraste empêche d'éclaircir l'accent,
      // décale légèrement sa teinte et son chroma pour rester distinct.
      const accentHueShift = isDark ? 8 : 12;
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? -0.008 : 0.008), 0.16, 0.98),
          c: p.background.c,
          h: p.background.h,
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.022 : 0.018), 0.2, 0.945),
          c: p.surface.c * 0.92,
          h: p.surface.h,
        },
        text: p.text,
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.02 : 0.02), 0.32, 0.82),
          c: p.secondary.c * 0.92,
          h: p.secondary.h,
        },
        accent: {
          l: targetAccentL,
          c: clamp(p.accent.c + 0.02, 0.04, 0.145),
          h: wrapHue(p.accent.h + accentHueShift),
        },
      });
    }

    case 4: {
      // Fond et cartes légèrement plus chauds
      const warmBgL = isDark
        ? clamp(p.background.l + 0.02, 0.16, 0.34)
        : clamp(p.background.l - 0.018, 0.85, 0.98);
      return finalizeOklchPalette({
        background: {
          l: warmBgL,
          c: clamp(p.background.c + 0.01, 0, 0.036),
          h: hueTowards(p.background.h, 55, 14),
        },
        surface: {
          l: clamp(p.surface.l + (isDark ? 0.024 : -0.02), 0.2, 0.945),
          c: clamp(p.surface.c + 0.011, 0, 0.044),
          h: hueTowards(p.surface.h, 55, 14),
        },
        text: {
          l: p.text.l,
          c: clamp(p.text.c + 0.005, 0, 0.045),
          h: hueTowards(p.text.h, 48, 12),
        },
        secondary: {
          l: p.secondary.l,
          c: clamp(p.secondary.c + 0.008, 0, 0.06),
          h: hueTowards(p.secondary.h, 52, 14),
        },
        accent: {
          l: p.accent.l,
          c: clamp(p.accent.c + 0.006, 0.04, 0.145),
          h: wrapHue(p.accent.h + 10),
        },
      });
    }

    case 5: {
      // Fond plus neutre & encre renforcée
      const bgNearEdge = isDark ? p.background.l <= 0.18 : p.background.l >= 0.968;
      return finalizeOklchPalette({
        background: {
          l: clamp(p.background.l + (isDark ? -0.016 : 0.014), 0.16, 0.98),
          c: p.background.c * 0.36,
          h: p.background.h,
        },
        surface: {
          l: clamp(
            p.surface.l + (isDark ? (bgNearEdge ? 0.022 : -0.012) : bgNearEdge ? -0.022 : 0.012),
            0.2,
            0.945,
          ),
          c: p.surface.c * 0.38,
          h: p.surface.h,
        },
        text: {
          l: clamp(p.text.l + (isDark ? 0.018 : -0.02), 0.08, 0.98),
          c: p.text.c * 0.35,
          h: p.text.h,
        },
        secondary: {
          l: clamp(p.secondary.l + (isDark ? 0.028 : -0.028), 0.26, 0.84),
          c: p.secondary.c * 0.5,
          h: p.secondary.h,
        },
        accent: {
          l: clamp(p.accent.l + (isDark ? -0.018 : -0.014), 0.24, 0.84),
          c: clamp(p.accent.c * 0.82, 0.035, 0.145),
          h: wrapHue(p.accent.h - 10),
        },
      });
    }
  }
}

/** Retourne les 4 variations générées autour d'une palette parente pour une étape donnée. */
function generateVariationsForStep(
  parent: PaletteColors,
  step: 2 | 3 | 4,
): readonly [PaletteColors, PaletteColors, PaletteColors, PaletteColors] {
  if (step === 2) {
    return [
      generateStep2Variation(parent, 2),
      generateStep2Variation(parent, 3),
      generateStep2Variation(parent, 4),
      generateStep2Variation(parent, 5),
    ];
  }
  if (step === 3) {
    return [
      generateStep3Variation(parent, 2),
      generateStep3Variation(parent, 3),
      generateStep3Variation(parent, 4),
      generateStep3Variation(parent, 5),
    ];
  }
  return [
    generateStep4Variation(parent, 2),
    generateStep4Variation(parent, 3),
    generateStep4Variation(parent, 4),
    generateStep4Variation(parent, 5),
  ];
}

/**
 * Retourne strictement les 5 options de palette à afficher pour l'étape suivante
 * à partir de l'historique des choix déjà effectués (`history.length` ∈ `{0, 1, 2, 3}`).
 *
 * Garantie métier absolue : pour les étapes 2, 3 et 4, le choix 1 (`digit: 1`)
 * est une copie strictement identique (bit à bit sur chaque code HEX) de la
 * palette choisie à l'étape précédente.
 */
export function getStepOptions(history: SelectionPath): StepOptions {
  if (history.length === 0) {
    return [
      { digit: 1, colors: ROOT_PALETTES[0], isCurrentChoice: false },
      { digit: 2, colors: ROOT_PALETTES[1], isCurrentChoice: false },
      { digit: 3, colors: ROOT_PALETTES[2], isCurrentChoice: false },
      { digit: 4, colors: ROOT_PALETTES[3], isCurrentChoice: false },
      { digit: 5, colors: ROOT_PALETTES[4], isCurrentChoice: false },
    ];
  }

  const nextStep = (history.length + 1) as StepNumber;
  if (nextStep > 4) {
    throw new Error('Aucun choix supplémentaire possible après l’étape 4.');
  }

  const parent = resolvePalettePath(history);
  const [v2, v3, v4, v5] = generateVariationsForStep(
    parent,
    nextStep as 2 | 3 | 4,
  );

  return [
    { digit: 1, colors: { ...parent }, isCurrentChoice: true },
    { digit: 2, colors: v2, isCurrentChoice: false },
    { digit: 3, colors: v3, isCurrentChoice: false },
    { digit: 4, colors: v4, isCurrentChoice: false },
    { digit: 5, colors: v5, isCurrentChoice: false },
  ];
}

/** Résout de manière déterministe la palette exacte correspondant à un parcours (`1` à `4` choix). */
export function resolvePalettePath(path: SelectionPath): PaletteColors {
  if (path.length === 0) {
    throw new Error('Le parcours doit contenir au moins 1 choix.');
  }
  if (path.length > 4) {
    throw new Error('Le parcours ne peut pas dépasser 4 choix.');
  }

  const first = path[0]!;
  let current: PaletteColors = ROOT_PALETTES[first - 1]!;

  for (let i = 1; i < path.length; i++) {
    const digit = path[i]!;
    if (digit === 1) {
      // Conservation stricte à l'identique sans repasser par les transformations
      current = { ...current };
      continue;
    }
    const step = (i + 1) as 2 | 3 | 4;
    const variations = generateVariationsForStep(current, step);
    current = variations[digit - 2]!;
  }

  return current;
}

/** Formate un parcours complet en code déterministe à 4 chiffres (ex. `2555`). */
export function formatPaletteCode(path: CompleteSelectionPath): string {
  return `${path[0]}${path[1]}${path[2]}${path[3]}`;
}

/**
 * Valide et convertit une chaîne brute en parcours complet à 4 chiffres.
 * Retourne `null` pour toute chaîne invalide.
 */
export function parsePaletteCode(raw: string | null): CompleteSelectionPath | null {
  if (raw === null) return null;
  const trimmed = raw.trim();
  if (!/^[1-5]{4}$/.test(trimmed)) return null;
  const d1 = Number(trimmed[0]) as ChoiceDigit;
  const d2 = Number(trimmed[1]) as ChoiceDigit;
  const d3 = Number(trimmed[2]) as ChoiceDigit;
  const d4 = Number(trimmed[3]) as ChoiceDigit;
  return [d1, d2, d3, d4];
}

/** Résout un code à 4 chiffres vers sa palette exacte, ou `null` si le code est invalide. */
export function resolvePaletteCode(code: string): PaletteColors | null {
  const parsed = parsePaletteCode(code);
  if (parsed === null) return null;
  return resolvePalettePath(parsed);
}
