import {songket} from './festival'
import {black,steel} from './facade'
import {Model,pi,rand,pick,lit} from './model'
import {cabin,route,sign,surface,poster} from './paint'
import {walkers,pedestrian} from './life'
import {basement} from './basement'
import type {Mall,Stop} from './data'

function metro(parent:Model, stop:Stop, y:number, z:number, delay:number, reverse:boolean){
  const m=new Model(),count=4,L=7.66
  m.name=stop.code+' '+stop.line
  const putrajaya=stop.code==='PY23'
  const stripe=stop.line==='LRT'?'#cf2449':putrajaya?'#e4a126':'#1474c8'
  const line=stop.line==='LRT'?'Gombak':reverse?'Kwasa Damansara':putrajaya?'Putrajaya Sentral':'Kajang'
  for(let i=0;i<count;i++){
    m.at((i-(count-1)/2)*(L+.12),0,0,0,()=>{
      m.shape('rounded',0,1.06,0,L,1.79,1.492,'#c4c8cf')
      m.box(0,.49,0,L-.1,.48,1.512,'#cbd3d8')
      m.box(0,.227,0,L-.2,.18,1.455,'#2e3546')
      m.box(0,1.19,0,L-.189,.828,1.516,'#14202b')
      m.box(0,.724,0,L-.16,.133,1.536,lit(stripe))
      m.box(0,1.67,0,L-.24,.052,1.52,'!#79bbdb')
      for(const s of [-1,1]){
        for(const a of [-1,1]){
          const x=a*L*.269
          for(const n of [-1,1]){
            m.box(x+n*.267,1.024,.766*s,.513,1.43,.025,'#b5c1cf')
            m.box(x+n*.267,1.243,.782*s,.41,.69,.02,'#0e1726')
            m.panel(x+n*.267,1.248,.799*s,.349,.608,cabin(3*i+2*a+n,true),s>0?0:pi)
            m.box(x+n*.017,1.014,.796*s,.024,1.391,.014,black)
            m.box(x+n*.116,.616,.796*s,.051,.116,.019,'#c89755')
            m.box(x+n*.267,.317,.789*s,.496,.032,.017,black)
            m.box(x+n*.267,.756,.789*s,.5,.085,.022,lit(stripe))
          }
          m.shape('pole',x,.164,s*.565,.201,.214,.201,'#141928',0,pi/2)
          m.shape('pole',x,.164,s*.659,.113,.035,.113,'#696e7c',0,pi/2)
          m.panel(a*L*.399,1.205,.764*s,.696,.608,cabin(i+a+4),s>0?0:pi)
        }
        for(let k=0;k<3;k++)m.panel((k-1)*.916,1.222,s*.766,.83,.61,cabin(i*3+k),s>0?0:pi)
        for(const dy of [.421,.48,.54])for(const a of [-1,1]){
          m.box(a*1.027,dy,.766*s,.634,.027,.018,steel)
        }
        for(let j=-4;j<5;j++)m.box(j*.241,1.765,.722*s,.126,.042,.019,black)
        m.box(0,1.868,.698*s,L*.89,.054,.063,lit(stripe))
        m.box(0,.279,.736*s,L-.12,.077,.04,'#283144')
        m.panel(0,.473,.763*s,.797,.229,sign(stop.line,'#abbcd1','#123c6c',false,0),s>0?0:pi)
        m.shape('rounded',s*2.119,1.986,0,1.47,.139,1.066,'#737680')
        for(let k=-4;k<=4;k++)m.box(s*2.119+k*.13,2.06,0,.038,.024,.769,'#353b48')
      }
      if(i<count-1)m.box(L/2,.995,0,.212,1.46,1.356,'#232733')
      if(i===count-1||i===0){
        m.at(i===0?-L/2:L/2,0,0,i===0?pi:0,()=>{
          m.shape('rounded',.03,1.064,0,.456,1.689,1.435,'#ced6db')
          m.shape('rounded',.139,1.299,0,.34,1.12,1.4,'#091423')
          m.panel(.33,1.123,0,1.148,.604,cabin(3),pi/2,'#6e7882')
          m.panel(.333,1.668,0,1.09,.215,sign(line,'#070d15','#ffbd51'),pi/2)
          m.box(.201,.621,0,.165,.116,1.331,lit(stripe))
          m.shape('rounded',.256,.287,0,.155,.196,1.19,'#243242')
          m.rod([.339,.876,-.33],[.339,1.334,.09],.014,black)
          m.rod([.339,.876,.146],[.339,1.334,.566],.014,black)
          for(let k=0;k<4;k++)m.box(.284,.417+.052*k,0,.033,.03,.45,black)
          for(const s of [-1,1])m.shape('rounded',.218,1.131,.686*s,.172,1.279,.072,lit(stripe))
          for(const s of [-1,1]){
            m.box(.277,.53,.483*s,.08,.147,.22,'!#fffbcc')
            m.glow(.34,.53,.47*s,.84,'#ffdea4')
          }
        })
      }
    })
  }
  parent.add(m.finish(true))
  parent.ticks.push(t=>{
    const local=(t+delay)%23
    const x=local<9?0:local<16?34*((local-9)/7)**2:-34*((23-local)/7)**2
    m.position.set(reverse?-x:x,y,z)
  })
}

