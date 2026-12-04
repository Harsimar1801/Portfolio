import { useEffect, useState } from 'react'
import bootValley from '../assets/boot-valley.webp'
import valley from '../assets/moonlit-valley.webp'
import adventurer from '../assets/moonlit-adventurer.webp'
import { getGraphics } from '../game/graphicsSettings.js'

const INTRO_DURATION = 8000
const FADE_DURATION = 280

function decodeImage(url) {
  const image = new Image()
  image.src = url
  return image.decode()
}

const resources = [
  { label: 'Loading the landscape', load: () => decodeImage(valley) },
  { label: 'Loading the adventurer', load: () => decodeImage(adventurer) },
  { label: 'Preparing the interface', load: () => document.fonts?.load('16px "Press Start 2P"') },
]

export default function BootIntro({ onReady, onComplete }) {
  const [introProgress, setIntroProgress] = useState(1)
  const [fading, setFading] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState([])
  const [failure, setFailure] = useState(null)
  const ready = loaded.length === resources.length
  const complete = ready && introProgress === 100
  const progress = complete ? 100 : Math.min(99, introProgress)
  const reduced = getGraphics().reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    let active = true
    resources.forEach(({ load, label }, index) => {
      Promise.resolve().then(() => active && load()).then(() => {
        if (active) setLoaded(previous => [...previous, index])
      }).catch(() => {
        if (active) setFailure(label)
      })
    })
    return () => { active = false }
  }, [attempt])

  useEffect(() => {
    if (failure) return
    const startedAt = performance.now()
    const count = setInterval(() => {
      const elapsed = performance.now() - startedAt
      setIntroProgress(Math.min(100, 1 + Math.floor(99 * elapsed / INTRO_DURATION)))
    }, 40)
    const finish = setTimeout(() => {
      clearInterval(count)
      setIntroProgress(100)
    }, INTRO_DURATION)
    return () => { clearInterval(count); clearTimeout(finish) }
  }, [attempt, failure])

  useEffect(() => {
    if (!complete) return
    onReady?.()
    if (reduced) { onComplete(); return }
    setFading(true)
    const finish = setTimeout(onComplete, FADE_DURATION)
    return () => clearTimeout(finish)
  }, [complete, reduced, onReady, onComplete])

  function retry() {
    setIntroProgress(1)
    setLoaded([])
    setFailure(null)
    setAttempt(previous => previous + 1)
  }

  const pending = resources.find((_, index) => !loaded.includes(index))
  return <main className={`boot-intro${complete ? ' is-ready' : ''}${fading ? ' is-fading' : ''}${reduced ? ' is-still' : ''}`}
    style={{ '--boot-fade-duration': `${FADE_DURATION}ms` }} aria-label="Harsimar.EXE opening intro">
    <div className="boot-scene" aria-hidden="true">
      <img className="boot-landscape" src={bootValley} fetchPriority="high" width="1670" height="941" alt=""/>
      <div className="boot-cloud"/><div className="boot-stars"/>
      <div className="boot-lantern"/><div className="boot-petal"/><div className="boot-water"/><div className="boot-reflection"/>
    </div>
    <header className="boot-brand">
      <svg className="boot-crest" viewBox="0 0 48 16" aria-hidden="true" shapeRendering="crispEdges">
        <path fill="currentColor" d="M0 14h8v-2h4v-3h4V6h4V3h3V0h2v3h3v3h4v3h4v3h4v2h8v2H0z"/>
        <path fill="#2d4a66" d="M24 3v4h-3v3h-3v3h15v-2h-3V8h-3V5h-2V3z"/>
      </svg>
      <h1>HARSIMAR<span>.EXE</span></h1>
      <p>THE DEVELOPER QUEST</p>
    </header>
    <div className="boot-progress">
      <div className="boot-track" role="progressbar" aria-label="Opening sequence progress" aria-valuenow={progress}>
        <div className="boot-crystals" style={{ '--progress': `${progress}%` }}/>
      </div>
      <div className="boot-report"><p className="boot-status" role="status">
        {failure ? `Startup failed: ${failure.toLowerCase()}.` : complete ? 'World ready.' : ready ? 'Opening the menu…' : pending.label + '…'}
      </p><span aria-hidden="true">{progress}%</span></div>
      {failure && <button className="boot-retry" type="button" onClick={retry}>Retry loading</button>}
    </div>
  </main>
}
