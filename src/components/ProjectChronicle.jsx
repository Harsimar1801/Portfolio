import { useLayoutEffect, useRef, useState } from 'react'
import { chapters, Portrait } from './JournalUI.jsx'
import '../styles/chronicle.css'

const number = value => String(value).padStart(2, '0')
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Media({media, nearby, inspect}) {
  const [failed, setFailed] = useState(false)
  return <figure>
    {failed ? <p role="status">Media unavailable. {media.alt}</p> : media.type === 'video' ?
      <video controls playsInline preload={nearby ? 'metadata' : 'none'} poster={media.poster}
        src={media.src} aria-label={media.alt} onError={() => setFailed(true)}>
        {media.captions && <track kind="captions" src={media.captions} default/>}
      </video> :
      <button className="story-zoom" onClick={() => inspect(media)} aria-label={'Enlarge ' + media.alt}>
        <img loading={nearby ? 'eager' : 'lazy'} decoding="async" src={media.src} alt={media.alt}
          onError={() => setFailed(true)}/>
        <span aria-hidden="true">⛶</span>
      </button>}
    {media.caption && <figcaption>{media.caption}</figcaption>}
  </figure>
}

function Inspection({media, dismiss}) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="story-inspect" ref={ref} aria-label="Image inspection"
    onCancel={event => {event.stopPropagation(); event.preventDefault(); dismiss()}}>
    <button onClick={dismiss}>Close image ×</button>
    <img src={media.src} alt={media.alt}/>
    <p>{media.caption}</p>
  </dialog>
}

function Chapter({chapter, project, index, nearby, inspect}) {
  const {layout, title, description, media = [], metrics} = chapter
  const intro = layout === 'intro'
  return <section className={'story-chapter story-' + layout} aria-labelledby={'story-heading-' + index}>
    <div className="story-copy">
      <div className="story-kicker">{intro ? project.status : 'Chapter ' + number(index+1)}</div>
      <h2 id={'story-heading-' + index}>{title}</h2>
      {description && <p>{description}</p>}
      {intro && <ul className="story-stack">{project.technologies.map(name => <li key={name}>{name}</li>)}</ul>}
      {!!metrics?.length && <dl>{metrics.map(metric => <div key={metric.label}>
        <dt>{metric.label}</dt><dd>{metric.value}</dd>
      </div>)}</dl>}
      {layout === 'conclusion' && <div className="story-links">
        {project.github && <a href={project.github} target="_blank" rel="noreferrer">View on GitHub ↗</a>}
        {project.liveDemo && <a href={project.liveDemo} target="_blank" rel="noreferrer">Live project ↗</a>}
      </div>}
    </div>
    {!!media.length && <div className="story-media">
      {media.map(asset => <Media key={asset.src} media={asset} nearby={nearby} inspect={inspect}/>)}
    </div>}
  </section>
}

