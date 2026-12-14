import QuickPortfolio from './QuickPortfolio.jsx'
import { storyHash } from '../data/projectChronicles.js'
import { useCallback, useEffect, useState } from 'react'
import BootIntro from '../components/BootIntro.jsx'
import TitleScreen from '../components/TitleScreen.jsx'
import GamePage from './GamePage.jsx'
import PortfolioCat from '../components/PortfolioCat.jsx'
import { restoreVisit, parseRoute, saveSession, VISIT_KEY, GAME_KEY } from '../data/visitState.js'
import { getGraphics } from '../game/graphicsSettings.js'
import { playUiTone } from '../game/sound.js'

export default function App({ GameComponent = GamePage }) {
  const [initial] = useState(() => restoreVisit(typeof window === 'undefined' ? '' : window.location.hash))
  const [bootComplete, setBootComplete] = useState(Boolean(initial))
  const [bootReady, setBootReady] = useState(false)
  const revealTitle = useCallback(() => setBootReady(true), [])
  const finishBoot = useCallback(() => setBootComplete(true), [])
  const [chatOpen, setChatOpen] = useState(false)
  const [arrival, setArrival] = useState(false)
  const [screen, setScreen] = useState(initial?.screen ?? 'title')
  const [portfolioOpen, setPortfolioOpen] = useState(Boolean(initial?.section))
  const [selectedSection, setSelectedSection] = useState(initial?.section ?? null)
  const [selectedProject, setSelectedProject] = useState(initial?.project ?? null)
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return typeof window !== 'undefined' && window.localStorage.getItem('harsimar-sound') === 'on' } catch { return false }
  })

  useEffect(() => {
    if (!bootComplete) return undefined
    const navigate = () => {
      const route = parseRoute(window.location.hash) ?? { screen: 'title', section: null, project: null }
      setSelectedSection(route.section)
      setSelectedProject(route.project)
      setPortfolioOpen(Boolean(route.section))
      setScreen(route.screen)
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('popstate', navigate)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('popstate', navigate)
    }
  }, [bootComplete])

  useEffect(() => {
    if (!bootComplete) return
    let route = screen === 'title' ? '#title' : '#town'
    if (screen === 'professional') route = selectedProject ? storyHash(selectedProject) : selectedSection ? '#portfolio/' + selectedSection : '#portfolio'
    else if (portfolioOpen) route = `#${selectedSection}${selectedSection === 'projects' && selectedProject ? `/${encodeURIComponent(selectedProject)}` : ''}`
    saveSession(VISIT_KEY, { route })
  }, [bootComplete, screen, portfolioOpen, selectedSection, selectedProject])

  function selectProject(id) {
    setSelectedProject(id)
    updateHash(`projects/${encodeURIComponent(id)}`)
  }

  function openChronicle(id) {
    window.history.pushState({ fromGallery: true }, '', storyHash(id))
    setSelectedSection('projects')
    setSelectedProject(id)
  }

  function closeChronicle() {
    if (window.history.state?.fromGallery) return window.history.back()
    updateHash('portfolio/projects', true)
    setSelectedProject(null)
  }

  function updateHash(id = '', replace = false) {
    const hash = id ? `#${id}` : ''
    if (window.location.hash === hash) return
    window.history[replace ? 'replaceState' : 'pushState'](null, '', `${window.location.pathname}${window.location.search}${hash}`)
  }

  function selectSection(id) {
    setSelectedSection(id)
    setSelectedProject(null)
    updateHash(id)
  }

  function openGame() {
    setArrival(!getGraphics().reducedMotion)
    saveSession(GAME_KEY, null)
    saveSession('harsimar-exhibit-v1', null)
    updateHash('town')
    playUiTone(soundEnabled, 'select')
    setPortfolioOpen(false)
    setScreen('game')
  }

  function openPortfolio(id = 'about') {
    playUiTone(soundEnabled, 'select')
    selectSection(id)
    setPortfolioOpen(true)
    setScreen('game')
  }

  function openTitle() {
    setArrival(false)
    updateHash('title')
    playUiTone(soundEnabled, 'select')
    setPortfolioOpen(false)
    setScreen('title')
  }

  function closePortfolio() {
    updateHash('town')
    setPortfolioOpen(false)
    requestAnimationFrame(() => document.querySelector('.game-canvas')?.focus())
  }

  function toggleSound() {
    const next = !soundEnabled
    setSoundEnabled(next)
    try { window.localStorage.setItem('harsimar-sound', next ? 'on' : 'off') } catch { /* local storage is optional */ }
    playUiTone(next, 'select')
  }

  if (screen === 'professional') return <QuickPortfolio section={selectedSection} projectId={selectedProject}
    onOpenStory={openChronicle} onCloseStory={closeChronicle}/>

  return <>
    {screen === 'title' && (bootReady || bootComplete) && <div inert={!bootComplete} aria-hidden={!bootComplete || undefined}>
      <TitleScreen disabled={!bootComplete} onNewGame={openGame} onPortfolio={() => { updateHash('portfolio'); setSelectedSection(null); setSelectedProject(null); setScreen('professional') }} soundEnabled={soundEnabled} onToggleSound={toggleSound} />
    </div>}
    {screen === 'game' && <GameComponent arrival={arrival} selectedProject={selectedProject} onSelectProject={selectProject} assistantOpen={chatOpen} onTitle={openTitle} onPortfolio={() => openPortfolio()} onSection={openPortfolio} portfolioOpen={portfolioOpen} selectedSection={selectedSection} onSelectSection={selectSection} onClosePortfolio={closePortfolio} soundEnabled={soundEnabled} onToggleSound={toggleSound} />}
    {!bootComplete && <BootIntro onReady={revealTitle} onComplete={finishBoot} />}
    {bootComplete && <PortfolioCat open={chatOpen} onOpenChange={setChatOpen} onNavigate={openPortfolio} />}
  </>
}
