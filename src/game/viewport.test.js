import test from 'node:test'
import assert from 'node:assert/strict'
import { WORLD } from './townMap.js'
import { cameraViewport, interiorViewport } from './viewport.js'

test('full town camera view stays inside both canvas and authored world', () => {
  for (const [width, height] of [[1920, 1080], [1366, 768], [390, 844], [320, 568], [768, 1024], [844, 390], [667, 375], [568, 320]]) {
    const view = cameraViewport(width, height)
    const { zoom } = view
    assert.deepEqual(view, { x:0, y:0, width, height, zoom })
    assert.ok(view.width / zoom <= WORLD.width + 1e-8)
    assert.ok(view.height / zoom <= WORLD.height + 1e-8)
    assert.ok(view.x >= 0 && view.x + view.width <= width)
    assert.ok(view.y >= 0 && view.y + view.height <= height)
  }
})

test('wide desktops show the full town width', () => {
  for (const [width, height] of [[1366, 638], [1920, 950]]) {
    const view = cameraViewport(width, height)
    assert.ok(view.zoom >= 2)
    assert.equal(view.width / view.zoom, WORLD.width)
  }
})

test('interiors zoom out proportionally and keep the canvas covered after resizing', () => {
  const room = { width: 320, height: 224 }
  for (const [width,height] of [[1920,900],[1492,895],[1366,638],[390,679],[320,420],[844,280],[640,448]]) {
    const view = interiorViewport(width,height,room)
    const {bounds,zoom,...canvas} = view
    const cover = Math.max(width / room.width,height / room.height)
    const fit = Math.min(width / room.width,height / room.height)
    assert.deepEqual(canvas, { x:0, y:0, width, height })
    assert.equal(zoom, Math.max(fit, cover * 0.85))
    assert.ok(bounds.width * zoom >= width - 0.001)
    assert.ok(bounds.height * zoom >= height - 0.001)
    assert.equal(bounds.x + bounds.width / 2, room.width / 2)
    assert.equal(bounds.y + bounds.height / 2, room.height / 2)
  }
})
