import * as T from 'three'
import {createElement,Mouse,Move3D,MapPin,Pause,Play,LayoutGrid,Trophy,VolumeX,Volume2,Maximize,Minimize,Box,Building2,TrainFront,BusFront,SquareParking,Camera,EyeOff,Minus,Plus,RotateCcw,X,ChevronLeft,ChevronRight,SlidersHorizontal, type IconNode} from 'lucide'
import { malls, type Mall } from './data'
import { initTierList } from './tierlist'
import {reseed,Model,setMaxAnisotropy} from './model'
import {loadAds} from './paint'
import {street} from './street'
import {architecture} from './architecture'
import {cutaway} from './transit'
import {surfaceAccess} from './surface'
import {asphalt,mirror,setRoadWetness,setRoadRain,lastMirrorCalls,lastMirrorTriangles,disposeWet} from './wet'
import {Ambience} from './audio'
import './style.css'
import {lightCity,MOOD_NAMES} from './finishes'
import {expose,setLensBloom,setLensBokeh,setLensMood,lastLensCalls,lastLensTriangles,disposeLens} from './lens'
import {MallEasterShowcase, type MallEggId, type MallEggMeta} from './easter'
import {MallStudioDirector, type MallPerfSnapshot} from './studio'

const get=<E extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<E>(s)!
const canvas=get<HTMLCanvasElement>('#world')
const renderer = new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy())
renderer.setClearColor(0,0)
renderer.localClippingEnabled=true
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.06
const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.08,210)
const lightsRig=lightCity(renderer,scene)
camera.layers.enable(1)
const ambience=new Ambience()
let index=0,view=0,paused=false,t=0,moodIndex=0,contextLost=false
const visitedMalls=new Set<number>([0])
let studio:MallStudioDirector|null=null
const easter=new MallEasterShowcase(scene,(egg:MallEggMeta,newlyFound:boolean)=>{
  if(newlyFound)ambience.playDiscovery()
  if(egg.id==='myvi')ambience.playMyviHonk()
  else if(egg.id==='oyen')ambience.playPurr()
  else if(egg.id==='ramly')ambience.playSizzle()
  else if(egg.id==='wau')ambience.playWau()
  else if(egg.id==='transit')ambience.chime()
  studio?.notifyDiscovery(egg,newlyFound)
})
let dprCap=Math.min(2,window.devicePixelRatio||1)
const isSoftware=/swiftshader|llvmpipe|software/i.test(String(renderer.getContext().getParameter(renderer.getContext().RENDERER)||''))
let town:Model,below:Model,ground:Model,hide:T.Group[]
const state={yaw:.435,pitch:.372,distance:76,height:3,center:0,depth:0,fov:24,zoom:1,shiftX:0,shiftY:0}
const goal={...state}
type Axis=keyof typeof goal
const axes=Object.keys(goal) as Axis[]
const velocity=Object.fromEntries(axes.map(k=>[k,0])) as Record<Axis,number>
let stiffness=11
const views=[...document.querySelectorAll<HTMLButtonElement>('[data-view]')]
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
function accessCamera({access,bottom}:Mall){
  // Frame the open face for underground scenes and look along the east
  // corridor from outside the block for stations beside the mall.
  switch(access.kind){
    case 'underground':return {center:3.8,height:-2.98,depth:9,yaw:.35,pitch:.062,distance:15.8,fov:31}
    case 'interchange':return {center:1.8,height:-5.68,depth:9,yaw:.23,pitch:.026,distance:21.4,fov:40}
    case 'road':return {center:-6.4,height:bottom*.23,depth:8.6,yaw:.16,pitch:.116,distance:19.1,fov:38}
    case 'at-grade':return {center:12.95,height:1.75,depth:2.94,yaw:.78,pitch:.276,distance:18.5,fov:37}
    case 'elevated':
      if(access.monorail)return {center:9,height:4.4,depth:4.97,yaw:.68,pitch:.25,distance:20.8,fov:42}
      return {center:12.62,height:4.36,depth:2.22,yaw:.79,pitch:.24,distance:17.4,fov:39}
    case 'hub':return {center:8.6,height:2.08,depth:5.9,yaw:.61,pitch:.114,distance:21.6,fov:43}
  }
}
function preset(mode:number,immediate=false){
  stiffness=10
  view=mode
  const mall=malls[index]
  ambience.focus(view,mall.access.kind==='elevated'||mall.access.kind==='at-grade'||mall.access.kind==='hub')
  get('#access').hidden=view!==2
  get('main').classList.toggle('detail',view!==0)
  views.forEach((e,i)=>e.setAttribute('aria-pressed',String(i===view)))
  const aspect=camera.aspect
  const {frame,bottom:baseY,id}=mall
  if(view===0){
    const {yaw,pitch,roof}=frame
    // Fit the projected silhouette, including the near lip of the cutaway.
    // Using camera-space depth here also accounts for perspective on tall spires.
    const distance=80,height=(roof[0][1]+baseY)*.5
    const points=[...roof]
    for(const x of [-17,17])for(const z of [-11.5,11.5]){
      for(const y of [baseY,0])points.push([x,y,z])
    }
    for(const x of [-16,11])for(const z of [-10.5,2])points.push([x,10,z])
    const projected=points.map(([x,y,z])=>{
      const front=x*Math.sin(yaw)+z*Math.cos(yaw)
      const k=distance/(distance-front*Math.cos(pitch)-(y-height)*Math.sin(pitch))
      return [k*(x*Math.cos(yaw)-z*Math.sin(yaw)),k*((y-height)*Math.cos(pitch)-front*Math.sin(pitch))]
    })
    const [left,bottom]=[0,1].map(k=>Math.min(...projected.map(p=>p[k])))
    const [right,top]=[0,1].map(k=>Math.max(...projected.map(p=>p[k])))
    const gutter=innerWidth>720?Math.min(.17,172/innerWidth):.058
    const bottomSpace=Math.min(.17,100/innerHeight)
    const topSpace=innerWidth>1280&&aspect>1.52?.077:Math.min(.16,94/innerHeight)
    const span=Math.max((top-bottom)/(1-bottomSpace-topSpace),(right-left)/((1-gutter)*aspect))
    Object.assign(goal,{yaw,pitch,distance,height,center:0,depth:0,fov:Math.atan(span/160)*360/Math.PI,
      shiftX:(left+right)/(span*aspect),shiftY:(top+bottom)/span-(bottomSpace-topSpace),zoom:1})
  }else{
    const [center,height,depth,yaw,distance]=frame.street
    const target=mode===1?{center,height,depth,yaw,distance,pitch:id==='utama'?.12:-.055,fov:46}:accessCamera(mall)
    const halfWidth=mode===2&&mall.access.kind==='road'?.5:.42
    const fov=Math.max(target.fov,Math.atan(halfWidth/aspect)*360/Math.PI)
    Object.assign(goal,target,{fov,shiftX:0,shiftY:0,zoom:1})
  }
  // Take the shorter route back after a free orbit.
  state.yaw-=Math.round((state.yaw-goal.yaw)/(Math.PI*2))*Math.PI*2
  for(const k of axes)velocity[k]=0
  if(immediate||reduceMotion.matches){
    Object.assign(state,goal)
    if(town&&!immediate)render()
  }
}
function resize(){
  const w=Math.max(1,innerWidth),height=Math.max(1,innerHeight)
  renderer.setPixelRatio(Math.min(dprCap,Math.max(0.85,window.devicePixelRatio||1)))
  renderer.setSize(w,height,false)
  camera.aspect=w/height
  preset(view,true)
}
function describe({access}:Mall){
  const road=access.kind==='road',brt=!road&&access.stop.line==='BRT'
  const icon=road?SquareParking:brt?BusFront:TrainFront
  views[2].replaceChildren(createElement(icon),access.label)
  views[2].title=access.description
  const route=get('#route')
  route.replaceChildren()
  function badge(label:string,color:string){
    const b=document.createElement('b')
    b.style.backgroundColor=color
    b.textContent=label
    route.append(b)
  }
  if(road){
    badge('P','#165599')
    route.append('Drop-off & shuttle bay')
  }else{
    badge(access.stop.code,access.stop.color)
    if(access.kind==='interchange')badge(access.transfer.code,access.transfer.color)
    if('monorail' in access&&access.monorail)badge(access.monorail,'#537423')
    route.append(access.stop.station)
  }
  get('#description').textContent=access.description
}
function build(i:number){
  if(town){
    scene.remove(town,ground,below)
    town.release();ground.release();below.release()
  }
  index=i
  visitedMalls.add(i)
  studio?.syncPassport()
  const mall=malls[index]
  get('h1').textContent=mall.name
  get('h1').classList.toggle('long',mall.name.length>13)
  get('.address p').textContent=mall.area
  describe(mall)
  get('#count').textContent=String(index+1).padStart(2,'0')+' / 10'
  get('#scenes').setAttribute('aria-label','Scenes '+(i+1)+' of 10')
  canvas.setAttribute('aria-label',mall.name+' interactive 3D cutaway')
  document.querySelectorAll('#cards button').forEach((b,k)=>b.classList.toggle('current',k===index))
  reseed(index)
  town=new Model();below=new Model();ground=new Model()
  asphalt(ground)
  architecture(town,mall)
  street(town,ground,mall)
  surfaceAccess(town,mall)
  cutaway(below,mall)
  scene.add(town.finish(),ground.finish(),below.finish())
  // Cache shadows of fixed architecture. People and vehicles have moving
  // contact decals so they leave no imprints when they move.
  for(const model of [town,below])for(const o of model.children){
    if(o instanceof Model)o.traverse(child=>child.castShadow=false)
  }
  renderer.shadowMap.needsUpdate=true
  hide=[ground,below]
  resize()
  t=0
}
let transition=0,requested=0
async function change(i:number){
  picker.close()
  const serial=++transition
  requested=i
  if(i===index)return
  if(reduceMotion.matches){build(i);render();return}
  const fade=canvas.animate([{opacity:1},{opacity:0}],{duration:210,fill:'forwards'})
  await fade.finished
  if(serial===transition){
    build(i);render()
    canvas.animate([{opacity:0},{opacity:1}],{duration:385,easing:'ease-out'})
    if(hasRail())ambience.chime()
  }
  fade.cancel()
}
const camRight=new T.Vector3()
function render(){
  if(contextLost)return
  const {distance,yaw,pitch,depth,height,center,fov,zoom}=state
  const d=distance*zoom
  camera.position.set(center+d*Math.sin(yaw)*Math.cos(pitch),height+d*Math.sin(pitch),depth+d*Math.cos(yaw)*Math.cos(pitch))
  camera.lookAt(center,height,depth)
  camera.fov=fov
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]=state.shiftX
  camera.projectionMatrix.elements[9]=state.shiftY
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camRight.setFromMatrixColumn(camera.matrixWorld,0)
  ambience.setCamera(camera.position.x,camera.position.y,camera.position.z,camRight.x,camRight.y,camRight.z)
  town.animate(t);below.animate(t)
  mirror(renderer,scene,camera,hide,t)
  expose(renderer,scene,camera,yaw,pitch)
}
const picker=get<HTMLDialogElement>('dialog')
function button(selector:string,icon:IconNode,name:string,click?:()=>void){
  const b=get(selector)
  b.replaceChildren(createElement(icon))
  b.title=name
  b.setAttribute('aria-label',name)
  if(click)b.onclick=click
}
function zoom(factor:number){stiffness=19;goal.zoom=T.MathUtils.clamp(goal.zoom*factor,view===0?.28:.34,2.1)}
button('#grid-icon',LayoutGrid,'')
button('#trophy-icon',Trophy,'')
button('#mouse',Move3D,'')
button('#roller',Mouse,'')
button('#pin',MapPin,'')
button('#back',ChevronLeft,'Previous scene',()=>change((requested+9)%10))
button('#forward',ChevronRight,'Next scene',()=>change((requested+1)%10))
button('#minus',Minus,'Zoom out',()=>zoom(1.18))
button('#plus',Plus,'Zoom in',()=>zoom(1/1.18))
button('#reset',RotateCcw,'Reset camera (R)',()=>preset(view))
let noticeTimer=0
function notify(message:string){
  const notice=get('#notice')
  notice.textContent=message
  clearTimeout(noticeTimer)
  noticeTimer=window.setTimeout(()=>notice.textContent='',2200)
}
const tierList=initTierList(notify)
function setHudHidden(hidden:boolean){
  get('main').classList.toggle('no-hud',hidden)
  if(hidden)canvas.focus()
}
function toggleHUD(){
  if(studio?.isPhotoMode()){studio.setPhotoMode(false);return}
  setHudHidden(!get('main').classList.contains('no-hud'))
}
button('#studio-btn',SlidersHorizontal,'Studio Director & Optics (F2)',()=>{ambience.playTick();studio?.toggle()})
button('#hud',EyeOff,'Hide controls (H) · Tap the scene to restore',toggleHUD)
function snapshot(){
  if(!town)return
  const name=malls[index].id+'-'+['block','street','access'][view]+'.png'
  render()
  canvas.toBlob(blob=>{
    if(!blob){notify('Snapshot unavailable');return}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download=name
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    notify('PNG snapshot saved')
  },'image/png')
}
button('#snapshot',Camera,'Photo Mode & Snapshot (P)',()=>studio?.setPhotoMode(!studio.isPhotoMode()))
canvas.onclick=(e)=>{
  if(dragged)return
  if(studio?.isPhotoMode())return
  if(get('main').classList.contains('no-hud')){setHudHidden(false);return}
  easter.tryPick(e.clientX,e.clientY,camera,view)
}
button('#prev',ChevronLeft,'Previous scene',()=>change((requested+9)%10))
button('#next',ChevronRight,'Next scene',()=>change((requested+1)%10))
button('#close',X,'Close scenes',()=>picker.close())
function setPause(){
  button('#pause',paused?Play:Pause,paused?'Play':'Pause',()=>{
    paused=!paused
    if(paused)ambience.motion(t,false)
    setPause()
  })
}
function setAudio(){
  button('#sound',ambience.active?Volume2:VolumeX,ambience.active?'Mute sound (M)':'Enable sound (M)',()=>{
    ambience.toggle(hasRail())
    setAudio()
    studio?.syncAudio(ambience.active)
  })
}
function setFull(){
  const full=!!document.fullscreenElement
  button('#full',full?Minimize:Maximize,full?'Exit fullscreen':'Fullscreen',async()=>{
    if(full)await document.exitFullscreen()
    else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()
    else{
      const isFull=document.body.classList.toggle('expanded')
      button('#full',isFull?Minimize:Maximize,isFull?'Exit fullscreen':'Fullscreen')
    }
  })
}
setPause();setAudio();setFull()
document.addEventListener('fullscreenchange',setFull)
get('#scenes').onclick=()=>{ambience.motion(t,false);picker.showModal()}
picker.onclick=e=>{if(e.target===picker)picker.close()}
function hasRail(){
  const {access}=malls[index]
  return access.kind!=='road'&&access.stop.line!=='BRT'
}
for(const m of malls){
  const card=document.createElement('button')
  card.innerHTML='<img src="/scenes/'+m.index+'.webp" alt=""><b style="background:'+m.color+'">'+(m.index+1)+'</b><span>'+m.name+'</span>'
  const mode=document.createElement('small')
  mode.textContent=m.access.label
  card.append(mode)
  card.onclick=()=>change(m.index)
  get('#cards').append(card)
}
views.forEach((b,i)=>{
  b.prepend(createElement([Box,Building2,TrainFront,BusFront,SquareParking,Camera,EyeOff][i]))
  b.onclick=()=>preset(i)
})
function applyMood(idx:number){
  moodIndex=idx
  lightsRig.setMood(idx)
  setLensMood(idx)
  ambience.setMood(idx)
  const rainVal=idx===1?1.15:0.35
  setRoadRain(rainVal)
  easter.setRainIntensity(idx===1?1.15:0.0)
  studio?.syncMood(idx)
  if(town)render()
}

