import { useEffect, useState } from 'react'
import { ART_EVENT, portrait, type Pose } from './Bird'
import type { Look } from './look'

const shots = new Map<string, string>()
/** A small still picture of him. Undefined until it has loaded, then the component draws again by itself. */
export function usePortrait(who: Look, px = 150, pose?: Partial<Pose>) {
  const [, again] = useState(0), key = `${who.feather}|${who.wear}|${who.cloth}|${px}|${JSON.stringify(pose ?? 0)}`
  useEffect(() => { const f = () => again((n) => n + 1); addEventListener(ART_EVENT, f); return () => removeEventListener(ART_EVENT, f) }, [])
  let src = shots.get(key)
  if (!src) { src = portrait(who, px, pose) ?? undefined; if (src) shots.set(key, src) }
  return src
}
