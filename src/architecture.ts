import {midValley,sunway,utama,trx,jalil,lalaport,nu} from './landmarks'
import {brilliant} from './brilliant'
import {Model,pi,tau} from './model'
import {glass,poster,shop,sign,trim,silk} from './paint'
import {palm} from './life'
import {fountain,symphony} from './street'
import {arcade,barrel,black,bronze,champagne,highlight,ice,ivory,line,marquee,roof,sides,skin,steel,steps,wing,type Point} from './facade'
import type {Mall} from './data'
import {twins} from './skyline'

function pavilion(m:Model){
  // Recessed entrance, with the Spanish Steps extending back into the mall.
  wing(m,-2.2,9.8,11.65,-3.43,bronze)
  barrel(m,-2.2,11.8,-4.26,9.72,12.2,1.23)
  steps(m,-2.2,2.19,8.58,5.5,2.35,17)
  for(let j=0;j<3;j++){
    const y=2.5+j*2.91
    for(let i=-1;i<=1;i++)m.panel(-2.2+3.24*i,y+1.4,-3.38,3.21,2.82,shop(i+j+1))
    m.box(-2.2,y,-2.53,9.8,.213,1.73,bronze)
    m.box(-2.2,y-.03,-1.63,9.79,.052,.071,highlight)
    if(j){
      for(let i=-5;i<=5;i++)m.box(-2.2+i*.88,y+.44,-1.72,.05,.86,.06,champagne)
      m.box(-2.2,y+.809,-1.72,9.7,.06,.06,champagne)
    }
  }
  for(let i=-10;i<=10;i++){
    const x=-2.2+i*.48,z=1.81-.68*(i/10)**2
    m.box(x,7.27,z,.061,7.64,.11,bronze)
    m.box(x,7.3,z+.06,.027,7.63,.02,champagne)
    m.box(x,10.93,-.88,.069,.15,5.48,champagne)
    m.box(x,3.46,-.45,.059,.107,5.01,champagne)
    if(i%2===0)m.glow(x,3.35,2,.66,'#ed9835')
    if(i<10)for(let j=0;j<6;j++)m.box(x+.24,3.45+1.38*j,z,.505,.048,.11,bronze)
  }
  m.box(-2.2,3.41,2.14,9.77,.166,.213,bronze)
  m.box(-2.2,3.344,2.25,9.77,.055,.042,highlight)
  marquee(m,'P A V I L I O N',-2.2,11.14,1.971,9.91,1.677)
  wing(m,-11.33,8.46,12.58,1.89,'#5c4540')
  roof(m,-11.33,-4.22,8.46,12.21,12.64)
  arcade(m,-11.33,2,8.46,['C A R T I E R','COACH'])
  m.panel(-13.43,6.49,2.21,4.04,6.51,poster('model','Dior'))
  m.panel(-9.22,5.36,2.13,4.17,4.19,trim('ivory'))
  m.panel(-9.22,5.36,2.15,3.79,.89,sign('BVLGARI','clear','#251a25',true,0))
  for(let i=0;i<22;i++){
    const x=-15.54+i*.396,y=i<11?9.72:7.46
    m.box(x,(12.52+y)/2,2.05,.38,12.52-y,.26,'#b49068')
    m.box(x,(12.52+y)/2,2.29,.085,12.52-y,.31,bronze)
    m.box(x,(12.52+y)/2,2.45,.039,12.52-y,.02,highlight)
  }
  for(const x of [-15.52,-11.31,-7.08]){
    m.box(x,7.84,2.259,.095,9.34,.27,champagne)
    m.box(x,7.84,2.4,.042,9.34,.025,highlight)
  }
  for(const y of [3.19,12.53])m.box(-11.33,y,2.364,8.6,.083,.244,highlight)

  // The anamorphic screen turns the entire corner. A faceted stone floats
  // across the curved display, breaking the plane of its luminous frame.
  wing(m,6.91,8.39,11.94,-1.67,bronze)
  m.box(5.1,5.94,.13,4.85,11.88,3.54,bronze)
  m.shape('disc',7.5,5.96,-1.68,3.61,11.92,3.61,'#926846')
  arcade(m,5.1,2,4.91,['LOUIS VUITTON'])
  m.at(11.21,0,-5.99,pi/2,()=>arcade(m,0,0,8.6,['CHANEL','GUCCI']))
  const corner=(t:number,y:number,r=0):Point=>{
    const s=t*15.04
    if(s<4.82)return [2.68+s,y,2.12+r]
    if(s>4.82+pi*1.9)return [11.3+r,y,-1.68-(s-4.82-pi*1.9)]
    const a=(s-4.82)/3.8
    return [7.5+(3.8+r)*Math.sin(a),y,-1.68+(3.8+r)*Math.cos(a)]
  }
  skin(m,48,(t,j)=>corner(t,3.32+j*5.84,.12),silk())
  skin(m,48,(t,j)=>corner(t,9.16+j*2.75),glass(1))
  skin(m,20,(t,j)=>corner(.322+.398*t,.16+j*3.06),shop(3))
  for(const y of [3.24,9.22,11.91]){
    line(m,48,t=>corner(t,y,.12),.128,bronze)
    line(m,48,t=>corner(t,y-.015,.246),.041,highlight)
  }
  for(let j=0;j<42;j++){
    const t=j/41
    m.rod(corner(t,9.26,.07),corner(t,11.91,.07),.071,champagne)
    m.rod(corner(t,9.29,.144),corner(t,11.88,.144),.027,highlight)
    if(t>.32&&t<.72)m.rod(corner(t,.15,.029),corner(t,3.24,.029),.052,bronze)
    if(j%4===0)m.glow(...corner(t,3.38,.38),1.34,t<.46?'#d52c78':'#467aff')
  }
  brilliant(m,corner(.484,6.51,.95))
  m.glow(...corner(.474,6.73,1.05),5.21,'#187bff')
  m.glow(...corner(.426,7.55,2.08),1.93,'#a9f7ff')
  // Nested skylights and the fluted returns of the curved cornice.
  for(let i=0;i<4;i++){
    const w=5.72-.42*i,d=4.13-.36*i
    m.box(6.66,12.04+i*.17,-6.89,w,.173,d,'#41506b')
    m.box(6.66,12.125+i*.17,-6.89,w+.09,.041,d+.09,i===1?highlight:champagne)
  }
  for(let i=-4;i<=4;i++){
    m.box(6.66+.501*i,12.686,-6.89,.435,.052,2.99,'#243960')
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const x=7.53+s*(2.36+.261*i)
    m.rod([x,12.035,-3.77],[x,12.035,-2.35],.049,champagne)
  }
  line(m,48,t=>corner(t,12.005,.053),.078,champagne)
  line(m,48,t=>corner(t,11.958,.14),.03,highlight)
  m.panel(11.16,7.04,-7.97,4.12,6.7,poster('watch','OMEGA'),pi/2)
  fountain(m,-2.2,4.26)
  // The low shell canopy and station portal on the Bukit Bintang corner.
  m.at(-12.63,0,4.35,.15,()=>{
    for(const s of sides){
      m.box(s*1.89,1.31,0,.18,2.62,1.97,'#415069')
      m.box(s*1.89,1.3,.99,.12,2.58,.05,ice)
    }
    m.box(0,.21,0,3.81,.14,1.95,black)
    for(let i=0;i<8;i++)m.box(0,.309,.81-i*.22,3.28,.026,.048,steel)
    barrel(m,0,2.62,0,4.45,2.49,.49)
    m.panel(0,2.33,1.18,3.99,.63,sign('MRT   Bukit Bintang','#10426d'))
    m.box(0,2.689,1.25,4.35,.102,.14,'!#669cff')
  })
}

