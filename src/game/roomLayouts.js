import { furnishedRoom } from './furnishings.js'
import { labObstacles, labRect } from './labLayout.js'
// Room geometry uses native sprite pixels.
// Each station has a visual hit area and a separate point on the walkable floor.
export function station(id, title, rect, approach, accepts) {
  return { id, title, rect, approach, accepts }
}

const projectIds = (...ids) => entry => ids.includes(entry.project?.id)
const ids = (...values) => entry => values.includes(entry.id)
const featuredMachines = ['deployx','ai-interview-analyzer','patient-health-hub']
const optics = ['computer-vision-object-detection','squat-pose-analyser','photography-portfolio']

export const roomLayouts = {
  skills: {
    width:320, height:224, spawn:{x:42,y:74}, exit:{x:42,y:59},
    light:0x87ecef, floorTop:48, obstacles:labObstacles,
    lights:[[96,35],[171,119],[264,175]], foreground:[],
    stations:[
      station('tree','Holographic skill tree',labRect('tree'),[172,155], () => true),
      station('racks','Infrastructure racks',labRect('rack'),[98,75], e => /DevOps|Databases/.test(e.title) || e.id === 'lab:github'),
      station('bench','Programming workbench',labRect('desk'),[76,134], e => /Languages|Frontend|Backend/.test(e.title)),
      station('optics','Vision research chamber',labRect('optics'),[237,94], e => /AI|Vision/.test(e.title)),
      station('instruments','Systems console',labRect('scope'),[239,193], e => /Tools|Fundamentals/.test(e.title)),
    ],
  },
  projects: furnishedRoom('projects', 0xfac478, [
    ['rig','Deployment rig',projectIds(featuredMachines[0])],
    ['booth','Recording booth',projectIds(featuredMachines[1])],
    ['scanner','Prescription scanner',projectIds(featuredMachines[2])],
    ['camera','Optics bench',projectIds(...optics)],
    ['cart','AEGIS monitoring terminal',projectIds('aegis')],
    ['drafts','Prototype folios',e=>!['aegis',...featuredMachines,...optics].includes(e.project?.id)],
  ]),
  about: furnishedRoom('about', 0xf6c584, [
    ['shelf','Education bookshelf',e=>e.id.startsWith('education:')],
    ['desk','Developer workstation',ids('profile:interests','profile:learning')],
    ['frame','Portrait shelf',ids('profile:portrait')],
    ['journal','Personal journal',ids('profile:biography')],
    ['timeline','Journey board',e=>e.type==='timeline'||e.id.startsWith('experience:')],
  ]),
  achievements: furnishedRoom('achievements', 0xffda86, [
    ['prize','Competition case',ids('achievement:techwars')],
    ['puzzle','Problem-solving case',ids('achievement:leetcode')],
    ['prototype','Hackathon case',ids('achievement:hackathons')],
    ['press','Design and outreach',ids('achievement:iic')],
    ['book','Student involvement',e=>!['techwars','leetcode','hackathons','iic'].includes(e.achievement?.id)],
  ]),
  contact: furnishedRoom('contact', 0xf2d599, [
    ['mail','Letter slot',ids('contact:email')],
    ['directory','Dispatch directory',ids('profile:contact')],
    ['phone','Wall telephone',ids('contact:phone')],
    ['telegraph','Communications desk',e=>e.id.startsWith('contact:')&&!['contact:phone','contact:email'].includes(e.id)],
  ]),
  resume: furnishedRoom('resume', 0x89edec, [
    ['scroll','The résumé scroll',()=>true],
  ]),
}
