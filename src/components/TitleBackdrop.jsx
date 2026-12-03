import { useEffect, useRef } from 'react'
import valley from '../assets/moonlit-valley.webp'
import adventurer from '../assets/moonlit-adventurer.webp'

const WIDTH = 832
const HEIGHT = 468
const STARS = [[.344,.023],[.392,.024],[.538,.023],[.583,.017],[.636,.013],[.664,.090],[.792,.019],[.868,.036]]
const LAMPS = [[.600,.607],[.642,.571],[.678,.544],[.755,.548],[.804,.613],[.878,.651],[.954,.659]]
const GLINTS = [[.916,.755],[.900,.780],[.908,.817],[.917,.854],[.925,.880]]
const GRASSES = [[.409,.776],[.465,.740],[.739,.879],[.764,.864],[.840,.927]]
const FIREFLIES = [[.421,.790],[.474,.755],[.758,.877],[.844,.913],[.575,.895]]

export default function TitleBackdrop({ still }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    if (!ctx?.drawImage) return
    const landscape = new Image()
    const character = new Image()
    let frame = 0
    let elapsed = 0
    let last = 0

    function pixel(x, y, w, h, color, alpha) {
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x * WIDTH), Math.round(y * HEIGHT), w, h)
    }

    function draw(time) {
      const drift = Math.sin(time / 10000)
      ctx.globalAlpha = 1
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(landscape, Math.round(drift * 2) - 3, -2, WIDTH + 6, HEIGHT + 4)

      // A few thin haze wisps move across the open sky independently of the painted cloud banks.
      for (const [i, y] of [[0,.116],[1,.194],[2,.257]]) {
        const x = (.33 + i * .19 + time * .0000028) % 1.25 - .04
        for (let row = 0; row < 5; row++) {
          pixel(x + row * .012, y + row / HEIGHT, 69 - row * 12, 1, '#b6c9dc', .055)
        }
      }
      STARS.forEach(([x,y], i) => {
        pixel(x, y, 1, 1, '#e1efff', .17 + .31 * (.5 + .5 * Math.sin(time / 1020 + i * 2.1)))
      })
      const streak = time % 26900 - 8300
      if (streak > 0 && streak < 680) {
        for (let i = 0; i < 14; i++) {
          pixel(.57 + streak * .00015 - i / WIDTH, .091 + streak * .000064 - i / HEIGHT / 2, 1, 1, '#f5e7bd', (1 - i / 14) * Math.sin(streak / 680 * Math.PI))
        }
      }
      LAMPS.forEach(([x,y], i) => {
        pixel(x + drift * .002, y, 2, 2, '#ffce79', .17 + .21 * (.5 + .5 * Math.sin(time / 780 + i * 1.9)))
      })
      GLINTS.forEach(([x,y], i) => {
        const shimmer = Math.sin(time / 920 + i * 2.5)
        pixel(x + shimmer * .006, y, 3 + i % 3, 1, '#f3d19a', .13 + .20 * (1 + shimmer))
      })

      ctx.globalAlpha = 1
      if (character.complete && character.naturalHeight) {
        const height = Math.round(HEIGHT * .246 + .62 * Math.sin(time / 1100))
        const width = Math.round(height * character.naturalWidth / character.naturalHeight)
        const x = Math.round(WIDTH * .610 + drift * 2)
        const foot = Math.round(HEIGHT * .784)
        ctx.fillStyle = '#040d25a6'
        ctx.beginPath()
        ctx.ellipse(x + 3, foot - 3, width * .39, 4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.drawImage(character, x - Math.round(width / 2), foot - height, width, height)
      }

      GRASSES.forEach(([x,y], i) => {
        const bend = Math.round(Math.sin(time / 1300 + i * 1.4))
        for (let blade = 0; blade < 3; blade++) {
          const tip = (4 + (i + blade) % 5)
          for (let step = 0; step < tip; step++) {
            pixel(x + (blade * 2 + Math.round((bend + blade - 1) * step / tip)) / WIDTH, y - step / HEIGHT, 1, 1, step === tip - 1 ? '#a5a894' : '#6c8c72', .72)
          }
        }
      })
      FIREFLIES.forEach(([x,y], i) => {
        const glimmer = Math.max(0,Math.sin(time / 1470 + i * 3.9))
        pixel(x + .012 * Math.sin(time / 1800 + i), y + .009 * Math.sin(time / 2200 + i * 2), 1, 1, '#ffdc8d', glimmer * .8)
      })
      ctx.globalAlpha = 1
    }

    function tick(now) {
      if (!last || now - last >= 34) {
        elapsed += last ? Math.min(65, now - last) : 0
        last = now
        draw(elapsed)
      }
      frame = requestAnimationFrame(tick)
    }

    function syncVisibility() {
      cancelAnimationFrame(frame)
      last = 0
      if (!landscape.complete || !landscape.naturalWidth) return
      draw(elapsed)
      if (!still && !document.hidden) frame = requestAnimationFrame(tick)
    }

    landscape.onload = syncVisibility
    character.onload = syncVisibility
    landscape.src = valley
    character.src = adventurer
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      landscape.onload = character.onload = null
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [still])

  return <canvas ref={ref} className="overlook-art" width={WIDTH} height={HEIGHT} aria-hidden="true" />
}

