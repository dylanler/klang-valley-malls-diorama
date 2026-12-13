import {Model,pi,lit} from './model'
import {black,steel,ivory} from './facade'
import {cabin,sign} from './paint'

const liveries={
  'KL Monorail':['#91ca46','#20518a','#eff4d6'],
  'KTM Komuter':['#ffc729','#1d51ba','#cad7e3'],
  'KLIA Ekspres':['#ac60db','#434289','#c9cedc'],
  'ETS':['#ecbc26','#2c435a','#ebebdf'],
  'Kelana Jaya':['#ed2257','#1b4e93','#dfe2e7'],
  'Ampang':['#f19921','#b72a34','#e7e6e6'],
  'Kajang':['#249bd4','#164a86','#e7eef1']
}
type Service=keyof typeof liveries

function railCars(service:Service){
  const [stripe,skirt,body]=liveries[service]
  const mono=service==='KL Monorail'
  const heavy=service==='KTM Komuter'||service==='ETS'||service==='KLIA Ekspres'
  const L=mono?4.22:heavy?6.05:5.16
  const count=mono?4:heavy?3:4
  const cars=new Model()
  for(let i=0;i<count;i++){
    cars.at((i-(count-1)/2)*(L+.09),0,0,0,()=>{
      cars.shape('rounded',0,.886,0,L,1.427,1.253,body)
      cars.box(0,1.04,0,L-.19,.691,1.26,'#152037')
      cars.box(0,.22,0,L-.21,.21,1.111,black)
      for(const s of [-1,1]){
        const angle=s>0?0:pi
        cars.box(0,.546,s*.632,L-.12,.187,.026,lit(stripe))
        cars.box(0,.398,s*.631,L-.16,.095,.026,skirt)
        cars.box(0,1.42,s*.613,L-.18,.057,.037,skirt)
        for(let k=-2;k<=2;k++){
          const X=k*L*.18
          cars.panel(X,1.03,s*.645,L*.163,.503,cabin(i*2+k),angle,'#dbf4ff')
          if(Math.abs(k)===1){
            cars.box(X,.846,s*.657,.043,1.12,.03,steel)
            for(const j of [-1,1])cars.box(X+j*.086*L,.847,s*.661,.027,1.14,.027,steel)
          }
          if(!mono&&Math.abs(k)===2){
            for(const a of [-.21,.21])cars.shape('pole',X*.81+a,.145,.47*s,.145,.148,.145,black,0,pi/2)
          }
        }
        cars.panel(0,.545,s*.652,1.34,.196,sign(service,stripe,'#071326',false,0),angle)
        cars.shape('rounded',s*L*.283,1.602,0,.84,.132,.783,steel)
        if(heavy&&i===1){
          cars.rod([.19*s,1.62,-.23],[.84*s,1.924,-.23],.033,black)
          cars.rod([.84*s,1.924,-.23],[.32*s,2.221,-.23],.033,black)
          cars.box(.32*s,2.22,0,.08,.054,1.01,steel)
        }
      }
      if(i<count-1)cars.box(L/2,.828,0,.19,1.11,1.05,black)
      if(i===0||i===count-1)cars.at(i===0?-L/2:L/2,0,0,i===0?pi:0,()=>{
        cars.shape('rounded',.012,.82,0,.524,1.286,1.213,mono?stripe:skirt)
        cars.shape('rounded',.128,1.036,0,.373,.779,1.137,'#10202b')
        cars.panel(.319,1.263,0,.957,.176,sign(service,'#071522','#fff5a1'),pi/2)
        cars.panel(.318,.942,0,.891,.41,cabin(2),pi/2,'#8397ac')
        for(const j of [-1,1]){
          cars.box(.29,.58,j*.45,.054,.114,.139,'!#fffabf')
          cars.glow(.336,.58,j*.45,.68)
        }
      })
    })
  }
  return cars
}

