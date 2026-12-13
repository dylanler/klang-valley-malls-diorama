import {steel} from './facade'
import {ripples} from './wet'
import {festival} from './festival'
import {Model,pi,rand,tau,pick,lit} from './model'
import {tree,palm,hedge,traffic,trafficPhase,walkers,pedestrian,mist} from './life'
import {sign,surface} from './paint'
import type {Mall} from './data'

function lamp(m:Model,x:number,z:number,angle=0){
  m.at(x,.147,z,angle,()=>{
    m.pool(0,.005,0,2.5,1.1)
    m.shape('pole',0,.246,0,.104,.5,.104,'#292631')
    m.rod([0,0,0],[0,3.65,0],.057,'#353341','taper')
    for(const s of [-1,1]){
      m.rod([0,3.369,0],[s*.46,3.607,.162],.032,'#86715c')
      m.box(.449*s,3.603,.175,.3,.099,.238,'#221e23')
      m.box(.449*s,3.545,.175,.243,.043,.171,'!#ffffc6')
      m.glow(.456*s,3.49,.202,1.84,'#ffc266')
      m.glow(.456*s,3.49,.202,.66,'#ffe49d')
    }
    m.pool(0,.02,0,4.74,2.26,'#b97c40')
  })
}
function signal(m:Model,x:number,z:number,yaw:number,crossing:boolean){
  m.at(x,0,z,yaw,()=>{
    m.shape('pole',0,1.61,0,.05,3.22,.05,'#292933')
    m.shape('soft',0,2.749,.037,.38,.941,.293,'#252537')
    for(let i=0;i<3;i++)m.shape('pole',0,3.044-.292*i,.213,.112,.135,.112,'#27161b',0,pi/2)
  })
  for(const [i,color] of ['#ff3016','#ffae30','#2eff93'].entries()){
    if(!crossing&&i!==2)continue
    const light=new Model()
    light.shape('pole',0,0,.282,.101,.026,.101,lit(color),0,pi/2)
    light.glow(0,0,.308,.72,color)
    light.position.set(x,3.044-.292*i,z)
    light.rotation.y=yaw
    m.add(light.finish())
    if(crossing)m.ticks.push(t=>{
      const phase=trafficPhase(t)
      light.visible=i===(phase<8?0:phase<18?2:1)
    })
  }
}
export function street(m:Model,ground:Model,mall:Mall){
  const {access}=mall
  const sideRail=access.kind==='at-grade'||access.kind==='hub'
  const shuttle=access.kind==='road'
  const hasBridge=sideRail||access.kind==='elevated'
  ground.box(-2.3,.018,-2.4,29.4,.232,18.2,'#55515a')
  for(let i=0;i<7;i++){
    for(let j=0;j<5;j++){
      ground.panel(-14.9+i*4.2,.137,-9.68+3.64*j,4.202,3.642,surface('tile'),0,'#b2a3a1',-pi/2)
    }
  }
  for(let i=0;i<33;i++){
    ground.box(-16.563+i*.891,.089,6.649,.875,.155,.145,i%2?'#5a5453':'#b7b4a6')
    if(i<20)ground.box(12.349,.082,-11.053+i*.903,.127,.159,.886,i%2?'#c0bbaa':'#504a48')
  }
  for(const z of [6.974,11.222])ground.box(-2.29,.009,z,29.32,.012,.052,'!#bf9a52')
  for(let i=0;i<14;i++){
    const x=-16.3+2.129*i
    if(x<6||(!sideRail&&x>10))ground.box(x,.009,shuttle?9.98:9.058,.998,.013,.076,'!#aaa59d')
  }
  if(!sideRail)for(let i=0;i<8;i++){
    ground.box(14.622,.009,-10.398+i*1.82,.074,.012,.99,'!#a49f96')
  }
  for(let i=0;i<10;i++){
    ground.box(8.391,.013,6.99+i*.454,2.942,.014,.244,'!#d7ceb7')
    if(!sideRail)ground.box(12.76+.434*i,.013,5.106,.224,.014,1.993,'!#cec7b2')
  }
  ground.box(6.237,.011,8.032,.112,.014,1.915,'!#c0b7a7')
  if(!sideRail)ground.box(10.452,.012,10.134,.111,.015,1.968,'!#bbb6a6')
  if(!sideRail)ground.box(14.709,.012,3.539,4.19,.013,.114,'!#aaa795')
  for(let i=0;i<3;i++){
    const x=[-12.92,-.89,4.47][i]
    ground.shape('disc',x,.014,9.481,.341,.015,.341,'#272832')
    for(let j=-2;j<=2;j++)ground.box(x,.028,9.48+j*.093,.406,.012,.035,'#494550')
  }

  if(sideRail){
    for(let i=0;i<11;i++){
      ground.box(12.31,.164,6.95+i*.427,.181,.328,.412,i%2?'#2a2e3b':'#dfab3d')
    }
    for(const y of [.37,.76])m.box(12.31,y,9.15,.062,.051,4.67,steel)
    for(const z of [6.83,8.35,9.87,11.39])m.box(12.31,.45,z,.078,.73,.079,steel)
  }

  const plaza=mall.id==='klcc'||mall.id==='ioi'||mall.id==='jalil'
  const tower=mall.id==='nu'||mall.id==='midValley'||mall.id==='utama'
  const palms=plaza?[-15.6,-11.3,6.9,10.95]:mall.id==='pavilion'?[-8,4.4,11.2]:
    tower?[-15.8,10.99]:[-15.68,-9.79,5.97,10.93]
  for(const x of palms)if(!hasBridge||x<10)palm(m,x,.15,4.836,rand(.9,1.15))
  for(const [x,z,s] of [[-16.17,.22,1],[11.58,1.43,1],[11.55,-3.225,.927],[11.46,-9.135,1.21]]){
    if(x>0&&(tower||hasBridge))continue
    tree(m,x,.149,z,s)
  }
  for(const x of palms)hedge(m,x,.15,5.413,1.77,.585)
  for(const x of (plaza?[-14.35,-10.73,6.1,11.67]:[-15.81,-7.32,3.75,11.67]))lamp(m,x,6.317)
  if(!hasBridge)for(const z of [-9.457,-3.999,1.127])lamp(m,12.014,z,pi/2)
  for(let i=0;i<29;i++){
    const x=-16.419+i*.995
    if(x>6.373&&x<10.518)continue
    m.shape('pole',x,.411,6.391,.051,.549,.051,'#3c3940')
    m.shape('pole',x,.621,6.391,.054,.067,.054,'!#ffcc77')
  }
  signal(m,10.163,6.251,0,mall.id==='pavilion')
  if(!hasBridge)signal(m,12.23,3.262,pi/2,false)
  const streetName=mall.id==='pavilion'?'Jalan Bukit Bintang':access.kind==='road'?
    (mall.id==='ioi'?'SKVE  →':'Drop-off  →'):access.stop.station
  m.panel(10.969,2.185,6.313,2.414,.418,sign(streetName,'#08536c','#ffffff',false,0))
  if(mall.id!=='pavilion'){
    m.at(-13.51,0,5.28,0,()=>{
      m.box(0,1.584,0,1.13,2.927,.358,'#292436')
      m.panel(0,2.324,.194,1.094,.821,sign(access.kind==='road'?'P':access.stop.line,mall.color))
      m.panel(0,1.751,.194,1.094,.253,sign(access.kind==='road'?'Parking':access.stop.station))
      m.panel(0,1.159,.194,1.094,.851,sign(shuttle||access.kind==='underground'||access.kind==='interchange'?'↘':'→','#172038'))
      m.pool(0,.154,0,1.65,1.55,mall.color)
    })
  }
  walkers(m,32,-2.22,.169,6.032,27.76,.163)
  for(const s of [-1,1]){
    if(s===-1&&mall.id==='pavilion')continue
    walkers(m,12,-2.22+(plaza?10.29:9.1)*s,.155,3.455,plaza?5.01:6.88,.4)
  }
  if(!plaza)for(let i=0;i<11;i++){
    const x=pick([-5.448,.741])+rand(-.5,.5)
    pedestrian(m,x,.153,rand(4.63,5.471),rand(0,tau))
  }
  mist(m,11.757,.201,2.45,.79)
  festival(m,mall.id)
  traffic(m,mall.id==='pavilion',sideRail,shuttle)
}

