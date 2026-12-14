import { useEffect, useRef, useState } from 'react'
import { towerLayers } from '../data/technologyTower.js'
import { chapters, ChapterHeading, ResidentEncounter } from './JournalUI.jsx'
import CircuitBoard from './CircuitBoard.jsx'
import TechnologyIcon from './TechnologyIcon.jsx'

const number = index => String(index + 1).padStart(2, '0')

// Small inventory glyphs for common tools. Other skills use their journal category emblem.
const glyphs = {
  JavaScript: 'M1 1H15V15H1ZM6 5V11H4V9H3V12H7V5ZM9 5V9H12V11H9V12H13V8H10V6H13V5Z',
  HTML5: 'M1 1H15V6H14V12H12V13H10V14H6V13H4V12H2V6H1ZM4 3V8H10V10H6V9H4V11H6V12H10V11H12V6H6V5H12V3Z',
  CSS3: 'M2 1H15V6H14V12H12V13H10V14H6V13H4V12H2ZM4 3V5H11V6H6V8H10V10H6V9H4V11H6V12H10V11H12V3Z',
  'React.js': 'M3 1H6V2H8V4H6V3H4V6H6V8H4V10H2V8H0V6H2V5H3ZM13 1H10V2H8V4H10V3H12V6H10V8H12V10H14V8H16V6H14V5H13ZM3 10H5V13H7V11H9V13H11V10H13V15H9V14H7V15H3ZM7 6H9V9H7Z',
  'Tailwind CSS': 'M1 7H3V5H5V4H8V5H10V6H13V5H15V4H16V7H14V8H10V7H8V6H5V7ZM0 12H2V10H4V9H7V10H9V11H12V10H14V9H15V12H13V13H9V12H7V11H4V12Z',
  'Responsive Design Fundamentals': 'M0 2H12V5H10V4H2V10H7V12H0ZM8 6H16V15H8ZM10 8V13H14V8Z',
  'Visual Studio Code': 'M11 1H15V15H11V13H9V11H7V10H5V12H3V13H1V10H3V8H4V7H3V6H1V3H3V4H5V6H7V5H9V3H11ZM11 6H10V7H8V9H10V10H11Z',
  Docker: 'M1 8H12V6H14V7H16V9H14V11H12V13H10V14H4V13H2V11H1ZM2 5H4V7H2ZM5 2H7V4H5ZM5 5H7V7H5ZM8 2H10V4H8ZM8 5H10V7H8Z',
  Git: 'M7 0H9V2H11V4H13V6H15V10H13V12H11V14H9V16H7V14H5V12H3V10H1V6H3V4H5V2H7ZM5 3V5H7V12H9V8H12V6H9V5H7V3Z',
  OpenCV: 'M5 1H11V3H13V6H10V4H6V7H3V3H5ZM1 8H5V10H3V12H6V9H8V13H6V15H2V13H0V9H1ZM11 8H14V9H16V13H14V15H10V13H9V10H11V12H13V10H11Z',
  MongoDB: 'M7 0H9V2H11V4H12V11H10V13H9V16H7V13H5V11H4V4H5V2H7ZM7 5V11H8V5Z',
}

function ItemIcon({skill}) {
  const path = glyphs[skill.name]
  if (!path) return <TechnologyIcon category={skill.category}/>
  return <svg aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">
    <path fill="currentColor" fillRule="evenodd" d={path}/>
  </svg>
}

function Platforms({selected, onSelect}) {
  function navigate(event, index) {
    const last = towerLayers.length - 1
    const keys = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0, End: last,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    event.currentTarget.parentElement.children[next].focus({ preventScroll: true })
    onSelect(next)
  }

  return <div className="tech-tower" role="group" aria-label="Technology tower. Choose a layer with the arrow keys or tap a board.">
    {towerLayers.map((layer, index) => (
      <button type="button" key={layer.id} className="tech-layer"
        aria-pressed={selected === index} aria-controls="technology-panel" aria-label={layer.name}
        onKeyDown={event => navigate(event, index)} onClick={() => onSelect(index)}>
        <span className="tech-platform"><CircuitBoard type={layer.id}/></span>
        <span className="tech-wire"/>
        <span className="tech-label"><span>{number(index)}</span>{layer.label || layer.name}</span>
      </button>
    ))}
  </div>
}

function ProjectLinks({examples}) {
  const demonstrated = examples.filter(example => !example.listedOnly)
  const visible = demonstrated.length ? demonstrated : examples
  return <div className="tech-examples">
    <h4>Related projects</h4>
    {visible.length ? <ul>{visible.map(({project, use}) =>
      <li key={project.id}>
        <a href={'#projects/' + encodeURIComponent(project.id)} target="_blank" rel="noreferrer"
          aria-label={project.title + ' (opens project archive in a new tab)'}>
          {project.title.split(' — ')[0]} <span aria-hidden="true">↗</span>
        </a>
        <small>{use}</small>
      </li>
    )}</ul> : <p>No project is linked to this skill yet.</p>}
  </div>
}

function Inventory({layer, active, selectedItem, onItem}) {
  const item = active ? selectedItem : null
  return <div className="tech-inventory" aria-hidden={!active}>
    <div className="tech-heading" aria-live={active ? 'polite' : 'off'} aria-atomic="true">
      <h3>{layer.name}</h3>
      {item
        ? <p className="tech-purpose"><strong>{item.name}</strong> {item.purpose}</p>
        : <p>{layer.description}</p>}
    </div>
    <div className="tech-tools" role="group" aria-label={layer.name + ' technologies'}>
      {layer.items.map(skill => (
        <button type="button" key={skill.id} aria-label={skill.name} aria-pressed={skill === item}
          onClick={() => onItem(item === skill ? null : skill)}>
          <ItemIcon skill={skill}/>{skill.label}
        </button>
      ))}
    </div>
    <div className="tech-reading" aria-live={active ? 'polite' : 'off'} aria-atomic="true">
      <ProjectLinks examples={item ? item.examples : layer.examples}/>
    </div>
  </div>
}

export default function TechnologyTower() {
  const section = useRef(null)
  const [selected, setSelected] = useState(0)
  const [item, setItem] = useState(null)
  const layer = towerLayers[selected]

  useEffect(() => {
    const element = section.current
    if (!window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute('data-paused', !entry.isIntersecting)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  function select(index) {
    setSelected(index)
    setItem(null)
  }

  return <section id="portfolio/skills" className="qp-chapter tech-lab" ref={section} style={{'--accent': chapters.skills.accent}}>
    <ChapterHeading room="skills"/>
    <div className="tech-layout">
      <Platforms selected={selected} onSelect={select}/>
      <div id="technology-panel" className="tech-panel">
        <div className="tech-inventories">
          {towerLayers.map((entry, index) =>
            <Inventory key={entry.id} layer={entry} active={index === selected} selectedItem={item} onItem={setItem}/>
          )}
        </div>
        <div className="tech-engineer" aria-live="polite">
          <ResidentEncounter room="skills" introduction={layer.dialogue}/>
        </div>
      </div>
    </div>
  </section>
}
