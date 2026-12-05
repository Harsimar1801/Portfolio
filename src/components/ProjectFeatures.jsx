export function MonitoringArtwork() {
  return <svg className="project-monitor-art" viewBox="0 0 128 56" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#b69a69" d="M33 8h10v3h10v20h-3v6h-4v4h-5v4h-8v-4h-5v-4h-4v-6h-3V11h12z"/>
    <path fill="#244657" d="M33 12h10v3h6v15h-3v5h-4v4h-5v2h-1v-2h-5v-4h-4v-5h-2V15h8z"/>
    <path fill="#88e0e5" d="M35 18h4v8h8v4h-8v6h-4v-6h-8v-4h8z"/>
    <path fill="none" stroke="#335064" d="M63 18h48M63 28h48M63 38h48"/>
    <path fill="none" stroke="#88e0e5" strokeWidth="2" d="M63 30h12l4-6 4 6h5l4-12 5 21 4-9h10"/>
    <path fill="#b69a69" d="M63 46h10v2H63zm14 0h4v2h-4z"/>
  </svg>
}

export default function ProjectFeatures({ project, heading: Heading = 'h3' }) {
  if (!project.implementedFeatures && !project.plannedFeatures && !project.architectureDiagram) return null
  return <div className="project-features">
    {project.implementedFeatures && <>
      <Heading>Implemented capabilities</Heading>
      {project.implementedFeatures.length
        ? <ul>{project.implementedFeatures.map(feature => <li key={feature}>{feature}</li>)}</ul>
        : <p>No implemented capabilities have been confirmed.</p>}
    </>}
    {!!project.plannedFeatures?.length && <>
      <Heading>Planned capabilities</Heading>
      <ul>{project.plannedFeatures.map(feature => <li key={feature}>{feature}</li>)}</ul>
    </>}
    {project.architectureDiagram && <figure>
      <img loading="lazy" src={project.architectureDiagram} alt={`${project.title} architecture diagram`}/>
      <figcaption>Project architecture</figcaption>
    </figure>}
  </div>
}
