import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile.js'
import { resumeFilename, resumeUrl } from '../data/resume.js'
import { galleryProjects as projects, storyFor, storyHash } from '../data/projectChronicles.js'
import ProjectChronicle from '../components/ProjectChronicle.jsx'
import { achievements } from '../data/achievements.js'
import { roomExhibits } from '../game/interiors.js'
import { roomLayouts } from '../game/roomLayouts.js'
import valley from '../assets/moonlit-valley.webp'
import adventurer from '../assets/moonlit-adventurer.webp'
import developerPortrait from '../assets/harsimar-portrait.png'
import { chapters, Chapter, ChapterHeading, PixelButton, PixelCard, PixelNavigation, PixelPanel, Portrait, ResidentEncounter, RoomItem } from '../components/JournalUI.jsx'
import TechnologyTower from '../components/TechnologyTower.jsx'
import ProjectFeatures, { MonitoringArtwork } from '../components/ProjectFeatures.jsx'
import '../styles/professional.css'
import '../styles/journal-landscape.css'
import '../styles/technology-tower.css'

const exhibits = roomExhibits('projects')
const projectArt = new Map(exhibits.map(exhibit => [
  exhibit.project.id,roomLayouts.projects.stations.find(station => station.accepts(exhibit))?.preview,
]))

