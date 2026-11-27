export type AppColors = {
  bg: string;
  surface: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentSoft: string;
  highlight: string;
  selected: string;
  sameNumber: string;
  error: string;
  errorBg: string;
  given: string;
  user: string;
  gridLine: string;
  gridBold: string;
  warm: string;
  heroTop: string;
  heroBottom: string;
  trophyBg: string;
  /** Tear-off calendar ink (green like traditional 日曆). */
  calendarInk: string;
  /** Sunday / holiday ink (red like traditional 日曆). */
  calendarInkRed: string;
  calendarPaper: string;
  /** Fortune mash peel cover (beige in light, charcoal in dark). */
  fortuneMash: string;
};

export const lightColors: AppColors = {
  bg: '#F3EEE6',
  surface: '#FFFbf5',
  ink: '#1A2332',
  inkSoft: '#4A5568',
  accent: '#1B6B4A',
  accentSoft: '#D8F3E7',
  highlight: '#E8F0FE',
  selected: '#B8D4F0',
  sameNumber: '#C5E8D8',
  error: '#B42318',
  errorBg: '#FCE8E6',
  given: '#1A2332',
  user: '#1565C0',
  gridLine: '#94A3B8',
  gridBold: '#1A2332',
  warm: '#C45C26',
  heroTop: '#E8F5F0',
  heroBottom: '#FFF6EE',
  trophyBg: '#FFF3D6',
  calendarInk: '#1B6B4A',
  calendarInkRed: '#C62828',
  calendarPaper: '#FFFDF8',
  fortuneMash: '#E8DFD2',
};

export const darkColors: AppColors = {
  bg: '#0E1116',
  surface: '#1A1F27',
  ink: '#F5F7FA',
  inkSoft: '#C9D1DC',
  accent: '#4AD6A3',
  accentSoft: '#24352E',
  highlight: '#3A4F6A',
  selected: '#4F74A0',
  sameNumber: '#3A5C4C',
  error: '#FF8A80',
  errorBg: '#3A2222',
  given: '#F5F7FA',
  user: '#8EC0FF',
  gridLine: '#5A687A',
  gridBold: '#E2E8F0',
  warm: '#FFB074',
  heroTop: '#12161C',
  heroBottom: '#16141A',
  trophyBg: '#2F2A1C',
  calendarInk: '#6EE7B0',
  calendarInkRed: '#FF6B6B',
  calendarPaper: '#1A1F27',
  fortuneMash: '#3D4550',
};
