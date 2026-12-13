import type {Mall,Stop} from './data'
import {Model,lit,pi,rand,pick} from './model'
import {black,bridge,ice,ivory,steel} from './facade'
import {pedestrian} from './life'
import {glass,sign} from './paint'
import {bus,service} from './vehicles'

// The east corridor runs along Z. The front boulevard runs along X.
// Rail height is measured from the street deck to the running surface.
function rails(m:Model,x:number,y:number,ballast=false){
  m.box(x,y-.164,0,1.565,.157,23,ballast?'#625d5f':'#333644')
  for(let i=-26;i<=26;i++){
    const z=i*.43
    m.box(x,y-.102,z,1.39,.103,.163,ballast?'#978879':'#706d72')
    if(ballast)for(let j=0;j<16;j++){
      const s=rand(.06,.179)
      m.shape('rock',x+rand(-.76,.76),y-.092,z+rand(-.2,.2),s,.082,s,pick(['#a89988','#6b625f','#474555']))
    }
  }
  for(const s of [-1,1]){
    m.box(x+s*.449,y-.044,0,.074,.102,23,'#906f61')
    m.box(x+s*.449,y+.012,0,.091,.024,23,'!#babec1')
  }
}

function pier(m:Model,x:number,y:number,z:number,span:number){
  m.shape('pole',x,y*.48,z,.239,y*.96,.239,'#a7a39b')
  m.box(x,.27,z,.697,.54,.702,'#666877')
  for(const s of [-1,1])m.rod([x,y-1.73,z],[x+s*span*.39,y-.46,z],.155,'#b8b0a4')
  m.box(x,y-.464,z,span,.277,.611,steel)
}

function monorail(m:Model,code:string,station:string,front:boolean){
  const y=front?6.04:3.87
  const length=front?34:23
  m.at(front?0:14.7,0,front?9.06:0,front?0:pi/2,()=>{
    for(const x of (front?[-13.9,-6.31,1.02,10.19]:[-5.97,1.33,9.64])){
      pier(m,x,y,0,2.24)
      m.box(x,y-.27,0,1.1,.276,2.34,steel)
    }
    for(const s of [-1,1]){
      m.box(0,y-.214,s*.815,length,.511,.469,'#929ba6')
      m.box(0,y-.327,s*.815+.24,length,.036,.024,ice)
    }
    const label=front?4.55:3.14
    m.box(label,y-.462,1.099,6.8,.62,.1,black)
    m.panel(label,y-.46,1.164,6.65,.553,sign(code+'   '+station+'   •   KL Monorail','#345017'))
    if(!front){
      m.box(-2.21,y-.385,1.076,3.7,.446,.131,'#08536c')
      m.panel(-2.21,y-.385,1.15,3.64,.429,sign('Jalan Sultan Ismail','#08536c'))
    }
  })
  if(front)service(m,'KL Monorail',4.55,y,9.875,5,true)
  else service(m,'KL Monorail',15.515,y,0)
}

// Arched metal canopy with ribs, platform lighting and a line-coloured fascia.
function canopy(m:Model,x:number,y:number,z:number,width:number,length:number,label:string,color:string){
  const edge=(i:number):[number,number]=>[x+(i/10-.5)*width,y+.52*Math.sin(pi*i/10)]
  for(let i=0;i<10;i++){
    const [a,b]=edge(i),[c,d]=edge(i+1)
    m.box((a+c)*.5,(b+d)*.5,z,Math.hypot(c-a,d-b)+.025,.09,length,i%4===0?'#657387':'#27364c',0,0,Math.atan2(d-b,c-a))
    m.box(a,b+.051,z,.039,.048,length,steel)
    for(let j=0;j<=6;j++){
      const Z=z+(j/6-.5)*length
      m.rod([a,b+.078,Z],[c,d+.078,Z],.042,j===6?ice:steel)
    }
  }
  for(const s of [-1,1]){
    const X=x+s*width*.5
    m.box(X,y-.103,z,.096,.295,length,'#324155')
    m.box(X,y-.22,z,.119,.063,length,lit(color))
    for(let i=0;i<5;i++){
      const Z=z+length*(i-2)/5
      m.box(X-s*.53,y-.06,Z,.149,.066,length*.163,'!#ffe8ad')
      m.glow(X-s*.53,y-.09,Z,.82,'#ffd695')
    }
  }
  const X=x+width*.5+.12,w=length*.73
  m.box(X-.069,y-.208,z,.088,.724,w+.07,black)
  m.panel(X,y-.208,z,w,.668,sign(label,color,'#ffffff',false,1),pi/2)
  m.panel(x,y+.006,z+length/2+.07,width,.52,sign(label,color))
}