function track(m:Model,y:number,center:number){
  m.at(0,y,center,0,()=>{
    m.box(0,-.247,0,34,.236,2.1,'#2c2930')
    for(let x=-16.9;x<17;x+=.445){
      m.box(x,-.157,0,.176,.11,1.835,pick(['#61514a','#4e4647','#6a5d52']))
      for(const z of [-.518,.518])m.box(x,-.107,z,.133,.088,.254,'#383646')
    }
    for(const z of [-.518,.518]){
      m.box(0,-.05,z,34,.107,.068,'#916853')
      m.box(0,.006,z,34,.033,.111,'!#aca59e')
    }
    m.box(0,-.077,.95,34,.104,.077,'#736d65')
  })
}

// An island at TRX carries both services at each depth, grouped by direction.
function station(m:Model,stop:Stop,offset=0,across?:Stop){
  const y=offset-4.36,lower=offset<0
  const {code,color}=stop
  const station=across?'TRX  •  '+(code==='KG20'?'Kajang':'Putrajaya')+' Line':stop.station
  const transfer=across?.code==='KG20'?'Kajang Line':'Putrajaya Line'
  if(across){
    track(m,y-.73,4.26)
    metro(m,across,y-.73,4.26,lower?17:10,lower)
    m.box(0,y+.02,5.57,34,.04,.21,'!#ffbe3b')
    m.box(0,y+3.56,5.49,34,.14,.23,lit(across.color))
    for(const x of [-12,-4,4,12]){
      m.panel(x,y+2.51,5.56,4.12,.62,sign(across.code+'   '+transfer,across.color))
      m.panel(x,y+3.06,5.56,3.18,.4,sign(lower?'B7   •   Northbound':'B5   •   Southbound','#172234'))
    }
  }else{
    m.box(0,y+1.632,4.82,34,4.9,1,'#30303b')
  }
  m.box(0,y-.53,7.36,34,1.05,4.06,'#494044')
  m.box(0,offset-.24,7.34,34,.451,8.32,'#363846')
  m.box(0,offset-.16,11.437,34,.315,.163,'#58535b')
  m.box(0,offset-.419,11.467,34,.124,.065,'#161c2a')
  for(let i=0;i<8;i++){
    const x=-14.875+4.25*i
    if(!across)m.panel(x,y+1.813,5.34,4.25,3.687,surface('wall'),0,'#838da3')
    m.panel(x,y+.008,7.358,4.25,4.04,surface('tile'),0,'#8b8791',-pi/2)
    if(!across)m.box(x,y+1.58,5.374,4.25,.144,.065,lit(color))
    m.box(x,y+3.363,7.56,3.56,.051,.115,'!#fffad9')
    m.box(x,y+3.81,9.77,3.72,.055,.11,'!#fffada')
    m.pool(x,y+.018,7.73,6,3.81,'#b18b63')
    const cx=x-1.56
    m.box(cx,y+1.784,7.325,.35,3.6,.452,'#bdc1c5')
    m.box(cx,y+.202,7.325,.427,.404,.52,'#475062')
    m.box(cx,y+2.32,7.325,.369,.22,.46,lit(color))
    m.panel(cx,y+1.569,7.558,.29,1.126,songket())
    m.box(cx,y+3.36,7.325,.64,.213,.73,'#64626b')
    m.box(cx,y+3.55,8.426,.145,.136,5.35,'#6b6971')
    if(across){
      m.panel(cx,y+1.92,7.57,.42,.44,sign(lower?'B7':'B5','#121c28'))
    }else if(i%2===0){
      m.box(x,y+1.813,5.41,3.54,.944,.072,black)
      m.panel(x,y+1.808,5.455,3.441,.836,route(color,station))
      m.panel(x,y+2.58,5.41,2.28,.387,sign(i===4?'Keluar   ↗':'←   Platform','#17304b','#ffdb6f'))
      m.box(x,y+.294,6.084,2.243,.108,.57,'#bb7548')
      m.box(x,y+.585,5.86,2.243,.368,.069,'#bc7845')
      for(const s of [-1,1])m.box(x+s*.906,y+.147,6.14,.081,.341,.417,'#312934')
    } else {
      m.panel(x,y+1.544,5.445,1.464,1.932,poster(i===3?'bag':'woman',i===3?'COACH':'CELINE'))
    }
    m.glow(x,y+3.286,7.653,.76,'#fff2be')
  }
  for(const x of [-12.45,-3.7,6.5,13.64]){
    const w=Math.max(2.24,Math.min(5.42,station.length*.361))
    m.box(x,y+2.55,9.426,w+.933,.82,.157,'#161d28')
    m.panel(x+.404,y+2.56,9.525,w,.65,sign(station,'#121c28','#f2f4fb',false,1))
    m.panel(x-w/2+.046,y+2.56,9.531,.907,.677,sign(code,color,'#ffffff',false,0))
    for(const s of [-1,1])m.box(x+1.44*s,y+3.364,9.43,.05,.963,.05,'#11141d')
  }
  for(let i=0;i<202;i++){
    m.box(-16.88+i*.167,y+.047,9.242,.034,.013,.144,'#a56324')
  }
  m.box(0,y+.021,9.24,34,.037,.225,'!#f4c457')
  m.box(0,y+.017,8.994,34,.024,.051,'!#faf4de')
  m.box(0,y+3.62,6.637,34,.135,.11,'#986941')
  track(m,y-.73,10.44)
  walkers(m,18,0,y+.032,8.221,31.9,.51)
  for(let i=0;i<11;i++)pedestrian(m,rand(-15,15),y+.032,rand(6.47,7.03),rand(-2,2))
  metro(m,stop,y-.73,10.44,lower?7:3,lower)
}

