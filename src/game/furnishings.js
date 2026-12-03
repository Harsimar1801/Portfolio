// Cells follow the 3 × 3 sprite sheets. Positions use the avatar's native world pixels.
// Each entry gives the object ID, left edge, baseline, width, height and solid foot depth.
const furnishings = {
  projects: [
    ["rig",22,77,55,40,13],
    ["booth",164,74,50,55,14],
    ["scanner",150,145,43,34,13],
    ["camera",52,163,24,39,8],
    ["drafts",237,184,49,33,12],
    ["cart",260,111,28,24,8],
    ["door",98,55,38,50,0],
    ["window",230,42,45,31,0],
    ["shelf",15,210,42,43,10],
  ],
  about: [
    ["shelf",18,75,39,55,10],
    ["desk",120,82,48,34,13],
    ["frame",233,79,39,35,10],
    ["journal",36,152,29,32,10],
    ["timeline",197,157,45,39,10],
    ["plant",293,86,18,23,6],
    ["door",72,55,37,51,0],
    ["window",180,39,44,31,0],
    ["lamp",19,134,14,28,6],
  ],
  achievements: [
    ["prize",75,93,43,34,12],
    ["puzzle",141,149,38,40,12],
    ["prototype",220,93,43,34,12],
    ["press",28,183,44,34,12],
    ["book",246,183,34,33,10],
    ["plant",287,78,18,24,6],
    ["door",15,56,40,51,0],
    ["window",139,42,42,34,0],
    ["bench",105,202,45,20,8],
  ],
  contact: [
    ["mail",31,106,26,38,9],
    ["directory",134,113,56,44,13],
    ["phone",249,80,27,35,8],
    ["telegraph",232,174,47,33,12],
    ["cart",22,192,39,30,10],
    ["bench",103,179,43,21,8],
    ["door",74,56,36,51,0],
    ["window",166,40,44,31,0],
    ["clock",288,39,16,23,0],
  ],
  resume: [
    ["scroll",143,143,37,32,12],
    ["clock",134,68,53,54,12],
    ["crystal",52,116,28,35,9],
    ["gears",224,90,40,39,10],
    ["scope",215,180,35,39,8],
    ["ivy",17,181,20,28,6],
    ["door",29,56,38,50,0],
    ["window",80,39,40,31,0],
    ["shelf",267,166,36,51,10],
  ],
}

export function furnishedRoom(section, light, stations) {
  const props = furnishings[section].map(([kind,x,base,w,h,feet],cell) => ({kind,x,y:base-h,base,w,h,cell,
    footprint: feet ? [x+2,base-feet,w-4,feet] : null,
  }))
  const door = props.find(p => p.kind === 'door')
  const exit = {x:door.x+Math.floor(door.w/2),y:door.base+2}
  const accents = { projects:[[47,53],[170,69]], about:[[26,117]], achievements:[[95,73]], contact:[[265,64]], resume:[[162,126],[67,98]] }
  const dials = {contact:[296,23,4],resume:[161,37,17]}
  return { width:320,height:224,exit,spawn:{x:exit.x,y:exit.y+17},floorTop:48,props,light,
    obstacles:props.flatMap(p=>p.footprint ? [p.footprint] : []),
    lights:accents[section],dial:dials[section],stations:stations.map(([id,title,accepts])=>{
      const p = props.find(item=>item.kind===id)
      return {id,title,accepts,rect:[p.x,p.y,p.w,p.h],preview:[p.cell%3*64,Math.floor(p.cell/3)*64,p.w,p.h],approach:[p.x+Math.floor(p.w/2),p.base+10]}
    }),
  }
}
