import { useEffect, useRef, useState } from 'react'
import ProjectArchive from './ProjectArchive.jsx'
import { resumeFilename, resumeUrl } from '../data/resume.js'
import { AchievementList } from './PortfolioCards.jsx'

import TechnologyIcon from './TechnologyIcon.jsx'

function SkillBranch({record}) {
  const [selected,setSelected] = useState(record.skills[0])
  return <div className="skill-circuit"><div role="group" aria-label={record.title} className="skill-nodes">
    {record.skills.map(s => <button key={s.id} aria-pressed={selected.id===s.id} onClick={()=>setSelected(s)}><TechnologyIcon category={record.title}/>{s.name}</button>)}
  </div><article className="research-notes" aria-live="polite"><h2>{selected.name}</h2><p>{selected.description}</p>
    {selected.projects?.length ? <><h3>In the project inventory</h3><ul>{selected.projects.map(p=><li key={p.id}>{p.title} · {p.status}</li>)}</ul></> : <p>No associated project is listed for this technology.</p>}
  </article></div>
}

export default function ExhibitInspection({ exhibit, onClose, onChamber, onRead }) {
  const button = useRef(null)
  const records = exhibit.records ?? [exhibit]
  const [choice,setChoice] = useState(0)
  const record = records[choice] ?? records[0]
  useEffect(()=>{
    button.current?.focus()
    const key = event => {
      if (event.key==='Escape' && !event.target?.closest?.('.milo-panel')) {
        event.preventDefault(); event.stopImmediatePropagation(); onClose()
      }
    }
    window.addEventListener('keydown',key,true)
    return ()=>window.removeEventListener('keydown',key,true)
  },[onClose])
  return <div className="exhibit-backdrop"><section className="exhibit-panel portfolio-overlay" role="dialog" aria-modal="true" aria-labelledby="exhibit-title">
    <header className="portfolio-overlay-header"><div><span className="portfolio-overline">EXHIBITION VIEW / {exhibit.section.toUpperCase()}</span><h1 id="exhibit-title">{exhibit.title}</h1></div><button ref={button} onClick={onClose} aria-label="Close exhibit">×</button></header>
    {records.length>1 && <nav className="exhibit-index" aria-label="Station records">{records.map((item,i)=><button key={item.id} onClick={()=>{setChoice(i);onRead?.(item)}} aria-pressed={choice===i}>{item.title}</button>)}</nav>}
    {record.type==='project' ? <ProjectArchive key={record.id} projects={[record.project]} stationRect={exhibit.preview}/> : <div className="portfolio-scroll">
      {record.id==='world-clock:resume' && <div className="archive-links resume-actions">
        <a href={resumeUrl} download={resumeFilename}>Download résumé PDF ↓</a>
        <a href={resumeUrl} target="_blank" rel="noopener noreferrer">Open résumé PDF ↗</a>
        {onChamber && <button onClick={onChamber}>Enter clock chamber →</button>}
      </div>}
      {record.type==='skills' ? <SkillBranch key={record.id} record={record}/> : record.type==='achievement' ? <AchievementList achievements={[record.achievement]}/> :
        record.type==='timeline' ? <ol className="journey-line">{record.milestones.map(m=><li key={m.id}><h2>{m.title}</h2><p>{m.description}</p></li>)}</ol> :
        <><p className="exhibit-copy">{record.text}</p><div className="archive-links">{record.links?.map(link=><a key={link.label} href={link.url} download={link.download} target={link.download?undefined:'_blank'} rel="noopener noreferrer">{link.label} {link.download?'↓':'↗'}</a>)}</div></>}
    </div>}
    <footer className="exhibit-footer">ESC / CLOSE · RETURN TO YOUR PLACE</footer>
  </section></div>
}