function platform(m:Model,stop:Stop,x:number,y:number){
  const brt=stop.line==='BRT',ktm=stop.line==='KTM'
  const floor=y+(brt?.235:.477)
  m.box(x,(floor+y)/2-.176,-2.18,1.683,floor-y+.352,13.36,'#b8aba1')
  m.box(x+.695,floor+.014,-2.18,.194,.023,13.36,'!#ffcf57')
  const roof=y+(ktm?2.97:2.63)
  for(let i=-2;i<=2;i++){
    const z=-2.18+i*3.13
    m.box(x-.63,(roof+floor)/2,z,.136,roof-floor,.136,ivory)
    m.rod([x-.63,roof-.89,z],[x+.64,roof,z],.064,steel)
    m.box(x-.63,floor+.55,z,.177,.289,.177,lit(stop.color))
    if(i<2){
      m.box(x-.682,floor+.351,z+1.53,.057,.052,3.1,steel)
      m.box(x-.682,floor+.719,z+1.53,.057,.052,3.1,ice)
    }
    pedestrian(m,x+.25,floor,z,pi/2)
    pedestrian(m,x-.29,floor,z+.516,pi/2)
  }
  canopy(m,14.42,roof,-2.18,4.84,13.48,stop.code+'    '+stop.station+'   •   '+stop.line,stop.color)
  // A diagonal span lets the mall entrance and the landing read from the street.
  const deck=ktm?3.18:floor-.116
  const label=brt?'Canopy Walk':ktm?'Mid Valley':stop.line==='MRT'?'Entrance B':stop.station
  bridge(m,10.14,deck,2.54,5.54,-.42,label)
  if(ktm){
    m.box(x,deck/2,3.86,1.45,deck,1.35,'#293448')
    m.panel(x,deck*.51,4.55,1.36,deck*.9,glass(0))
    for(const s of [-1,1])m.box(x+s*.71,deck*.5,4.57,.055,deck,.07,ice)
    m.panel(x,deck-.32,4.62,1.27,.42,sign('LIFT  ↕','#1b4880'))
  }
}

function komuter(m:Model,stop:Stop){
  // Replace the whole side street with a fenced ballast bed at grade.
  m.box(14.7,.037,0,4.6,.084,23,'#544f50')
  for(const x of [14.52,16.11]){
    rails(m,x,.231,true)
    m.box(x,2.476,0,.031,.031,23,'#897b6d')
  }
  for(const z of [-10.69,-5.48,-.37,5.82,10.62]){
    m.box(16.91,1.61,z,.095,3.22,.112,steel)
    m.box(15.589,2.805,z,2.78,.087,.068,steel)
    m.rod([16.91,2.21,z],[15.43,2.806,z],.034,steel)
    for(const x of [14.52,16.11])m.box(x,2.65,z,.046,.34,.05,'#44372b')
  }
  platform(m,stop,12.93,.231)
  service(m,'KTM Komuter',14.52,.231,0)
}

