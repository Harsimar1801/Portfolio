import ResidentDialogue from '../components/ResidentDialogue.jsx'
import { getGraphics } from '../game/graphicsSettings.js'
import { projects } from '../data/projects.js'
import { advance, journeyKey, restoreJourney, recordFacts, progress } from '../data/journey.js'
import GraphicsControls from '../components/GraphicsControls.jsx'
import { readSession, saveSession } from '../data/visitState.js'
import { createRoom, roomExhibits } from '../game/interiors.js'
import { resumeExhibit } from '../data/resume.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import ControlsGuide from '../components/ControlsGuide.jsx'
import ExhibitInspection from '../components/ExhibitInspection.jsx'
import GameCanvas from '../components/GameCanvas.jsx'
import TouchControls from '../components/TouchControls.jsx'
import MusicControls from '../components/MusicControls.jsx'
import DeveloperSecret from '../components/DeveloperSecret.jsx'
import { Finale, InventoryPanel, MapPanel, QuestPanel } from '../components/TownTools.jsx'
import PortfolioPage from './PortfolioPage.jsx'
import { BUILDINGS, CRYSTALS } from '../game/townMap.js'
import { playUiTone } from '../game/sound.js'
import { profile } from '../data/profile.js'

export default function GamePage({ arrival, selectedProject, onSelectProject, onTitle, onPortfolio, onSection, portfolioOpen, selectedSection, onSelectSection, onClosePortfolio, soundEnabled = false, onToggleSound = () => {}, CanvasComponent = GameCanvas, assistantOpen = false }) {
  const [saved]=useState(()=>{
    try{return JSON.parse(window.localStorage.getItem(journeyKey))??{}}catch{return {}}
  })
  const [facts,setFacts]=useState(()=>restoreJourney(saved))
  const [tracked,setTracked]=useState(typeof saved.tracked==='string'?saved.tracked:'')
  const [quiet,setQuiet]=useState(saved.quiet===true)
  const [notice,setNotice]=useState('')
  const journey=progress(facts)
  const previous=useRef(journey)
  const collected=journey.collected
  const visited=BUILDINGS.filter(b=>facts.includes('seen:'+b.id)).map(b=>b.id)
  const record=useCallback((...keys)=>setFacts(old=>advance(old,keys)),[])
  const readRecord=useCallback(entry=>record(...recordFacts(entry)),[record])
  const target=journey.entries.find(q=>q.id===tracked&&!q.done)
  const step=target?.steps.find(o=>!o.done)
  useEffect(()=>{
    try{window.localStorage.setItem(journeyKey,JSON.stringify({version:2,facts,tracked,quiet}))}catch{/* Private browsing can disable storage. */}
  },[facts,tracked,quiet])
  const [resident,setResident]=useState(null)
  const closeDialogue=()=>{setResident(null);requestAnimationFrame(()=>document.querySelector('.game-canvas')?.focus())}
  const [prompt, setPrompt] = useState('MOVE · WASD / ARROWS / D-PAD')
  const [activeTool, setActiveTool] = useState(null)
  const graphicsClose = useRef(null)
  const moreButton = useRef(null)
  useEffect(() => { if (activeTool === 'graphics') graphicsClose.current?.focus() }, [activeTool])
  function closeGraphics() {
    setActiveTool(null)
    moreButton.current?.focus()
  }
  const [secretOpen, setSecretOpen] = useState(false)
  const [room, setRoom] = useState(null)
  const [exhibit, setExhibit] = useState(() => {
    if (portfolioOpen) return null
    const saved = readSession('harsimar-exhibit-v1')
    if (saved?.id === resumeExhibit().id) return resumeExhibit()
    if (!BUILDINGS.some((building) => building.id === saved?.section)) return null
    return createRoom(saved.section).exhibits.find(entry => entry.id === saved.id)
      ?? roomExhibits(saved.section).find(entry => entry.id === saved.id) ?? null
  })
  useEffect(() => { saveSession('harsimar-exhibit-v1', exhibit ? { id: exhibit.id, section: exhibit.section } : null) }, [exhibit])
  const [exitRoomSignal, setExitRoomSignal] = useState(0)
  const [chamberSignal, setChamberSignal] = useState(0)
  const closeExhibit = useCallback(() => { setExhibit(null); requestAnimationFrame(() => document.querySelector('.game-canvas')?.focus()) }, [])
  const [interactSignal, setInteractSignal] = useState(0)
  const virtualControls = useRef({ up: false, down: false, left: false, right: false })

  useEffect(() => {
    if (portfolioOpen) { setExhibit(null);setResident(null) }
    if (portfolioOpen && selectedSection) {
      record('seen:'+selectedSection)
      if(selectedSection==='projects')record('project:'+(selectedProject??projects[0]?.id))
    }
  }, [portfolioOpen, selectedSection,selectedProject,record])

  const busy=Boolean(resident||exhibit||portfolioOpen||assistantOpen||secretOpen||activeTool)
  useEffect(()=>{
    const before=previous.current
    previous.current=journey
    const earned=journey.entries.filter(q=>q.done&&!before.completed.includes(q.id))
    if(!earned.length)return
    if(journey.finished){
      setResident(null);setExhibit(null);setActiveTool('finale')
    }
    if(!quiet){
      playUiTone(soundEnabled,'collect')
      const rank=journey.level.number>before.level.number?' · Level up! '+journey.level.title:''
      setNotice(earned.map(q=>q.title+' complete · +'+q.xp+' XP · '+q.badge+' badge').join(' · ')+rank)
    }
  },[facts,quiet,soundEnabled])
  useEffect(()=>{
    if(!notice||busy)return
    const timer=setTimeout(()=>setNotice(''),4200)
    return ()=>clearTimeout(timer)
  },[notice,busy])
  useEffect(()=>{
    function shortcut(e){
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='j'||e.target?.closest?.('input,textarea,[contenteditable]'))return
      if(!busy||activeTool==='quest'){e.preventDefault();toggleTool('quest')}
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[busy,activeTool])
  useEffect(()=>{
    if(!activeTool || activeTool==='controls'||activeTool==='graphics'||activeTool==='finale')return
    document.querySelector('.town-tool-heading button')?.focus()
    return ()=>document.querySelector('.game-canvas')?.focus()
  },[activeTool])
  function changeRoom(next){
    setRoom(next)
    if(next)record('room:'+next.id,'seen:'+next.id)
  }
  function resetJourney(){
    setFacts(room?advance([],['room:'+room.id,'seen:'+room.id]):[])
    setTracked('');setNotice('');setActiveTool(null)
  }

  useEffect(() => {
    if (!activeTool || portfolioOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      if (activeTool === 'graphics') closeGraphics()
      else setActiveTool(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [activeTool, portfolioOpen])

  useEffect(() => {
    if (resident || portfolioOpen || activeTool || assistantOpen || secretOpen || exhibit) {
      for (const direction of ['up', 'down', 'left', 'right']) virtualControls.current[direction] = false
    }
  }, [resident, portfolioOpen, activeTool, assistantOpen, secretOpen, exhibit])

  function openSection(id) {
    if (id?.resident) {record('talk:'+id.resident.id,id.resident.id==='timekeeper'?'clock':'');setResident(id.resident);playUiTone(soundEnabled,'select');return}
    if (typeof id === 'object' && id.exhibit) {
      setExhibit(id.exhibit)
      const section = id.exhibit.section === 'resume' ? 'about' : id.exhibit.section
      const first=id.exhibit.records?.[0]
      record('seen:'+section,...recordFacts(id.exhibit),...(first?recordFacts(first):[]))
      if(id.exhibit.id==='world-clock:resume')record('clock')
      return
    }
    setActiveTool(null)
    record('seen:'+id)
    onSection(id)
  }

  function openPortfolio() {
    setActiveTool(null)
    onPortfolio()
  }

  function collectCrystal(id) {
    record('crystal:'+id)
    playUiTone(soundEnabled, 'collect')
  }

  function toggleTool(name) { setActiveTool((current) => current === name ? null : name) }

  return <main className={arrival ? "game-page game-arrival" : "game-page"} aria-label="Playable pixel town">
    <CanvasComponent onNavigate={openSection} onPrompt={setPrompt} onCollect={collectCrystal} onRoomChange={changeRoom} crystalKey={collected.join(',')} questGivers={journey.entries.filter(q=>q.ready&&!q.done).map(q=>q.giver)} exitRoomSignal={exitRoomSignal} chamberSignal={chamberSignal} paused={Boolean(resident) || portfolioOpen || assistantOpen || secretOpen || Boolean(exhibit) || Boolean(activeTool)} virtualControls={virtualControls} interactSignal={interactSignal} />

    <header className="game-hud game-hud-top">
      <div className="game-hud-brand"><button type="button" className="game-logo" onClick={onTitle}><span className="desktop-label">HARSIMAR<span>.EXE</span></span><span className="mobile-label">HS<span>_</span></span></button><span>THE DEVELOPER QUEST / {profile.name.split(' ')[0].toUpperCase()}’S TOWN</span></div>
      <div className="game-header-actions">
        <button ref={moreButton} className="mobile-more" type="button" aria-expanded={activeTool === 'controls'} aria-controls="mobile-secondary" onClick={() => toggleTool('controls')}>MORE ···</button>
        <div id="mobile-secondary" className={`hud-secondary${activeTool === 'controls' ? ' is-open' : ''}`}>
        <button type="button" onClick={() => toggleTool('quest')} aria-expanded={activeTool === 'quest'} aria-controls="town-quest" aria-keyshortcuts="J" title="Quest journal (J)"><span className="desktop-label">QUEST</span><span className="mobile-label">QUEST</span></button>
        <button type="button" onClick={() => toggleTool('inventory')} aria-expanded={activeTool === 'inventory'} aria-controls="town-inventory"><span className="desktop-label">INVENTORY</span><span className="mobile-label">BAG</span></button>
        <button type="button" onClick={onToggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}><span className="desktop-label">SFX {soundEnabled ? 'ON' : 'OFF'}</span><span className="mobile-label">SFX {soundEnabled ? '●' : '○'}</span></button>
        <MusicControls />
        <button type="button" onClick={() => setActiveTool('graphics')}>GRAPHICS</button>
        <button className="mobile-more" type="button" onClick={() => setActiveTool(null)}>CLOSE ×</button>
        </div>
        <button type="button" onClick={() => toggleTool('map')} aria-expanded={activeTool === 'map'} aria-controls="town-map">MAP</button>
        {room && <button className="room-exit-button" onClick={() => setExitRoomSignal((value) => value+1)}>EXIT ROOM ↩</button>}
        <button type="button" onClick={openPortfolio}><span className="desktop-label">PORTFOLIO ↗</span><span className="mobile-label">SECTIONS</span></button>
        <button type="button" onClick={onTitle} aria-label="Return to main menu"><span className="desktop-label">MAIN MENU ×</span><span className="mobile-label">MENU</span></button>
      </div>
    </header>

    {activeTool === 'graphics' && <section className="graphics-panel" role="dialog" aria-labelledby="game-graphics-title">
      <div className="graphics-panel-heading">
        <h2 id="game-graphics-title">Graphics</h2>
        <button ref={graphicsClose} type="button" aria-label="Close graphics" onClick={closeGraphics}>×</button>
      </div>
      <GraphicsControls />
    </section>}
    {activeTool === 'quest' && <QuestPanel journey={journey} visited={visited} tracked={tracked} quiet={quiet}
      onQuiet={()=>{setQuiet(!quiet);setNotice('')}} onFinish={()=>setActiveTool('finale')} onReset={resetJourney}
      onTrack={id=>{setTracked(id);if(id)record('accept:'+id);setActiveTool(null)}} onOpenSection={openSection} onClose={() => setActiveTool(null)} />}
    {activeTool === 'map' && <MapPanel journey={journey} onOpenSection={openSection} onClose={() => setActiveTool(null)} />}
    {activeTool === 'inventory' && <InventoryPanel badges={journey.badges} collected={collected} onClose={() => setActiveTool(null)} />}

    {activeTool==='finale' && <Finale journey={journey} onClose={()=>setActiveTool(null)}
      onResume={()=>{setActiveTool(null);setExhibit(resumeExhibit())}} onContact={()=>openSection('contact')}/>}
    {!busy && target && step && <button className="journey-track" onClick={()=>setTracked('')} aria-label="Hide quest tracker">
      <b>{target.title} −</b>{step.label} · {step.count}/{step.required}<small>{target.hint}</small>
    </button>}
    {!busy && notice && !quiet && <div role="status" className={'journey-toast'+(getGraphics().reducedMotion?'':' motion')}><b>Field journal updated</b>{notice}</div>}
    <div className="explore-guide-slot">
      {!resident && !portfolioOpen && !assistantOpen && !secretOpen && !exhibit && !activeTool && <ControlsGuide />}
    </div>

    <TouchControls onDirectionChange={(direction, pressed) => { virtualControls.current[direction] = pressed }} onInteract={() => setInteractSignal((current) => current + 1)} disabled={Boolean(resident) || portfolioOpen || assistantOpen || secretOpen || Boolean(exhibit) || Boolean(activeTool)} />

    <div className="game-hud game-hud-bottom">

      <div className="game-progress"><span><span aria-hidden="true">◆</span> {collected.length}/{CRYSTALS.length}</span><button onClick={()=>toggleTool('quest')} title="Quest journal (J)">J · Lv {journey.level.number} · {journey.xp} XP</button></div>
      <p role="status" aria-live="polite">{prompt}</p>
      <span className="game-hud-controls">WASD / ARROWS TO MOVE</span>
    </div>

    {portfolioOpen && <PortfolioPage selectedProject={selectedProject} onSelectProject={onSelectProject} activeSection={selectedSection} onSelectSection={onSelectSection} onClose={onClosePortfolio} />}
    {resident && <ResidentDialogue person={resident} record={record} quest={journey.entries.find(q=>q.giver===resident.id)} onClose={closeDialogue} onAction={choice=>{
      setResident(null)
      if(choice.track){setTracked(choice.track);record('accept:'+choice.track);return}
      openSection(choice.exhibit ? {exhibit:choice.exhibit} : choice.section)
    }}/>}
    {exhibit && <ExhibitInspection onRead={readRecord} key={exhibit.id} exhibit={exhibit} onClose={closeExhibit} onChamber={!room ? () => { setExhibit(null); setChamberSignal(value=>value+1) } : undefined} />}
    <DeveloperSecret blocked={Boolean(resident) || portfolioOpen || assistantOpen || Boolean(room) || Boolean(exhibit) || Boolean(activeTool)} open={secretOpen} onChange={setSecretOpen} />
  </main>
}

