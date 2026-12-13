import * as T from 'three'
import {Model,lit,pi,rand,pick,tau,painting} from './model'
import {ice,sides,skin,steel,type Point} from './facade'
import {glass} from './paint'

const silver='!#d3e4ec'
const facade='#26364a'

// Square-on-square plan with eight interstitial circular bays. The horizontal
// ledges and the glazing share this outline through every setback.
function petronas(m:Model,x:number){
  const z=-6.4
  const outline=new T.Shape()
  for(let i=0;i<16;i++){
    const angle=i*pi/8,r=i%2?.765:1
    if(i)outline.lineTo(Math.sin(angle)*r,Math.cos(angle)*r)
    else outline.moveTo(0,1)
  }
  outline.closePath()
  const section=new T.ExtrudeGeometry(outline,{bevelEnabled:false,depth:1})
  section.rotateX(-pi/2)
  section.translate(0,-.5,0)
  section.userData.local=true
  const curtain=new T.MeshStandardMaterial({color:facade,roughness:.21,metalness:.7})
  const band=new T.MeshBasicMaterial({color:'#adbfce'})
  const levels=56
  for(const [material,ledge] of [[curtain,false],[band,true]] as const){
    material.userData.local=true
    const shaft=new T.InstancedMesh(section,material,levels)
    let y=6.78
    for(let i=0;i<levels;i++){
      const r=i<19?3.024:i<31?2.77:i<39?2.47:i<44?2.17:i<48?1.81:i<51?1.46:i<54?1.12:.82
      const h=i<48?.352:.31
      const radius=r+(ledge?.081:0)
      shaft.setMatrixAt(i,new T.Matrix4().makeScale(radius,ledge?.064:h,radius).setPosition(x,y+(ledge?.021:h/2),z))
      y+=h
    }
    m.add(shaft)
  }
  for(let i=0;i<8;i++){
    m.at(x,0,z,(i+.5)*pi/4,()=>{
      let y=6.78
      for(let j=0;j<56;j++){
        const r=j<19?3.024:j<31?2.77:j<39?2.47:j<44?2.17:j<48?1.81:j<51?1.46:j<54?1.12:.82
        const h=j<48?.352:.31
        const pane=pick(['#184057','#182d42','#293f51','#42607a','#345269'])
        m.shape('pole',0,y+h/2,r*.745,r*.233,h,r*.233,pane)
        m.shape('pole',0,y+.025,r*.745,r*.252,.066,r*.252,j%4===0?silver:'!#a3b9c2')
        if(rand()>.42)m.box(0,y+.177,r*.971,r*.18,.087,.048,lit(pick(['#94c8f8','#fff4cc','#becad3'])))
        y+=h
      }
      for(const [bottom,h,r] of [[6.82,6.65,3.024],[13.47,4.22,2.77],[17.69,2.82,2.47],[20.51,1.76,2.17],[22.27,1.4,1.81],[23.67,.93,1.46],[24.6,.93,1.12]]){
        for(const s of sides)m.box(s*.17*r,bottom+h/2,.904*r,.042,h,.05,silver)
        for(const s of sides)m.box(s*.383*r,bottom+h/2,.924*r,.069,h,.067,'!#e9f8ff')
      }
      m.rod([0,23.71,1.42],[0,26.87,.38],.073,silver)
    })
  }
  for(let i=0;i<9;i++)m.shape('disc',x,26.11+.125*i,z,.81-.061*i,.09,.81-.061*i,silver)
  m.rod([x,27,z],[x,29.86,z],.26,silver,'point')
  for(let j=0;j<3;j++)m.shape('orb',x,27.37+.532*j,z,.59-.11*j,.47-.057*j,.59-.11*j,silver)
  m.rod([x,27,z],[x,30.19,z],.034,silver)
  m.glow(x,26.76,z,2.13,'#a7d5ff')
  m.glow(x,30.21,z,.54,'#ff4633')
  m.shape('orb',x,30.2,z,.1,.102,.1,'!#ff4542')
}

