const aliases = { html5:'html', css3:'css', 'yolov3 object detection':'yolov3', 'machine learning fundamentals':'machine learning' }
const technologyKey = name => aliases[name.toLowerCase()] ?? name.toLowerCase().replace(/\.js$/, '').trim()

export function associatedProjects(skill, projects) {
  return projects.filter(project => project.technologies.some(tech => technologyKey(tech) === technologyKey(skill.name)))
}