studio=new MallStudioDirector({
  moods:MOOD_NAMES,
  getMood:()=>moodIndex,
  setMood:(m)=>{ambience.playTick();applyMood(m)},
  setExposure:(v)=>{renderer.toneMappingExposure=v;if(town)render()},
  setWetness:(v)=>{setRoadWetness(v);if(town)render()},
  setRain:(v)=>{setRoadRain(v);easter.setRainIntensity(v);if(town)render()},
  setBloom:(v)=>{setLensBloom(v);if(town)render()},
  setBokeh:(v)=>{setLensBokeh(v);if(town)render()},
  setVolume:(v)=>ambience.setVolume(v),
  getVolume:()=>ambience.getVolume(),
  isAudioEnabled:()=>ambience.active,
  enableAudio:()=>{if(!ambience.active){ambience.toggle(hasRail());setAudio();studio?.syncAudio(true)}},
  enterPhotoMode:()=>setHudHidden(true),
  exitPhotoMode:()=>setHudHidden(false),
  capturePhoto:snapshot,
  triggerEgg:(id:MallEggId)=>easter.trigger(id),
  getFoundEggs:()=>easter.getFound(),
  getVisitedCount:()=>visitedMalls.size,
})

window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
  if(e.key==='F2'||e.key==='\\'){e.preventDefault();ambience.playTick();studio?.toggle();return}
  if(e.key==='Escape'){
    if(studio?.isPhotoMode()){studio.setPhotoMode(false);return}
    if(studio?.isOpen()){studio.toggle(false);return}
    setHudHidden(false)
    return
  }
  // Never hijack keyboard controls when adjusting Studio sliders or tier-list inputs
  if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    change((requested+(e.code==='ArrowLeft'?9:1))%10)
    return
  }
  if(picker.open||tierList.open)return
  if(!e.repeat){
    switch(e.key.toLowerCase()){
      case 'h':toggleHUD();return
      case 'p':studio?.setPhotoMode(!studio.isPhotoMode());return
      case 'm':get('#sound').click();return
      case 'r':preset(view);return
      case '1':preset(0);return
      case '2':preset(1);return
      case '3':preset(2);return
      case 'l':ambience.playTick();applyMood((moodIndex+1)%MOOD_NAMES.length);return
      case 'k':easter.trigger('oyen');return
      case 'v':easter.trigger('myvi');return
      case 'b':easter.trigger('ramly');return
      case 'w':easter.trigger('wau');return
      case 't':easter.trigger('transit');return
    }
  }
  if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();get('#pause').click()}
  if(e.key==='+'||e.key==='=')zoom(.88)
  if(e.key==='-')zoom(1.14)
  if(e.key==='0')preset(view)
})
let dragged=false,lastHover=0
const pointers=new Map<number,T.Vector2>()
function dist(){const [p1,p2]=Array.from(pointers.values());return p1.distanceTo(p2)}
canvas.onpointerdown=e=>{
  dragged=pointers.size>0
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))
}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p){
    const now=performance.now()
    if(now-lastHover>80&&!studio?.isPhotoMode()&&!get('main').classList.contains('no-hud')){
      lastHover=now
      const hit=easter.hoverPick(e.clientX,e.clientY,camera,view)
      canvas.style.cursor=hit?'pointer':''
      studio?.setHoverLabel(hit?hit.label:null,e.clientX,e.clientY)
    }
    return
  }
  dragged=true
  stiffness=26
  if(pointers.size===2){
    const before=dist()
    p.set(e.clientX,e.clientY)
    if(before&&dist())zoom(before/dist())
  }else{
    goal.yaw-=(e.clientX-p.x)*.0065
    goal.pitch=T.MathUtils.clamp(goal.pitch+(e.clientY-p.y)*.005,-.35,1.4)
    p.set(e.clientX,e.clientY)
  }
}
canvas.onpointerleave=()=>{canvas.style.cursor='';studio?.setHoverLabel(null)}
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(T.MathUtils.clamp(e.deltaY,-140,140)*.00148))}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true})
canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;resize();if(town)render()})

