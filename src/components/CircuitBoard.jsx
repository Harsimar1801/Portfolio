// Each board uses the same 160 × 66 pixel grid. The component silhouettes sit above
// the routed copper layer so the stepped traces can travel underneath the hardware.
const outline = '#070f20'
const metal = '#66819a'
const brass = '#e5b775'
// Four pixels across for each step up the sides of the board.
const edge = (dx, dy) => ('h' + dx + 'v' + dy).repeat(16)
const top = 'M10 28' + edge(4,-1) + 'h12' + edge(4,1) + 'v6' + edge(-4,1) + 'h-12' + edge(-4,-1) + 'Z'
const lip = 'M10 42' + edge(4,1) + 'h12' + edge(4,-1)
const traces = {
  frontend: 'M18 31l26-7 20 5m-36 5 16-4 24 6 12-3 17 4 28-7 11 3M45 38l10-3m53-11 13 4 9-2M59 42l18-5 16 4 14-4',
  backend: 'M19 32l18-5 12 3 21-6 18 5 23-6 29 8M31 35l13-3 25 7 19-5 20 5 20-5M52 40l19-5 13 4 12-3 12 3M71 45l15-4 10 2',
  ai: 'M17 31l22-5 21 6 15-4 25 7 24-6 17 4M30 35l19-5 20 5 10-3 23 6 16-4M46 39l20-5 14 4 13-4 19 5M62 43l18-5 16 5',
  data: 'M18 31l23-6 32 8 30-8 28 7 11-3M28 34l15-4 39 10 33-9 11 3M40 37l9-2 34 9 33-9M57 41l8-2',
  cloud: 'M17 31l20-5 11 3 19-5 39 10 11-3 16 4M27 34l13-3 27 7 10-3 16 4 21-5M40 37l14-4m1 8 16-4 13 4 11-3 11 3',
  core: 'M17 31l16-4 23 6 23-6 18 5 19-5 25 6M26 34l14-4 20 5 13-3 26 7 21-6 9 2M45 38l18-5m-6 8 16-4 20 5 12-3M72 45l14-4',
}

function Chip({x,y,size=1}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path fill={brass} d="M-12 -3h24v6h-24zM-6 -7H6V7H-6z"/>
    <path fill={outline} d="M-10 -4L0 -7 10 -4V3L0 6 -10 3Z"/>
    <path fill="#425878" d="M-9 -4L0 -6 9 -4V0L0 3 -9 0Z"/>
    <path fill="#14253e" d="M-7 -3L0 -5 7 -3 0 0Z"/>
    <path fill="var(--signal)" d="M-3 -3H3V-2H-3Z"/>
    <path fill={metal} d="M-8 1l7 2v1l-7-2z"/>
  </g>
}

function Monitor({x,y,flip=false}) {
  return <g transform={`translate(${x} ${y}) scale(${flip?-1:1} 1) skewY(14)`}>
    <path fill={outline} d="M-5 0H5V2H-5ZM-2-6H2V1H-2ZM-13-22H13V-5H-13Z"/>
    <path fill={metal} d="M-12-21H12V-6H-12Z"/>
    <path fill="#10273e" d="M-11-20H11V-8H-11Z"/>
    <path fill="var(--signal)" d="M-10-19H10V-17H-10ZM-9-15H-3V-10H-9Z"/>
    <path fill="#9f9bdd" d="M-1-15H8V-14H-1ZM-1-12H5V-11H-1Z"/>
    <path fill={brass} d="M7-7H9V-6H7Z"/>
  </g>
}

function Server({x,y,rows}) {
  return <g transform={`translate(${x} ${y})`}>
    <path fill={outline} d="M-10-16L0-19 10-16V0L0 3 -10 0Z"/>
    <path fill={metal} d="M-9-16L0-18 9-16 0-13Z"/>
    <path fill="#1d3553" d="M0-13L9-16V-1L0 2Z"/>
    {Array.from({length:rows},(_,i)=><g key={i} transform={`translate(-9 ${-14+i*4}) skewY(14)`}>
      <path fill="#435b7b" d="M0 0H8V3H0Z"/>
      <path fill="var(--signal)" d="M1 1H3V2H1Z"/>
      <path fill={brass} d="M6 1H7V2H6Z"/>
    </g>)}
  </g>
}

function Storage({x,y}) {
  return <g transform={`translate(${x} ${y})`}>
    {[0,-5,-10].map(i=><g key={i} transform={`translate(0 ${i})`}>
      <path fill={outline} d="M-10-5H-7V-7H7V-5H10V1H7V3H-7V1H-10Z"/>
      <path fill="#516386" d="M-9-4H9V0H6V2H-6V0H-9Z"/>
      <path fill="#1a324d" d="M0-4H9V0H6V2H0Z"/>
      <path fill="var(--signal)" d="M-6-1H-3V0H-6Z"/>
    </g>)}
    <path fill="#91b8ce" d="M-9-14H-6V-16H6V-14H9V-13H6V-12H-6V-13H-9Z"/>
  </g>
}

