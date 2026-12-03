import TitleBackdrop from './TitleBackdrop.jsx'
import MusicControls from './MusicControls.jsx'
import { resumeExhibit } from '../data/resume.js'
import { getGraphics, subscribeGraphics } from '../game/graphicsSettings.js'
import GraphicsControls from './GraphicsControls.jsx'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { profile } from '../data/profile.js'
import { playUiTone } from '../game/sound.js'

const menu = [
  { label: 'Explore My World', action: 'new' },
  { label: 'Quick Portfolio', action: 'portfolio' },
  { label: 'Download Résumé', action: 'resume' },
  { label: 'Settings', action: 'settings' },
]

export default function TitleScreen({ onNewGame, onPortfolio, soundEnabled, onToggleSound, disabled = false }) {
  const [selected, setSelected] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsVisited, setSettingsVisited] = useState(false)
  const [entering, setEntering] = useState(false)
  const graphics = useSyncExternalStore(subscribeGraphics,getGraphics,getGraphics)
  const [systemReduced, setSystemReduced] = useState(() => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  const reduced = systemReduced || graphics.reducedMotion
  const skip = useRef(null)
  const entered = useRef(false)
  useEffect(()=>{
    const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const update=()=>setSystemReduced(preference.matches)
    preference?.addEventListener?.('change',update)
    return ()=>preference?.removeEventListener?.('change',update)
  },[])
  function finishEntrance() {
    if(entered.current)return
    entered.current=true
    onNewGame()
    setEntering(false)
  }
  useEffect(()=>{
    if(!entering)return
    skip.current?.focus()
    if(reduced){finishEntrance();return}
    const timer=setTimeout(finishEntrance,5600)
    return ()=>clearTimeout(timer)
  },[entering,reduced,onNewGame])

  const buttons = useRef([])
  const settingsButton = useRef(null)
  const settingsPanel = useRef(null)

  function closeSettings() {
    setSettingsOpen(false)
  }

  function choose(action) {
    if (disabled || entering || settingsOpen) return
    if (action === 'new') {
      entered.current=false
      if(reduced)finishEntrance()
      else { playUiTone(soundEnabled,'select'); setEntering(true) }
    }
    if (action === 'resume') {
      playUiTone(soundEnabled,'select')
      const {text,links}=resumeExhibit()
      const pdf=profile.contact.resume
      const url=pdf || URL.createObjectURL(new Blob([text+'\n\n'+links.map(link=>link.url).join('\n')],{type:'text/plain;charset=utf-8'}))
      const link=document.createElement('a')
      link.href=url
      link.download=pdf ? 'Harsimar-Singh-Resume.pdf' : 'Harsimar-Singh-Resume.txt'
      if(pdf){link.target='_blank';link.rel='noopener'}
      link.click()
      if(!pdf)setTimeout(()=>URL.revokeObjectURL(url),1000)
    }
    if (action === 'portfolio') onPortfolio()
    if (action === 'settings') { playUiTone(soundEnabled, 'select'); setSettingsVisited(true); setSettingsOpen(true) }
  }

  useEffect(() => {
    if (settingsOpen) settingsButton.current?.focus()
    else if (settingsVisited) buttons.current[3]?.focus()
  }, [settingsOpen, settingsVisited])

  useEffect(() => {
    function onKeyDown(event) {
      if (disabled || event.defaultPrevented || event.target?.closest?.('.milo-panel')) return
      if (entering) {
        if (event.key === 'Escape') finishEntrance()
        if (event.key === 'Tab') { event.preventDefault(); skip.current?.focus() }
        return
      }
      if (settingsOpen) {
        if (event.key === 'Escape') closeSettings()
        if (event.key === 'Tab') {
          const focusables = [...settingsPanel.current.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled)')]
          const current = focusables.indexOf(document.activeElement)
          const next = (current + (event.shiftKey ? focusables.length - 1 : 1)) % focusables.length
          event.preventDefault()
          focusables[next]?.focus()
        }
        return
      }
      if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') {
        event.preventDefault()
        const next = (selected + 1) % menu.length
        setSelected(next)
        buttons.current[next]?.focus()
        playUiTone(soundEnabled)
      } else if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
        event.preventDefault()
        const next = (selected - 1 + menu.length) % menu.length
        setSelected(next)
        buttons.current[next]?.focus()
        playUiTone(soundEnabled)
      } else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
        choose(menu[selected].action)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected, settingsOpen, soundEnabled, onNewGame, onPortfolio, disabled, entering, reduced])

  return (
    <main className={`title-screen cinematic-menu${entering?' is-entering':''}${reduced?' is-reduced':''}`}>
      <div className="overlook-camera"><TitleBackdrop still={reduced || disabled}/></div>
      <div className="overlook-shade" aria-hidden="true"/>
      <div className="title-content" inert={entering || settingsOpen || disabled ? true : undefined}>
        <h1>HARSIMAR<span>.EXE</span></h1>
        <p className="title-subtitle">THE DEVELOPER QUEST</p>
        <div className="title-rule" aria-hidden="true"><span className="title-crystal"/></div>
        <nav className="title-menu" aria-label="Title menu">
          {menu.map((item,index)=><button key={item.action} type="button"
            ref={element=>{buttons.current[index]=element}}
            className={selected===index?'selected':''}
            onMouseEnter={()=>setSelected(index)}
            onFocus={()=>setSelected(index)}
            onClick={()=>choose(item.action)}>
            <span className="menu-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
            {item.label}<span className="menu-pointer" aria-hidden="true">▶</span>
          </button>)}
        </nav>
        <p className="title-hint">↑ ↓ SELECT <span>·</span> ENTER CONFIRM</p>
      </div>
      {entering && <div className="quest-prologue" role="dialog" aria-modal="true" aria-label="The Developer Quest prologue">
        <div aria-live="polite">
          <p>Beyond the mountains lies a town built from curiosity, creativity and code.</p>
          <p>Every building holds a chapter of a developer’s journey.</p>
        </div>
        <button ref={skip} type="button" onClick={finishEntrance}>Skip intro <span aria-hidden="true">↵</span></button>
      </div>}

      {settingsVisited && <div hidden={!settingsOpen} className="settings-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSettings() }}>
        <section ref={settingsPanel} className="settings-panel" role={settingsOpen ? "dialog" : undefined} aria-modal={settingsOpen || undefined} aria-labelledby="settings-title">
          <div className="settings-top"><span>OPTIONS / 01</span><button type="button" onClick={closeSettings} aria-label="Close settings">×</button></div>
          <h2 id="settings-title">Settings</h2>
          <p>Keep the journey quiet, or turn on small interface sounds.</p>
          <button className="sound-toggle" ref={settingsButton} type="button" role="switch" aria-checked={soundEnabled} onClick={onToggleSound}>
            <span>Sound effects</span><span className={soundEnabled ? 'sound-state on' : 'sound-state'}>{soundEnabled ? 'ON' : 'OFF'}</span>
          </button>
          <MusicControls menu />
          <GraphicsControls />
          <button className="settings-back" type="button" onClick={closeSettings}>← BACK TO MENU</button>
        </section>
      </div>}
    </main>
  )
}