function ResumeLink({short=false}) {
  return <PixelButton href={resumeUrl} download={resumeFilename}>{short ? 'Résumé' : 'Download résumé'} ↓</PixelButton>
}
function ProfileLinks() {
  return <>{['linkedin','github'].filter(key=>profile.contact[key]).map(key=><a key={key} href={profile.contact[key]} target="_blank" rel="noreferrer">{key==='linkedin'?'LinkedIn':'GitHub'} ↗</a>)}</>
}
function ProjectExhibitionCard({project, onOpen}) {
  const [failedImage,setFailedImage]=useState(null)
  const frame=projectArt.get(project.id)
  const monitor = project.artwork === 'monitor'
  return <PixelCard className={monitor ? 'qp-project qp-project-monitor' : 'qp-project'}>
    {project.image && project.image!==failedImage ? <img onError={()=>setFailedImage(project.image)} className="qp-project-img" loading="lazy" src={project.image} alt={project.title+' project preview'}/> :
      monitor ? <div className="qp-monitor-preview"><MonitoringArtwork/></div> :
        <div className="qp-blueprint" aria-hidden="true"><RoomItem room="projects" kind="drafts" frame={frame}/></div>}
    <div className="qp-card-body"><div className="qp-project-meta"><span>{project.category}</span><small>{project.status}</small></div>
    <h3>{project.title}</h3>{project.subtitle && <p className="qp-project-subtitle">{project.subtitle}</p>}<p>{project.shortDescription}</p>
    {!!project.technologies.length && <ul className="qp-tags">{project.technologies.map(t=><li key={t}>{t}</li>)}</ul>}
    {project.chapters?.length ? <a className="chronicle-entry" href={storyHash(project.id)}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
        event.preventDefault()
        onOpen(project.id, event.currentTarget)
      }}>Open case study <span aria-hidden="true">→</span></a> :
    <details><summary>Case study</summary><p>{project.detailedDescription || project.description}</p>
    <ProjectFeatures project={project} heading="h4"/>
    <div className="qp-links">{project.github && <a href={project.github}>GitHub ↗</a>}{project.liveDemo && <a href={project.liveDemo}>Live demo ↗</a>}</div></details>}</div>
  </PixelCard>
}
function ProjectSection({onOpen}) {
  const [all,setAll]=useState(!projects.some(p=>p.featured))
  return <Chapter room="projects"><div className="qp-section-head"><h3>Project exhibitions</h3>
    <div className="qp-switch" aria-label="Project filter" role="group"><button aria-pressed={!all} onClick={()=>setAll(false)}>Featured</button><button aria-pressed={all} onClick={()=>setAll(true)}>All projects</button></div></div>
    <div className="qp-cards">{projects.filter(p=>all||p.featured).map(p=><ProjectExhibitionCard key={p.id} project={p} onOpen={onOpen}/>)}</div></Chapter>
}
function JourneyTimeline({title,entries}) {
  return <div><h3>{title}</h3><ol className="qp-timeline">{entries.map(e=><li key={e.id}><h4>{e.title}</h4><p>{e.description}</p></li>)}</ol></div>
}
function Contact() {
  const [feedback,setFeedback]=useState('')
  async function copy() {
    try {await navigator.clipboard.writeText(profile.contact.email);setFeedback('Email copied.')}
    catch {setFeedback('Select the address above to copy it manually.')}
  }
  return <Chapter room="contact" className="qp-contact"><PixelPanel className="qp-dispatch"><RoomItem room="contact" kind="telegraph"/><div><h3>Get in touch</h3>
    {profile.contact.email && <><a className="qp-email" href={'mailto:'+profile.contact.email}>{profile.contact.email} ↗</a><button onClick={copy}>Copy email</button><span role="status">{feedback}</span></>}
    <div className="qp-links"><ProfileLinks/><ResumeLink/></div></div></PixelPanel></Chapter>
}
function Hero() {
  return <section id="portfolio" className="qp-hero" aria-label="Town entrance">
    <div className="qp-cover"><div className="qp-scene">
      <img className="qp-valley" src={valley} alt="Moonlit mountain valley overlooking Harsimar’s town"/>
      <img className="qp-adventurer" src={adventurer} alt="Harsimar in his navy Sikh dastar, seated above the valley"/>
    </div><div className="qp-cover-copy"><p className="qp-kicker">Prologue · The Developer Quest</p>
    <h1>{profile.name}</h1><p className="qp-role">{profile.headline || profile.role}</p><p className="qp-intro">{profile.introduction}</p>
    <div className="qp-actions"><PixelButton className="qp-primary" href="#portfolio/projects">View projects ↓</PixelButton><ResumeLink/><PixelButton href="#town">Explore my world ↗</PixelButton></div>
    <div className="qp-links qp-hero-links"><ProfileLinks/>{profile.contact.email && <a href={'mailto:'+profile.contact.email}>Email ↗</a>}</div>
    </div></div>
    <ResidentEncounter room="town" scenery={<RoomItem room="resume" kind="crystal"/>}/>
  </section>
}
function About() {
  return <section id="portfolio/about" className="qp-study" style={{'--accent':chapters.about.accent}}>
    <ChapterHeading room="about"/>
    <div className="qp-about">
      <div className="qp-study-gallery">
        <figure className="qp-developer-portrait">
          <div className="qp-portrait-frame">
            <img src={developerPortrait} width="1217" height="1293" loading="lazy" alt={profile.name + ' wearing a maroon Sikh dastar and sunglasses'}/>
          </div>
          <figcaption>{profile.name}</figcaption>
        </figure>
        <ResidentEncounter room="about" scenery={<RoomItem room="about" kind="lamp"/>}
          introduction={`That’s ${profile.name} in the portrait. Come sit by the journal and I’ll show you how his developer journey began.`}/>
      </div>
      <div className="qp-story"><h3>About me</h3>{profile.about.split('\n\n').map(p=><p key={p}>{p}</p>)}
      <h4>Technical interests</h4><ul className="qp-tags">{profile.interests.map(t=><li key={t}>{t}</li>)}</ul></div>
    </div>
    <div className="qp-records"><JourneyTimeline title="Education" entries={profile.educationRecords}/><JourneyTimeline title="Student leadership" entries={profile.experience}/></div>
  </section>
}
function AchievementFrame({record}) {
  const exhibit={id:'achievement:'+record.id,achievement:record}
  const station=roomLayouts.achievements.stations.find(s=>s.accepts(exhibit))
  return <PixelCard className="qp-award"><div className="qp-display"><RoomItem room="achievements" kind="book" frame={station?.preview}/></div>
    <div><h3>{record.title}</h3><p>{record.description}</p>{record.date && <small>{record.date}</small>}
    {record.image && <details><summary>View certificate</summary><img loading="lazy" src={record.image} alt={record.title+' credential'}/></details>}
    {record.credentialUrl && <a href={record.credentialUrl}>View credential ↗</a>}</div></PixelCard>
}
function ResumeChapter() {
  return <Chapter room="resume"><PixelPanel className="qp-dispatch qp-clockwork"><RoomItem room="resume" kind="crystal"/><div>
    <h3>{profile.name} · Résumé</h3><p>{profile.role}<br/>{profile.education}</p>
    <div className="qp-actions"><PixelButton className="qp-primary" href={resumeUrl} target="_blank" rel="noreferrer">View résumé ↗</PixelButton><ResumeLink/></div>
  </div></PixelPanel></Chapter>
}
function ClosingChapter() {
  return <footer><div className="qp-signoff"><Portrait person={chapters.town.person}/><div><a href="#title" className="qp-brand" aria-label="HARSIMAR.EXE main menu">HARSIMAR<span>.EXE</span></a>
    <p>Thanks for visiting my town.</p></div></div><div className="qp-links"><ProfileLinks/><a href="#portfolio">Back to top ↑</a><a href="#town">Explore my world ↗</a><ResumeLink/></div></footer>
}
export default function QuickPortfolio({section, projectId, onOpenStory, onCloseStory}) {
  const story = storyFor(projectId)
  const previousStory = useRef(null)
  const source = useRef(null)
  function openStory(id, link) {
    source.current = { link, top: root.current.scrollTop, rect: link.closest('article').getBoundingClientRect() }
    onOpenStory(id)
  }
  const root=useRef(null)
  const [active,setActive]=useState(section||'town')
  useEffect(()=>{
    const previous=document.title
    document.title=story ? story.title+' · Project Chronicle' : profile.name+' — Developer Portfolio'
    return ()=>{document.title=previous}
  },[story])
  useEffect(()=>{
    const scroller=root.current
    let frame=0
    function track() {
      frame=0
      const top=scroller.querySelector('header').getBoundingClientRect().bottom+48
      const sections=[...scroller.querySelectorAll('main > section')]
      const last=scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-2
      const visible=last?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=top).at(-1)
      setActive(visible?.id.split('/')[1] || 'town')
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(track)}
    scroller.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{cancelAnimationFrame(frame);scroller.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}
  },[])
  useEffect(()=>{
    const returning = previousStory.current && !story
    previousStory.current = story
    if (story) return
    if (returning && source.current) {
      // History traversal can scroll to the section anchor after popstate.
      const {top, link} = source.current
      const frame = requestAnimationFrame(() => {
        root.current.scrollTo({ top, behavior: 'instant' })
        link.focus({preventScroll: true})
      })
      return () => cancelAnimationFrame(frame)
    }
    const target=document.getElementById(section?'portfolio/'+section:'portfolio')
    target?.scrollIntoView?.({block:'start'})
  },[section,story])
  return <div ref={root} className="qp"><div className="qp-landscape" aria-hidden="true"/><a className="qp-skip" href="#portfolio/projects">Skip to projects</a>
    <PixelNavigation active={active}><ResumeLink short/><PixelButton href="#town">Explore world ↗</PixelButton></PixelNavigation>
    <main><Hero/><About/><TechnologyTower/><ProjectSection onOpen={openStory}/>
    <Chapter room="achievements"><div className="qp-awards">{achievements.map(record=><AchievementFrame key={record.id} record={record}/>)}</div></Chapter>
    <Contact/><ResumeChapter/></main><ClosingChapter/>
    {story && <ProjectChronicle key={story.id} project={story} origin={source.current?.rect} onClose={onCloseStory}/>}
  </div>
}
