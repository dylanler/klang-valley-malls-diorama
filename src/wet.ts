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
  uniforms:{
    reflection:{value:target.texture},
    projection:{value:project},
    grit:{value:noise},
    time:{value:0},
    wetness:{value:1.0},
    rain:{value:0.35},
  },
  vertexShader:`
  varying vec4 clip;
  varying vec3 worldPos;
  varying vec2 surface;
  uniform mat4 projection;
  void main(){
    vec4 point=modelMatrix*vec4(position,1.);
    worldPos=point.xyz;
    clip=projection*point;
    surface=point.xz;
    gl_Position=projectionMatrix*viewMatrix*point;
  }`,
  fragmentShader:`
  varying vec4 clip;
  varying vec3 worldPos;
  varying vec2 surface;
  uniform sampler2D reflection;
  uniform sampler2D grit;
  uniform float time, wetness, rain;
  // Procedural monsoon puddle ripple rings in linear HDR space (no double-gamma)
  vec2 rainRipples(vec2 p, float t){
    vec2 cell = floor(p * 1.45);
    vec2 local = fract(p * 1.45) - 0.5;
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    float age = fract(t * 0.72 + h);
    float r = length(local);
    float ring = sin((r - age * 0.45) * 44.0) * exp(-abs(r - age * 0.45) * 18.0) * (1.0 - age);
    return (r > 0.001 ? local / r : vec2(0.0)) * ring;
  }
  void main(){
    vec2 uv = clip.xy/max(0.001,clip.w)*.5+.5;
    vec3 grain=texture2D(grit,surface*vec2(.032,.082)).rgb-.5;
    vec3 puddle=texture2D(grit,surface*vec2(.007,.018)).rgb-.5;
    float puddleMask = smoothstep(-0.22, 0.34, puddle.g);
    vec3 v = normalize(cameraPosition - worldPos);
    // Physical Schlick Fresnel: deeper obsidian tarmac from above, mirror-bright neon streaks at street angle
    float fresnel = 0.24 + 0.76 * pow(1.0 - clamp(v.y, 0.0, 1.0), 3.2);
    float gloss=clamp((.34+puddle.g*.54+grain.r*.36)*wetness,.08,.96)*fresnel;
    vec2 rip = (rainRipples(surface, time) + rainRipples(surface * 1.7 + 4.3, time * 1.25)) * 0.011 * rain * puddleMask;
    uv+=grain.xy*vec2(.010,.052)+puddle.xy*vec2(.006,.022)+rip;
    vec3 wet=texture2D(reflection,uv).rgb*.48;
    for(int i=1;i<=4;i++){
      vec2 dir=vec2(.0006,.0042)*float(i);
      wet+=(texture2D(reflection,uv+dir).rgb+texture2D(reflection,uv-dir).rgb)*.075;
    }
    // True linear-space obsidian tarmac (prevents double-gamma milky wash in lens.ts)
    vec3 base=vec3(.0065,.0085,.016)*(.78+grain.b*.8+puddle.b*.35)*(1.0 - 0.32 * puddleMask * wetness);
    gl_FragColor=vec4(base+wet*gloss*1.12,1.);
  }`
})
export function setRoadWetness(v:number){road.uniforms.wetness.value=v}
export function setRoadRain(v:number){road.uniforms.rain.value=v}
export let lastMirrorCalls = 0
export let lastMirrorTriangles = 0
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
  road.uniforms.time.value=t
  if(camera.position.y<=0){lastMirrorCalls=0;lastMirrorTriangles=0;return}
  // Match the viewport aspect so road reflections also resolve on tall displays.
  renderer.getDrawingBufferSize(bufferSize)
  if(bufferSize.x<1||bufferSize.y<1)return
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
  lastMirrorCalls=renderer.info.render.calls
  lastMirrorTriangles=renderer.info.render.triangles
  renderer.setRenderTarget(null)
  hide.forEach(i=>i.visible=true)
}
export function disposeWet(){target.dispose();noise.dispose();road.dispose();water.dispose()}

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
