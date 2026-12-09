import { ResolvedThemeId, SoundPackId } from '../types/launchpad';

export interface ThemePaletteDefinition {
  id: ResolvedThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  canvasBg: string;
  canvasTo: string;
  surfaceBg: string;
  surfaceSolid: string;
  borderColor: string;
  inkPrimary: string;
  inkSecondary: string;
  defaultAccent: string;
  accentSecondary: string;
  accentWarm: string;
  auroraGlowA: string;
  auroraGlowB: string;
  auroraGlowC: string;
  mapTileFilter: string;
  scanlines?: boolean;
}

export const THEME_DEFINITIONS: Record<ResolvedThemeId, ThemePaletteDefinition> = {
  'aurora-night': {
    id: 'aurora-night',
    name: 'Aurora Night',
    tagline: 'Deep navy cosmos with violet, magenta & sunset aurora',
    isDark: true,
    canvasBg: '#070B1A',
    canvasTo: '#120B29',
    surfaceBg: 'rgba(15, 22, 46, 0.72)',
    surfaceSolid: '#0F172E',
    borderColor: 'rgba(148, 163, 184, 0.16)',
    inkPrimary: '#F8FAFC',
    inkSecondary: '#A5B4FC',
    defaultAccent: '#7C3AED',
    accentSecondary: '#EC4899',
    accentWarm: '#F97316',
    auroraGlowA: 'rgba(124, 58, 237, 0.45)',
    auroraGlowB: 'rgba(236, 72, 153, 0.32)',
    auroraGlowC: 'rgba(45, 212, 191, 0.25)',
    mapTileFilter: 'brightness(0.82) contrast(1.08) hue-rotate(195deg) saturate(0.75)',
  },
  'solar-flare': {
    id: 'solar-flare',
    name: 'Solar Flare',
    tagline: 'Warm charcoal ignited by sunrise gold, amber & coral',
    isDark: true,
    canvasBg: '#121012',
    canvasTo: '#1E1410',
    surfaceBg: 'rgba(30, 23, 21, 0.78)',
    surfaceSolid: '#1E1715',
    borderColor: 'rgba(251, 146, 60, 0.18)',
    inkPrimary: '#FFF7ED',
    inkSecondary: '#FDBA74',
    defaultAccent: '#F97316',
    accentSecondary: '#FACC15',
    accentWarm: '#FB7185',
    auroraGlowA: 'rgba(249, 115, 22, 0.45)',
    auroraGlowB: 'rgba(250, 204, 21, 0.30)',
    auroraGlowC: 'rgba(251, 113, 133, 0.28)',
    mapTileFilter: 'brightness(0.84) contrast(1.06) sepia(0.35)',
  },
  'ocean-drift': {
    id: 'ocean-drift',
    name: 'Ocean Drift',
    tagline: 'Deep pelagic teal with seafoam, cyan & soft tide blue',
    isDark: true,
    canvasBg: '#04141A',
    canvasTo: '#07222E',
    surfaceBg: 'rgba(8, 35, 45, 0.76)',
    surfaceSolid: '#08232D',
    borderColor: 'rgba(45, 212, 191, 0.18)',
    inkPrimary: '#ECFEFF',
    inkSecondary: '#7DD3FC',
    defaultAccent: '#06B6D4',
    accentSecondary: '#2DD4BF',
    accentWarm: '#38BDF8',
    auroraGlowA: 'rgba(6, 182, 212, 0.42)',
    auroraGlowB: 'rgba(45, 212, 191, 0.34)',
    auroraGlowC: 'rgba(56, 189, 248, 0.28)',
    mapTileFilter: 'brightness(0.85) contrast(1.05) hue-rotate(160deg) saturate(0.85)',
  },
  'sakura-dusk': {
    id: 'sakura-dusk',
    name: 'Sakura Dusk',
    tagline: 'Twilight plum blended with blush pink, lavender & peach',
    isDark: true,
    canvasBg: '#160B1C',
    canvasTo: '#241029',
    surfaceBg: 'rgba(38, 18, 45, 0.76)',
    surfaceSolid: '#26122D',
    borderColor: 'rgba(244, 114, 182, 0.18)',
    inkPrimary: '#FDF2F8',
    inkSecondary: '#F9A8D4',
    defaultAccent: '#EC4899',
    accentSecondary: '#C084FC',
    accentWarm: '#FDBA74',
    auroraGlowA: 'rgba(236, 72, 153, 0.42)',
    auroraGlowB: 'rgba(192, 132, 252, 0.34)',
    auroraGlowC: 'rgba(253, 186, 116, 0.25)',
    mapTileFilter: 'brightness(0.82) contrast(1.08) hue-rotate(255deg) saturate(0.8)',
  },
  'neon-grid': {
    id: 'neon-grid',
    name: 'Neon Grid',
    tagline: 'Pitch-black cyber grid with electric lime, cyan & hot pink',
    isDark: true,
    canvasBg: '#040507',
    canvasTo: '#080A0E',
    surfaceBg: 'rgba(10, 14, 18, 0.85)',
    surfaceSolid: '#0A0E12',
    borderColor: 'rgba(163, 230, 53, 0.24)',
    inkPrimary: '#F7FEE7',
    inkSecondary: '#67E8F9',
    defaultAccent: '#84CC16',
    accentSecondary: '#22D3EE',
    accentWarm: '#F43F5E',
    auroraGlowA: 'rgba(132, 204, 22, 0.35)',
    auroraGlowB: 'rgba(34, 211, 238, 0.32)',
    auroraGlowC: 'rgba(244, 63, 94, 0.28)',
    mapTileFilter: 'brightness(0.75) contrast(1.25) hue-rotate(150deg) saturate(1.2)',
    scanlines: true,
  },
  'daybreak-light': {
    id: 'daybreak-light',
    name: 'Daybreak Light',
    tagline: 'Porcelain canvas with soft sky gradients and crisp indigo ink',
    isDark: false,
    canvasBg: '#F8FAFC',
    canvasTo: '#EEF2FF',
    surfaceBg: 'rgba(255, 255, 255, 0.92)',
    surfaceSolid: '#FFFFFF',
    borderColor: 'rgba(30, 27, 75, 0.11)',
    inkPrimary: '#0F172A',
    inkSecondary: '#475569',
    defaultAccent: '#4F46E5',
    accentSecondary: '#0EA5E9',
    accentWarm: '#0D9488',
    auroraGlowA: 'rgba(79, 70, 229, 0.16)',
    auroraGlowB: 'rgba(14, 165, 233, 0.14)',
    auroraGlowC: 'rgba(20, 184, 166, 0.12)',
    mapTileFilter: 'none',
  },
};

