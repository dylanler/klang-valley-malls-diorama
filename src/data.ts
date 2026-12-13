// Distances are in diorama units. The roof points bound each landmark's silhouette.
type Framing = {
  yaw:number
  pitch:number
  roof:[number,number,number][]
  street:[number,number,number,number,number] // x, y, z, horizontal angle, distance
}

export type Stop = {station:string, code:string, color:string, line:'MRT'|'LRT'|'KTM'|'BRT'}
type Access = (
  | {kind:'underground', stop:Stop, monorail?:string}
  | {kind:'interchange', stop:Stop, transfer:Stop}
  | {kind:'at-grade', stop:Stop}
  | {kind:'elevated', stop:Stop, monorail?:string}
  | {kind:'road', shuttle:string, levels:1|2}
  | {kind:'hub', stop:Stop, monorail:string}
) & {label:string, description:string}
type Place = {id:string, name:string, area:string, access:Access, frame:Framing}
const places:Place[] = [
  {
    id:'pavilion', name:'Pavilion KL', area:'Bukit Bintang, Kuala Lumpur',
    access:{
      kind:'underground', label:'Underground MRT', monorail:'MR6',
      stop:{station:'Bukit Bintang', line:'MRT', code:'KG18A', color:'#008650'},
      description:'The Kajang Line runs beneath Jalan Bukit Bintang. The elevated KL Monorail follows Jalan Sultan Ismail.'
    },
    frame:{yaw:.415,pitch:.308,roof:[[-15.6,13,-10.5],[-2,13.5,-8]],street:[-1,5.35,2,.23,20]}
  },
  {
    id:'klcc', name:'Suria KLCC', area:'KLCC, Kuala Lumpur',
    access:{
      kind:'underground', label:'Underground LRT',
      stop:{station:'KLCC', line:'LRT', code:'KJ10', color:'#d62358'},
      description:'The Ampang side of the concourse links to the underground Kelana Jaya Line. Persiaran KLCC MRT is a separate underground stop nearby.'
    },
    frame:{yaw:.26,pitch:.26,roof:[[-6.6,30.4,-6.4],[2.6,30.4,-6.4]],street:[-2,5.3,1,-.14,22]}
  },
  {
    id:'midValley', name:'Mid Valley Megamall', area:'Mid Valley City, Kuala Lumpur',
    access:{
      kind:'at-grade', label:'At-Grade KTM',
      stop:{station:'Mid Valley', line:'KTM', code:'KB01', color:'#1668ab'},
      description:'KTM Komuter stops at ground level beside the mall. A footbridge leads to the first floor, above the riverside carpark.'
    },
    frame:{yaw:.55,pitch:.36,roof:[[-15,12.5,-10],[-4,12.5,-6]],street:[-2.8,4.55,1,.29,21]}
  },
  {
    id:'sunway', name:'Sunway Pyramid', area:'Bandar Sunway, Selangor',
    access:{
      kind:'elevated', label:'Elevated BRT',
      stop:{station:'Sunway Lagoon', line:'BRT', code:'SB3', color:'#167756'},
      description:'Electric buses run beside the mall on the elevated Sunway Line. The covered Canopy Walk links the stop to the mall.'
    },
    frame:{yaw:.49,pitch:.27,roof:[[-2,17.8,-4.5],[-15,10,-10]],street:[-2,5.9,2,.096,20.5]}
  },
  {
    id:'utama', name:'1 Utama', area:'Bandar Utama, Selangor',
    access:{
      kind:'elevated', label:'Elevated MRT',
      stop:{station:'Bandar Utama', line:'MRT', code:'KG09', color:'#008650'},
      description:'The Kajang Line runs on a viaduct beside 1 Utama. A covered skybridge connects Entrance B to the mall.'
    },
    frame:{yaw:.52,pitch:.358,roof:[[-14,12.9,-9],[-3,12.5,-5]],street:[-2.2,4.9,1,-.16,19.8]}
  },
  {
    id:'trx', name:'The Exchange TRX', area:'Tun Razak Exchange, Kuala Lumpur',
    access:{
      kind:'interchange', label:'MRT Interchange',
      stop:{station:'Tun Razak Exchange', line:'MRT', code:'KG20', color:'#008650'},
      transfer:{station:'Tun Razak Exchange', line:'MRT', code:'PY23', color:'#bb6800'},
      description:'Deep beneath TRX, the Kajang and Putrajaya lines share two stacked island platforms. Change lines by walking across either platform.'
    },
    frame:{yaw:.425,pitch:.32,roof:[[.5,25,-10.6]],street:[-2,5.1,1,.325,22.2]}
  },
  {
    id:'ioi', name:'IOI City Mall', area:'Putrajaya',
    access:{
      kind:'road', label:'Basement Carpark', shuttle:'IOI City Mall', levels:2,
      description:'Drivers arrive via the SKVE. The surface drop-off and shuttle bay sit above two parking levels. There’s no rail station at the mall.'
    },
    frame:{yaw:.36,pitch:.33,roof:[[-15.5,10,-10.3],[-2,11,-5]],street:[-2.1,4.25,.6,-.28,20]}
  },
  {
    id:'jalil', name:'Pavilion Bukit Jalil', area:'Bukit Jalil, Kuala Lumpur',
    access:{
      kind:'road', label:'Basement Carpark', shuttle:'Awan Besar', levels:1,
      description:'The boulevard drop-off sits above the carpark and concourse. A shuttle connects the mall to Awan Besar LRT, about 2 km away.'
    },
    frame:{yaw:.33,pitch:.296,roof:[[-15,12,-10],[-2,13,0]],street:[-2.2,5.25,1,.08,20.7]}
  },
  {
    id:'lalaport', name:'LaLaport BBCC', area:'Bukit Bintang City Centre, Kuala Lumpur',
    access:{
      kind:'elevated', label:'LRT + Monorail', monorail:'MR4',
      stop:{station:'Hang Tuah', line:'LRT', code:'AG9 / SP9', color:'#b74d10'},
      description:'Beside LaLaport, the Ampang and Sri Petaling lines meet the elevated KL Monorail at the Hang Tuah interchange.'
    },
    frame:{yaw:.51,pitch:.345,roof:[[-9.5,26,-8]],street:[-2.3,4.55,2,-.24,20]}
  },
  {
    id:'nu', name:'NU Sentral', area:'KL Sentral, Kuala Lumpur',
    access:{
      kind:'hub', label:'KL Sentral Hub', monorail:'MR1',
      stop:{station:'KL Sentral', line:'LRT', code:'KJ15', color:'#d62358'},
      description:'KTM Komuter, ETS and ERL’s KLIA Ekspres use covered ground-level platforms. The Kelana Jaya LRT and KL Monorail run overhead. A pedestrian tunnel leads to Muzium Negara MRT.'
    },
    frame:{yaw:.59,pitch:.28,roof:[[-14,14.5,-10],[5,16.2,-10]],street:[-2.4,6.1,1,-.32,22]}
  }
]

export const malls = places.map((place,index)=>{
  const a=place.access
  const color=a.kind==='road'?'#1767a4':a.stop.color
  const bottom=a.kind==='interchange'?-11.37:a.kind==='underground'?-5.79:
    a.kind==='road'&&a.levels===2||a.kind==='elevated'&&a.stop.line==='BRT'?-7.36:-4.34
  return {...place,index,color,bottom}
})
export type Mall = typeof malls[number]
