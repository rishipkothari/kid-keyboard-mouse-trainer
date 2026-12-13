// === THEMES ===
import type { ComponentType } from 'react'
import { Chick, Firefly, Rocket } from './sprites/Mascots'

export type ThemeName = 'forest' | 'space' | 'farm'

/** Semantic sprite names games ask for. Each theme maps them to its own SVG art. */
export type SpriteName =
  | 'mascot'
  | 'target'
  | 'balloon'
  | 'animal'
  | 'monster'
  | 'food'
  | 'bee'
  | 'flower'
  | 'critter'
  | 'star'

export interface SpriteProps {
  theme: Theme
  size: number
  animated?: boolean
}

export interface Theme {
  name: ThemeName
  label: string
  /** Page background */
  bg: string
  /** Cards and panels */
  surface: string
  /** Main text color on bg and surface */
  text: string
  /** Highlight color: buttons, stars, glows */
  accent: string
  /** Text on top of accent */
  accentText: string
  /** Sprite art for this theme. Names without art fall back to a stub. */
  sprites: Partial<Record<SpriteName, ComponentType<SpriteProps>>>
}

export const THEMES: Record<ThemeName, Theme> = {
  forest: {
    name: 'forest',
    label: 'Forest',
    bg: '#1a3a2a',
    surface: '#25513b',
    text: '#f0fdf4',
    accent: '#7ec850',
    accentText: '#0f2a12',
    sprites: { mascot: Firefly, target: Firefly },
  },
  space: {
    name: 'space',
    label: 'Space',
    bg: '#0d0d2b',
    surface: '#1d1d4d',
    text: '#eef2ff',
    accent: '#c084fc',
    accentText: '#1e0a3c',
    sprites: { mascot: Rocket, target: Rocket },
  },
  farm: {
    name: 'farm',
    label: 'Farm',
    bg: '#f5e6c8',
    surface: '#fff8e8',
    text: '#4a2c0a',
    accent: '#f59e0b',
    accentText: '#3b1f00',
    sprites: { mascot: Chick, target: Chick },
  },
}

export const THEME_ORDER: ThemeName[] = ['forest', 'space', 'farm']

export function nextTheme(name: ThemeName): ThemeName {
  return THEME_ORDER[(THEME_ORDER.indexOf(name) + 1) % THEME_ORDER.length]
}