export const ACCENT_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Aurora Violet', hex: '#7C3AED' },
  { name: 'Sky Cyan', hex: '#0EA5E9' },
  { name: 'Boreal Mint', hex: '#14B8A6' },
  { name: 'Blush Rose', hex: '#EC4899' },
  { name: 'Solar Flare', hex: '#F97316' },
  { name: 'Cyber Lime', hex: '#84CC16' },
  { name: 'Royal Cobalt', hex: '#4F46E5' },
  { name: 'Amber Gold', hex: '#EAB308' },
];

export const SOUND_PACKS: {
  id: SoundPackId;
  name: string;
  description: string;
  waveform: OscillatorType;
}[] = [
  { id: 'crystal', name: 'Crystal', description: 'Glassy bells tuned to C pentatonic (Default)', waveform: 'sine' },
  { id: 'marimba', name: 'Marimba', description: 'Warm wooden mallets with gentle thump', waveform: 'triangle' },
  { id: 'arcade', name: 'Arcade', description: 'Retro 8-bit chiptune square arpeggios', waveform: 'square' },
  { id: 'scifi', name: 'Sci-Fi', description: 'Smooth orbital synth blips & sweeps', waveform: 'sawtooth' },
  { id: 'bubble', name: 'Bubble', description: 'Playful liquid pops and upward drips', waveform: 'sine' },
  { id: 'minimal', name: 'Minimal', description: 'Ultra-quiet soft tactile clicks', waveform: 'sine' },
  { id: 'silent', name: 'Silent', description: 'All synthesized audio disabled', waveform: 'sine' },
];

export const AVATAR_PRESETS: { id: string; label: string; gradient: string; glyph: string }[] = [
  { id: 'rocket', label: 'Orbiter', gradient: 'linear-gradient(135deg, #7C3AED, #EC4899)', glyph: '🚀' },
  { id: 'aurora', label: 'Aurora', gradient: 'linear-gradient(135deg, #0EA5E9, #2DD4BF)', glyph: '✦' },
  { id: 'solar', label: 'Solstice', gradient: 'linear-gradient(135deg, #F97316, #FACC15)', glyph: '☀' },
  { id: 'synth', label: 'Wave', gradient: 'linear-gradient(135deg, #EC4899, #8B5CF6)', glyph: '♫' },
  { id: 'leaf', label: 'Terra', gradient: 'linear-gradient(135deg, #10B981, #84CC16)', glyph: '❖' },
  { id: 'astro', label: 'Astronaut', gradient: 'linear-gradient(135deg, #4F46E5, #22D3EE)', glyph: '★' },
];

export const BANNER_PRESETS: { id: string; label: string; gradient: string }[] = [
  { id: 'aurora', label: 'Aurora Ribbon', gradient: 'linear-gradient(120deg, #4F46E5 0%, #7C3AED 45%, #EC4899 100%)' },
  { id: 'horizon', label: 'Ocean Horizon', gradient: 'linear-gradient(120deg, #0284C7 0%, #0EA5E9 50%, #2DD4BF 100%)' },
  { id: 'ember', label: 'Solar Ember', gradient: 'linear-gradient(120deg, #EA580C 0%, #F97316 50%, #FACC15 100%)' },
  { id: 'sakura', label: 'Sakura Twilight', gradient: 'linear-gradient(120deg, #9333EA 0%, #EC4899 55%, #FDBA74 100%)' },
];
