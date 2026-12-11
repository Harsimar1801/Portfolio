import { roomExhibits } from './interiors.js'
import { resumeExhibit, resumeUrl } from '../data/resume.js'
import { profile } from '../data/profile.js'

const go=(label,node)=>({label,node})
const section=(label,id)=>({label,section:id})
const inspect=(label,exhibit)=>({label,exhibit})
const bye={label:'Goodbye',end:true}
const back=go('Ask something else','start')
export function conversation(person) {
  const tree={}
  function page(id,text,choices=[]) { tree[id]={text,choices:[...choices,...(id==='start'?[]:[back]),bye]} }
  if(person.dialogue==='guide') {
    page('start','Sat Sri Akal! I’m Gurpreet. Welcome to Harsimar’s town. Where would you like to begin?',[
      go('What is this world?','world'),go('Where should I start?','startHere'),go('How do I explore?','controls'),go('Where is the résumé?','clock')])
    page('world','Each building holds a part of the developer portfolio. The cottage tells Harsimar’s story, the lab holds skills, and the workshop houses projects. Visit the gallery for achievements and the post office for contact details.')
    page('startHere','Follow the lane northeast to the inventor’s workshop, or open the projects here. For a conventional website, choose Quick Portfolio on the main menu.',[section('Show me the projects','projects')])
    page('controls','Move with WASD, the arrows or the D-pad. Approach a person or a diamond and press E, Space or Interact. You can also tap a building to enter.')
    page('clock','The brass clock stands in the central plaza, just north of the arrival compass. Use Interact at its base to view or download the résumé.',[inspect('Read the résumé',resumeExhibit())])
  }
  if(person.dialogue==='skills') {
    const groups=roomExhibits('skills').filter(entry=>entry.type==='skills')
    page('start','Pull up a chair. The research island connects the workstations. Which part of the stack shall we trace?',groups.map((g,i)=>go(g.title,'group'+i)))
    groups.forEach((g,i)=>page('group'+i,g.skills.map(s=>s.name).join(' · '),[inspect('Inspect this skill branch',g)]))
  }
  if(person.dialogue==='projects') {
    const exhibits=roomExhibits('projects').filter(e=>e.project)
    const picks=exhibits.filter(e=>e.project.featured || /vaani/i.test(e.project.title))
    page('start','Welcome to the workshop. Each bench holds a project record. Pick a build and we’ll look under the cover.',[
      ...picks.map(e=>go(e.project.title.split(' — ')[0],e.id)),section('Browse the project archive','projects')])
    for(const e of picks)page(e.id,[e.project.inventorIntro ?? (/vaani/i.test(e.project.title)?e.project.description:e.project.shortDescription),
      e.project.status,e.project.technologies.join(' · ')].filter(Boolean).join('\n'),[inspect('Open project notes',e)])
  }
  if(person.dialogue==='about') {
    const records=roomExhibits('about')
    page('start','Come sit by the journal. I look after the pages of Harsimar’s developer journey. Which page shall we turn to?',[
      go('Education','study'),go('Interests and goals','goals'),go('Milestones','journey')])
    page('study',profile.role+' · '+profile.education,records.filter(e=>e.id.startsWith('education:')).map(e=>inspect(e.title,e)))
    page('goals',profile.interests.join(' · '),records.filter(e=>['profile:learning','profile:biography'].includes(e.id)).map(e=>inspect(e.title,e)))
    page('journey',profile.introduction,records.filter(e=>e.type==='timeline').map(e=>inspect('Read the timeline',e)))
  }
  if(person.dialogue==='achievements') {
    const records=roomExhibits('achievements')
    page('start','Welcome to the gallery. I keep a label beside each exhibit so you can read the accomplishment in its original context.',records.map(e=>go(e.title,e.id)))
    for(const e of records)page(e.id,e.achievement?.description??e.text,[inspect('Inspect the exhibit',e)])
  }
  if(person.dialogue==='contact') {
    const dir=roomExhibits('contact').find(e=>e.id==='profile:contact')
    page('start','A message for Harsimar? These are the addresses in the dispatch directory.',[
      ...(dir?.links??[]).filter(l=>l.key!=='resume').map(l=>({label:l.label,href:l.url})),
      go('Where is the résumé?','resume')])
    page('resume','The clock in the central plaza holds the résumé. I can bring up a copy here, too.',[inspect('Read or download résumé',resumeExhibit())])
  }
  if(person.dialogue==='resume')page('start','I tend the gears of the World Clock. Its dial marks the town’s passing hours. The scroll here holds the current résumé.',[
    inspect('Read the résumé',resumeExhibit()),{label:'Download résumé PDF',href:resumeUrl,download:true}])
  if(person.dialogue==='garden')page('start','See the flowers by the bend? I leave the middle of the path clear so people can stop and look.')
  if(person.dialogue==='river')page('start','I take the long way past the river. From the bridge you can see the glow of the workshop windows.')
  if(person.art?.cat){
    const {greeting,action,response}=person.encounter??{
      greeting:'Chutki gives a slow blink. Her ears turn toward the path, then back to you.',
      action:'Blink back',response:'She curls her tail around her paws and lets out a quiet trill.',
    }
    page('start',greeting,[go(action,'reply'),go('Pspspsps!','call')])
    page('call',person.name+' perks up and pads closer. '+greeting,[go(action,'reply')])
    page('reply',response)
  }
  return tree
}
