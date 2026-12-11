import { associatedProjects } from '../data/skillEvidence.js'
import { projects } from '../data/projects.js'
import { skills } from '../data/skills.js'
import { achievements } from '../data/achievements.js'
import { profile } from '../data/profile.js'
import { navigation } from '../data/navigation.js'
import { resumeExhibit, resumeFilename, resumeUrl } from '../data/resume.js'
import { roomLayouts } from './roomLayouts.js'

const portfolio = { projects, skills, achievements, profile }
const contactNames = { email: 'Email mailbox', phone: 'Telephone', linkedin: 'LinkedIn dispatch', github: 'GitHub terminal', resume: 'Résumé' }

export function roomExhibits(section, data = portfolio) {
  let entries = []
  if (section === 'projects') entries = data.projects.map(project => ({ id: 'project:' + project.id, title: project.title, type: 'project', project }))
  if (section === 'skills') {
    const categories = [...new Set(data.skills.map(skill => skill.category))]
    entries = categories.map(category => ({
      id: 'skills:' + category, title: category, type: 'skills',
      skills: data.skills.filter(skill => skill.category === category).map(skill => ({
        ...skill, projects: associatedProjects(skill, data.projects ?? []),
      })),
    }))
    if (data.profile?.contact.github) entries.push({ id: 'lab:github', title: 'GitHub activity', text: 'Explore the public contribution history on GitHub.', links: [{ label: 'View GitHub contributions', url: data.profile.contact.github }] })
  }
  if (section === 'achievements') entries = data.achievements.map(achievement => ({ id: 'achievement:' + achievement.id, title: achievement.title, type: 'achievement', achievement }))
  if (section === 'about') {
    const milestones = [...(data.profile.educationRecords ?? [])].reverse().concat(data.profile.experience ?? [])
    entries = [
      { id: 'profile:biography', title: 'Personal journal', text: data.profile.about },
      { id: 'profile:portrait', title: data.profile.name, text: [data.profile.introduction, data.profile.role, data.profile.education].join('\n\n') },
      { id: 'profile:timeline', type: 'timeline', title: 'Developer journey', milestones, text: milestones.map(m => [m.title,m.description].join('\n')).join('\n\n') },
      ...(data.profile.educationRecords ?? []).map(m => ({id:'education:' + m.id,title:m.title,text:m.description})),
      ...(data.profile.experience ?? []).map(m => ({id:'experience:' + m.id,title:m.title,text:m.description})),
      { id: 'profile:learning', title: 'Learning priorities', text: (data.profile.learningPriorities ?? []).join('\n') },
      { id: 'profile:interests', title: 'Technical interests', text: data.profile.interests.join('\n') },
    ].filter(e => e.text)
  }
  if (section === 'contact') {
    const links = Object.entries(data.profile.contact).filter(([key,value]) => key !== 'resume' && value).map(([key,value]) => ({
      key, label: contactNames[key] ?? key,
      url: key === 'email' ? 'mailto:' + value : key === 'phone' ? 'tel:' + value : value, value,
    }))
    const resumeLink = {key:'resume', label:'Download résumé PDF', url:resumeUrl, download:resumeFilename}
    entries = [{id:'profile:contact', title:'Dispatch directory', text: navigation.find(n=>n.id === section).dialogue, links:[...links,resumeLink]},
      ...links.map(link => ({id:'contact:' + link.key,title:link.label,text:link.value,links:[link]}))]
  }
  if (section === 'resume') entries = [resumeExhibit()]
  if (!entries.length) entries = [{id:section + ':information',title:'Collection information',text:'This collection has no published entries yet.'}]
  return entries.map(entry => ({ ...entry, section }))
}

export function createRoom(section, data) {
  const layout = roomLayouts[section]
  const entries = roomExhibits(section, data)
  const exhibits = layout.stations.flatMap(s => {
    const records = entries.filter(s.accepts)
    if (!records.length) return []
    const content = records.length === 1 ? records[0] : {
      id: section + ':station:' + s.id, section, title: s.title, type: 'collection', records,
    }
    return [{ ...content, stationTitle:s.title, rect:s.rect, preview:s.preview, x:s.approach[0], y:s.approach[1] }]
  })
  const {width=480,height=320,spawn={x:240,y:276},exit={x:240,y:303}} = layout
  return { section, title: navigation.find(n => n.id === section)?.label ?? 'Résumé Chamber',
    width,height,spawn,exit, layout, exhibits,
    solids: [[0,0,width,layout.floorTop],[0,0,8,height],[width-8,0,8,height],[0,height-10,width,10],...layout.obstacles].map(([x,y,w,h]) => ({x,y,w,h})),
  }
}

export function canStandInRoom(room, x, y) {
  return x >= 6 && x <= room.width-6 && y >= 4 && y <= room.height-4 &&
    !room.solids.some(s => x+6>s.x && x-6<s.x+s.w && y+4>s.y && y-4<s.y+s.h)
}

export function moveInRoom(room, player, dx, dy) {
  const x = canStandInRoom(room, player.x+dx, player.y) ? player.x+dx : player.x
  return { x, y:canStandInRoom(room,x,player.y+dy) ? player.y+dy : player.y }
}

export function nearbyExhibit(room, player) {
  let nearest, distance = 32
  for (const exhibit of room.exhibits) {
    const d = Math.hypot(exhibit.x-player.x,exhibit.y-player.y)
    if (d < distance) { nearest = exhibit; distance = d }
  }
  return nearest
}
