import { useEffect, useRef, useState } from 'react'
import { residents } from '../game/residents.js'
import { drawResident } from '../game/residentArt.js'
import { painter } from '../game/townArt.js'
import { conversation } from '../game/residentDialogue.js'
import { roomLayouts } from '../game/roomLayouts.js'
import { labProps } from '../game/labLayout.js'
import { navigation } from '../data/navigation.js'
import labSheet from '../assets/lab-items.png'

const sheets = import.meta.glob('../assets/room-items/*.png', { eager:true, import:'default' })
const rooms = import.meta.glob('../assets/interiors/*.webp', { eager:true, import:'default' })
const settings = {
  town: ['Home','Prologue','Town entrance',null,'#f6cf83'],
  about: ['About','Chapter I','The developer’s journey','shelf','#e6bd88'],
  skills: ['Skills','Chapter II',null,'tree','#8adcd9'],
  projects: ['Projects','Chapter III',null,'rig','#eab380'],
  achievements: ['Achievements','Chapter IV',null,'prize','#e9cb81'],
  contact: ['Contact','Chapter V',null,'mail','#d4b6cf'],
  resume: ['Résumé','Final chapter','Résumé Monument','clock','#9fdcd4'],
}
export const chapters = Object.fromEntries(Object.entries(settings).map(([id,[label,chapter,title,prop,accent]])=>{
  const person = residents.find(r=>id==='town' ? r.id==='guide' : r.location===id)
  return [id,{id,label,chapter,title:title ?? navigation.find(n=>n.id===id).label,prop,accent,person,
    line:conversation(person).start.text, href:id==='town'?'#portfolio':'#portfolio/'+id}]
}))

const portraits = new Map()
export function Portrait({person,animate=false}) {
  const [frames,setFrames] = useState(()=>portraits.get(person.id))
  useEffect(()=>{
    if (!portraits.has(person.id)) {
      const canvas=document.createElement('canvas')
      canvas.width=24
      canvas.height=34
      const ctx=canvas.getContext('2d')
      if (!ctx?.fillRect) return
      drawResident(painter(ctx),person,'down')
      const idle = canvas.toDataURL()
      ctx.clearRect(0,0,24,34)
      drawResident(painter(ctx),person,person.look ?? person.facing,'work')
      portraits.set(person.id,{idle,look:canvas.toDataURL()})
    }
    setFrames(portraits.get(person.id))
  },[person])
  return <span className="qp-portrait">{frames && <>
    <img loading="lazy" width="48" height="68" src={frames.idle} alt={person.name}/>
    {animate && <img className="qp-look" loading="lazy" width="96" height="136" src={frames.look} alt=""/>}
  </>}</span>
}

export function RoomItem({room,kind,frame}) {
  const lab=room==='skills'
  const cols=lab?4:3
  const prop=(lab?labProps:roomLayouts[room]?.props)?.find(p=>p.kind===kind)
  const crop=frame ?? (prop && [(prop.cell%cols)*64,Math.floor(prop.cell/cols)*64,prop.w,prop.h])
  if (!crop) return null
  return <svg className="qp-item" aria-hidden="true" viewBox={crop.join(' ')}><image width={64*cols} height="192" href={lab?labSheet:sheets['../assets/room-items/'+room+'.png']}/></svg>
}
export function PixelPanel({as:Tag='div',className='',...props}) {
  return <Tag className={'qp-panel '+className} {...props}/>
}
export function PixelCard(props) {return <PixelPanel as="article" {...props}/>}
export function PixelButton({className='',...props}) {
  return <a className={'qp-button '+className} {...props}/>
}
export function PixelTooltip({text,children}) {
  return <span className="qp-tip">{children}<span aria-hidden="true" className="qp-tip-text">{text}</span></span>
}
export function PixelDivider(){return <span aria-hidden="true" className="qp-divider"/>}
export function NPCIntroduction({room}) {
  const {person,line,accent}=chapters[room]
  return <PixelPanel className="qp-dialogue" style={{'--accent':accent}}>
    <Portrait person={person}/><div className="qp-lines"><div className="qp-speaker"><strong>{person.name}</strong><span>{person.role}</span></div>
    <p>{line} <span aria-hidden="true" className="qp-caret">▸</span></p></div>
    {room!=='town' && <img className="qp-room-window" loading="lazy" src={rooms['../assets/interiors/'+room+'.webp']} alt=""/>}
  </PixelPanel>
}

export function ResidentEncounter({room,scenery,introduction}) {
  const {person,line,accent}=chapters[room]
  return <aside className={'qp-encounter qp-encounter-'+room} style={{'--accent':accent}} aria-label={person.role}>
    <div className="qp-encounter-stage">
      {scenery}
      <Portrait person={person} animate/>
    </div>
    <div className="qp-bubble">
      <div className="qp-speaker"><strong>{person.name}</strong><span>{person.role}</span></div>
      <p>{introduction ?? line}</p>
    </div>
  </aside>
}

export function ChapterHeading({room}) {
  const {chapter,label,title,prop}=chapters[room]
  return <header className="qp-chapter-head"><div className="qp-emblem"><RoomItem room={room} kind={prop}/></div>
    <div><p className="qp-kicker">{chapter} · {label}</p><h2>{title}</h2></div><PixelDivider/></header>
}
export function PixelNavigation({active,children}) {
  const nav=useRef(null)
  useEffect(()=>{
    const bar=nav.current
    const tab=bar.querySelector('[aria-current]')
    if (!tab || bar.scrollWidth<=bar.clientWidth) return
    const {left,right}=tab.getBoundingClientRect()
    const bounds=bar.getBoundingClientRect()
    if (left<bounds.left) bar.scrollLeft+=left-bounds.left
    else if (right>bounds.right) bar.scrollLeft+=right-bounds.right
  },[active])
  return <header className="qp-header"><div className="qp-bar"><PixelTooltip text="Return to main menu"><a href="#title" className="qp-brand" aria-label="HARSIMAR.EXE main menu">HARSIMAR<span>.EXE</span></a></PixelTooltip>
    <nav ref={nav} aria-label="Portfolio sections">{Object.values(chapters).map(c=><a key={c.id} href={c.href} aria-current={active===c.id?'location':undefined}>{c.label}</a>)}</nav>
    <div className="qp-header-actions">{children}</div></div></header>
}

export function Chapter({room,children,className=''}) {
  return <section className={'qp-chapter '+className} id={'portfolio/'+room} style={{'--accent':chapters[room].accent}}>
    <ChapterHeading room={room}/><NPCIntroduction room={room}/>{children}
  </section>
}
