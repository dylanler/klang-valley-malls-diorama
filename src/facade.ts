import {Model,pi,rand,pick,tau,lit} from './model'
import {glass,shop,sign,surface} from './paint'
import {mist,pedestrian} from './life'
import * as T from 'three'


export const champagne='#d3a16d', highlight='!#ffd992', bronze='#684432', black='#1e1f2d'
export function boutique(m:Model,x:number,z:number,w:number,name:string,theme:number){
  m.at(x,0,z,0,()=>{
    m.box(0,1.629,0,w,3.04,.21,black)
    m.panel(0,1.379,.117,w-.115,2.348,shop(theme))
    m.panel(0,2.885,.124,w-.131,.634,sign(name,'#1e191b','#fff1d6',theme%2===0))
    for(let i=0;i<=4;i++){
      const k=(i/4-.5)*w
      m.box(k,1.379,.181,.053,2.479,.119,bronze)
      m.box(k,1.379,.244,.016,2.471,.027,champagne)
    }
    m.box(0,2.614,.231,w,.052,.289,bronze)
    m.box(0,2.579,.311,w,.023,.087,highlight)
    m.pool(0,.151,1.112,w*1.64,3.385,'#e8a157')
    m.pool(0,.15,.447,w,3.275,'#ffae48')
    for(let i=0;i<4;i++)m.glow((i/4-.373)*w,2.515,.315,.627,'#ffa742')
  })
}

export function roof(m:Model,x:number,z:number,w:number,d:number,y:number){
  m.box(x,y-.104,z,w+.315,.279,d+.315,'#5c5360')
  m.panel(x,y+.039,z,w,d,surface('roof'),0,'#38344d',-pi/2)
  for(const s of [-1,1]){
    m.box(x,y+.13,z+d*.5*s,w+.25,.27,.125,'#6e6260')
    m.box(x+s*w*.5,y+.13,z,.127,.27,d,'#635456')
    m.box(x,y-.225,z+(d*.5+.157)*s,w+.36,.051,.039,highlight)
    m.box(x+s*(w*.5+.157),y-.225,z,.039,.051,d+.321,highlight)
  }
  for(let i=0;i<4;i++){
    const X=x-w/2+.934+(i%2)*1.271,Z=z-d/2+1.049+Math.floor(i/2)*1.366
    m.pool(X,y+.052,Z,2.134,2.203)
    m.box(X,y+.309,Z,1.115,.514,1.159,'#666671')
    m.shape('pole',X,y+.584,Z,.449,.059,.449,'#202337')
    m.shape('pole',X,y+.613,Z,.106,.066,.106,'#8a8380')
    for(let j=0;j<6;j++)m.box(X,y+.618,Z,.854,.026,.033,'#737685',j*pi/6)
    for(let j=0;j<4;j++)m.box(X,y+.176+.093*j,Z+.584,1.034,.04,.014,'#262533')
  }
  for(let i=0;i<2;i++){
    const X=x+w/2-1.26-i*.41
    m.rod([X,y+.22,z-d/2+.277],[X,y+.22,z+d/2-.416],.085,'#91837c')
  }
  m.box(x+w/2-1.369,y+.46,z-1.791,1.877,.881,1.53,'#514c54')
  m.box(x+w/2-1.369,y+.92,z-1.791,1.991,.087,1.642,'#877669')
  m.box(x+w/2-1.361,y+.48,z-1.018,1.231,.564,.033,black)
  m.shape('pole',x+w/2-1.3,y+1.176,z-1.798,.242,.71,.242,'#574e50')
  mist(m,x+w/2-1.3,y+1.517,z-1.799,1.235)
}
export function marquee(m:Model,name:string,x:number,y:number,z:number,w:number,height=1.455,serif=true){
  m.box(x,y,z,w,height,.301,'#262028')
  m.panel(x,y,z+.163,w-.161,height*.91,sign(name,'#201b22','#fff5e2',serif,12))
  for(const side of [-1,1]){
    m.box(x,y+side*height/2,z,w+.049,.071,.373,'#d1a57a')
    m.box(x,y+side*(height/2-.065),z+.176,w,.024,.044,'!#ffe3a6')
  }
  for(let i=0;i<6;i++)m.glow(x+w*(i-2.5)/6,y+.224,z+.25,1.926,'#774321')
}

