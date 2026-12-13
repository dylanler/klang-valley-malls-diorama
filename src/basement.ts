import type {Mall} from './data'
import {Model,pi,rand,pick,lit} from './model'
import {drawCar,pedestrian,walkers} from './life'
import {sign,surface,shop,poster} from './paint'
import {steel,black,ivory,highlight} from './facade'
import {songket} from './festival'

// The exposed face is the front 6.3 units of the plinth. Keep the floor and
// services separate from the furnishings so the rink and link have clear spans.
function floor(m:Model,y:number,top:number,accent:string){
  const h=top-y
  m.box(0,top-.15,8.34,34,.3,6.32,'#514f59')
  m.box(0,top-.27,11.5,34,.056,.04,steel)
  m.box(0,y-.09,8.34,34,.18,6.32,'#484852')
  for(let i=0;i<8;i++){
    const x=-14.875+4.25*i
    m.panel(x,y+h/2,5.24,4.25,h,surface('wall'),0,'#959daf')
    m.panel(x,y+.004,8.35,4.25,6.3,surface('tile'),0,'#828193',-pi/2)
    m.box(x,top-.4,8.54,.16,.22,5.9,'#94939a')
    for(const z of [6.8,9.82]){
      m.box(x,top-.56,z,2.97,.064,.133,'!#fff3de')
      m.pool(x,y+.018,z,5.23,3.36,'#9398a7')
      m.glow(x,top-.61,z,.78,'#ffebcd')
    }
  }
  m.box(0,y+1.2,5.271,34,.37,.048,lit(accent))
}

function parking(m:Model,y:number,top:number,level:string,accent:string,lobby:string){
  floor(m,y,top,accent)
  // Painted concrete, overhead pipework and bay occupancy lights.
  for(const [i,c] of ['#b94237','#9da4b5','#df893b'].entries()){
    m.rod([-17,top-.44,10.48+i*.22],[17,top-.44,10.48+i*.22],i===1?.093:.056,c)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*4.57,h=top-y-.3
    m.box(x,y+h/2,8.39,.62,h,.64,'#d5d7df')
    m.box(x,y+.35,8.39,.67,.7,.69,'#3a404d')
    for(const k of [-1,0,1])m.box(x,y+.34+k*.196,8.746,.59,.087,.026,'!#ffae34',0,0,.21)
    m.box(x,y+1.36,8.39,.636,1.21,.659,lit(accent))
    m.panel(x,y+1.52,8.726,.59,.481,sign(level,accent,'#ffffff',false,0))
    m.panel(x,y+1.054,8.726,.53,.244,sign('A 0'+(i+1),accent,'#ffffff',false,0))
    if(i===7||i===3)continue
    for(const j of [0,1]){
      const X=x+1.1425+j*2.285
      const empty=(i+j*3)%5===0
      m.box(X-1.1425,y+.017,7.02,.054,.014,3.22,'!#eddfc2')
      m.box(X,y+.051,6.05,.87,.101,.123,'#292833')
      m.box(X,top-.52,8.12,.12,.157,.11,empty?'!#10f991':'!#f12324')
      if(!empty)m.at(X,y+.028,7.1,-pi/2,()=>{
        drawCar(m,pick(['#a6c9ee','#f2efe4','#d52f21','#3669b0','#444752','#d39a46']),j?'sedan':'myvi')
      })
    }
    m.panel(x+2.26,y+.034,10.08,1.28,.57,sign('➜','clear','#ffdd8d',false,0),0,'#ffffff',-pi/2)
  }
  // Recessed lift lobby with a glazed entrance, illuminated lintel and bollards.
  m.panel(0,y+1.19,5.37,4.56,2.38,shop(2))
  for(const s of [-1,1]){
    m.box(s*1.86,y+1.27,5.84,.44,2.54,1.19,'#be9569')
    m.box(s*1.56,y+.31,8.44,.103,.62,.1,'#e3ba73')
    m.box(s*1.56,y+.552,8.44,.119,.068,.115,highlight)
  }
  m.box(0,y+.07,6.85,4.47,.14,3.16,ivory)
  m.box(0,y+2.11,7.87,4.26,.61,.27,black)
  m.panel(0,y+2.11,8.017,4.09,.55,sign(lobby,'#14233a','#ffda92',false,2))
  m.box(0,y+1.78,7.81,4.16,.05,.21,highlight)
  for(const x of [-1.05,.53,.92])pedestrian(m,x,y+.145,rand(6.12,7.96),rand(-pi,pi))
  for(const x of [-9.14,9.14]){
    m.box(x,top-1.01,9.29,4.28,.654,.19,'#222637')
    m.panel(x-1.7,top-1.01,9.4,.73,.568,sign('P','#18539b','#ffffff',false,0))
    m.panel(x+.36,top-1.01,9.4,3.31,.568,sign(x<0?'←  Parking':'Keluar   →','#192031'))
    for(const s of [-1,1])m.box(x+1.55*s,top-.48,9.29,.045,.61,.045,steel)
  }
}

