import { projects } from './projects.js'
import { CRYSTALS, BUILDINGS } from '../game/townMap.js'
import { createRoom } from '../game/interiors.js'
import { residents } from '../game/residents.js'

const objective=(label,keys,required=1)=>({label,keys,required})
const visit=id=>objective('Enter the building',['room:'+id])
const projectKeys=projects.map(p=>'project:'+p.id)
const featured=projects.filter(p=>p.featured).map(p=>'project:'+p.id)
const stations=createRoom('skills').exhibits.map(e=>'station:'+e.id)
export const levels=['New Adventurer','Curious Explorer','Code Explorer','Tech Adventurer','Developer Legend']
  .map((title,i)=>({title,number:i+1,min:[0,150,350,600,1000][i]}))
export const quests=[
  {id:'welcome',giver:'guide',title:'A New Beginning',xp:50,badge:'Explorer',hint:'West of the plaza compass',
    description:'Each building reveals part of Harsimar’s portfolio. Explore in any order or use Portfolio for direct access.',
    objectives:[objective('Meet the Town Guide',['talk:guide']),objective('Learn what the town represents',['intro'])],
    thanks:'You know your way around now. Pick any building that catches your eye.'},
  {id:'about',giver:'storyteller',title:'The Developer’s Origins',xp:100,badge:'Archivist',hint:'Northwest cottage',
    description:'Trace Harsimar’s path through education and student life.',
    objectives:[visit('about'),objective('Read the journey board, education shelf or journal, or ask Harjit about education',['origins'])],
    thanks:'You’ve found the first pages of his engineering journey.'},
  {id:'skills',giver:'engineer',title:'Master of Technology',xp:150,badge:'Technology',hint:'Northern lab',
    description:'Compare two areas of engineering at different workstations.',
    objectives:[visit('skills'),objective('Inspect distinct marked skill stations',stations,Math.min(2,stations.length))],
    thanks:'Two benches, two perspectives. The research island connects the whole skill inventory.'},
  {id:'projects',giver:'inventor',title:'The Inventor’s Legacy',xp:200,badge:'Project Discovery',hint:'Northeast workshop',
    description:'Look inside the builds and compare their purposes, stacks and development status.',
    objectives:[visit('projects'),objective('Read a featured project',featured,Math.min(1,featured.length)),objective('Open distinct project records',projectKeys,Math.min(2,projects.length))],
    thanks:'You’ve seen the work behind the prototypes. The folios hold more designs.'},
  {id:'achievements',giver:'curator',title:'Hall of Legends',xp:100,badge:'Gallery',hint:'Southwest gallery',
    description:'Discover a documented milestone in the gallery.',
    objectives:[visit('achievements'),objective('Read an achievement exhibit',['achievement'])],
    thanks:'You’ve looked beyond the display case and read its story.'},
  {id:'contact',giver:'postmaster',title:'Across the World',xp:100,badge:'Correspondent',hint:'Southeast post office',
    description:'Find the published ways to reach Harsimar. Reading the directory is enough.',
    objectives:[visit('contact'),objective('Inspect a contact station or talk to Dev',['contact','talk:postmaster'])],
    thanks:'You have the dispatch details whenever you need them.'},
  {id:'final',giver:'timekeeper',title:'The Final Chapter',xp:300,badge:'Developer Legend',hint:'Brass clock in the central plaza',
    requires:['welcome',...BUILDINGS.map(b=>b.id)],
    description:'Finish the introduction and five building quests, then return to the World Clock.',
    objectives:[objective('Read the six earlier chapters', ['chapters']),objective('Interact with the clock or its keeper after completing them',['return'])],
    thanks:'The clock has marked your journey through every chapter. Your field guide is complete.'},
]

export function progress(facts){
  const completed=[]
  const entries=quests.map(q=>{
    const ready=(q.requires??[]).every(id=>completed.includes(id))
    const steps=q.objectives.map(o=>{
      const count=Math.min(o.required,o.keys.filter(key=>key==='chapters'?ready:facts.includes(key)).length)
      return {...o,count,done:count===o.required}
    })
    const done=ready && steps.every(o=>o.done)
    if(done)completed.push(q.id)
    const active=ready && (facts.includes('accept:'+q.id)||steps.some(o=>o.count))
    return {...q,steps,ready,done,person:residents.find(p=>p.id===q.giver),
      status:done?'Completed':active?'Active':'Available'}
  })
  const xp=entries.reduce((sum,q)=>sum+(q.done?q.xp:0),0)
  const level=levels.filter(l=>xp>=l.min).at(-1)
  const collected=CRYSTALS.filter(c=>facts.includes('crystal:'+c.id)).map(c=>c.id)
  const badges=entries.filter(q=>q.done && q.badge).map(q=>q.badge)
  if(collected.length===CRYSTALS.length)badges.push('Crystal Keeper')
  return {entries,completed,xp,level,collected,badges,finished:completed.includes('final')}
}

export const journeyKey='harsimar-journey'
const allowed=new Set([
  ...quests.flatMap(q=>['accept:'+q.id,...q.objectives.flatMap(o=>o.keys)]),
  ...CRYSTALS.map(c=>'crystal:'+c.id),...BUILDINGS.map(b=>'seen:'+b.id),
])

// Store evidence once. Totals, levels and awards are derived so they cannot drift.
export function restoreJourney(raw){
  if(!raw || ![1,2].includes(raw.version))return []
  const facts=Array.isArray(raw.facts)?raw.facts.slice():[]
  if(raw.version===1 && Array.isArray(raw.collected))facts.push(...raw.collected.map(id=>'crystal:'+id))
  const valid=[...new Set(facts.filter(k=>allowed.has(k)&&k!=='chapters'))]
  return progress(valid).entries.at(-1).ready?valid:valid.filter(k=>k!=='return')
}
export function advance(old,keys){
  const next=old.slice()
  for(const key of keys){
    if(key==='clock'){
      if(progress(next).entries.at(-1).ready && !next.includes('return'))next.push('return')
    }else if(allowed.has(key)&&!next.includes(key))next.push(key)
  }
  return next.length===old.length?old:next
}
export function recordFacts(entry){
  const keys=[]
  if(entry.rect)keys.push('station:'+entry.id)
  if(entry.project)keys.push('project:'+entry.project.id)
  if(entry.achievement)keys.push('achievement')
  if(entry.section==='contact')keys.push('contact')
  if(entry.id.startsWith('education:') || ['profile:timeline','profile:biography','profile:portrait'].includes(entry.id))keys.push('origins')
  return keys
}
