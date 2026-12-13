import {finish} from './finishes'
import * as T from 'three'
import { Model, pi, tau, rand, pick,painting, halo } from './model'
import {sign} from './paint'

// Folded leaflets on a curved rachis. Each frond is animated around the
// crown so the trunk remains planted as the breeze turns.
function palmLeaves(m:Model,x:number,y:number,z:number,size:number,angle:number){
  const pos:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
  let n=0
  const vertex=(a:number,b:number,c:number,color:T.Color,f:number,u:number,v:number)=>{
    pos.push(a,b,c);colors.push(f*color.r,f*color.g,f*color.b)
    uv.push(u,v)
    return n++
  }
  for(let j=0;j<16;j++){
    const light=j%3===0
    const tint=new T.Color(pick(light?['#699b48','#b6bc4e','#59a25e']:['#347f54','#15734b','#398d45','#558d31']))
    const angle=j*2.4,L=rand(1.22,2.14),H=rand(.47,1.42)
    const a=Math.cos(angle),b=Math.sin(angle)
    const spine=(u:number)=>H*u*1.96-1.97*u*u
    for(let k=0;k<19;k++){
      const u=k/19,next=(k+1)/19
      const d=.016*(1-u)+.003
      const left=vertex(a*L*u-b*d,spine(u),b*L*u+a*d,tint,1.5,0,u)
      vertex(a*L*u+b*d,spine(u),b*L*u-a*d,tint,1.5,1,u)
      vertex(a*L*next-b*d,spine(next),b*L*next+a*d,tint,1.5,0,next)
      vertex(a*L*next+b*d,spine(next),b*L*next-a*d,tint,1.5,1,next)
      indices.push(left,left+1,left+2,left+2,left+1,left+3)
      if(!k)continue
      for(const side of [-1,1]){
        const reach=side*(.41*Math.pow(Math.sin(u*pi),.8)+.065)
        const ext=.07+.16*u
        const end=spine(u+ext)-rand(.143,.396)
        const brightness=rand(.8,1.4)
        const leaflet=(f:number,offset:number,shade:number,ridge=0)=>{
          const r=u+ext*f+offset
          vertex(a*r*L-b*reach*f,spine(u)*(1-f)+end*f+.082*Math.sin(pi*f)+ridge,
            b*r*L+a*reach*f,tint,brightness*shade,r,f)
        }
        const i=n
        leaflet(0,0,.59)
        leaflet(.49,-.032,.86)
        leaflet(.45,0,1.27,.029)
        leaflet(.49,.031,1)
        leaflet(1,0,1.3)
        indices.push(i,i+1,i+2,i+2,i+1,i+4,i,i+2,i+3,i+3,i+2,i+4)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mat=finish('leaf').clone()
  mat.side=T.DoubleSide
  mat.vertexColors=true
  mat.userData.local=g.userData.local=true
  const crown=new T.Mesh(g,mat)
  crown.position.set(x+.24*Math.cos(angle)*size,y+3.61*size,z-.24*Math.sin(angle)*size)
  crown.scale.setScalar(size)
  crown.receiveShadow=crown.castShadow=true
  m.add(crown)
  m.ticks.push(t=>{
    crown.rotation.set(.029*Math.sin(2.13*t+z),angle+.033*Math.cos(1.376*t+x),.056*Math.sin(1.93*t+x))
  })
}

export function palm(m:Model,x:number,y:number,z:number,size=1){
  const angle=rand(0,tau)
  palmLeaves(m,x,y,z,size,angle)
  m.at(x,y,z,angle,()=>{
    m.pool(0,.015,0,2.5,1.8)
    m.shape('disc',0,.09,0,.54,.18,.54,'#8b7965')
    m.shape('disc',0,.19,0,.47,.05,.47,'#1e261e')
    m.rod([0,.1,0],[.24,3.65,0],.117,'#987656','taper')
    for(let i=0;i<13;i++){
      const h=.35+.248*i
      m.shape('pole',h*.064,h,0,.122-.0027*i,.035,.122-.0027*i,'#5a4031')
    }
    for(let i=0;i<23;i++){
      const y=.45+i*.119,X=.064*y+.122*Math.cos(i*1.05),Z=.123*Math.sin(i*1.05)
      m.shape('orb',X,y,Z,.045,.051,.044,'!#ffe499')
      if(i%2)m.glow(X,y,Z,.27,'#ffa441')
    }
    for(let i=0;i<25;i++)m.shape('rock',rand(-.38,.38),.23,rand(-.38,.38),.2,rand(.14,.43),.2,pick(['#658943','#3e6b36','#5c7330']))
  },size)
}
export function tree(m:Model,x:number,y:number,z:number,size=1){
  m.at(x,y,z,rand(0,tau),()=>{
    m.pool(0,.018,0,3.4,2.1)
    m.shape('taper',0,1.2,0,.125,2.4,.125,'#61483d')
    for(let i=0;i<9;i++){
      const a=i*2.4,s=rand(.19,.94)
      const xx=Math.sin(a)*s,zz=Math.cos(a)*s,yy=3.25-s*.75+rand(-.3,.4)
      m.rod([0,1.25,0],[xx,yy,zz],.069,'#544132','taper')
      const green=pick(['#266453','#46784e','#728641','#2c573c','#557d44'])
      m.shape('orb',xx,yy,zz,1.09,.97,1.12,green)
      for(let j=0;j<42;j++){
        const angle=rand(0,tau),k=rand(-1,1),r=Math.sqrt(1-k*k)*rand(.42,.67),l=rand(.12,.43)
        m.shape('rock',xx+Math.cos(angle)*r,yy+k*.57,zz+Math.sin(angle)*r,l,l*.78,l,pick([green,green,'#274931','#65874c','#367054']),angle,k)
      }
    }
  },size)
}
export function hedge(m:Model,x:number,y:number,z:number,w:number,d:number){
  m.box(x,y+.175,z,w,.35,d,'#655444')
  m.box(x,y+.33,z,w+.04,.06,d+.04,'#94846a')
  m.box(x,y+.42,z,w-.1,.23,d-.1,'#234932')
  for(let i=0;i<w*d*36;i++){
    const s=rand(.12,.4)
    m.shape('rock',x+rand(-.5,.5)*(w-.07),y+rand(.45,.56),z+rand(-.5,.5)*(d-.07),s,rand(.12,.38),s,pick(['#356643','#456831','#778d44','#57833d','#21563c']),rand(0,6))
  }
}
export function mist(m:Model,x:number,y:number,z:number,size:number){
  const mat=new T.SpriteMaterial({map:(halo() as T.MeshBasicMaterial).map,color:0xa1c5ef,blending:T.AdditiveBlending,depthWrite:false})
  mat.userData.local=true
  for(let n=0;n<8;n++){
    const cloud=new T.Sprite(mat.clone())
    m.add(cloud)
    m.ticks.push(t=>{
      const p=(t*.23+n/8)%1
      cloud.position.set(x+(p*.8+Math.sin(p*8+n)*.19)*size,y+p*size*2,z+p*.33*size)
      cloud.scale.setScalar((.51+1.5*p)*size)
      cloud.material.opacity=Math.sin(p*pi)*.115
    })
  }
  mat.dispose()
}

export function pedestrian(m:Model,x:number,y:number,z:number,yaw:number,bag=true){
  const shirt=pick(['#eee9d5','#7583a2','#e35e39','#e4a755','#303b58','#202332','#76b6af','#bf535b','#f7eae2','#373543'])
  const skin=pick(['#d49575','#a67550','#dcb694','#ffe2bc'])
  const pants=pick(['#243147','#30262d','#19202a','#444751'])
  m.at(x,y,z,yaw,()=>{
    m.pool(0,.012,0,.68,.42)
    const scarf=rand()<.18
    const fabric=pick(['#d89598','#a19fb8','#efbb7c','#5ba7a2','#e6d5bd'])
    m.shape('bowl',0,.526,0,.126,.312,.086,shirt)
    m.shape('orb',0,.469,0,.211,.295,.146,shirt)
    m.rod([0,.636,0],[0,.711,0],.045,skin)
    m.shape('orb',0,.759,.012,.159,.203,.169,skin)
    m.shape('orb',0,.8,-.016,.182,.154,.189,scarf?fabric:'#251d21')
    if(scarf||rand()<.29)m.shape('orb',0,.737,-.055,.19,.26,.145,scarf?fabric:'#231c22')
    if(scarf){
      m.shape('orb',0,.658,.012,.197,.119,.161,fabric)
      m.shape('taper',0,.444,0,.143,.358,.095,shirt)
    }
    for(const s of [-1,1]){
      m.shape('orb',.036*s,.775,.089,.014,.015,.012,'#382627')
      m.rod([.087*s,.618,0],[.139*s,.493,-s*.037],.051,shirt,'taper')
      m.rod([.139*s,.497,-s*.037],[.151*s,.355,-s*.065],.036,scarf?shirt:skin,'taper')
      m.shape('orb',.152*s,.354,-s*.063,.065,.087,.076,skin)
      m.rod([s*.056,.38,0],[s*.066,.061,.087*s],.054,pants,'taper')
      m.shape('soft',.065*s,.045,.087*s+.032,.09,.067,.16,'#1a1720')
    }
    if(bag&&rand()<.45)m.box(.174,.249,-.064,.084,.17,.188,pick(['#fff6da','#df8451','#61372b','#ff99aa']))
  },rand(.88,1.09))
}

// Instance the figures together, then update their local transforms for the walk cycle.
export function walkers(root:Model,count:number,x:number,y:number,z:number,width:number,spread:number){
  const group=new Model()
  const motion:{x:number,z:number,v:number,phase:number}[]=[]
  for(let i=0;i<count;i++){
    const v=rand(.31,.68)*pick([-1,1])
    motion.push({x:rand(0,width),z:rand(-spread,spread),v,phase:rand(0,tau)})
    pedestrian(group,i*3,0,0,v>0?pi/2:-pi/2)
  }
  root.add(group.finish())
  const parts=group.children.map(o=>{
    const mesh=o as T.InstancedMesh
    mesh.frustumCulled=false
    const initial=mesh.instanceMatrix.array.slice()
    return {initial,mesh}
  })
  group.position.set(x,y,z)
  root.ticks.push(t=>{
    for(const {initial,mesh} of parts){
      const a=mesh.instanceMatrix.array
      for(let i=0;i<a.length;i+=16){
        const idx=Math.round(initial[i+12]/3),p=motion[idx]
        const phase=t*Math.abs(p.v)*14+p.phase
        const dx=initial[i+12]-3*idx
        const leg=initial[i+13]<.3&&initial[i+13]>.02&&Math.abs(initial[i+14])<.137
        a[i+12]=((p.x+p.v*t)%width+width)%width-width/2+dx*(leg?Math.sin(phase):1)
        a[i+13]=initial[i+13]+(leg?.029*Math.max(0,Math.cos(phase)*Math.sign(initial[i+14])):initial[i+13]>.1?.014*Math.abs(Math.cos(phase)):0)
        a[i+14]=initial[i+14]+p.z
        if(leg&&initial[i+13]>.16){
          a[i+4]=initial[i+4]*Math.sin(phase)
        }
      }
      mesh.instanceMatrix.needsUpdate=true
    }
  })
}
const beam=painting('headlight',256,128,(c,w,h)=>{
  for(let i=0;i<w;i++){
    const a=i/w
    const g=c.createLinearGradient(0,0,0,h)
    for(let j=0;j<=32;j++){
      const v=Math.abs(j/16-1)
      g.addColorStop(j/32,'rgba(224,238,255,'+Math.exp(-3*v*v/(a+.03))*(1-a)**2+')')
    }
    c.fillStyle=g;c.fillRect(i,0,1,h)
  }
},.52,true)

export function drawCar(m:Model,color:string,type='myvi',parked=true){
  const taxi=type==='taxi',grab=type==='grab',sedan=taxi||type==='sedan'
  const length=sedan?2.31:2.05
  m.pool(0,.023,0,3.4,1.65)
  m.shape('rounded',0,.302,0,length,.374,.938,color)
  m.shape('rounded',-.096,.507,0,1.59,.216,.9,color)
  m.shape('rounded',-.111,.623,0,1.19,.31,.839,'#101b2a')
  m.shape('rounded',-.14,.783,0,1.06,.065,.845,taxi?'#ffe4bc':color)
  m.box(.559,.637,0,.069,.47,.783,'#213349',0,0,.858)
  m.box(-.74,.631,0,.061,.404,.797,'#1c2c43',0,0,-.65)
  for(const s of [1,-1]){
    m.box(-.08,.63,s*.425,.07,.29,.025,'#121523')
    m.rod([.354,.776,s*.405],[.77,.47,s*.43],.032,color)
    m.rod([-.62,.77,s*.405],[-.89,.47,s*.43],.044,color)
    m.box(-.05,.508,s*.455,1.36,.023,.023,'#a2adb9')
    m.box(-.068,.366,s*.47,.013,.24,.007,'#353341')
    m.box(-.018,.43,s*.48,.105,.02,.014,'#676373')
    m.shape('soft',.5,.534,s*.493,.138,.078,.105,color)
    if(grab)m.panel(.215,.366,s*.474,.42,.16,sign('Grab','#009e56'),s>0?0:pi)
    for(const a of [-1,1]){
      const xx=a*length*.319
      m.shape('pole',xx,.179,s*.441,.183,.123,.183,'#0d0f15',0,pi/2)
      m.shape('pole',xx,.179,s*.508,.107,.02,.107,'#9f9eab',0,pi/2)
      m.shape('pole',xx,.179,s*.52,.072,.021,.072,'#444650',0,pi/2)
    }
    const end=length/2
    m.shape('rounded',end,.39,.303*s,.049,.089,.225,parked?'#e7decf':'!#fffde5')
    m.shape('rounded',-end,.394,.321*s,.058,.113,.222,parked?'#b32419':'!#ff3021')
    if(!parked){
      m.glow(end+.047,.413,.328*s,.86,'#ffe6c7')
      m.glow(-end-.065,.412,.36*s,.754,'#ff2416')
      m.pool(-end-.28,.026,.316*s,1.71,.588,'#ca1607')
      m.panel(end+1.43,.026,.307*s,2.86,1.41,beam,0,'#ffffff',-pi/2)
    }
    m.box(end*s,.256,0,.03,.088,.25,'#141422')
    m.box(end*s,.256,0,.032,.034,.179,'!#ada48d')
  }
  m.box(length*.5,.39,0,.024,.1,.31,'#131621')
  if(taxi){
    m.box(-.14,.866,0,.34,.132,.254,'!#ffe885')
    m.panel(-.14,.879,.131,.272,.115,sign('TEKSI','#ffdc64','#33221d',false,0))
  }
}


export const trafficPhase=(t:number)=>(t+3.6)%19
export function traffic(m:Model,crossing:boolean,sideRail:boolean,shuttle:boolean){
  // Alternate a pedestrian phase and a moving traffic phase at Bukit Bintang.
  if(crossing){
    for(let i=0;i<15;i++){
      const walker=new Model(),dir=i%2?1:-1
      pedestrian(walker,0,0,0,dir>0?0:pi)
      m.add(walker.finish(true))
      const x=7.24+(i%7)*.37,delay=Math.floor(i/7)*.6+rand(0,.22)
      m.ticks.push(t=>{
        const u=(trafficPhase(t)-delay)/6.3
        walker.visible=u>=0&&u<1
        walker.position.set(x,.029+.02*Math.abs(Math.sin(6*t+i)),9.27+dir*(u-.5)*5.65)
      })
    }
  }
  const entries=[
    ['#b7bcc8','myvi'],['#e53225','taxi'],['#244561','sedan'],['#f1ebe1','grab'],
    ['#fdb834','taxi'],['#323342','sedan'],['#fcf0e5','myvi'],['#b4242f','myvi'],
    ['#8599b7','myvi'],['#f3eade','grab'],['#252631','sedan'],['#d94826','taxi']
  ]
  entries.forEach(([color,type],i)=>{
    const side=i>=8
    if(side&&sideRail)return
    const vehicle=new Model()
    drawCar(vehicle,color,type,false)
    m.add(vehicle.finish(true))
    if(sideRail){
      // The side railway closes this end of the boulevard. Turn around
      // the median island instead of driving through the station.
      const radius=1.035,turn=10.19,run=turn+19,loop=run*2+pi*radius
      m.ticks.push(t=>{
        const d=(t*1.63+(i+.5)*loop/8)%loop
        const a=T.MathUtils.clamp((d-run)/radius,0,pi)
        const x=d<run?d-19:d>run+pi*radius?loop-d-19:turn+radius*Math.sin(a)
        vehicle.position.set(x,.015,9.075-radius*Math.cos(a))
        vehicle.rotation.y=-a
      })
      return
    }
    const dir=i%2===0?1:-1
    const offset=[-14,-7.5,-5.2,6,4.9,14.3,12.7,-16.3,-9,-5.4,.4,3][i]
    vehicle.rotation.y=side?dir*pi/2:dir===1?0:pi
    m.ticks.push(t=>{
      // Integrate a short acceleration and braking ramp either side of cruise.
      const run=Math.max(0,trafficPhase(t)-8)
      const travel=run<1?run*run*.5:run>10?10-.5*(11-run)**2:run-.5
      const progress=crossing?travel*4:t*(dir>0?1.55:1.87)
      const start=crossing&&i===0?offset-1.42:shuttle&&i===5?17.45:offset
      let along=T.MathUtils.euclideanModulo(start+dir*progress,40)-20
      if(side){
        along=T.MathUtils.euclideanModulo(offset-dir*t*1.36+13,22)-13
        vehicle.position.set(dir>0?13.66:15.78,.016,along)
        vehicle.visible=along<5.57&&along>-12.65
        vehicle.scale.setScalar(Math.max(.001,Math.min(1,(5.55-along)*.65)))
      }else{
        vehicle.position.set(along,.015,shuttle?(dir>0?9.22:10.75):(dir>0?8.04:10.11))
        vehicle.visible=Math.abs(along)<18.15
      }
    })
  })
}
