import * as T from 'three'
import {finish} from './finishes'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Triple = [number,number,number]
export const pi = Math.PI, tau = pi * 2
let seed = 1
export function reseed(i:number) { seed = 43431 + i * 13789 }
export function rand(a=0,b=1){
  seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
  return a + (b-a)*seed/4294967296
}
export function pick<T>(list:T[]) {return list[Math.floor(rand(0,list.length))]}
export const lit = (color:string)=>'!'+color
const origin = new T.Vector3()
const scale = new T.Vector3()
const q = new T.Quaternion()
const rot = new T.Euler()
const up = new T.Vector3(0,1,0)
const matrix = new T.Matrix4()
const unit = new T.Vector3(1,1,1)

export const geometry = {
  block:new T.BoxGeometry(),
  rounded:new RoundedBoxGeometry(1,1,1,2,0.16),
  soft:new RoundedBoxGeometry(1,1,1,1,.14),
  orb:new T.IcosahedronGeometry(.5,1),
  rock:new T.IcosahedronGeometry(.5,0),
  plane:new T.PlaneGeometry(),
  pole:new T.CylinderGeometry(1,1,1,12),
  disc:new T.CylinderGeometry(1,1,1,40),
  point:new T.CylinderGeometry(.02,1,1,12),
  pyramid:new T.CylinderGeometry(0,1,1,4),
  bowl:new T.CylinderGeometry(1,.38,1,32),
  taper:new T.CylinderGeometry(.62,1,1,10)
}
export type Shape = keyof typeof geometry
const flat=new T.MeshBasicMaterial({color:new T.Color(1.85,1.85,1.85)})
const metal=new Set(['#d3a16d','#684432','#9ba9b8','#916853','#86715c','#6b6767','#d1a57a','#b49068','#a2adb9','#a59a85','#383646','#91837c','#635456','#6e6260','#bdc1c5','#c4c8cf'])
const matte=finish('stone')
let maxAniso = 8
export function setMaxAnisotropy(n: number) { maxAniso = Math.max(4, Math.min(16, n || 8)) }
const batches = new Map<string,T.Material>()
export function painting(key:string,w:number,h:number,draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void, opacity=1, add=false){
  if(batches.has(key)) return batches.get(key)!
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d')!,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=maxAniso
  const mat=/^(glass|tower|store)\d+$/.test(key)
    ? new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.73,
      color:0x8895ac,roughness:.23,metalness:.16,side:T.DoubleSide})
    : new T.MeshBasicMaterial({map,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending,forceSinglePass:true})
  batches.set(key,mat)
  return mat
}
export function halo(add=true){
  return painting(add?'aura':'shade',128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [p,x] of (add?[[0,1],[.08,.74],[.25,.31],[.55,.083],[1,0]]:[[0,.95],[.35,.76],[.68,.28],[1,0]])){
      g.addColorStop(p,'rgba(255,255,255,'+x+')')
    }
    c.fillStyle=g;c.fillRect(0,0,w,h)
  },.999,add)
}
type Batch={shape:T.BufferGeometry,mat:T.Material,transforms:number[],colors:number[]}
const currentColor = new T.Color()

