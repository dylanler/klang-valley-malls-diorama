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
    light:{value:null as T.Texture|null},size:{value:size},range:{value:range},sky:{value:sky},pan:{value:pan}},
  fragmentShader:`
    varying vec2 coord;
    uniform sampler2D frame,depth,light,sky;
    uniform vec2 size,range,pan;
    float z(vec2 uv){
      return 16.8/(210.-texture2D(depth,uv).r*209.92);
    }
    float occlusion(float center, float noise){
      vec2 rot=vec2(cos(noise*6.28),sin(noise*6.28));
      float occ=0.;
      float pixel=max(.0002,center*range.x/size.y);
      for(int k=0;k<8;k++){
        float radius=(1.6+float(k)*1.5)*size.y/900.;
        vec2 d=rot*radius/size;
        float left=center-z(coord+d);
        float right=center-z(coord-d);
        float norm=pixel*radius;
        float drop=clamp((left+right)/norm-.15,0.,1.);
        occ+=drop*(1.-smoothstep(.4,2.3,max(abs(left),abs(right))));
        rot=mat2(.362,.932,-.932,.362)*rot;
      }
      return 1.-occ*.085;
    }
    vec3 diffusion(float lod){
      vec2 d=vec2(-.85,.85)*exp2(lod)/size;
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
        c=pow(max(vec3(0.),c),vec3(1.05,1.055,1.046))*vec3(1.,.975,1.);
      }
      float scale=log2(size.y/900.);
      vec3 bloom=diffusion(1.2+scale)*.125+diffusion(2.8+scale)*.22+diffusion(4.6+scale)*.31;
      gl_FragColor=vec4(c+bloom+pixel.a*vec3(.0006,.0012,.0032),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec2 p=coord-.5;
      vec2 st=p*vec2(clamp(.64*size.x/size.y,.26,.96),.96)+.5+pan;
      vec3 bg=texture2D(sky,st).rgb*vec3(.76,.79,.91);
      bg*=1.-.34*exp(-dot(p*vec2(2.8,3.),p*vec2(2.8,3.)));
      gl_FragColor.rgb+=bg*(1.-pixel.a);
      float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
      gl_FragColor.rgb=mix(vec3(l),gl_FragColor.rgb,1.09);
      gl_FragColor.rgb*=1.-.29*smoothstep(.18,.5,dot(p,p));
      gl_FragColor.rgb+=(noise-.5)*.013;
    }`
})
let frame:T.WebGLRenderTarget,bright:T.WebGLRenderTarget
const post=new FullScreenQuad(lens)
export function expose(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,yaw:number,pitch:number){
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
  renderer.getDrawingBufferSize(size)
  frame.setSize(size.x,size.y)
  bright.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
  range.x=2*Math.tan(camera.fov*Math.PI/360)
  pan.set(-Math.sin(yaw-.41)*.019,.014*Math.sin(.3-pitch))
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  renderer.setRenderTarget(bright)
  post.material=peaks
  post.render(renderer)
  renderer.setRenderTarget(null)
  post.material=lens
  post.render(renderer)
}
