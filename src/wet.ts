import * as T from 'three'
import { rand } from './model'

const reflected = new T.PerspectiveCamera()
const target = new T.WebGLRenderTarget(1,1,{depthBuffer:true})
const project = new T.Matrix4()
const grit = document.createElement('canvas')
grit.width=grit.height=512
const ctx=grit.getContext('2d')!
const pixels=ctx.createImageData(512,512)
for(let i=0;i<pixels.data.length;i+=4){
  pixels.data[i]=rand(0,255); pixels.data[i+1]=rand(0,255)
  pixels.data[i+2]=rand(0,255);pixels.data[i+3]=255
}
ctx.putImageData(pixels,0,0)
const noise=new T.CanvasTexture(grit)
noise.wrapS=noise.wrapT=T.RepeatWrapping

const road = new T.ShaderMaterial({
  uniforms:{reflection:{value:target.texture},projection:{value:project},grit:{value:noise}},
  vertexShader:`
  varying vec4 clip;
  varying vec2 surface;
  uniform mat4 projection;
  void main(){
    vec4 point=modelMatrix*vec4(position,1.);
    clip=projection*point;
    surface=point.xz;
    gl_Position=projectionMatrix*viewMatrix*point;
  }`,
  fragmentShader:`
  varying vec4 clip;
  varying vec2 surface;
  uniform sampler2D reflection;
  uniform sampler2D grit;
  void main(){
    vec2 uv = clip.xy/clip.w*.5+.5;
    vec3 grain=texture2D(grit,surface*vec2(.032,.082)).rgb-.5;
    vec3 puddle=texture2D(grit,surface*vec2(.007,.018)).rgb-.5;
    float gloss=clamp(.43+puddle.g*.58+grain.r*.42,.06,.8);
    uv+=grain.xy*vec2(.012,.065)+puddle.xy*vec2(.007,.027);
    vec3 wet=texture2D(reflection,uv).rgb*.44;
    for(int i=1;i<=4;i++){
      vec2 dir=vec2(.0007,.005)*float(i);
      wet+=(texture2D(reflection,uv+dir).rgb+texture2D(reflection,uv-dir).rgb)*.07;
    }
    vec3 base=vec3(.017,.021,.034)*(.84+grain.b*.9+puddle.b*.4);
    gl_FragColor=vec4(base+wet*gloss,1.);
    #include <colorspace_fragment>
  }`
})
export function asphalt(parent:T.Group){
  const g=new T.Group()
  for(const [x,z,w,d] of [[0,9.1,34,4.8],[14.7,-2.4,4.6,18.2]]){
    const geom=new T.PlaneGeometry(w,d)
    geom.userData.local=true
    const surface=new T.Mesh(geom,road)
    surface.position.set(x,0,z)
    surface.rotation.x=-Math.PI/2
    g.add(surface)
  }
  parent.add(g)
  return g
}

const look=new T.Vector3(),corner=new T.Vector4(),bufferSize=new T.Vector2()

// Only shade texels reachable from the deck and basins, allowing extra room
// for the widest ripple kernel. A near-plane crossing needs the full image.
function reflectionBounds(){
  let bottom=1,top=0
  for(const x of [-17,17])for(const z of [-11.5,11.5])for(const y of [0,.5]){
    corner.set(x,y,z,1).applyMatrix4(project)
    if(corner.w<.08){target.scissorTest=false;return}
    const v=corner.y/corner.w*.5+.5
    bottom=Math.min(bottom,v)
    top=Math.max(top,v)
  }
  target.scissorTest=true
  const lo=Math.floor(Math.max(0,bottom-.12)*target.height)
  const hi=Math.ceil(Math.min(1,top+.12)*target.height)
  target.scissor.set(0,lo,target.width,hi-lo)
}
export function mirror(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,hide:T.Group[],t:number){
  water.uniforms.time.value=t
  if(camera.position.y<=0)return
  // Match the viewport aspect so road reflections also resolve on tall displays.
  renderer.getDrawingBufferSize(bufferSize)
  const ratio=Math.min(1,1280/bufferSize.x,848/bufferSize.y)
  if(target.width===1&&renderer.extensions.has('EXT_color_buffer_float'))target.texture.type=T.HalfFloatType
  target.setSize(Math.max(1,Math.round(bufferSize.x*ratio)),Math.max(1,Math.round(bufferSize.y*ratio)))
  reflected.projectionMatrix.copy(camera.projectionMatrix)
  reflected.projectionMatrix.elements[9]*=-1
  reflected.position.copy(camera.position)
  reflected.position.y*=-1
  camera.getWorldDirection(look)
  look.y*=-1
  reflected.lookAt(look.add(reflected.position))
  reflected.updateMatrixWorld()
  project.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
  reflectionBounds()
  hide.forEach(i=>i.visible=false)
  renderer.setRenderTarget(target)
  renderer.render(scene,reflected)
  renderer.setRenderTarget(null)
  hide.forEach(i=>i.visible=true)
}

// The shallow basins share the street's planar capture. Layer 1 excludes
// this sampling pass from its own reflection texture.
const water=new T.ShaderMaterial({
  uniforms:{...road.uniforms,time:{value:0}},
  vertexShader:road.vertexShader,
  fragmentShader:`
    uniform sampler2D grit,reflection;
    uniform float time;
    varying vec4 clip;
    varying vec2 surface;
    void main(){
      vec2 uv = clip.xy/clip.w*.5+.5;
      vec2 p = surface*vec2(.056,.124);
      vec2 a=texture2D(grit,p+vec2(.0023,.008)*time).rg-.5;
      vec2 b=texture2D(grit,p*.354+vec2(.008,-.005)*time).gb-.5;
      float line=sin(24.*surface.y+14.*b.x-5.2*time+cos(surface.x*9.));
      vec2 n=.5*a+.5*b+vec2(.04,.08)*line;
      vec3 color=texture2D(reflection,uv+n*vec2(.034,.162)).rgb;
      float glint=smoothstep(.33,.53,n.g+.1*line);
      vec3 tint=vec3(.007,.081,.151)+vec3(.005,.18,.31)*(.4+n.g);
      gl_FragColor=vec4(tint+.61*color+glint*vec3(.87,1.95,2.82),1.);
    }`
})
export function ripples(parent:T.Group,x:number,y:number,z:number,w:number,d:number){
  const g=new T.CircleGeometry(1,72)
  g.userData.local=true
  const surface=new T.Mesh(g,water)
  surface.layers.set(1)
  surface.rotation.x=-Math.PI/2
  surface.position.set(x,y,z)
  surface.scale.set(w,d,1)
  parent.add(surface)
}