// The lake side of Suria wraps around the esplanade in six continuous bands.
// The stepped atrium opens out towards the fountains between the two wings.
function klcc(m:Model){
  const center=-2
  wing(m,center,27.2,7.24,-2.82,'#c5af89')
  twins(m)
  const at=(u:number)=>-1.23+3.63*u*u
  for(let i=-10;i<=10;i++){
    const u=i/10.5,X=center+u*13.6,Z=at(u)
    const a=-Math.atan(7.26*u/13.6),w=1.32/Math.cos(a)
    const h=7.31+.22*Math.abs(u)
    const central=Math.abs(i)<=3
    const depth=Z+2.99
    m.box(X,3.5,Z-depth/2,1.32,7,depth,'#988972')
    m.at(X,0,Z,a,()=>{
      m.box(0,h/2,.37,w,h,.66,ivory)
      m.panel(0,h/2,.709,w,h-.2,glass(0),0,'#a2f6ee')
      for(let f=0;f<6;f++){
        const y=(f+1)*h/6
        const thick=!central&&(f===2||f===4||f===5)
        m.box(0,y-.086,.746,w+.026,thick?.81:.127,.19,thick?'#d5bc96':steel)
        m.box(0,y-.167,.869,w+.033,.036,.094,thick?highlight:silverLight)
        if(central)m.box(0,y-.64,.76,w,.042,.13,steel)
      }
      m.box(-w*.5,h/2,.832,.088,h,.226,steel)
      m.panel(0,.917,.826,w-.086,1.524,shop((i+12)%5))
      m.box(0,1.821,.98,w+.051,.126,1.144,'#7c887f')
      m.box(0,1.76,1.55,w+.055,.048,.051,highlight)
      m.glow(0,1.704,1.36,.968,'#fcab61')
      m.pool(0,.161,1.73,2.6,3,'#cc9248')
    })
  }
  for(const s of sides){
    m.at(center+s*13.69,0,-.06,s*pi/2,()=>{
      m.panel(0,3.64,0,5.92,7.09,glass(0))
      for(let i=1;i<=6;i++)m.box(0,1.19*i,.11,5.92,.31,.24,ivory)
    })
    palm(m,center+s*9.46,.155,2.21,.97)
    palm(m,center+s*11.35,.155,3.44,.78)
  }
  m.box(center,7.71,-.44,9.19,.926,.36,'#303f56')
  m.panel(center,7.78,-.244,8.64,1.084,sign('SURIA KLCC','clear','#fff8df',true,3))
  for(let k=0;k<10;k++){
    const angle=k*tau/10
    line(m,7,t=>[center+(.11+t*.78)*Math.sin(angle+t),9.14+(.11+t*.78)*Math.cos(angle+t),-.26],.086,'!#dd75e9')
  }
  m.glow(center,9.14,-.21,2.67,'#993bc4')
  symphony(m,center,3.49,8.13,1.962,'lake')
}

