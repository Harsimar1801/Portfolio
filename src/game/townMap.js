// Authored town layout. All coordinates are world pixels; one ground tile is 16px.
export const WORLD = { width: 672, height: 512, tile: 16 }
export const PLAYER_START = { x: 336, y: 336 }
export const MOVEMENT_SPEED = 110 // world pixels / second
// Each lane is a hand-placed centerline and shoulder radius in world pixels.
export const LANES = [
  [14, [[112,143],[112,215],[143,232],[199,239],[240,226],[278,221],[305,236]]],
  [12, [[280,143],[280,182],[263,205],[278,221]]],
  [15, [[356,234],[395,210],[435,209],[469,194],[472,160]]],
  [12, [[384,274],[430,262],[483,267],[537,249],[590,256],[659,256]]],
  [13, [[160,441],[162,459],[216,453],[235,431],[236,383],[264,354],[299,344],[336,336]]],
  [12, [[336,336],[369,349],[378,375],[376,411],[389,443],[421,459],[456,455],[456,439]]],
  [8, [[112,215],[84,225],[68,243],[40,248]]],
  [8, [[537,249],[551,227],[554,202],[568,184],[586,173]]],
]
const segments = LANES.flatMap(([radius,points]) => points.slice(1).map(([x,y],i) => {
  const [ax,ay]=points[i], dx=x-ax, dy=y-ay
  return {ax,ay,dx,dy,len:dx*dx+dy*dy,radius}
}))
export function isRoadAt(x,y) {
  if (((x-336)/72)**2 + ((y-276)/71)**2 <= 1) return true
  return segments.some(({ax,ay,dx,dy,len,radius}) => {
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/len))
    return (x-ax-t*dx)**2+(y-ay-t*dy)**2 <= radius*radius
  })
}
export const INTERACTION_RANGE = 42
export const CRYSTAL_PICKUP_RANGE = 13

// A few optional, authored pickups. They do not unlock portfolio content.
export const CRYSTALS = [
  { id: 'west-path', name: 'West Path Crystal', x: 180, y: 260 },
  { id: 'plaza', name: 'Plaza Crystal', x: 370, y: 330 },
  { id: 'east-path', name: 'East Path Crystal', x: 522, y: 260 },
]

export const BUILDINGS = [
  { id: 'about', name: 'ABOUT ME', kind: 'house', x: 64, y: 64, w: 96, h: 80, accent: 0xc6a685 },
  { id: 'skills', name: 'DEVELOPER LAB', kind: 'lab', x: 224, y: 48, w: 112, h: 96, accent: 0x97c7bf },
  { id: 'projects', name: 'PROJECT CENTER', kind: 'hq', x: 416, y: 64, w: 112, h: 96, accent: 0xb1a4c8 },
  { id: 'achievements', name: 'HALL OF FAME', kind: 'hall', x: 104, y: 352, w: 112, h: 88, accent: 0xd2b37d },
  { id: 'contact', name: 'CONTACT CENTER', kind: 'comms', x: 400, y: 352, w: 112, h: 88, accent: 0x9bbfc4 },
].map((building) => ({
  ...building,
  door: { x: building.x + building.w / 2, y: building.y + building.h + 15 },
}))

export const TREES = [
  [29, 34], [185, 35], [377, 34], [563, 42], [651, 60],
  [26, 127], [192, 141], [368, 132], [558, 148],
  [35, 285], [91, 276], [558, 300], [654, 302],
  [31, 398], [263, 410], [337, 402], [549, 420], [645, 438],
  [71, 479], [190, 486], [311, 482], [559, 480],
].map(([x, y]) => ({ x, y }))

export const FENCES = [
  { x: 47, y: 180, w: 45, h: 7 }, { x: 132, y: 180, w: 65, h: 7 },
  { x: 217, y: 180, w: 41, h: 7 }, { x: 313, y: 180, w: 51, h: 7 },
  { x: 406, y: 193, w: 36, h: 7 }, { x: 498, y: 193, w: 53, h: 7 },
  { x: 34, y: 350, w: 7, h: 105 }, { x: 550, y: 353, w: 7, h: 92 },
]

export const RIVER = { x: 590, w: 48, bridgeTop: 232, bridgeBottom: 280 }
export const LANDMARK = { x: 300, y: 237, w: 72, h: 66 }
export const RESUME_POINT = { x: LANDMARK.x + LANDMARK.w / 2, y: LANDMARK.y + LANDMARK.h + 12 }

// Short horizontal slices share water edges between drawing and collision.
export const riverBands = Array.from({length: WORLD.height / 8}, (_,i) => {
  const y=i*8, bridge=y>=RIVER.bridgeTop && y<RIVER.bridgeBottom
  const bend=bridge ? 0 : Math.round(9*Math.sin((y-256)/46)+5*Math.sin((y-256)/25))
  return {x:RIVER.x+bend,y,w:RIVER.w+(bridge?0:Math.round(5*Math.sin(y/37))),h:8,bridge}
})
export const DOCK = {x:577,y:164,w:29,h:18}
export const FURNISHINGS = [
  {kind:'bench',x:241,y:285,w:27,h:7}, {kind:'bench',x:546,y:175,w:25,h:7},
  {kind:'rock',x:193,y:306,w:17,h:9}, {kind:'rock',x:526,y:318,w:23,h:10},
  {kind:'rock',x:69,y:244,w:13,h:7}, {kind:'rock',x:368,y:183,w:17,h:9},
]
export const SOLIDS = [
  ...BUILDINGS.map(({ x, y, w, h }) => ({ x, y, w, h })),
  ...TREES.map(({ x, y }) => ({ x: x - 10, y: y - 7, w: 20, h: 15 })),
  ...FENCES,
  ...FURNISHINGS,
  ...riverBands.filter(b => !b.bridge).map(b => {
    const left = b.y >= DOCK.y-4 && b.y+8 <= DOCK.y+DOCK.h+2 ? Math.max(b.x,DOCK.x+DOCK.w) : b.x
    return {x:left,y:b.y,w:b.w-(left-b.x),h:b.h}
  }),
  { x: LANDMARK.x + 15, y: LANDMARK.y + 18, w: 42, h: 42 },
]