export default function ProjectChronicle({project, origin, onClose}) {
  const dialog = useRef(null)
  const track = useRef(null)
  const meter = useRef(null)
  const active = useRef(0)
  const [index, setIndex] = useState(0)
  const [documentMode, setDocumentMode] = useState(false)
  const [comment, setComment] = useState(false)
  const [image, setImage] = useState(null)
  const story = project.chapters
  const inventor = chapters.projects.person

  useLayoutEffect(() => {
    const viewer = dialog.current
    viewer.showModal()
    if (origin && !reduced() && viewer.animate) {
      const inset = [origin.top, innerWidth - origin.right, innerHeight - origin.bottom, origin.left]
        .map(value => Math.max(0, value) + 'px').join(' ')
      viewer.animate([{clipPath: 'inset(' + inset + ')'}, {clipPath: 'inset(0px)'}],
        {duration: 360, easing: 'cubic-bezier(.18,.78,.25,1)'})
    }
    return () => viewer.close()
  }, [project, origin])

  // Measure actual chapter offsets. The last chapter can end before it reaches the leading edge.
  const offsets = useRef([])
  function goTo(next, instant = false) {
    const position = offsets.current[next]
    if (position === undefined) return
    track.current.scrollTo({
      left: documentMode ? 0 : position,
      top: documentMode ? position : 0,
      behavior: instant || reduced() ? 'instant' : 'smooth',
    })
  }

  useLayoutEffect(() => {
    const rail = track.current
    let extent = 0
    function sync() {
      const position = documentMode ? rail.scrollTop : rail.scrollLeft
      const fraction = Math.min(1, Math.max(0, position / (extent || 1)))
      meter.current.style.transform = 'scaleX(' + fraction + ')'
      const next = offsets.current.reduce((best, start, i, all) => {
        const closer = documentMode ? start <= position + rail.clientHeight * .25
          : Math.abs(start - position) < Math.abs(all[best] - position)
        return closer ? i : best
      }, 0)
      if (active.current !== next) {
        active.current = next
        setIndex(next)
      }
    }
    function measure(align = false) {
      const first = rail.firstElementChild
      const axis = documentMode ? 'offsetTop' : 'offsetLeft'
      extent = documentMode ? rail.scrollHeight - rail.clientHeight : rail.scrollWidth - rail.clientWidth
      offsets.current = [...rail.children].map(el => Math.min(extent, el[axis] - first[axis]))
      if (align) goTo(active.current, true)
      sync()
    }
    function wheel(event) {
      if (documentMode || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      const inner = event.target.closest('.story-chapter')
      if (inner && inner.scrollHeight > inner.clientHeight &&
        (event.deltaY < 0 ? inner.scrollTop > 0 : inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1)) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? rail.clientWidth : 1
      rail.scrollLeft += event.deltaY * unit
    }
    measure(true)
    let width = rail.clientWidth
    const observer = new ResizeObserver(() => {
      // Changing commentary height or loading an image shouldn't move the reader.
      measure(rail.clientWidth !== width)
      width = rail.clientWidth
    })
    observer.observe(rail)
    for (const chapter of rail.children) observer.observe(chapter)
    rail.addEventListener('scroll', sync, {passive:true})
    rail.addEventListener('wheel', wheel, {passive:false})
    return () => {
      observer.disconnect()
      rail.removeEventListener('scroll', sync)
      rail.removeEventListener('wheel', wheel)
    }
  }, [documentMode])

  function navigate(event) {
    if (image || event.target.closest('video') || event.altKey || event.ctrlKey || event.metaKey) return
    const keys = {ArrowRight: index+1, ArrowLeft:index-1, Home:0, End:story.length-1}
    if (!Object.hasOwn(keys,event.key)) return
    event.preventDefault()
    goTo(keys[event.key])
  }

  return <dialog ref={dialog} aria-label={project.title + ' project chronicle'}
    className={'chronicle' + (documentMode ? ' is-document' : '')}
    onCancel={event => {event.preventDefault(); onClose()}} onKeyDown={navigate}>
    <div className="story-top">
      <button onClick={() => setDocumentMode(value => !value)} aria-label={'Change view to ' + (documentMode ? 'Cinematic' : 'Document') + ' mode'}>
        <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d={documentMode ? 'M1 2H17V14H1ZM6 2V14M12 2V14' : 'M3 1H15V15H3ZM6 5H12M6 8H12M6 11H10'}/>
        </svg>
        <span>Change view</span><b>{documentMode ? 'Cinematic' : 'Document'}</b>
      </button>
      <output aria-live="polite"><span>Chapter </span>{number(index+1)} <i>/</i> {number(story.length)}</output>
      <button onClick={onClose} aria-label="Close case study">Close <b aria-hidden="true">×</b></button>
    </div>
    <div className="story-track" ref={track} tabIndex={0} role="region" aria-label={documentMode ? 'Document mode' : 'Cinematic mode. Scroll or use the arrow keys.'}>
      {story.map((chapter, i) => <Chapter key={i} chapter={chapter} project={project} index={i}
        nearby={Math.abs(i-index) <= 1} inspect={setImage}/>)}
    </div>
    <div className="story-bottom">
      <button className="story-guide" aria-expanded={comment} onClick={() => setComment(value => !value)}
        aria-label={'Commentary from ' + inventor.name}>
        <span className="qp-encounter-stage"><Portrait person={inventor} animate/></span>
        <span>{inventor.name}</span><b aria-hidden="true">{comment ? '−' : '+'}</b>
      </button>
      <div className="story-hint" aria-live="polite">{comment ? story[index].dialogue || chapters.projects.line :
        !documentMode && index === 0 ? 'Scroll to explore →' : project.title}</div>
      <div className="story-arrows">
        <button aria-label="Previous chapter" disabled={index === 0} onClick={() => goTo(index-1)}>←</button>
        <button aria-label="Next chapter" disabled={index === story.length-1} onClick={() => goTo(index+1)}>→</button>
      </div>
    </div>
    <div className="story-meter" aria-hidden="true"><div ref={meter}/></div>
    {image && <Inspection media={image} dismiss={() => setImage(null)}/>}
  </dialog>
}