export function fountain(m:Model,x:number,z:number,crystal=true){
  const w=crystal?2.015:4.51,d=crystal?1.643:1.401
  m.pool(x,.16,z,w*3.25,4.38,'#2958b4')
  m.shape('disc',x,.267,z,w+.161,.245,d+.16,'#554241')
  m.shape('disc',x,.388,z,w+.126,.04,d+.12,'!#e6be90')
  m.shape('disc',x,.43,z,w+.049,.11,d+.048,'#212436')
  ripples(m,x,.496,z,w,d)
  const colors=['#2285ff','#f42472','#ff4db9']
  if(crystal){
    for(let i=0;i<3;i++){
      const y=.773+i*.744,r=1.27-i*.216
      m.shape('disc',x,y-.116,z,.19,.7,.19,'!#b6efff')
      m.shape('bowl',x,y+.239,z,r,.5,r,['#6d9cce','#b6447c','#cd9352'][i])
      for(let k=0;k<15;k++){
        const a=k*tau/15
        m.shape('orb',x+Math.sin(a)*r*.787,y+.36,z+Math.cos(a)*r*.787,r*.453,.89,.194,
          lit(pick([colors[i],'#be4693','#b168bf','#53397e'])),a,.91)
        m.shape('orb',x+Math.sin(a)*r*.975,y+.589,z+Math.cos(a)*r*.975,r*.33,.083,.112,
          lit(colors[i]),a,.87)
      }
      m.glow(x,y+.307,z+r*.94,1.18,colors[i])
      for(let j=0;j<36;j++){
        const a=j*tau/36
        m.shape('rock',x+Math.sin(a)*r*.731,y+.276,z+Math.cos(a)*r*.731,r*.209,.54,.175,lit(pick([colors[i],'#fff4d5','#8779ad','#85caee'])),a,.95)
        const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
        m.rod([X,y+.491,Z],[X,y-.229,Z],rand(.006,.018),lit(pick([colors[i],'#6a9ac2','#94c1ff'])))
      }
    }
  }
  for(let i=0;i<44;i++){
    const a=tau*i/44,X=x+Math.cos(a)*w*.89,Z=z+Math.sin(a)*d*.89
    const color=crystal?pick(['#64bdff','#76acfe','#efaaff']):colors[i%3]
    const height=crystal?rand(.41,.951):rand(.5,2.58)
    m.shape('orb',X,.504,Z,.119,.119,.119,lit(color))
    if(i%3===0)m.glow(X,.531,Z,.741,color)
    for(let n=0;n<6;n++){
      const pt=(k:number):[number,number,number]=>[X+(x-X)*k*.31,.51+4*k*(1-k)*height,Z+(z-Z)*k*.31]
      m.rod(pt(n/6),pt((n+1)/6),.007,lit(color))
    }
  }
  const drops=new Model()
  for(let i=0;i<115;i++){
    const a=rand(0,tau)
    drops.shape('rock',Math.cos(a)*w*.8,rand(.22,.955),Math.sin(a)*d*.8,.029,.04,.029,'!#e7f4ff')
  }
  drops.position.set(x,.54,z);m.add(drops.finish())
  // Ballistic beads follow staggered arcs and re-enter the pool.
  const spray=drops.children[0] as import('three').InstancedMesh
  const initial=spray.instanceMatrix.array.slice()
  m.ticks.push(t=>{
    const a=spray.instanceMatrix.array
    for(let i=0;i<initial.length;i+=16){
      const u=(t*(1.1+.24*Math.sin(i))+i*.279)%1
      const radius=1.13-.39*u
      a[i+12]=initial[i+12]*radius
      a[i+13]=initial[i+13]*4*u*(1-u)
      a[i+14]=initial[i+14]*radius
    }
    spray.instanceMatrix.needsUpdate=true
  })
}

