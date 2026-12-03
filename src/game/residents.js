// Positions and waypoints are foot coordinates in native world pixels.
const guide = {
  id:'guide', name:'Gurpreet Singh', role:'Town Guide', location:'town', spawn:[303,344],
  facing:'down', speed:16, radius:25, footprint:[10,6], dialogue:'guide',
  art:{wrap:['#502137','#82334a','#aa495e','#dd8290'], coat:['#34445a','#486e78','#7ba2a2'],
    skin:['#985e4a','#c78962','#e4aa7f'], garment:'kurta', accessory:'satchel'},
}
const silver={d:'#778084',g:'#b9b9ab'}
const mustard=['#634325','#9a6529','#c38a37','#e7ba67']
const cream=['#8d8176','#b6ab94','#d7cfb5','#f0e6ca']
const forest=['#193f42','#285950','#427969','#72a28c']
const henna=['#84503e','#b77652','#d89b6f']
const umber=['#683f35','#9a624b','#be8666']
const honey=['#9b6250','#ca8a69','#e9b48a']
const field=(id,name,role,location,spawn,art,options={})=>({
  id,name,role,location,spawn,art,dialogue:location,facing:'down',look:'left',
  speed:17,radius:25,footprint:[10,6],...options,
})
export const residents = [
  {...guide,look:'right'},
  field('engineer','Ira Menon','Software Engineer','skills',[97,115],
    {hair:'crop',garment:'shirt',accessory:'glasses',skin:umber,coat:['#374762','#637f9b','#96b3bf']}),
  field('inventor','Aman Singh','Workshop Inventor','projects',[210,149],
    {wrap:mustard,garment:'apron',accessory:'wrench',skin:henna,coat:['#564344','#9a694c','#c89768']}),
  field('storyteller','Harjit Singh','Town Archivist','about',[88,143],
    {wrap:cream,beard:silver,garment:'kurta',accessory:'book',skin:honey,coat:['#514455','#826371','#ba9590']}),
  field('curator','Leela Rao','Gallery Curator','achievements',[199,111],
    {hair:'bun',garment:'kurta',accessory:'scarf',skin:umber,coat:['#354a57','#507e79','#86aaa0']}),
  field('postmaster','Dev Joshi','Postmaster','contact',[87,109],
    {hair:'part',garment:'waistcoat',accessory:'letter',skin:henna,coat:['#38485a','#566980','#8f9eac']}),
  field('timekeeper','Mehar Singh','Clockkeeper','resume',[204,121],
    {wrap:forest,beard:silver,garment:'waistcoat',accessory:'watch',skin:henna,coat:['#494451','#6c6868','#9f9782']}),
  field('gardener','Tara Desai','Gardener','town',[138,222],
    {hair:'braid',garment:'kurta',accessory:'scarf',skin:henna,coat:['#653d4b','#a75b65','#d78d8c']},
    {dialogue:'garden',route:[[158,230],[183,236],[158,230],[138,222]],shelter:[138,222]}),
  field('student','Kabir Singh','Engineering Student','town',[539,245],
    {wrap:['#504063','#685380','#8a71a1','#b09ec1'],garment:'shirt',accessory:'book',skin:honey,coat:['#4e4942','#8e7950','#baa478']},
    {dialogue:'river',route:[[554,246],[571,251],[554,246],[539,245]],shelter:[539,245]}),
  field('cat','Chutki','Town Cat','town',[271,323],{cat:true},
    {dialogue:'cat',radius:22,footprint:null,speed:22,route:[[289,332],[302,326],[289,332],[271,323]],shelter:[271,323]}),
]
