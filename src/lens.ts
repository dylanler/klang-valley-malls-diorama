import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

const size=new T.Vector2(),range=new T.Vector2(),pan=new T.Vector2()
const sky=new T.TextureLoader().load('/twilight.webp')
const vertexShader=`
  varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`
const settings={depthTest:false,depthWrite:false,vertexShader}

// Isolate HDR peaks before filtering. The resulting mip chain spreads small light
// sources without picking up sky or unlit signs from the rest of the photograph.
const peaks=new T.ShaderMaterial({
  ...settings,uniforms:{frame:{value:null as T.Texture|null},size:{value:size},cutoff:{value:1.025}},
  fragmentShader:`
    varying vec2 coord;
    uniform sampler2D frame;
    uniform vec2 size;
    uniform float cutoff;
    vec3 peak(vec2 d){
      vec3 c=texture2D(frame,coord+d/size).rgb;
      if(any(isnan(c)))return vec3(0.);
      c=clamp(c,vec3(0.),vec3(4.));
      float l=max(max(c.r,c.g),c.b);
      return c*smoothstep(cutoff*.72,cutoff*1.4,l);
    }
    void main(){
      vec2 d=vec2(.5,-.5);
      gl_FragColor=vec4(.25*(peak(d.xx)+peak(d.xy)+peak(d.yx)+peak(d.yy)),1.);
    }`
})
const lens=new T.ShaderMaterial({
  ...settings,
  uniforms:{frame:{value:null as T.Texture|null},depth:{value:null as T.Texture|null},
    light:{value:null as T.Texture|null},size:{value:size},range:{value:range},sky:{value:sky},pan:{value:pan},
    bloomScale:{value:1.0},bokehDim:{value:0.86},moodTint:{value:new T.Vector3(1.0,1.0,1.0)},bgTint:{value:new T.Vector3(0.70,0.74,0.88)}},
  fragmentShader:`
    varying vec2 coord;
    uniform sampler2D frame,depth,light,sky;
    uniform vec2 size,range,pan;
    uniform float bloomScale, bokehDim;
    uniform vec3 moodTint, bgTint;
    float z(vec2 uv){
      float d=clamp(texture2D(depth,uv).r,0.,0.9999);
      return 16.8/max(0.001,210.-d*209.92);
    }
    float occlusion(float center, float noise){
      vec2 rot=vec2(cos(noise*6.28),sin(noise*6.28));
      float occ=0.;
      float pixel=max(.0002,center*range.x/max(1.,size.y));
      for(int k=0;k<8;k++){
        float radius=(1.6+float(k)*1.5)*size.y/900.;
        vec2 d=rot*radius/max(vec2(1.),size);
        float left=center-z(coord+d);
        float right=center-z(coord-d);
        float norm=max(.0001,pixel*radius);
        float drop=clamp((left+right)/norm-.15,0.,1.);
        occ+=drop*(1.-smoothstep(.4,2.3,max(abs(left),abs(right))));
        rot=mat2(.362,.932,-.932,.362)*rot;
      }
      return 1.-occ*.088;
    }
    vec3 diffusion(float lod){
      vec2 d=vec2(-.85,.85)*exp2(lod)/max(vec2(1.),size);
      return .25*(textureLod(light,coord+d.xx,lod).rgb+textureLod(light,coord+d.xy,lod).rgb
        +textureLod(light,coord+d.yy,lod).rgb+textureLod(light,coord+d.yx,lod).rgb);
    }
    void main(){
      vec4 pixel=texture2D(frame,coord);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      pixel.a=clamp(pixel.a,0.,1.);
      vec3 c=clamp(pixel.rgb,vec3(0.),vec3(12.));
      if(pixel.a>.01){
        c*=occlusion(z(coord),noise);
        c=pow(max(vec3(0.),c),vec3(1.05,1.055,1.046))*vec3(1.,.98,1.)*moodTint;
      }
      float scale=log2(max(1.,size.y)/900.);
      vec3 bloom=(diffusion(1.2+scale)*.125+diffusion(2.8+scale)*.22+diffusion(4.6+scale)*.31)*bloomScale;
      gl_FragColor=vec4(c+bloom+pixel.a*vec3(.0005,.0010,.0028),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec2 p=coord-.5;
      vec2 st=p*vec2(clamp(.64*size.x/max(1.,size.y),.26,.96),.96)+.5+pan;
      // Deeper halo contrast mask frames the floating architectural cutaway like an obsidian jewel box
      vec3 bg=texture2D(sky,st).rgb*bgTint*bokehDim;
      bg*=1.-.42*exp(-dot(p*vec2(2.4,2.6),p*vec2(2.4,2.6)));
      gl_FragColor.rgb+=bg*(1.-pixel.a);
      float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
      gl_FragColor.rgb=mix(vec3(l),gl_FragColor.rgb,1.095);
      gl_FragColor.rgb*=1.-.31*smoothstep(.16,.5,dot(p,p));
      gl_FragColor.rgb+=(noise-.5)*.011;
    }`
})
let frame:T.WebGLRenderTarget,bright:T.WebGLRenderTarget
const post=new FullScreenQuad(lens)
export let lastLensCalls = 0
export let lastLensTriangles = 0
export function setLensBloom(v:number){lens.uniforms.bloomScale.value=v}
export function setLensBokeh(v:number){lens.uniforms.bokehDim.value=v}
export function setLensMood(index:number){
  const grades:[number[],number[]][]=[
    [[1.0,1.0,1.0],[0.70,0.74,0.88]],
    [[0.90,0.98,1.12],[0.48,0.58,0.82]],
    [[1.12,0.96,0.88],[0.92,0.62,0.66]],
    [[0.98,0.94,1.14],[0.72,0.44,0.92]],
  ]
  const [m,b]=grades[index]??grades[0]
  lens.uniforms.moodTint.value.set(m[0],m[1],m[2])
  lens.uniforms.bgTint.value.set(b[0],b[1],b[2])
}
export function disposeLens(){
  frame?.dispose()
  bright?.dispose()
  peaks.dispose()
  lens.dispose()
  post.dispose()
}
export function expose(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,yaw:number,pitch:number){
  renderer.getDrawingBufferSize(size)
  if(size.x<1||size.y<1)return
  if(!frame){
    const hdr=renderer.extensions.has('EXT_color_buffer_float')
    const type=hdr?T.HalfFloatType:T.UnsignedByteType
    frame=new T.WebGLRenderTarget(1,1,{type,samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
    bright=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    if(!hdr)peaks.uniforms.cutoff.value=.79
    peaks.uniforms.frame.value=lens.uniforms.frame.value=frame.texture
    lens.uniforms.depth.value=frame.depthTexture
    lens.uniforms.light.value=bright.texture
  }
  frame.setSize(size.x,size.y)
  bright.setSize(Math.max(1,Math.ceil(size.x/2)),Math.max(1,Math.ceil(size.y/2)))
  range.x=2*Math.tan(camera.fov*Math.PI/360)
  pan.set(-Math.sin(yaw-.41)*.019,.014*Math.sin(.3-pitch))
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  let calls=renderer.info.render.calls
  let tris=renderer.info.render.triangles
  renderer.setRenderTarget(bright)
  post.material=peaks
  post.render(renderer)
  calls+=renderer.info.render.calls; tris+=renderer.info.render.triangles
  renderer.setRenderTarget(null)
  post.material=lens
  post.render(renderer)
  lastLensCalls=calls+renderer.info.render.calls
  lastLensTriangles=tris+renderer.info.render.triangles
}