// Separate banks of jets rise in waves across a shallow reflecting pool.
export function symphony(m:Model,x:number,z:number,w:number,d:number,style:'lake'|'walk'|'piazza'){
  const gold=style==='piazza',lake=style==='lake'
  const colors=gold?['#ffd689','#fff4da']:lake?['#72dfff','#e299ff','#ff799b','#fff5dc']:['#38baff','#6c65ff','#ff479d','#56e9ee']
  m.shape('disc',x,.204,z,w+.23,.148,d+.23,'#897568')
  m.shape('disc',x,.294,z,w+.18,.032,d+.18,lit(gold?'#ffe3ae':'#9dcffc'))
  m.shape('disc',x,.326,z,w+.13,.074,d+.13,'#312f38')
  ripples(m,x,.385,z,w,d)
  const count=gold?9:17
  for(let i=0;i<count;i++){
    const u=(i/(count-1)-.5)*1.78,lift=(1-Math.abs(u))**2
    const X=x+w*u,Z=z+Math.cos(u*6)*d*.35
    const color=colors[Math.abs(i-(count-1)/2)%colors.length]
    const jets=new Model()
    for(let k=0;k<5;k++){
      const a=tau*k/5,r=rand(.08,.25),H=rand(.74,1.12)
      const pt=(s:number):[number,number,number]=>[Math.cos(a)*r*(1+s*s),H*s*(2-s),Math.sin(a)*r*(1+s*s)]
      for(let l=0;l<5;l++)jets.rod(pt(l/5),pt((l+1)/5),.013,lit(color))
      for(let j=0;j<6;j++){
        const [xx,yy,zz]=pt(rand(.27,1.3))
        jets.shape('rock',xx+rand(-.07,.07),yy,zz+rand(-.07,.07),.043,.025,.046,'!#d6f7ff')
      }
    }
    jets.position.set(X,.394,Z)
    m.add(jets.finish())
    const h=.73+lift*(gold?1.4:2.75)
    m.ticks.push(t=>{jets.scale.y=h*(.69+.23*Math.sin(t*2.26+i*.85)+.08*Math.cos(t*4.5-i))})
    m.glow(X,.69,Z,1.45,color)
    m.pool(X,.394,Z,.98,1.97,color)
    for(let k=0;k<9;k++)m.box(X+rand(-.19,.19),.397,Z+rand(-.79,.8),rand(.032,.29),.013,.019,lit(color))
  }
  for(let i=0;i<68;i++){
    const a=tau*i/68
    const color=colors[Math.floor(i/6)%colors.length]
    const pt=(v:number):[number,number,number]=>[x+w*Math.sin(a)*(.96-v*.21),.394+2.88*v*(1-v),z+d*Math.cos(a)*(.96-v*.41)]
    for(let k=0;k<5;k++)m.rod(pt(k/5),pt((k+1)/5),.011,lit(color))
  }
}