// A rubber-tyred busway has painted lane boundaries and no running rails.
function elevated(m:Model,stop:Stop,hub=false){
  const brt=stop.line==='BRT',y=3.74
  if(!hub)for(const z of [-9.55,-2.71,3.23,6.39])pier(m,14.7,y,z,4.21)
  m.box(14.958,y-.319,0,4.083,.289,23,'#afa7a3')
  if(brt){
    m.box(15.3,y-.09,0,3.38,.179,23,'#3d434a')
    for(let i=-8;i<=8;i++)m.box(15.29,y+.012,i*1.35,.068,.017,.72,'!#f9eddd')
    for(const x of [13.77,16.802])m.box(x,y+.014,0,.062,.017,23,'!#ffbd4a')
    service(m,'BRT',14.52,y,1.16)
    service(m,'BRT',16.06,y,1.16,13.2)
  }else{
    for(const x of [14.52,16.11])rails(m,x,y)
    const route=hub?'Kelana Jaya':stop.line==='MRT'?'Kajang':'Ampang'
    service(m,route,14.52,y,0)
    service(m,route,16.11,y,0,16)
  }
  for(const x of [13.02,16.93]){
    m.box(x,y-.071,0,.133,.517,23,'#b6b8bd')
    m.box(x,y+.163,0,.147,.056,23,ice)
    m.box(x,y-.29,0,.149,.067,23,lit(stop.color))
  }
  platform(m,stop,12.93,y)
}

function sentral(m:Model,stop:Stop){
  m.box(14.69,.047,0,4.62,.098,23,'#494e58')
  for(const x of [13.21,16.14])rails(m,x,.227)
  m.box(14.677,.35,0,1.346,.7,22.91,'#9f9fa4')
  for(const s of [-1,1]){
    m.box(14.677+s*.574,.716,0,.127,.029,22.94,'!#ffdc6f')
  }
  for(let i=-4;i<=4;i++){
    m.box(14.675,1.947,i*2.51,.294,2.63,.409,steel)
    m.box(14.675,3.144,i*2.51,4.57,.279,.572,'#939396')
    pedestrian(m,14.68,.711,i*2.51+.68,pi/2)
  }
  canopy(m,14.69,2.84,-.13,4.62,21.68,'KTM Komuter   •   ETS   •   KLIA Ekspres','#6437a0')
  service(m,'KTM Komuter',13.21,.227,0,6,false,0)
  service(m,'ETS',13.21,.227,0,6,false,1)
  service(m,'KLIA Ekspres',16.14,.227,0,3)
  elevated(m,stop,true)
}

function shuttleBay(m:Model,destination:string){
  m.box(-7.96,.026,7.643,8.36,.024,1.71,'#393c48')
  for(const s of [-1,1])m.box(-7.96,.043,7.643+s*.85,8.37,.017,.066,'!#ffbc49')
  for(const s of [-1,1]){
    const x=-7.96+s*3.83
    m.box(x,.052,7.643,.112,.023,1.68,'!#ffbc49')
    m.box(x,1.224,6.573,.117,2.43,.109,steel)
    m.rod([x,1.698,6.573],[x,2.452,7.224],.056,steel)
    m.glow(x,2.37,6.739,1.07,'#ffce83')
  }
  m.box(-7.96,2.495,6.52,8.51,.155,1.612,'#233653')
  m.box(-7.96,2.438,7.33,8.52,.069,.082,'!#ffbe69')
  m.box(-7.96,2.539,7.415,6.07,.621,.153,'#1c3048')
  m.panel(-7.96,2.543,7.508,5.91,.562,sign('SHUTTLE    •    '+destination,'#124377'))
  m.panel(.149,.036,7.69,4.51,.697,sign('DROP-OFF','clear','#ffdc84'),0,'#ffffff',-pi/2)
  const shuttle=bus(destination,false)
  shuttle.position.set(-7.98,.049,7.663)
  shuttle.name='Shuttle'
  m.add(shuttle.finish())
  for(let i=0;i<6;i++)pedestrian(m,-10.91+i*.77,.168,6.35,0)
}

export function surfaceAccess(m:Model,{access}:Mall){
  if(access.kind==='road')return shuttleBay(m,access.shuttle)
  if(access.kind==='at-grade')return komuter(m,access.stop)
  if(access.kind==='elevated')elevated(m,access.stop)
  if(access.kind==='hub')sentral(m,access.stop)
  if('monorail' in access&&access.monorail){
    monorail(m,access.monorail,access.stop.station,access.kind!=='underground')
  }
}
