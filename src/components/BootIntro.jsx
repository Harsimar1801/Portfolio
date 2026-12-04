import { useEffect, useState } from 'react'
import bootDesk from '../assets/boot-desk.webp'
import valley from '../assets/moonlit-valley.webp'
import adventurer from '../assets/moonlit-adventurer.webp'
import { getGraphics } from '../game/graphicsSettings.js'

const INTRO_DURATION = 5000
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
    <img className="boot-scene" src={bootDesk} fetchPriority="high" width="1672" height="941" alt=""/>
    <div className="boot-console">
      <header className="boot-brand">
        <svg className="boot-crest" viewBox="0 0 32 26" aria-hidden="true" shapeRendering="crispEdges">
          <path fill="#73543c" d="M5 1h22v19h-6v2h8v2h2v2H1v-2h2v-2h8v-2H5z"/>
          <path fill="#c8945c" d="M5 1h22v2H5zm0 2h2v15H5zm-2 21h26v2H3z"/>
          <path fill="#131817" d="M8 4h16v13H8z"/>
          <path fill="currentColor" d="M10 7h2v2h2v2h-2v2h-2v-2h2V9h-2zm6 5h5v2h-5z"/>
        </svg>
        <h1>HARSIMAR<span>.EXE</span></h1>
        <p>THE DEVELOPER QUEST</p>
      </header>
      <div className="boot-progress">
        <div className="boot-meter">
          <div className="boot-track" role="progressbar" aria-label="Opening sequence progress" aria-valuenow={progress}>
            <div className="boot-segments" style={{ '--progress': `${progress}%` }}/>
          </div>
          <span className="boot-percent" aria-hidden="true">{progress}%</span>
        </div>
        <p className="boot-status" role="status">
          {failure ? `Startup failed: ${failure.toLowerCase()}.` : complete ? 'World ready.' : ready ? 'Opening the menu…' : pending.label + '…'}
        </p>
        {failure && <button className="boot-retry" type="button" onClick={retry}>Retry loading</button>}
      </div>
    </div>
  </main>
}
