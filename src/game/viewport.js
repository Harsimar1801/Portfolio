import { WORLD } from './townMap.js'

// Fill both axes uniformly and let bounded follow reveal the cropped edges.
function cover(width, height, world, minimumZoom) {
  const zoom = Math.max(minimumZoom, width / world.width, height / world.height)
  return { x: 0, y: 0, width, height, zoom }
}

export function cameraViewport(width, height) {
  const minimumZoom = width >= 720 && height >= 400 ? 2 : 1
  return cover(width, height, WORLD, minimumZoom)
}

export function interiorViewport(width, height, room) {
  const widthScale = width / room.width
  const heightScale = height / room.height
  const fit = Math.min(widthScale, heightScale)
  const zoom = Math.max(fit, Math.max(widthScale, heightScale) * 0.85)
  // Extend the framing symmetrically on any axis that shows past the room.
  const padX = Math.max(0, Math.ceil((width / zoom - room.width) / 2))
  const padY = Math.max(0, Math.ceil((height / zoom - room.height) / 2))
  return {
    x: 0, y: 0, width, height, zoom,
    bounds: { x: -padX || 0, y: -padY || 0, width: room.width + 2 * padX, height: room.height + 2 * padY },
  }
}