function Components({type}) {
  switch(type) {
    case 'frontend': return <>
      <Monitor x={65} y={31}/><Monitor x={95} y={31} flip/>
      <path fill={outline} d="M60 36l19-5 20 5-19 5z"/>
      <path stroke={metal} strokeWidth="2" d="M68 36l11-3 12 3-11 3z"/>
      <path stroke={brass} d="M76 36h8"/>
    </>
    case 'backend': return <>
      <Chip x={80} y={33} size={1.5}/>
      <Server x={49} y={32} rows={3}/><Server x={111} y={32} rows={3}/>
      <path stroke="var(--signal)" d="M50 32l30 8 30-8" fill="none"/>
    </>
    case 'ai': return <>
      <Chip x={80} y={35} size={1.5}/>
      <path stroke="var(--signal)" fill="none" d="M53 24L80 12 107 24 80 33ZM53 24L80 22 107 24M80 12V33M64 17L96 29M64 29L96 17"/>
      {[[53,24],[80,12],[107,24],[80,32],[64,17],[96,17],[64,29],[96,29],[80,22]].map(([x,y],i)=>
        <g key={x+'-'+y} transform={`translate(${x} ${y})`}>
          <path fill={outline} d="M-2-3H2V-2H3V2H2V3H-2V2H-3V-2H-2Z"/>
          <rect x="-2" y="-2" width="4" height="4" fill={i%2?'#bcb1fb':'var(--signal)'}/>
          <path fill="#f4faff" d="M-1-1H1V0H-1Z"/>
        </g>)}
    </>
    case 'data': return <>
      <Storage x={80} y={27}/><Storage x={56} y={33}/><Storage x={104} y={33}/>
      <Chip x={80} y={40} size={0.72}/>
    </>
    case 'cloud': return <>
      <Server x={54} y={33} rows={4}/><Server x={106} y={33} rows={4}/>
      <path fill="var(--signal)" stroke={outline} strokeWidth="2" d="M63 23V17H67V13H73V9H84V11H88V16H94V19H97V25H94V28H67V25H63Z"/>
      <path fill="#164059" d="M74 21L80 15 86 21H82V26H78V21Z"/>
      <path stroke={brass} fill="none" d="M54 33l26 7 26-7M80 40V30"/>
    </>
    case 'core': return <>
      <Chip x={80} y={32} size={1.9}/>
      {[-1,1].map(side=><g key={side} transform={`translate(${80+side*33} 30) skewY(${side*-14})`}>
        <rect x="-9" y="-8" width="18" height="10" fill={outline}/>
        <path stroke="#7191af" d="M-8 -7H8M-8 0H8"/>
        <path stroke={brass} strokeWidth="2" d="M-6-5V-2M-2-5V-2M2-5V-2M6-5V-2"/>
      </g>)}
    </>
  }
}

export default function CircuitBoard({type}) {
  return <svg className="tech-board" viewBox="0 0 160 66" aria-hidden="true" shapeRendering="crispEdges">
    <g strokeLinejoin="bevel">
      <path fill="#142944" stroke={outline} strokeWidth="2" d={lip+'V29H10Z'}/>
      <path fill="#304965" d="M10 34L74 50V57L10 41Z"/>
      <path fill="#0a192e" d="M74 51H86V58H74Z"/>
      <path fill="none" stroke="var(--rim)" d={lip}/>
      <path d={top} stroke={outline} strokeWidth="3" fill="#132942"/>
      <path d={top} stroke="var(--rim)" strokeWidth="1.5" fill="var(--surface)"/>
      <path fill="none" stroke="#071d34" strokeWidth="2" d="M14 31L79 15 145 31 80 48Z"/>
      <path fill="none" className="tech-copper" stroke="var(--signal)" d={traces[type]}/>
      <path fill="none" className="tech-pulse" stroke="#e2fffc" strokeDasharray="4 170" d={traces[type]}/>
      {[-1,1].map(side=><g key={side} transform={`translate(80 0) scale(${side} 1)`}>
        <g transform="translate(14 50) skewY(-14)">
          <path fill={outline} d="M0 0H39V6H0Z"/>
          <path stroke={brass} strokeWidth="2" d="M3 1V5M6 1V5M9 1V5M12 1V5M15 1V5"/>
          <path stroke="var(--signal)" strokeWidth="2" d="M21 3H28M30 3H34"/>
          <path fill={metal} d="M44 0H51V5H44Z"/>
          <path fill={outline} d="M45 1H50V4H45Z"/>
        </g>
        <path fill={brass} d="M61 30H65V33H61ZM13 43H16V45H13ZM44 34H47V36H44Z"/>
        <path fill="#0a1d32" d="M62 31H64V32H62ZM19 44H27V45H19ZM34 37H37V39H34Z"/>
        <path fill="#94aec1" d="M35 37h2v1h-2zM46 30h3v2h-3zM22 41h4v1h-4z"/>
        <path fill={outline} d="M42 26L51 24 57 26 47 29Z"/>
        <path stroke="var(--rim)" d="M46 26L51 25"/>
        <path stroke="var(--signal)" d="M28 40L49 35M33 41L55 35"/>
        <path className="tech-led" fill="#aaf7dc" d="M52 31H55V33H52Z"/>
      </g>)}
      <path fill="var(--signal)" d="M76 53H84V56H76Z"/>
      <Components type={type}/>
    </g>
  </svg>
}
