import * as T from 'three'
import {Model,painting,pi,tau,rand} from './model'
import {champagne,bronze,line,highlight,type Point} from './facade'
import {sign} from './paint'

// Woven eight-point bunga motifs alternate with the stepped borders.
export function songket(){
  return painting('songket',1024,256,(c,w,h)=>{
    c.fillStyle='#0d2339'
    c.fillRect(0,0,w,h)
    c.lineWidth=3
    for(const y of [4,14,31,225,242,252]){
      c.fillStyle='#bb7940'
      c.fillRect(0,y,w,3)
    }
    for(let i=0;i<=8;i++){
      c.save()
      c.translate(i*128,128)
      for(let j=0;j<8;j++){
        c.rotate(pi/4)
        c.fillStyle=j%2?'#db8846':'#fddd8e'
        c.beginPath()
        c.moveTo(0,7);c.lineTo(-10,27);c.lineTo(0,52);c.lineTo(10,27);c.fill()
        c.fillStyle='#2b4452'
        c.fillRect(-3,21,6,10)
        for(let n=0;n<6;n++){
          c.fillStyle='#afb582'
          c.fillRect(n*11,62-n*11,6,6)
        }
      }
      for(const y of [-94,70]){
        c.strokeStyle='#d79959'
        for(let j=-2;j<2;j++){
          c.strokeRect(j*32+4,y,24,24)
          c.fillStyle='#359490';c.fillRect(j*32+10,y+6,12,12)
        }
      }
      c.restore()
    }
    c.fillStyle='#160c2475'
    for(let i=0;i<w;i+=4)c.fillRect(i,0,1,h)
  })
}

function jalur(){
  return painting('Jalur Gemilang',560,280,(c,w,h)=>{
    c.fillStyle='#fff7ec';c.fillRect(0,0,w,h)
    c.fillStyle='#ed1939'
    for(let i=0;i<7;i++)c.fillRect(0,i*40,w,20)
    c.fillStyle='#082878';c.fillRect(0,0,280,160)
    const disc=(x:number,r:number,color:string)=>{
      c.fillStyle=color;c.beginPath();c.arc(x,80,r,0,tau);c.fill()
    }
    disc(112,62,'#ffdc41');disc(127,54,'#082878')
    c.beginPath()
    for(let j=0;j<28;j++){
      const a=j*pi/14,r=j%2?21:49
      c.lineTo(180+Math.sin(a)*r,80-Math.cos(a)*r)
    }
    c.fillStyle='#ffdc41';c.fill()
  }) as T.MeshBasicMaterial
}

export function flag(m:Model,x:number,y:number,z:number,size=1){
  m.rod([x,y,z],[x,y+3.25*size,z],.039*size,champagne)
  m.shape('orb',x,y+3.28*size,z,.16*size,.16*size,.16*size,highlight)
  const cloth=new T.PlaneGeometry(1,1,24,10)
  const fabric=new T.MeshStandardMaterial({map:jalur().map,emissiveMap:jalur().map,emissive:0xffffff,
    emissiveIntensity:.44,side:T.DoubleSide,roughness:.7})
  fabric.userData.local=cloth.userData.local=true
  const mesh=new T.Mesh(cloth,fabric)
  mesh.position.set(x,y+3.15*size,z)
  mesh.scale.setScalar(size)
  m.add(mesh)
  const {position,uv}=cloth.attributes
  m.ticks.push(t=>{
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=uv.getY(i),phase=t*3.15+x+v*.5
      const wave=Math.sin(u*9-phase)+.28*Math.sin(u*19-phase*1.7)
      position.setXYZ(i,u*2.46,(v-1)*1.28-.21*u+.092*u*wave,u*(wave*.29+.43+.25*Math.sin(phase*.38)))
    }
    position.needsUpdate=true
    cloth.computeVertexNormals()
  })
}

function silk(){
  const shade=painting('lantern',512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [i,col] of ['#6b091d','#ef0b12','#ff3017','#ff421c','#ed2518','#8a0612'].entries())g.addColorStop(i/5,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<24;i++){
      const x=w*i/24
      c.fillStyle='#7c031399';c.fillRect(x,0,2,h)
      c.fillStyle='#ffb63285';c.fillRect(x+2,0,2,h)
    }
    for(const y of [30,39,217,226]){
      c.fillStyle='#fdda66';c.fillRect(0,y,w,4)
    }
    for(let i=0;i<=8;i++){
      c.save();c.translate(i*64,128);c.scale(.73,1.6);c.rotate(pi/4)
      c.strokeStyle='#ffcb5a';c.lineWidth=3;c.strokeRect(-21,-21,42,42)
      c.fillStyle='#ffce62';c.fillRect(-8,-8,16,16);c.restore()
    }
  }) as T.MeshBasicMaterial
  shade.color.setRGB(2.46,1.62,1.15)
  return shade
}

