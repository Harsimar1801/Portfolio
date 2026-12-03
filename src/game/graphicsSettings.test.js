import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_GRAPHICS, normalizeGraphics } from './graphicsSettings.js'

test('missing and malformed graphics preferences fall back to readable sunset defaults', () => {
  assert.deepEqual(normalizeGraphics(null), DEFAULT_GRAPHICS)
  assert.deepEqual(normalizeGraphics({ time: 'dusk', weather: 'snow', quality: -1, lighting: 'false' }), DEFAULT_GRAPHICS)
})

test('saved settings preserve valid presets and explicit toggles', () => {
  const preferences = { quality: 'high', time: 'night', weather: 'mist', cycle: true,
    lighting: false, particles: false, reducedMotion: true }
  assert.deepEqual(normalizeGraphics(preferences), preferences)
})