export function barrel(m:Model,x:number,y:number,z:number,w:number,d:number,height:number){
  const count=18
  const pt=(i:number):[number,number]=> [x+(i/count-.5)*w,y+height*Math.sin(i*pi/count)]
  for(let j=0;j<count;j++){
    const [a,b]=pt(j),[c,e]=pt(j+1)
    m.box((a+c)/2,(b+e)/2,z,Math.hypot(a-c,b-e)+.031,.108,d,pick(['#364055','#323c57','#2c3346']),0,0,Math.atan2(e-b,c-a))
    m.box(a,b,z,.046,.153,d+.08,bronze)
    if(j%4===0)m.box(a,b+.074,z,.032,.035,d+.094,'!#ffba75')
    for(let k=0;k<=6;k++)m.rod([a,b+.092,z+(k/6-.5)*d],[c,e+.092,z+(k/6-.5)*d],k===6?.088:.044,k===6?champagne:'#6b6767')
    if(j)m.box(a,(b+y)*.5,z+d/2,.51*w/count*2,b-y,.086,black)
  }
}


export type Point=[number,number,number]
export const ivory='#e2d4bd',steel='#9ba9b8',ice='!#acddff'
export const sides=[-1,1]

// Sweep one continuous UV field around a corner, or between two roof edges.
export function skin(m:Model,n:number,edge:(t:number,top:number)=>Point,material:T.Material){
  const pos:number[]=[],uv:number[]=[],indices:number[]=[]
  for(let i=0;i<=n;i++){
    for(const j of [0,1]){
      pos.push(...edge(i/n,j))
      uv.push(i/n,j)
    }
    const k=2*i
    if(i<n)indices.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  if(material instanceof T.MeshStandardMaterial)g.computeVertexNormals()
  g.userData.local=true
  m.add(new T.Mesh(g,material))
}
export function line(m:Model,n:number,point:(t:number)=>Point,r:number,color:string){
  for(let i=0;i<n;i++)m.rod(point(i/n),point((i+1)/n),r,color)
}

// Three exposed sides of a wing. Leave the front free for the mall's own elevation.
export function wing(m:Model,x:number,w:number,h:number,front:number,color:string,back=-10.45){
  const d=front-back,z=(front+back)*.5
  m.box(x,h/2,z,w,h,d,color)
  for(const s of sides){
    m.at(x+s*(w/2+.025),0,z,s*pi/2,()=>{
      m.panel(0,h*.5,0,d-.08,h-.28,glass(0))
      for(let i=0;i<4;i++){
        const y=(i+1)*h/4-.17
        m.box(0,y,.066,d,.284,.18,color)
        m.box(0,y-.161,.151,d,.034,.035,i%2?highlight:steel)
      }
      for(let i=0;i<=10;i++)m.box(d*(i/10-.5),h*.5,.089,.096,h,.18,color)
      for(let i=-1;i<=1;i++)m.panel(i*d/3,1.52,.1,d/3-.11,2.66,shop(i+2))
    })
  }
  m.panel(x,h*.5,back-.009,w-.19,h-.23,glass(1),pi)
  for(let j=0;j<4;j++)m.box(x,(j+1)*h*.25-.1,back-.036,w,.26,.14,color)
  m.box(x,h-.07,z,w+.22,.162,d+.22,color)
  m.panel(x,h+.017,z,w-.14,d-.14,surface('roof'),0,'#38344d',-pi/2)
}

export function arcade(m:Model,x:number,z:number,w:number,names:string[]){
  const bay=w/names.length
  names.forEach((name,i)=>boutique(m,x+(i+.5-names.length/2)*bay,z,bay,name,(i+1)%5))
}

// A recessed fanlight with radial glazing bars and a raised stone surround.
export function arch(m:Model,x:number,z:number,w:number,spring:number,rise:number,color:string){
  const point=(t:number,r=0,depth=0):Point=>[x-(w/2+r)*Math.cos(t*pi),spring+(rise+r)*Math.sin(t*pi),z+depth]
  m.panel(x,spring/2,z,w,spring,glass(2))
  skin(m,32,(t,j)=>j?point(t):[point(t)[0],spring,z],glass(1))
  line(m,32,t=>point(t,.1,.089),.197,color)
  line(m,32,t=>point(t,-.085,.23),.037,highlight)
  for(const s of sides){
    m.box(x+s*(w/2+.114),spring/2,z+.089,.41,spring,.41,color)
    m.box(x+s*(w/2-.088),spring/2,z+.22,.05,spring,.064,highlight)
  }
  for(let j=0;j<=14;j++){
    const [X,Y]=point(j/14)
    m.rod([X,.17,z+.054],[X,Y,z+.054],.045,bronze)
    m.rod([x,spring,z+.076],[X,Y,z+.076],.032,champagne)
  }
  for(let j=1;j<=3;j++)m.box(x,spring*j/3,z+.052,w,.079,.15,bronze)
}

// Glazed elliptical dome with meridional ribs, purlins and a lantern.
export function dome(m:Model,x:number,y:number,z:number,w:number,d:number,h:number,color=ice){
  m.shape('disc',x,y,z,w+.09,.32,d+.09,bronze)
  m.shape('disc',x,y+.15,z,w+.05,.06,d+.05,color)
  const at=(a:number,b:number):Point=>[x+w*Math.cos(a)*Math.cos(b),y+.18+h*Math.sin(b),z+d*Math.sin(a)*Math.cos(b)]
  for(let j=0;j<6;j++){
    const b=j*pi/12
    skin(m,36,(t,k)=>at(t*tau,b+k*pi/12),glass(j%3===2?1:2))
    line(m,36,t=>at(t*tau,b),.045,steel)
  }
  for(let i=0;i<24;i++)line(m,10,t=>at(tau*i/24,t*pi/2),i%4?.039:.065,i%4?bronze:color)
  m.shape('disc',x,y+h+.22,z,.62,.29,.52,bronze)
  m.shape('disc',x,y+h+.39,z,.57,.06,.47,color)
  m.glow(x,y+h+.42,z,1.77,'#ffd08b')
}

export function steps(m:Model,x:number,z:number,w:number,run:number,h:number,n:number,rainbow=false){
  const colors=['#ff415e','#ff7049','#ffae41','#ffdd56','#70f090','#19dbcd','#4ccaff','#417aff','#7753ff','#cc52ff','#ff4ab5']
  const dz=run/n,dy=h/n
  for(let i=0;i<n;i++){
    const y=(i+1)*dy+.14,Z=z-i*dz
    const col=rainbow?colors[Math.floor(i*colors.length/n)]:'#ffd8a0'
    m.box(x,y/2,Z,w,y,dz+.005,rainbow?'#353041':'#ceab88')
    m.box(x,y-dy*.4,Z+dz*.5,w,dy*(rainbow?.8:.33),.025,lit(col))
    if(rainbow)m.box(x,y+.007,Z,w,.01,dz*.42,lit(col))
    if(i%3===0)for(let j=-3;j<=3;j++)m.glow(x+w*j/7,y,Z+dz*.53,rainbow?1.4:.45,col)
    if(i%4===1)pedestrian(m,x+rand(-.39,.39)*w,y,Z,rand(-.4,.4))
  }
  for(const k of [-.49,-.17,.17,.49]){
    const X=x+k*w
    for(let i=0;i<n;i+=3)m.box(X,.5+(i+1)*dy,z-i*dz,.046,.745,.053,steel)
    for(const v of [.39,.81])m.rod([X,v+dy,z],[X,h+v,z-run+dz],.038,v>.4?ivory:steel)
  }
}

export function bridge(m:Model,x:number,y:number,z:number,w:number,angle:number,label:string){
  m.at(x,y,z,angle,()=>{
    m.box(0,0,0,w,.31,1.83,steel)
    m.box(0,.911,0,w,1.61,1.21,black)
    for(const s of sides){
      m.panel(0,.93,s*.619,w,1.45,shop(4),s===1?0:pi,'#b8dbff')
      m.box(0,.17,s*.88,w,.058,.068,ice)
      for(let i=0;i<w;i++){
        m.box(i-w*.5,.88,s*.74,.069,1.76,.087,steel)
        m.rod([i-w*.5,.18,s*.745],[i-w*.5+.98,1.72,s*.745],.044,ivory)
      }
    }
    m.box(0,1.79,0,w+.05,.179,1.84,'#65788b')
    m.panel(0,.966,.833,Math.min(5.8,w*.92),.752,sign(label,'#132838','#fff7e1',false,3))
  })
}
