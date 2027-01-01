import { useSyncExternalStore } from 'react'

/** What Ghutroo looks like today. Kept on this device only. */
export type Look = { feather: number; wear: number; cloth: number; bare?: boolean }
/** body, wing, dark, neck, breast. Used by the flat drawing and by the smaller pigeons; the painted one has its own pictures. */
export const FEATHERS = [
  ['#a8b6bd', '#8b9ca6', '#37454f', '#2f7d72', '#75486f'],
  ['#fbf5e6', '#e9dfc8', '#c9bb9b', '#f3c4a0', '#e9b9b0'],
  ['#c2734a', '#a55a37', '#6d3420', '#e9a06b', '#8a3550'],
  ['#4a5553', '#37413f', '#1f2826', '#2f8f83', '#6a4a8a'],
  ['#fbf5e6', '#7f918e', '#33433f', '#3b8f7f', '#8a5580'],
]
export const WEAR = ['none', 'topi', 'goggles', 'muffler', 'garland', 'letter'] as const
export const CLOTHS = ['#b8323a', '#2f8f83', '#e9a06b', '#7c2f55', '#3f6f8a', '#d9b24a']

const KEY = 'lal-pigeon', PLAIN: Look = { feather: 0, wear: 0, cloth: 0 }
const within = (v: unknown, n: number) => Math.max(0, Math.min(n - 1, Math.floor(Number(v)) || 0))
let look: Look = typeof window === 'undefined' ? PLAIN : (() => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return s && typeof s === 'object' ? { feather: within(s.feather, FEATHERS.length), wear: within(s.wear, WEAR.length), cloth: within(s.cloth, CLOTHS.length), bare: s.bare === true } : PLAIN
  } catch { return PLAIN }
})()
const heard = new Set<() => void>()
export const getLook = () => look
export function setLook(p: Partial<Look>) { look = { ...look, ...p }; try { localStorage.setItem(KEY, JSON.stringify(look)) } catch { /* private window */ } heard.forEach((f) => f()) }
export const useLook = () => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f) } }, getLook, getLook)