function garland(m:Model,x1:number,x2:number,y:number,z:number,count:number,drop:number){
  const at=(u:number):Point=>[x1+(x2-x1)*u,y-drop*4*u*(1-u),z]
  for(const x of [x1,x2]){
    m.rod([x,.15,z],[x,y+.12,z],.041,bronze)
    m.shape('orb',x,y+.14,z,.15,.21,.15,highlight)
  }
  line(m,24,at,.017,'#34202c')
  for(let j=1;j<count*6;j++){
    const [x,Y,Z]=at(j/(count*6))
    m.shape('orb',x,Y-.06,Z,.063,.08,.063,'!#fff5ab')
    m.glow(x,Y-.069,Z,.39,'#ffba45')
  }
  const row=new Model()
  // A lathed paper shell with a slightly flattened top and bottom.
  const shell=new T.LatheGeometry([[.11,-.31],[.23,-.248],[.31,-.14],[.338,0],[.31,.14],[.23,.248],[.11,.31]].map(v=>new T.Vector2(...v)),28)
  shell.userData.local=true
  const lanterns=new T.InstancedMesh(shell,silk(),count)
  const phases:number[]=[]
  for(let i=0;i<count;i++){
    const u=(i+.5)/count
    phases.push(rand(.62,1.32))
    row.at(i*3,0,0,0,()=>{
      row.rod([0,0,0],[0,-.24,0],.013,bronze)
      for(const k of [-1,1]){
        row.shape('pole',0,-.505+.31*k,0,.143,.083,.143,'#532327')
        row.shape('pole',0,-.505+.346*k,0,.145,.021,.145,highlight)
      }
      row.shape('point',0,-1,0,.058,.34,.058,'!#ed3420')
      row.shape('orb',0,-.893,0,.086,.086,.086,highlight)
      row.glow(0,-.5,.16,1.92,'#ff3720')
    })
    const [x,,Z]=at(u)
    m.pool(x,.16,Z,2.3,1.51,'#b52c19')
  }
  m.add(row.finish(),lanterns)
  const parts=row.children.map(o=>{
    const mesh=o as T.InstancedMesh
    mesh.frustumCulled=false
    return {mesh,initial:mesh.instanceMatrix.array.slice()}
  })
  const tmp=new T.Matrix4(),joint=new T.Matrix4()
  m.ticks.push(t=>{
    for(let i=0;i<count;i++){
      const [x,h,Z]=at((i+.5)/count)
      const a=.127*Math.sin(t*2.1*phases[i]+x)+.078*Math.sin(t*1.87+x*.71)
      joint.makeRotationZ(a).setPosition(x,h,Z)
      lanterns.setMatrixAt(i,tmp.makeTranslation(0,-.505,0).premultiply(joint))
      for(const {mesh,initial} of parts){
        for(let j=0;j<mesh.count;j++){
          if(Math.round(initial[j*16+12]/3)!==i)continue
          tmp.fromArray(initial,j*16)
          tmp.elements[12]-=i*3
          mesh.setMatrixAt(j,tmp.premultiply(joint))
        }
        mesh.instanceMatrix.needsUpdate=true
      }
    }
    lanterns.instanceMatrix.needsUpdate=true
  })
}

export function festival(m:Model,id:string){
  if(id!=='nu'){
    garland(m,-15.92,-7.45,5.07,5.18,6,.91)
    garland(m,3.64,11.82,4.83,5.24,6,.77)
  }
  if(id==='pavilion'){
    flag(m,7.63,11.99,-1.11,1.01)
  }else flag(m,-11.79,.15,4.47,1.18)
  // Wayfinding blade beside the crossing.
  m.box(10.97,1.81,6.31,2.44,.24,.06,'#142238')
  m.panel(10.97,1.81,6.35,2.39,.22,sign('←  Laluan Pejalan Kaki','#142238','#ffe9b7'))
}
