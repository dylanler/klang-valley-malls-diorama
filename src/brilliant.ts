import * as T from 'three'
import {Model,tau} from './model'
import type { Point } from './facade'

// Brilliant cut with a table, alternating kite and star facets, a narrow
// girdle and two rows of pavilion facets. Every face needs its own normal.
export function brilliant(m:Model,position:Point){
  const faces:number[]=[],colors:number[]=[]
  const ring=(i:number,r:number,y:number):Point=>[r*Math.sin(i*tau/16),y,r*Math.cos(i*tau/16)]
  const palette=['#499eff','#0a3db9','#39ecff','#7163fa','#fca7f6','#fefbff','#132084','#00e0ff','#daedff','#9363ef','#006cfc','#f6faff']
  let k=0
  function facet(...v:Point[]){
    const tint=new T.Color(palette[(k++*7)%palette.length])
    for(let i=2;i<v.length;i++){
      faces.push(...v[0],...v[i-1],...v[i])
      for(let j=0;j<3;j++)colors.push(tint.r,tint.g,tint.b)
    }
  }
  for(let i=0;i<16;i+=2){
    const table=(u:number)=>ring(i+u,.56,.42)
    const star=(u:number)=>ring(i+u,.78,.294)
    const rim=(u:number)=>ring(i+u,1,.054)
    const lower=(u:number)=>ring(i+u,1,0)
    const tip:Point=[0,-.96,0]
    facet([0,.42,0],table(0),table(2))
    facet(table(0),star(1),table(2))
    facet(table(0),star(-1),rim(0),star(1))
    for(const j of [0,1]){
      facet(star(1),rim(j),rim(j+1))
      facet(rim(j),lower(j),lower(j+1),rim(j+1))
      facet(lower(j),ring(i+1,.58,-.43),lower(j+1))
    }
    facet(tip,ring(i+1,.58,-.43),lower(0),ring(i-1,.58,-.43))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(faces,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.048,metalness:.72,side:T.DoubleSide,envMapIntensity:1.6})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 r = reflect(normalize(vViewPosition),normal);
      float sparkle = pow(max(0.,sin(dot(r,vec3(7.1,8.4,1.9)))),12.);
      totalEmissiveRadiance += diffuseColor.rgb*(.56+.45*r.x+sparkle*1.6)+vec3(.58,.92,1.)*pow(sparkle,3.)*1.7;`)
  }
  mat.userData.local=g.userData.local=true
  const stone=new T.Mesh(g,mat),mount=new T.Group()
  stone.scale.setScalar(1.97)
  mount.rotation.set(.24,.62,-.225,'YXZ')
  mount.position.set(...position)
  mount.add(stone)
  m.add(mount)
  m.ticks.push(t=>{
    stone.rotation.y=t*.32
    mount.position.y=position[1]+Math.sin(t*1.37)*.175
    mount.rotation.z=-.22+.11*Math.sin(t*.96)
  })
}
