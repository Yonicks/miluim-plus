// Palette pulled directly from the approved design mockups (miluim-plus-designs.html v2).
export const colors = {
  ink900: '#0B1220',
  ink800: '#141F33',
  brand: '#1F3A66',
  brand2: '#3A6FD8',
  brandDeep: '#0E2340',
  gold: '#C79A3E',
  goldDeep: '#9C7526',
  goldSoft: '#F6ECD6',
  bg: '#EEF1F5',
  paper: '#FFFFFF',
  line: '#E3E7ED',
  lineSoft: '#EEF1F5',
  ink: '#141B2A',
  inkSoft: '#5C6879',
  inkFaint: '#98A2B3',
  green: '#1E9E6B',
  greenSoft: '#E4F5EE',
  red: '#E0563F',
  redSoft: '#FCE9E5',
} as const;

export type ColorToken = keyof typeof colors;
