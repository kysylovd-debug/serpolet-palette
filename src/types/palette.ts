/** Chiffre de sélection correspondant à la position verticale (1 = haut, 5 = bas). */
export type ChoiceDigit = 1 | 2 | 3 | 4 | 5;

/** Numéro de l'étape courante dans l'entonnoir de sélection (1 à 5). */
export type StepNumber = 1 | 2 | 3 | 4 | 5;

/** Couleur hexadécimale normalisée au format `#RRGGBB` en majuscules. */
export type HexColor = `#${string}`;

/** Clé fonctionnelle d'un rôle couleur dans la hiérarchie du site. */
export type ColorRoleKey =
  | 'background'
  | 'surface'
  | 'text'
  | 'secondary'
  | 'accent';

/** Métadonnées d'affichage d'un rôle couleur, ordonnées de la plus présente à la moins utilisée. */
export interface ColorRoleMeta {
  readonly key: ColorRoleKey;
  readonly label: string;
  readonly description: string;
}

/** Ensemble des 5 couleurs d'une palette, ordonnées par présence sur le site. */
export interface PaletteColors {
  readonly background: HexColor;
  readonly surface: HexColor;
  readonly text: HexColor;
  readonly secondary: HexColor;
  readonly accent: HexColor;
}

/** Option de palette affichée à une étape donnée. */
export interface PaletteOption {
  readonly digit: ChoiceDigit;
  readonly colors: PaletteColors;
  /** Vrai uniquement pour le choix 1 des étapes 2, 3, 4 et 5 (palette conservée à l'identique). */
  readonly isCurrentChoice: boolean;
  /** Étiquette courte et sobre (ex. `Palette actuelle` ou description d'une permutation à l'étape 5). */
  readonly badgeText?: string;
}

/** Parcours partiel (0 à 5 choix effectués). */
export type SelectionPath = readonly ChoiceDigit[];

/** Parcours complet (5 choix effectués, correspondant à un code à 5 chiffres). */
export type CompleteSelectionPath = readonly [
  ChoiceDigit,
  ChoiceDigit,
  ChoiceDigit,
  ChoiceDigit,
  ChoiceDigit,
];

/** Tuple strict de 5 options de palette pour une étape. */
export type StepOptions = readonly [
  PaletteOption,
  PaletteOption,
  PaletteOption,
  PaletteOption,
  PaletteOption,
];

/** Tuple strict des 5 palettes racines (étape 1). */
export type RootPaletteTuple = readonly [
  PaletteColors,
  PaletteColors,
  PaletteColors,
  PaletteColors,
  PaletteColors,
];
