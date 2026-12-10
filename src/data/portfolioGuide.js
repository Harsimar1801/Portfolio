import { profile } from './profile.js'
import { projects } from './projects.js'
import { skills } from './skills.js'
import { achievements } from './achievements.js'
import { resumeUrl } from './resume.js'

export const suggestedQuestions = ['Who is Harsimar?', 'What projects has he built?', 'What technologies does he know?', 'Tell me about Patient Health Hub.', 'Where can I find his GitHub?', 'How can I contact him?']

const portfolio = { profile, projects, skills, achievements }
const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
const contains = (question, name) => Boolean(name) && (' ' + question + ' ').includes(' ' + normalize(name) + ' ')
const reply = (text, section, links = []) => ({ text, section, links })
const firstSentence = (text) => text?.split(/(?<=[.!?])\s+(?=[A-Z])/)[0]
const preview = (items, limit = 4) => items.length > limit
  ? items.slice(0, limit).join(', ') + ' (+' + (items.length - limit) + ' more)'
  : items.join(', ')

const contactLabels = { email: 'Email', phone: 'Phone', github: 'GitHub', linkedin: 'LinkedIn', resume: 'Résumé' }

function projectAnswer(question, project) {
  const { title, status, technologies, plannedFeatures, implementedFeatures } = project
  const github = /\b(github|repo|repository|source code)\b/.test(question)
  const demo = /\b(demo|deployment link|live|url|link)\b/.test(question)
  if (github || demo) {
    const links = [
      github && { label: 'GitHub repository', url: project.github || project.githubUrl },
      demo && !github && { label: 'Live demo', url: project.liveDemo || project.demoUrl },
    ].filter((link) => link?.url)
    return reply(links.length ? title : title + ' has no ' + (github ? 'public repository' : 'live demo') + ' listed.', 'projects', links)
  }
  if (/\b(status|finished|complete|completed|in development)\b/.test(question)) {
    return reply(title + ' — ' + status + '.', 'projects')
  }
  if (/\b(tech|technologies|stack|tools|languages|built with)\b/.test(question)) {
    return reply(technologies.length ? technologies.join(', ') + '.' : 'No tech stack is listed for ' + title + '.', 'projects')
  }
  if (/\b(features|capabilities|planned|implemented|roadmap)\b/.test(question)) {
    const implemented = /\bimplemented\b/.test(question)
    const features = implemented ? implementedFeatures : plannedFeatures
    const label = implemented ? 'Implemented' : 'Planned'
    return reply(features?.length ? label + ' — ' + preview(features) + '.' : 'No ' + label.toLowerCase() + ' features are listed for ' + title + '.', 'projects')
  }

  const description = firstSentence(project.description || project.detailedDescription || project.shortDescription)
  return reply(title + ' (' + status + ').' + (description ? ' ' + description : ''), 'projects')
}

// Answers use published portfolio records and keep the chat focused on the question.
export function answerPortfolioQuestion(question, data = portfolio) {
  const q = normalize(question)
  const person = data.profile
  const project = data.projects.find((entry) =>
    contains(q, entry.title) || contains(q, entry.title.split(' — ')[0]) || contains(q, entry.id))
  if (project) return projectAnswer(q, project)

  if (/\b(github|contact|email|phone|linkedin|resume|reach)\b/.test(q)) {
    const requested = Object.keys(contactLabels).filter((key) => contains(q, key))
    const keys = requested.length ? requested : ['email', 'linkedin']
    const missing = []
    const links = keys.flatMap((key) => {
      const value = person.contact[key] || (key === 'resume' && data === portfolio ? resumeUrl : '')
      if (!value) {
        if (requested.length) missing.push(contactLabels[key])
        return []
      }
      const url = key === 'email' ? 'mailto:' + value : key === 'phone' ? 'tel:' + value : value
      return [{ label: key === 'email' || key === 'phone' ? value : contactLabels[key], url }]
    })
    if (missing.length) return reply('No ' + missing.join(' or ') + ' listed.', 'contact', links)
    return reply(links.length ? (requested.length ? '' : 'You can reach Harsimar here.') : 'No contact details are listed.', 'contact', links)
  }

  const achievement = data.achievements.find((entry) => contains(q, entry.title) || contains(q, entry.id))
  if (achievement) {
    const links = achievement.credentialUrl ? [{ label: 'View credential', url: achievement.credentialUrl }] : []
    return reply(firstSentence(achievement.description) || achievement.title, 'achievements', links)
  }
  if (/achievement|award|certificat|milestone|hall of fame/.test(q)) {
    return reply(data.achievements.length ? preview(data.achievements.map((entry) => entry.title)) + '.' : 'No achievements are listed.', 'achievements')
  }

  const category = data.skills.find((entry) => contains(q, entry.category))?.category
  const skill = data.skills.find((entry) => contains(q, entry.name))
  if (skill && !category) return reply(skill.name + ' is listed under ' + skill.category + '.', 'skills')
  if (category || /skill|technolog|language|stack|developer lab/.test(q)) {
    const entries = data.skills.filter((entry) => !category || entry.category === category)
    return reply(entries.length ? preview(entries.map((entry) => entry.name)) + '.' : 'No technical skills are listed.', 'skills')
  }

  if (/\b(experience|worked|work experience)\b/.test(q)) {
    const roles = (person.experience ?? []).map((entry) => entry.description.split('\n')[0] + ' at ' + entry.title)
    return reply(roles.length ? preview(roles, 2) + '.' : 'No experience is listed.', 'about')
  }
  if (/interest|learning/.test(q)) {
    return reply(person.interests?.length ? preview(person.interests) + '.' : 'No interests are listed.', 'about')
  }
  if (/education|study|student|school|college|university|vit/.test(q)) {
    return reply(person.role + ' at ' + person.education + '.', 'about')
  }
  if (/\bwho\b|introduction|about harsimar/.test(q)) {
    return reply(person.name + ' — ' + (person.headline || person.role) + '.', 'about')
  }
  if (/\bprojects\b|what has he built/.test(q) && !/^tell me about/.test(q)) {
    const featured = data.projects.filter((entry) => entry.featured)
    const entries = /\bfeatured\b/.test(q) ? featured : data.projects
    return reply(entries.length ? preview(entries.map((entry) => entry.title.split(' — ')[0])) + '.' : 'No matching projects are listed.', 'projects')
  }
  return reply('I don’t have that information in the portfolio.', /project|built|tell me about/.test(q) ? 'projects' : 'about')
}