const silverLight='!#cee5f2'

function ioi(m:Model){
  wing(m,-2.08,27.11,8.06,-2.81,ivory)
  for(const s of sides){
    const x=-2.08+s*9.41
    // Sweeping white terraces above a continuous run of promenade restaurants.
    const edge=(t:number,y:number,d=0):Point=>[x+s*(t-.5)*8.44,y,-1.8+3.04*Math.sin(t*pi*.65)+d]
    for(let j=0;j<14;j++){
      const [X,,Z]=edge((j+.5)/14,0)
      const a=-s*Math.atan(3.04*.65*pi*Math.cos((j+.5)/14*pi*.65)/8.44)
      const w=.615/Math.cos(a)
      const h=7.83+.96*Math.sin(pi*j/14)
      m.box(X,h/2,(Z-2.87)/2,.62,h,Z+2.87,ivory)
      m.at(X,0,Z,a,()=>{
        m.box(0,h/2,.24,w,h,.48,'#bdcfd4')
        m.panel(0,h/2,.491,w,h-.49,glass(0))
        m.panel(0,1.42,.504,w,2.51,shop(j%4))
        for(const f of [2.84,4.86,6.76,h]){
          m.box(0,f,.677,w+.029,f===h?.72:.316,.76,ivory)
          m.box(0,f-.175,1.058,w+.029,.067,.08,highlight)
        }
        m.box(0,h/2,.62,.051,h,.235,steel)
        if(j%2)m.glow(0,2.53,1,1.58,'#ffcb7a')
      })
    }
    m.panel(x+s*4.29,3.82,-.12,5.15,7.44,glass(0),pi/2)
    for(let i=0;i<4;i++)m.box(x+s*4.29,2.33+i*1.8,-.12,.25,.44,5.23,ivory)
    barrel(m,x,8.19,-5.89,6.79,7.35,.93)
  }
  // Projecting double-height glass prow above Symphony Walk.
  m.shape('disc',-2.08,4.6,-2.16,5.62,9.16,3.29,'#163c4b')
  const arc=(t:number,y:number,d=0):Point=>[-2.08+(5.69+d)*Math.sin((t-.5)*pi),y,-2.16+(3.31+d)*Math.cos((t-.5)*pi)]
  skin(m,32,(t,j)=>arc(t,.18+j*9.11),glass(0))
  skin(m,32,(t,j)=>arc(t,.19+j*2.12,.04),shop(3))
  for(let j=0;j<=24;j++)m.rod(arc(j/24,.15,.087),arc(j/24,9.3,.087),.063,steel)
  for(let i=0;i<8;i++)line(m,32,t=>arc(t,2.34+i,.1),i===7?.167:.048,i%2?ivory:ice)
  marquee(m,'IOI  CITY MALL',-2.08,8.45,1.42,8.74,1.52,false)
  m.panel(-2.08,3.31,1.45,5.4,.85,sign('Symphony Walk','clear','#ffddc3',true))
  symphony(m,-2.08,3.88,7.98,1.73,'walk')
}
export function architecture(m:Model,mall:Mall){
  const models:Record<string,(m:Model)=>void>={pavilion,klcc,ioi,midValley,sunway,utama,trx,jalil,lalaport,nu}
  models[mall.id](m)
}