// Low-floor bus with steer and drive axles, split entry doors and rooftop battery pack.
export function bus(destination:string,electric:boolean){
  const m=new Model()
  const color=electric?'#10aa79':'#166fc7'
  m.shape('rounded',0,.904,0,5.86,1.438,1.27,ivory)
  m.shape('rounded',0,1.147,0,5.898,.863,1.305,'#122130')
  m.box(0,.526,0,5.71,.35,1.306,lit(color))
  m.shape('rounded',-.24,1.638,0,electric?4.21:2.22,.215,1.05,'#96acb9')
  for(let k=0;k<9;k++)m.box(-1.063+k*.11,1.75,0,.041,.029,.76,steel)
  for(const s of [-1,1]){
    const angle=s>0?0:pi
    for(let k=-3;k<=3;k++){
      const x=k*.785
      const door=s===-1&&(k===3||k===0)
      if(door){
        m.box(x,.853,s*.666,.78,1.246,.04,black)
        for(const j of [-1,1]){
          m.panel(x+.19*j,1.127,s*.69,.344,.612,cabin(k,true),angle)
          m.box(x+.19*j,.595,s*.69,.344,.338,.023,'#243854')
        }
      }else m.panel(x,1.13,s*.661,.721,.649,cabin(k+2),angle)
    }
    m.box(-.2,1.535,s*.641,5.18,.062,.037,lit(color))
    m.panel(s===-1?-1.061:0,.534,s*.658,s===-1?1.22:2.12,.25,sign(electric?'BRT   •   SUNWAY':'MALL SHUTTLE',color),angle)
    for(const x of [-1.78,1.57]){
      m.shape('disc',x,.303,s*.587,.303,.231,.303,'#11131c',0,pi/2)
      m.shape('disc',x,.303,s*.707,.182,.029,.182,steel,0,pi/2)
      m.shape('disc',x,.303,s*.728,.09,.024,.09,black,0,pi/2)
    }
    m.rod([2.827,1.38,.57*s],[2.939,1.32,.716*s],.034,steel)
    m.box(2.94,1.243,.716*s,.064,.199,.098,black)
    m.box(2.922,.45,.435*s,.047,.127,.215,'!#fffee6')
    m.box(-2.922,.45,.435*s,.047,.188,.1,'!#ff2826')
    m.glow(2.96,.447,.43*s,.78,'#ffefce')
  }
  m.panel(2.954,1.424,0,1.051,.194,sign(destination,'#09111b','#ffcc56'),pi/2)
  m.panel(2.954,1.034,0,1.097,.55,cabin(1),pi/2,'#839ab4')
  m.panel(-2.954,1.382,0,1.034,.19,sign(destination,'#09111b','#ffc656'),-pi/2)
  m.box(2.925,.303,0,.044,.078,.32,black)
  m.pool(0,.018,0,7.2,1.93)
  return m
}

// Local +X is forward. Clip the ends of moving consists at the diorama edge.
export function service(m:Model,route:Service|'BRT',x:number,y:number,z:number,delay=3,alongFront=false,alternate?:0|1){
  const vehicle=route==='BRT'?bus('SUNWAY LINE',true):railCars(route)
  vehicle.name=route
  const outbound=!alongFront&&x===14.52
  vehicle.rotation.y=alongFront?0:outbound?pi/2:-pi/2
  m.add(vehicle.finish(true))
  const extent=(alongFront?17+Math.abs(x):11.5+Math.abs(z))+(route==='BRT'?3.1:11.5)
  m.ticks.push(t=>{
    // ETS and Komuter use the same illustrated running track in alternate cycles.
    if(alternate!==undefined){
      vehicle.visible=Math.floor((t+delay+7)/23)%2===alternate
      if(!vehicle.visible)return
    }
    const phase=(t+delay)%23
    const pos=phase<9?0:phase<16?extent*((phase-9)/7)**2:-extent*((23-phase)/7)**2
    vehicle.position.set(x+(alongFront?pos:0),y,z+(alongFront?0:outbound?-pos:pos))
  })
}
