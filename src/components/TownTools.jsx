import { useEffect, useRef, useState } from 'react'
import { getGraphics } from '../game/graphicsSettings.js'
import { profile } from '../data/profile.js'
import './journey.css'
import { BUILDINGS, CRYSTALS, WORLD } from '../game/townMap.js'

function ToolPanel({ id, title, onClose, children }) {
  return <aside className="town-tool-panel game-hud" id={id} aria-label={title}>
    <div className="town-tool-heading"><h2>{title}</h2><button type="button" onClick={onClose} aria-label={`Close ${title}`}>×</button></div>
    {children}
  </aside>
}

export function Badges({items}) {
  return <div className="journey-badges">{items.map((item,i)=><span key={item}>
    <svg aria-hidden="true" width="20" height="24" viewBox="0 0 10 12" shapeRendering="crispEdges">
      <path fill="#748bb1" d="M2 6h6v6L5 10l-3 2z"/>
      <path fill="#e9bd72" d="M2 0h6v1h1v2h1v3H9v2H7v1H3V8H1V6H0V3h1V1h1z"/>
      <path fill="#29394b" d="M3 2h4v1h1v3H7v1H3V6H2V3h1z"/>
      <path fill={i%2?'#ffdb88':'#87dfce'} d="M4 3h2v1h1v1H6v1H4V5H3V4h1z"/>
    </svg>{item}</span>)}</div>
}

export function QuestPanel({journey,visited,onOpenSection,onClose,tracked,onTrack,quiet,onQuiet,onReset,onFinish}) {
  const [confirm,setConfirm]=useState(false)
  const {entries,completed,level,xp}=journey
  return <ToolPanel id="town-quest" title="QUEST JOURNAL" onClose={onClose}>
    <div className="journey-rank">Level {level.number} · {level.title} · {xp} XP</div>
    <p>Explore in any order. Open a chapter to track it. Press J to toggle this journal.</p>
    <p>{completed.length} of {entries.length} chapters complete · {visited.length} of 5 sections discovered</p>
    <progress value={completed.length} max={entries.length} aria-label="Chapters complete"/>
    {journey.finished && <button onClick={onFinish}>View journey summary</button>}
    {['Active','Available','Completed'].map(status=>{
      const group=entries.filter(q=>q.status===status)
      return group.length>0 && <section key={status}><h3>{status}</h3>{group.map(q=>
        <details key={q.id} open={tracked===q.id || undefined}>
          <summary>{q.title} <strong>+{q.xp} XP</strong></summary>
          <small>{q.person.name} · {q.hint}</small>
          <p>{q.done?q.thanks:q.description}</p>
          {!q.ready && <p>Finish the six earlier chapters to unlock this quest.</p>}
          {q.steps.map(o=><p key={o.label}>{o.done?'✓':'◇'} {o.label} · {o.count}/{o.required}</p>)}
          {!q.done && q.ready && <button onClick={()=>onTrack(tracked===q.id?'':q.id)}>{tracked===q.id?'Hide tracker':'Track quest'}</button>}
          {BUILDINGS.some(b=>b.id===q.id)&&<button onClick={()=>onOpenSection(q.id)}>Open portfolio section</button>}
        </details>)}</section>
    })}
    <label><input type="checkbox" checked={!quiet} onChange={onQuiet}/> Show reward notifications</label>
    {confirm?<div><p>Clear this journey’s XP, badges, objectives and crystals on this device?</p><button onClick={onReset}>Yes, reset journey</button><button onClick={()=>setConfirm(false)}>Cancel</button></div>:<button onClick={()=>setConfirm(true)}>Reset journey</button>}
  </ToolPanel>
}

export function Finale({journey,onClose,onResume,onContact}){
  const modal=useRef(null)
  useEffect(()=>{
    const dialog=modal.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog ref={modal} className={getGraphics().reducedMotion?undefined:"motion"} id="journey-finale" aria-labelledby="journey-heading" onCancel={e=>{e.preventDefault();onClose()}}>
    <header className="town-tool-heading"><h2 id="journey-heading">THE DEVELOPER QUEST — COMPLETE</h2>
      <button aria-label="Close journey summary" onClick={onClose}>×</button>
    </header>
    <div className="journey-rank">Level {journey.level.number} · {journey.level.title}</div>
    <p>The Final Chapter · +300 XP</p>
    <p>{journey.xp} XP · {BUILDINGS.length} buildings explored · {journey.completed.length} quests complete · {journey.collected.length}/{CRYSTALS.length} crystals</p>
    <Badges items={journey.badges}/>
    <div className="journey-actions">
      <button onClick={onResume}>View résumé</button>
      <a download="Harsimar-Singh-Resume.pdf" href={profile.contact.resume || import.meta.env.BASE_URL+'assets/resume/portfolio-resume.pdf'}>Download résumé ↓</a>
      <a href="#portfolio">Open Quick Portfolio</a><a href="#portfolio/projects">View featured projects</a>
      <button onClick={onContact}>Contact developer</button><button onClick={onClose}>Continue exploring</button>
    </div>
  </dialog>
}

export function MapPanel({ journey, onOpenSection, onClose }) {
  return <ToolPanel id="town-map" title="TOWN MAP" onClose={onClose}>
    <p className="town-tool-lead">Gurpreet stands west of the compass. Find Mehar inside the central clock. Select a building to open its section.</p>
    <div className="town-map" role="group" aria-label="Five portfolio locations">
      <span className="town-map-river" aria-hidden="true" />
      <span className="town-map-plaza" aria-hidden="true">✦</span>
      {BUILDINGS.map((building, index) => <button type="button" key={building.id} className="town-map-marker" style={{ left: `${((building.x + building.w / 2) / WORLD.width) * 100}%`, top: `${((building.y + building.h / 2) / WORLD.height) * 100}%` }} onClick={() => onOpenSection(building.id)} aria-label={`Open ${building.name}`} title={building.name}>{String(index + 1).padStart(2, '0')}</button>)}
    </div>
    <div className="town-map-key"> {BUILDINGS.map((building,index)=>{
      const q=journey.entries.find(entry=>entry.id===building.id)
      return <button key={building.id} onClick={()=>onOpenSection(building.id)}><span>{index+1}</span>{building.name} · {q.person.name} · {q.done?'✓':q.status}</button>
    })}</div>
  </ToolPanel>
}

export function InventoryPanel({ badges, collected, onClose }) {
  return <ToolPanel id="town-inventory" title="INVENTORY" onClose={onClose}>
    <Badges items={badges}/>
    <p className="town-tool-lead">Optional crystals found while walking through town.</p>
    <div className="inventory-count">CRYSTALS <strong>{collected.length} / {CRYSTALS.length}</strong></div>
    {collected.length ? <ul className="inventory-list">{CRYSTALS.filter((crystal) => collected.includes(crystal.id)).map((crystal) => <li key={crystal.id}><span className="inventory-crystal" aria-hidden="true">◆</span>{crystal.name}</li>)}</ul> : <p className="inventory-empty">Walk over a crystal to collect it. Find all three for the Crystal Keeper badge.</p>}
  </ToolPanel>
}
