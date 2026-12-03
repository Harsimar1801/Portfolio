const ink='#222b3d', brass='#c49b61', gilt='#f1d29a'

function gable({polygon:p,rect:r},x,y,w,h,c) {
  const ridge=x+w*.58
  p([[x-2,y+h+2],[ridge,y-2],[x+w+3,y+h+2]],ink)
  p([[x,y+h],[ridge,y],[x+w,y+h]],c.dark)
  p([[x,y+h],[ridge,y],[ridge-5,y+h]],c.roof)
  for(let row=6;row<h;row+=5){
    const left=ridge-(ridge-x)*row/h,right=ridge+(x+w-ridge)*row/h
    r(left,y+row,right-left,1,c.dark)
    for(let sx=left+2+(row%3)*2;sx<right-4;sx+=11){
      r(sx,y+row-3,1,3,c.dark)
      if(sx<ridge-3)r(sx+1,y+row-2,Math.min(6,ridge-sx-1),1,c.light)
      else r(sx+1,y+row-2,Math.min(5,right-sx-3),1,c.roof)
    }
  }
  r(x,y+h,w,2,c.light)
}

export function roof(painter,b,c) {
  const {rect:r,polygon:p,oval:o}=painter
  const w=b.w+16, mid=w/2+4
  if(b.kind==='house'){
    gable(painter,4,4,w,49,c)
    r(25,6,10,28,'#745554');r(23,4,14,4,'#bd977b')
    gable(painter,10,30,46,29,c)
    r(28,49,10,9,ink);r(30,50,6,6,'#eac88a');r(33,50,1,6,c.dark)
    for(const x of [18,54,100])r(x,62,3,42,'#78574e')
  } else if(b.kind==='lab'){
    r(4,31,w,24,ink);r(6,32,w-4,18,'#51677a')
    for(let x=9;x<w;x+=10){r(x,36,6,9,'#2e4258');r(x,37,6,1,'#799991')}
    o(16,3,83,62,ink);o(19,6,77,54,'#3e5970');o(24,7,65,42,'#648d9c')
    for(let y=9;y<42;y+=7){const d=Math.sqrt(1-((y-31)/26)**2);r(57-34*d,y,67*d,2,'#9abbb8')}
    for(let y=7;y<45;y++){r(57-(y-7)*.32,y,2,1,'#cee0cb');r(58+(y-7)*.52,y,2,1,'#39566a')}
    r(15,45,84,9,ink);r(16,46,82,2,'#a8c3bc')
    r(102,6,3,29,ink);r(93,13,20,2,'#abbab9');r(97,7,13,2,'#83b8ba')
  } else if(b.kind==='hq'){
    r(4,40,w-6,18,ink);r(6,44,w-10,10,'#665269')
    for(let x=8;x<w-5;x+=9){r(x,48,6,4,'#423c4c');r(x,48,6,1,'#bb9984')}
    for(let i=0;i<3;i++){
      const x=4+i*39,y=15-i*3
      p([[x,y+22],[x+35,y],[x+35,48],[x,55]],ink)
      p([[x+3,y+23],[x+32,y+5],[x+32,44],[x+3,50]],c.roof)
      p([[x+4,y+26],[x+29,y+11],[x+29,y+21],[x+4,y+34]],'#9ab8b8')
      for(let j=0;j<3;j++)r(x+9+j*8,y+21-j*5,2,10,'#564a62')
    }
    for(const [x,y] of [[22,7],[39,2]]){r(x,y,8,27,'#855e55');r(x-2,y,12,4,'#c39374');r(x+2,y+5,2,15,'#b37f63')}
    o(81,62,22,22,brass);o(85,66,14,14,ink);r(90,63,4,20,brass);r(82,71,20,4,brass)
  } else if(b.kind==='hall'){
    r(6,29,w-3,28,c.dark);r(9,31,w-9,20,'#6e6574')
    for(let x=10;x<w;x+=10)r(x,32,2,17,brass)
    for(const x of [17,41,87,112]){r(x,54,7,59,'#c8b397');r(x+1,55,2,54,'#eddbaf');r(x-2,54,11,4,brass);r(x-2,109,11,4,brass)}
    p([[3,54],[mid,7],[w+5,54]],ink);p([[8,51],[mid,12],[w,51]],brass);p([[16,48],[mid,17],[w-8,48]],'#635568')
    o(mid-10,26,20,18,brass);o(mid-7,28,14,13,'#42495d')
    p([[mid,28],[mid+5,34],[mid,39],[mid-5,34]],gilt);r(6,52,w,4,gilt)
  } else {
    r(7,46,110,13,c.dark);r(9,48,104,6,c.roof)
    gable(painter,6,7,83,43,c)
    r(86,18,32,52,c.wall);r(110,19,8,51,c.shade)
    p([[81,22],[100,1],[124,22]],c.dark);p([[84,20],[100,4],[102,20]],c.light)
    r(91,29,21,14,ink);r(93,31,17,10,'#f1d8a2')
    p([[93,31],[101,37],[110,31]],'#95775b')
    for(let i=0;i<10;i++){const x=10+i*11;r(x,60,11,9,i%2?'#cc9786':'#dfc9a1');r(x,68,10,3,i%2?'#98696b':'#b59e86')}
  }
}

export function clockTower({rect:r,oval:o,polygon:p,text}) {
  o(5,86,70,20,'#625c6b');o(8,82,64,20,'#ccba99');o(15,80,51,14,'#91858b')
  p([[23,83],[27,43],[52,43],[58,84],[41,91]],ink)
  p([[26,82],[30,45],[40,47],[40,86]],'#aa8f92');p([[42,47],[50,44],[54,82],[42,86]],'#685d75')
  r(28,61,2,18,'#c8a79d');r(47,64,2,15,'#544b65')
  r(28,80,24,2,'#c1a191');r(41,83,13,1,'#544b65')
  r(32,57,6,21,'#4a445b');r(34,59,2,13,brass);o(32,71,6,7,gilt)
  o(15,24,50,32,ink);o(18,25,44,27,brass);o(23,28,34,19,'#526076')
  for(let y=1;y<35;y++){
    const radius=12*Math.sqrt(Math.max(0,1-((y-18)/17)**2))
    r(39-radius,y,2,1,brass);r(39+radius,y,2,1,gilt)
  }
  o(23,36,33,31,ink);o(25,37,29,27,brass);o(28,40,23,21,'#f1d6a4')
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6
    r(39+9*Math.sin(angle),50-8*Math.cos(angle),1,1,'#96724f')
  }
  r(39,41,1,3,ink);r(29,50,3,1,ink);r(47,50,3,1,ink);r(39,57,1,3,ink)
  r(21,87,37,2,'#7a6c78');r(24,89,30,1,'#dfc39e')
  r(15,96,51,12,ink);r(16,96,49,1,brass);r(17,100,2,2,brass);r(62,100,2,2,brass);text('RESUME',23,99,gilt)
}