export function cutaway(m:Model,mall:Mall){
  const {bottom,access}=mall
  const deep=access.kind==='interchange'
  m.box(0,bottom+.27,0,34,.54,23,'#393640')
  m.box(0,bottom+.151,0,34.06,.25,23.06,'#1d222d')
  m.box(0,bottom+.485,0,34.07,.073,23.07,'#716352')
  const back=deep?3.16:5.22
  m.box(0,bottom/2,(back-11.5)/2,33.98,-bottom,back+11.5,'#292832')
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const z=-11.5+(i+.5)*(back+11.5)/6
      m.panel(17*s,bottom/2,z,(back+11.5)/6,-bottom-.61,surface('concrete'),s*pi/2,'#3b4656')
    }
    for(let i=0;i<4;i++){
      const z=-11.5+(i+.5)*(back+11.5)/4
      for(const y of deep?[-3.21,-8.72]:[bottom/2]){
        m.panel(17.026*s,y,z,(back+11.5)/4-.07,1.03,songket(),s*pi/2,'#c3a980')
        for(const k of [-1,1])m.box(17.033*s,y+k*.55,z,.047,.049,(back+11.5)/4,'!#c08043')
      }
      m.box(s*17.033,bottom/2,z-(back+11.5)/8,.082,-bottom-.36,.117,'#684432')
    }
    m.box(s*16.76,-.39,(back-11.5)/2,.46,.779,back+11.5,'#48434a')
  }
  for(const s of [-1,1]){
    m.box(0,bottom+.328,11.535*s,34.1,.037,.057,'!#eb9946')
    m.box(17.03*s,bottom+.328,0,.057,.037,23.08,'!#eb9946')
    m.box(0,-.18,11.555*s,34.1,.037,.04,'!#d8974a')
    m.box(17.05*s,-.18,0,.04,.037,23.11,'!#d8974a')
  }
  if(access.kind==='interchange'){
    station(m,access.stop,0,access.transfer)
    station(m,access.transfer,-5.58,access.stop)
  }else if(access.kind==='underground'){
    station(m,access.stop)
  }else{
    basement(m,mall)
    return
  }

  // Open side of the cutaway, with an illuminated stair up from the platform.
  for(let i=0;i<26;i++){
    const z=9.249-i*.248,y=-4.36+(i+1)*.167
    m.box(16.08,y-.093,z,1.72,.194,.26,'#606272')
    m.box(16.08,y,z+.098,1.67,.018,.046,'!#e2bd8d')
    if(i%4===0)for(const x of [15.25,16.91])m.box(x,y+.309,z,.043,.64,.036,'#aea596')
  }
  for(const x of [15.25,16.91]){
    m.rod([x,-3.58,9.29],[x,.585,3.105],.041,'#a59a85')
    m.rod([x,-4.37,9.29],[x,-.2,3.105],.077,'#6c645b')
  }
}