export function twins(m:Model){
  for(const s of sides){
    petronas(m,-2+s*4.6)
    for(const k of sides)m.rod([-2+4.39*s,11.48,-6.4+k*.47],[-2+.15*s,15.96,-6.4+k*.46],.093,silver)
  }
  m.box(-2,16.42,-6.4,6.92,1.03,1.11,facade)
  for(const s of sides){
    m.panel(-2,16.41,-6.4+s*.567,6.2,.92,glass(0))
    for(let i=0;i<16;i++)m.box(-5+i*.4,16.38,-6.4+s*.6,.041,1.1,.045,steel)
  }
  for(let j=0;j<3;j++)m.box(-2,15.91+j*.51,-6.4,6.87,.121,1.31,j===2?silver:ice)
}

function curtain(seed:number){
  return painting('tower'+seed,512,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    const palette=seed?['#1c344b','#627f9f','#22334e','#122740','#37628b']:['#081428','#37546f','#1b2742','#132134','#0a1321']
    palette.forEach((p,i)=>g.addColorStop(i/4,p))
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let x=0;x<w;x+=16){
      c.fillStyle='#0e142b66';c.fillRect(x,0,1,h)
      for(let y=0;y<h;y+=24){
        c.fillStyle='#0e142b66';c.fillRect(x,y,16,3)
        if(rand()>.81){
          c.fillStyle=pick(['#ffc882bd','#d4f7ff97','#799dcbcd'])
          c.fillRect(x+1,y+4,14,13)
          c.fillStyle='#fff7d2b5';c.fillRect(x+4,y+5,9,2)
        }
      }
    }
  })
}

export function exchange106(m:Model){
  const x=3.87,z=-7.41,w=5.91
  m.box(x,15.14,z,w,12.64,w,facade)
  for(let i=0;i<4;i++)m.at(x,0,z,i*pi/2,()=>{
    m.panel(0,15.12,2.97,w,12.57,curtain(i%2))
    for(let j=-8;j<=8;j++)m.box(j*.366,15.23,2.982,.041,12.51,.042,steel)
    for(const s of sides)m.box(s*2.929,15.24,3.005,.079,12.51,.077,ice)
    m.box(0,22.81,2.81,w,3.01,.21,'#6d758e')
    // Diamond mesh over the lightbox at the crown.
    for(let j=0;j<10;j++)for(let k=0;k<5;k++){
      const X=(j-4.5)*.586,Y=21.84+.54*k
      m.box(X,Y,2.986,.386,.386,.121,lit(pick(['#9ae7ff','#f5edff','#87afff','#dadeff'])),0,0,pi/4)
      for(const s of sides)m.rod([X-.29,Y,3.041],[X,Y+s*.27,3.041],.021,silver)
    }
    m.box(0,24.391,2.94,w,.12,.24,silver)
    for(let j=-2;j<=2;j++)m.glow(j,23,3.2,3,'#87abec')
  })
  m.box(x,24.31,z,w,.15,w,'#929ab6')
}

export function merdeka(m:Model){
  const x=-9.29,z=-7.98
  const point=(i:number,level:number):Point=>{
    const a=i*tau/8-.265+level*.052
    const r=[3.06,2.9,2.46,1.73,.83][level]
    const y=[6.3,11.63,16.12,19.59,21.9][level]+(i%2?.98:0)+(level===4?Math.cos(a)*1.26:0)
    return [x+Math.cos(a)*r+.22*level,y,z+Math.sin(a)*r]
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1)
    const mix=(a:Point,b:Point,t:number):Point=>a.map((n,k)=>n+(b[k]-n)*t) as Point
    const surf=(u:number,v:number)=>mix(mix(a,b,u),mix(c,d,u),v)
    skin(m,1,surf,curtain((i+j)%2))
    m.rod(a,c,.049,i%3?steel:ice)
    m.rod(a,d,.046,i%2?ice:steel)
    m.rod(c,d,.042,steel)
    for(let k=1;k<6;k++)m.rod(surf(k/6,0),surf(k/6,1),.021,'#7d9cb4')
    if(j===3){
      const tip:Point=[x+1.67,23.75,z-.23]
      skin(m,1,(u,v)=>v?tip:mix(c,d,u),curtain(0))
      m.rod(c,tip,.042,ice)
    }
  }
  m.rod([x+1.66,22.25,z-.23],[x+1.66,26.76,z-.23],.127,silver,'point')
  m.glow(x+1.66,26.72,z-.23,.55,'#ff6351')
}
