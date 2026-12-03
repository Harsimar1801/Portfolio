export const TIMES = ['morning', 'afternoon', 'sunset', 'night']
export const WEATHER = ['clear', 'rain', 'mist']
export const QUALITIES = ['low', 'medium', 'high']
export const GRAPHICS_KEY = 'harsimar-graphics-v1'
export const DEFAULT_GRAPHICS = Object.freeze({
  time: 'sunset', weather: 'clear', quality: 'medium',
  cycle: false, particles: true, lighting: true, reducedMotion: false,
})

export function normalizeGraphics(value) {
  const next = { ...DEFAULT_GRAPHICS }
  for (const [key, choices] of Object.entries({time: TIMES, weather: WEATHER, quality: QUALITIES})) {
    if (choices.includes(value?.[key])) next[key] = value[key]
  }
  for (const key of ['cycle', 'particles', 'lighting', 'reducedMotion']) {
    if (typeof value?.[key] === 'boolean') next[key] = value[key]
  }
  return next
}

function load() {
  try { return normalizeGraphics(JSON.parse(window.localStorage.getItem(GRAPHICS_KEY))) }
  catch { return { ...DEFAULT_GRAPHICS } }
}

let settings = load()
const listeners = new Set()
export const getGraphics = () => settings
export function subscribeGraphics(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export function changeGraphics(change) {
  settings = normalizeGraphics({ ...settings, ...change })
  try { window.localStorage.setItem(GRAPHICS_KEY, JSON.stringify(settings)) } catch { /* Private mode can block storage. */ }
  listeners.forEach(listener => listener())
}
