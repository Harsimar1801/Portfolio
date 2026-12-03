// Native sprite rectangles, atlas cells, and floor contact depth.
const art = {
  door:[0,40,51,0], rack:[1,43,52,10], window:[2,50,29,0], shelf:[3,41,53,9],
  desk:[4,43,34,12], chair:[5,14,21,5], tree:[6,54,43,15], optics:[7,52,36,12],
  scope:[8,45,34,12], plant:[9,17,23,6], cart:[10,28,24,8], lamp:[11,14,26,5],
}

function prop(kind,x,base) {
  const [cell,w,h,feet] = art[kind]
  return {kind,cell,x,y:base-h,w,h,base,footprint:feet ? [x+2,base-feet,w-4,feet] : null}
}

export const labProps = [
  prop('door',22,56),prop('rack',76,64),prop('window',149,40),prop('shelf',259,63),
  prop('optics',213,84),prop('plant',291,90),prop('desk',28,132),prop('chair',42,150),
  prop('tree',145,146),prop('scope',244,196),prop('cart',87,197),prop('lamp',281,161),
  prop('plant',14,190),
]
export const labObstacles = labProps.flatMap(p => p.footprint ? [p.footprint] : [])
export function labRect(kind) {
  const {x,y,w,h} = labProps.find(p => p.kind === kind)
  return [x,y,w,h]
}
