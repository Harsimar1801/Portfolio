import { useEffect, useMemo, useRef, useState } from 'react'
import { conversation } from '../game/residentDialogue.js'
import { drawResident } from '../game/residentArt.js'
import { painter } from '../game/townArt.js'
import { getGraphics } from '../game/graphicsSettings.js'
import './resident-dialogue.css'

export default function ResidentDialogue({person,onClose,onAction,quest,record}) {
  const tree=useMemo(()=>conversation(person),[person])
  const [node,setNode]=useState('start'), [count,setCount]=useState(0)
  const dialog=useRef(null), portrait=useRef(null), options=useRef(null)
  const page=tree[node]
  let text=page?.text
  let choices=page?.choices
  if(quest && node==='start'){
    const offer={label:quest.title+' · '+(quest.done?'Complete':quest.ready?quest.xp+' XP':'Prerequisites'),node:'quest'}
    choices=[...choices.slice(0,-1),offer,choices.at(-1)]
  }
  if(quest && node==='quest'){
    const pending=quest.steps.filter(o=>!o.done).map(o=>o.label).join(' · ')
    text=quest.done?quest.thanks:quest.description+' '+quest.hint+'. '+pending
    choices=[{label:'Back to questions',node:'start'},{label:'Goodbye',end:true}]
    if(quest.ready&&!quest.done)choices.unshift({label:'Track this quest',track:quest.id})
    if(quest.id==='welcome'&&!quest.done)choices.unshift({label:'Discover the town',node:'world'},{label:'Skip tutorial',end:true,skip:true})
  }
  const still=getGraphics().reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const done=still || count>=text.length
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    options.current.firstElementChild?.focus()
    const ctx=portrait.current.getContext('2d')
    ctx.clearRect(0,0,24,24)
    ctx.save()
    if(person.art.cat)ctx.translate(0,-12)
    drawResident(painter(ctx),person,'down')
    ctx.restore()
    return ()=>el.close()
  },[person])
  useEffect(()=>{
    if(done)return
    const timer=setInterval(()=>setCount(n=>Math.min(text.length,n+3)),24)
    return ()=>clearInterval(timer)
  },[done,text])
  function select(choice) {
    if(person.id==='storyteller' && ['study','journey'].includes(choice.node))record('origins')
    if(choice.node==='quest')record('accept:'+quest.id)
    if(person.id==='guide' && ['world','startHere'].includes(choice.node))record('intro')
    if(choice.node){setCount(0);setNode(choice.node);requestAnimationFrame(()=>options.current?.firstElementChild?.focus());return}
    if(choice.skip)record('intro')
    if(choice.end)onClose()
    else onAction(choice)
  }
  function keys(e) {
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const buttons=[...options.current.children], i=buttons.indexOf(document.activeElement)
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Enter',' ','e','E','Escape'].includes(e.key))return
    e.preventDefault();e.stopPropagation();e.nativeEvent.stopImmediatePropagation()
    if(e.repeat)return
    if(e.key==='Escape'){onClose();return}
    if(e.key.startsWith('Arrow')) {
      const d=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
      buttons[(i+d+buttons.length)%buttons.length].focus()
    } else if(e.key==='Enter' && document.activeElement?.dataset.close)onClose()
    else if(!done && e.key!=='Enter')setCount(text.length)
    else if(i>=0 && choices[i].href)buttons[i].click()
    else if(i>=0)select(choices[i])
    else buttons[0]?.focus()
  }
  return <dialog className="resident-dialogue" ref={dialog} aria-labelledby="resident-name" onKeyDown={keys} onCancel={e=>{e.preventDefault();onClose()}}>
    <header><canvas width="24" height="24" ref={portrait} aria-hidden="true"/><div><small>{person.role}</small><h2 id="resident-name">{person.name}</h2></div><button type="button" data-close="true" aria-label="End conversation" onClick={onClose}>×</button></header>
    <p className="resident-line" aria-hidden="true" data-line={text} onClick={()=>setCount(text.length)}><span>{done?text:text.slice(0,count)} <b>▸</b></span></p>
    <p className="visually-hidden" aria-live="polite">{text}</p>
    <div className="resident-choices" ref={options}>{choices.map((c,i)=>c.href?<a key={c.label} href={c.href} download={c.download?'Harsimar-Singh-Resume.pdf':undefined} target={c.download?undefined:'_blank'} rel="noopener noreferrer">{c.label} {c.download?'↓':'↗'}</a>:<button type="button" key={c.label} autoFocus={i===0} onClick={()=>select(c)}>{c.label}</button>)}</div>
    <footer>{done?'↑ ↓ Choose · Enter to select':'E / SPACE · Reveal line'} · Esc to leave</footer>
  </dialog>
}