let last=performance.now(),lastRenderedAt=last,rollingMs=16.6,budgetCount=0,lastPerfEmit=0,rafId=0
function emitPerf(now:number,force=false){
  if(!force&&now-lastPerfEmit<240)return
  lastPerfEmit=now
  const dpr=renderer.getPixelRatio()
  const qualityTier:MallPerfSnapshot['qualityTier']=dpr>=1.6?'ULTRA':dpr>=1.15?'HIGH':'BALANCED'
  const snap:MallPerfSnapshot={
    fps:Math.min(120,Math.max(1,Math.round(1000/Math.max(1,rollingMs)))),
    frameMs:Number(rollingMs.toFixed(1)),
    drawCalls:lastMirrorCalls+lastLensCalls,
    triangles:lastMirrorTriangles+lastLensTriangles,
    geometries:renderer.info.memory.geometries,
    textures:renderer.info.memory.textures,
    dpr:Number(dpr.toFixed(2)),
    qualityTier,
    easterEggsFound:easter.getCount(),
    mood:MOOD_NAMES[moodIndex]??MOOD_NAMES[0],
  }
  ;(window as unknown as {__STUDIO_PERF__:MallPerfSnapshot}).__STUDIO_PERF__=snap
  studio?.updatePerf(snap)
}
function frame(now:number){
  const dt=T.MathUtils.clamp((now-last)*.001,0,.05)
  last=now
  let dirty=false
  // Exact critically damped spring solution remains stable across long frames.
  const decay=Math.exp(-dt*stiffness)
  for(const k of axes){
    if(state[k]===goal[k])continue
    const offset=state[k]-goal[k]
    const acceleration=velocity[k]+stiffness*offset
    state[k]=goal[k]+(offset+acceleration*dt)*decay
    velocity[k]=(velocity[k]-stiffness*acceleration*dt)*decay
    if(Math.abs(offset)<.00001&&Math.abs(velocity[k])<.0001){
      state[k]=goal[k]
      velocity[k]=0
    }
    dirty=true
  }
  if(!paused&&!picker.open&&!tierList.open){
    const train=hasRail()
    if(train&&(t+dt)%23<t%23)ambience.chime()
    t+=dt
    ambience.motion(t,train)
    if(easter.update(dt,t))dirty=true
    dirty=true
  }
  if(dirty&&town){
    render()
    const realMs=Math.min(250,Math.max(4,now-lastRenderedAt))
    lastRenderedAt=now
    rollingMs=rollingMs*.9+realMs*.1
    if(!isSoftware){
      budgetCount++
      if(budgetCount>=45){
        budgetCount=0
        const maxDpr=Math.min(2,window.devicePixelRatio||1)
        if(rollingMs>20.5&&dprCap>0.85){
          dprCap=dprCap>1.5?1.5:dprCap>1.25?1.25:dprCap>1?1:0.85
          resize()
        }else if(rollingMs<13&&dprCap<maxDpr){
          dprCap=Math.min(maxDpr,dprCap<1?1:dprCap<1.25?1.25:dprCap<1.5?1.5:maxDpr)
          resize()
        }
      }
    }
    emitPerf(now,lastPerfEmit===0)
  }
  rafId=requestAnimationFrame(frame)
}
window.addEventListener('resize',()=>{resize();if(town)render()})
window.addEventListener('beforeunload',()=>{
  cancelAnimationFrame(rafId)
  studio?.dispose()
  easter.dispose()
  ambience.dispose()
  lightsRig.dispose()
  disposeWet()
  disposeLens()
  renderer.dispose()
})
resize()
Promise.all([loadAds(),document.fonts.ready]).then(()=>{
  build(0)
  render()
  emitPerf(performance.now(),true)
  rafId=requestAnimationFrame(frame)
})
