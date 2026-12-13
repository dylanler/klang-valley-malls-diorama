import * as T from 'three'

// The horizon and light banks are in linear radiance units. Keep the small, bright
// sources in the probe so polished brass picks up individual shop windows.
export function lightCity(renderer:T.WebGLRenderer,scene:T.Scene){
  const w=512,h=w/2, pixels=new Float32Array(w*h*4)
  const rgb=(hex:string)=>new T.Vector3().fromArray(new T.Color(hex).toArray())
  const color=new T.Vector3(), sky=rgb('#778bc9'), floor=rgb('#402e43')
  const amber=rgb('#ff9752'),blue=rgb('#81bdff')
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=y/h-.5,a=x/w*Math.PI*2
    color.copy(v>0?sky:floor).multiplyScalar(v>0?.95:.46)
    color.addScaledVector(amber,Math.exp(-135*v*v)*.76)
    if(v>-.13&&v<.124+.09*Math.sin(Math.floor(x/23)*51)){
      color.multiplyScalar(.12)
      if(x%5<3&&y%4<2&&Math.sin(Math.floor(x/5)*113+Math.floor(y/4)*29)>.25){
        color.addScaledVector(x%43<29?amber:blue,4.4)
      }
    }
    if(Math.abs(v-.21)<.036&&Math.cos(a*6.0)>.67)color.addScaledVector(blue,5)
    if(Math.cos(a*11)>.977&&v>-.13&&v<.19)color.addScaledVector(x%67<40?amber:blue,8)
    pixels.set([color.x,color.y,color.z,1],4*(y*w+x))
  }
  const panorama=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType)
  panorama.mapping=T.EquirectangularReflectionMapping
  panorama.needsUpdate=true
  const pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromEquirectangular(panorama).texture
  scene.environmentIntensity=.53
  panorama.dispose()
  pmrem.dispose()

  const key=new T.DirectionalLight(0xffcd9a,2.36)
  key.position.set(-16,30,20)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-24,right:24,top:25,bottom:-20,near:1,far:80})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(2048,2048)
  key.shadow.bias=-.00018
  key.shadow.normalBias=.032
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const rim=new T.DirectionalLight(0x70aaff,2.05)
  rim.position.set(8,9,-12)
  const fill=new T.DirectionalLight(0xffac99,.56)
  fill.position.set(10,-1,13)
  scene.add(key,rim,fill,new T.HemisphereLight(0xb8cfff,0xb47785,.38))
}

type Finish='stone'|'brass'|'enamel'|'leaf'|'paving'|'slate'|'ceramic'
const library=new Map<Finish,T.MeshStandardMaterial>()
const types:Record<Finish,[number,number,number]>={
  stone:[.08,.79,.014], brass:[.79,.39,.002], enamel:[.46,.27,.0015],
  leaf:[.01,.64,.004], paving:[.07,.47,.011], slate:[.21,.74,.009],ceramic:[.12,.36,.007]
}
function maps(kind:Finish){
  const size=256, tiled=['slate','paving','ceramic'].includes(kind)
  const [metalness,roughness,bumpScale]=types[kind]
  let seed=12683
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const make=(albedo:boolean)=>{
    const c=document.createElement('canvas')
    c.width=c.height=size
    const ctx=c.getContext('2d')!,im=ctx.createImageData(size,size)
    const cells=Array.from({length:64},random)
    for(let i=0;i<size*size;i++){
      const x=i%size,y=i>>8, row=kind==='ceramic'?16:32
      const brushed=kind==='brass'
      const grain=random()-.5, shade=Math.sin(.098175*x+Math.sin(y*.049))*Math.sin(y*.07363)
      const tooth=brushed?Math.sin(y*19.8)*.34+grain*.53:grain+shade*.26
      const edge=tiled&&(x%32===0||y%row===0)
      const tile=tiled?cells[((y/row|0)*8+(x>>5))%64]-.5:0
      const intensity=kind==='enamel'?5:brushed?25:38
      const v=albedo?(edge?140:238+intensity*tooth+tile*41):(edge?34:157+tooth*103+tile*84)
      im.data.set([v,albedo?v:edge?255:205+tooth*65+tile*38,v,255],i*4)
    }
    ctx.putImageData(im,0,0)
    const texture=new T.CanvasTexture(c)
    if(albedo)texture.colorSpace=T.SRGBColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.anisotropy=tiled?8:2
    return texture
  }
  // Red stores relief and green stores microsurface roughness.
  const micro=make(false)
  const mat=new T.MeshStandardMaterial({map:make(true),roughnessMap:micro,bumpMap:micro,bumpScale,roughness,metalness})
  if(!tiled){
    // Use the size of each instance for texel density, keeping UVs attached to moving objects.
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
        #ifdef USE_INSTANCING
          vec3 p = position * vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec3 n = abs(normal);
          vec2 st = (n.y>.7 ? p.xz : n.x>.7 ? p.zy : p.xy) * .63;
          vMapUv = vRoughnessMapUv = vBumpMapUv = st;
        #endif`)
    }
  }else mat.side=T.DoubleSide
  return mat
}
export function finish(kind:Finish){
  if(!library.has(kind))library.set(kind,maps(kind))
  return library.get(kind)!
}