function iceRink(m:Model,y:number){
  floor(m,y,0,'#2279bb')
  for(const x of [-11,0,11]){
    m.panel(x,y+1.72,5.329,6.28,.81,sign('SUNWAY PYRAMID ICE','#183656','#d0f8ff'))
    for(let i=-4;i<=4;i++){
      m.box(x+i*1.15,y+.41,5.47,1.06,.64,.36,i%2?'#225ea5':'#dceafa')
    }
  }
  m.box(0,y-.12,8.37,34,.236,6.26,'!#5282b4')
  m.pool(0,y+.018,9,28,7,'#56798c')
  for(const s of [-1,1]){
    m.box(s*7.15,y+.024,8.1,.087,.013,5.93,'!#476db2')
    for(let i=0;i<7;i++){
      const a=i*.89
      m.rod([s*7.15+Math.cos(a)*1.26,y+.029,9+Math.sin(a)*1.26],[s*7.15+Math.cos(a+.89)*1.26,y+.025,9+Math.sin(a+.89)*1.26],.025,'!#e2606d')
    }
  }
  m.box(0,y+.026,8.4,.075,.012,5.8,'!#d24453')
  m.box(0,y+.21,11.4,34,.42,.1,'#e6e6e5')
  m.box(0,y+.448,11.4,34,.06,.13,'!#1d72c5')
  for(let i=0;i<13;i++){
    const group=new Model()
    pedestrian(group,0,0,0,pi/2,false)
    m.add(group.finish())
    const v=rand(.17,.34),radius=rand(2.6,10.5)
    m.ticks.push(t=>{
      const a=t*v+i*2.4
      group.position.set(Math.sin(a)*radius,y,8.57+Math.cos(a)*1.55)
      group.rotation.y=Math.atan2(Math.sin(a)*1.55,Math.cos(a)*radius)
    })
  }
}

function pedestrianLink(m:Model,y:number){
  floor(m,y,0,'#209477')
  for(const x of [-14,-7,0,7,14]){
    m.panel(x,y+1.46,5.34,5.6,2.4,songket(),0,'#6383aa')
    m.panel(x,y+1.348,5.36,1.55,2.14,poster(x>0?'model':'watch',x>0?'Dior':'OMEGA'))
    for(const s of [-1,1])m.box(x+2.7*s,y+1.55,5.36,.083,3,.16,'!#fff3d4')
  }
  for(const x of [-10,0,10]){
    m.box(x,y+2.39,9.22,7.54,.88,.32,'#182337')
    m.panel(x-3.13,y+2.39,9.396,1.19,.76,sign('KG15','#008650'))
    m.panel(x+.59,y+2.39,9.396,6.07,.75,sign('Muzium Negara MRT   →','#182337'))
    for(const k of [-1,1])m.box(x+3.31*k,y+3.08,9.21,.08,.54,.08,steel)
  }
  for(const z of [7.4,9.6]){
    m.box(0,y+.097,z,33.7,.17,1.76,'#363c49')
    for(let i=0;i<150;i++)m.box(i*.223-16.66,y+.19,z,.022,.017,1.47,steel)
    for(const s of [-1,1]){
      m.box(0,y+.52,z+.88*s,33.7,.097,.078,black)
      m.box(0,y+.445,z+.88*s,33.7,.028,.076,'!#78d8ff')
      for(let i=-8;i<=8;i++)m.box(i*2,y+.29,z+.88*s,.063,.47,.065,steel)
    }
    walkers(m,15,0,y+.2,z,32.9,.43)
  }
}

export function basement(m:Model,{access,bottom}:Mall){
  const y=bottom+.56
  if(access.kind==='hub')return pedestrianLink(m,y)
  if(access.kind==='elevated'&&access.stop.line==='BRT'){
    iceRink(m,-3.38)
    parking(m,y,-3.38,'B1','#176096','↑   Sunway Pyramid')
  }else if(access.kind==='road'&&access.levels===2){
    parking(m,-3.38,0,'P1','#087e84','↑   IOI City Mall')
    parking(m,y,-3.38,'P2','#a04421','↑   Lift Lobby')
  }else{
    const lobby=access.kind==='elevated'&&access.stop.line==='MRT'?'↑   Concierge':'↑   Mall Concourse'
    parking(m,y,0,'P1','#2665ac',lobby)
  }
  if(access.kind==='at-grade'){
    // Retaining wall and exposed pile caps along the river-side foundation.
    for(let i=0;i<10;i++){
      const z=-10.56+i*1.53
      m.shape('pole',16.84,y/2,z,.255,-y,.255,'#797d80')
      m.box(16.77,y+.24,z,.67,.5,.84,'#5c606d')
    }
    m.box(16.86,-.47,-3.69,.52,.58,15.5,'#908479')
  }
}