// Static details share draw calls by geometry and finish, including panels with the same artwork.
export class Model extends T.Group {
  private parts=new Map<string,Batch>()
  private frame=new T.Matrix4()
  private flares:number[]=[]
  ticks:((t:number)=>void)[]=[]
  animate(t:number){for(const update of this.ticks) update(t)}
  at(x:number,y:number,z:number,yaw:number,build:()=>void,size=1){
    const frame=this.frame
    this.frame=frame.clone().multiply(matrix.compose(origin.set(x,y,z),q.setFromAxisAngle(up,yaw),scale.setScalar(size)))
    build()
    this.frame=frame
  }
  private push(shape:Shape, color:string, mat?:T.Material){
    const luminous=color.startsWith('!')
    if(!mat)mat=luminous?flat:metal.has(color)?finish('brass'):shape==='rounded'?finish('enamel'):matte
    const key=shape+mat.uuid
    let batch=this.parts.get(key)
    if(!batch) {
      batch={shape:geometry[shape],mat,transforms:[],colors:[]}
      this.parts.set(key,batch)
    }
    matrix.premultiply(this.frame)
    batch.transforms.push(...matrix.elements)
    currentColor.set(luminous?color.slice(1):color)
    batch.colors.push(currentColor.r,currentColor.g,currentColor.b)
  }
  shape(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw=0,rx=0,rz=0,material?:T.Material){
    matrix.compose(origin.set(x,y,z),q.setFromEuler(rot.set(rx,yaw,rz,'YXZ')),scale.set(w,h,d))
    this.push(shape,color,material)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,yaw=0,rx=0,rz=0){
    this.shape('block',x,y,z,w,h,d,color,yaw,rx,rz)
  }
  rod(start:Triple,end:Triple,r:number,color:string,kind:Shape='pole'){
    const dir=scale.set(end[0]-start[0],end[1]-start[1],end[2]-start[2])
    const len=dir.length()
    if(!len)return
    origin.set(...start).addScaledVector(dir,.5)
    q.setFromUnitVectors(up,dir.normalize())
    matrix.compose(origin,q,scale.set(r,len,r))
    this.push(kind,color)
  }
  panel(x:number,y:number,z:number,w:number,h:number,material:T.Material,yaw=0,tint='#ffffff',rx=0){
    this.shape('plane',x,y,z,w,h,1,tint,yaw,rx,0,material)
  }
  pool(x:number,y:number,z:number,w:number,d:number,color='#000000',yaw=0){
    this.panel(x,y,z,w,d,halo(color!=='#000000'),yaw,color,-pi/2)
  }
  glow(x:number,y:number,z:number,size:number,color='#ffab57'){
    origin.set(x,y,z).applyMatrix4(this.frame)
    currentColor.set(color)
    this.flares.push(origin.x,origin.y,origin.z,size*this.frame.getMaxScaleOnAxis(),currentColor.r,currentColor.g,currentColor.b)
  }
  finish(clip=false){
    const clippings=[new T.Plane(new T.Vector3(1,0,0),17),new T.Plane(new T.Vector3(-1,0,0),17),new T.Plane(new T.Vector3(0,0,1),11.5),new T.Plane(new T.Vector3(0,0,-1),11.5)]
    for(const {shape,mat,transforms,colors} of this.parts.values()){
      const material=clip?mat.clone():mat
      if(clip){material.clippingPlanes=clippings;material.userData.local=true;material.onBeforeCompile=mat.onBeforeCompile}
      const mesh=new T.InstancedMesh(shape,material,transforms.length/16)
      mesh.instanceMatrix.array.set(transforms)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
      mesh.receiveShadow=mat instanceof T.MeshStandardMaterial
      mesh.castShadow=mesh.receiveShadow&&!clip&&shape!==geometry.plane
      this.add(mesh)
    }
    this.parts.clear()
    if(this.flares.length){
      const mat=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`
        varying vec2 vUv;
        varying vec3 col;
        void main(){
          vec4 mv=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          mv.xy+=position.xy*instanceMatrix[0].x;
          gl_Position=projectionMatrix*mv;
          col=instanceColor; vUv=uv*2.-1.;
          ${clip?'vec3 center=(modelMatrix*instanceMatrix)[3].xyz; if(abs(center.x)>17.||abs(center.z)>11.5)gl_Position.w=-1.;':''}
        }`,
        fragmentShader:`
        varying vec2 vUv;
        varying vec3 col;
        void main(){
          float d=length(vUv);
          float a=max(0.,1.-d);
          gl_FragColor=vec4(col,a*a*a*.6+a*exp(-11.*d)*.4);
          #include <colorspace_fragment>
        }`
      })
      mat.userData.local=true
      const mesh=new T.InstancedMesh(geometry.plane,mat,this.flares.length/7)
      for(let i=0;i<mesh.count;i++){
        const [x,y,z,s,r,g,b]=this.flares.slice(i*7,i*7+7)
        mesh.setMatrixAt(i,matrix.makeScale(s,s,1).setPosition(x,y,z))
        mesh.setColorAt(i,currentColor.setRGB(r,g,b))
      }
      mesh.renderOrder=5
      this.add(mesh)
      this.flares=[]
    }
    return this
  }
  release(){
    this.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose()
      if((o instanceof T.Mesh || o instanceof T.Sprite) && o.material.userData.local)o.material.dispose()
      if(o instanceof T.Mesh && o.geometry.userData.local)o.geometry.dispose()
    })
  }
}

export function makeMesh(parent:T.Group,geom:T.BufferGeometry,color:string){
  const mat=color.startsWith('!')?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,roughness:.35,metalness:.47})
  geom.userData.local=mat.userData.local=true
  const mesh=new T.Mesh(geom,mat)
  parent.add(mesh)
  return mesh
}
export function curve(parent:T.Group,pts:Triple[],radius:number,color:string,closed=false){
  return makeMesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(i=>new T.Vector3(...i)),closed),pts.length*3,radius,6,closed),color)
}
export const one=unit
