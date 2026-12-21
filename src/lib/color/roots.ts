import type { ColorRoleMeta, RootPaletteTuple } from '../../types/palette';

/**
 * Ordre obligatoire des 5 couleurs d'une palette, de la plus présente sur le site
 * (tout à gauche) à la plus ponctuelle (tout à droite).
 */
export const COLOR_ROLES: readonly [
  ColorRoleMeta,
  ColorRoleMeta,
  ColorRoleMeta,
  ColorRoleMeta,
  ColorRoleMeta,
] = [
  {
    key: 'background',
    label: 'Fond principal',
    description: 'Couleur dominante occupant la majorité de l’écran',
  },
  {
    key: 'surface',
    label: 'Cartes / Blocs',
    description: 'Fonds secondaires, encadrés et blocs alternés',
  },
  {
    key: 'text',
    label: 'Texte principal',
    description: 'Titres et paragraphes lisibles sur le fond principal',
  },
  {
    key: 'secondary',
    label: 'Contours / Secondaire',
    description: 'Sous-titres, bordures d’images et filets séparateurs',
  },
  {
    key: 'accent',
    label: 'Boutons',
    description: 'Boutons d’action et liens clés',
  },
] as const;

/**
 * Les 5 grandes directions colorimétriques de l'étape 1 pour la brasserie Le Serpolet.
 * - Options 1, 2, 3 : 3 univers distincts en fond clair + texte sombre.
 * - Options 4, 5    : 2 univers distincts en fond sombre + texte clair (sans bleu).
 *
 * 1. Terre cuite & Lin        — Clair, artisanale et chaleureuse
 * 2. Crème & Lie-de-Vin       — Clair, bistrot et vignoble
 * 3. Sauge & Serpolet         — Clair, végétale et herbacée
 * 4. Forêt & Sauge            — Sombre, pin profond et vert herbacé
 * 5. Nocturne & Laiton        — Sombre, espresso et laiton doré
 */
export const ROOT_PALETTES: RootPaletteTuple = [
  {
    background: '#F6F0E6',
    surface: '#E9DEC9',
    text: '#2B1F17',
    secondary: '#7B6150',
    accent: '#AD4E2E',
  },
  {
    background: '#F8F4F3',
    surface: '#ECE1E0',
    text: '#291A1F',
    secondary: '#785B63',
    accent: '#7E2438',
  },
  {
    background: '#F1F5EC',
    surface: '#DDE6D4',
    text: '#1B2B1E',
    secondary: '#526A56',
    accent: '#346B43',
  },
  {
    background: '#13261B',
    surface: '#1F3B2B',
    text: '#EEF3EC',
    secondary: '#8FB09A',
    accent: '#70B88A',
  },
  {
    background: '#1E1B18',
    surface: '#2D2823',
    text: '#F2ECE2',
    secondary: '#A69888',
    accent: '#C98E4B',
  },
] as const;
