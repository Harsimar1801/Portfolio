const symbols = {
  'Programming Languages':'M4 2H6V4H4V6H2V4H4ZM9 2H7V4H9V6H11V4H9ZM4 6H6V8H4ZM7 6H9V8H7Z',
  'Frontend Development':'M1 2H11V10H1ZM3 4V8H9V4Z',
  'Backend Development':'M1 2H11V5H1ZM1 7H11V10H1ZM3 3V4H5V3ZM3 8V9H5V8Z',
  'Databases':'M3 1H9V2H11V10H9V11H3V10H1V2H3ZM3 4V5H9V4ZM3 7V8H9V7Z',
  'AI and Computer Vision':'M4 1H8V3H10V5H12V7H10V9H8V11H4V9H2V7H0V5H2V3H4ZM4 4V8H8V4Z',
}
export default function TechnologyIcon({category}) {
  return <svg aria-hidden="true" viewBox="0 0 12 12" width="18" height="18" shapeRendering="crispEdges"><path fill="currentColor" fillRule="evenodd" d={symbols[category] ?? 'M1 1H5V5H1ZM7 1H11V5H7ZM4 7H8V11H4ZM3 4H4V7H6V8H3ZM8 4H9V7H6V6H8Z'}/></svg>
}
