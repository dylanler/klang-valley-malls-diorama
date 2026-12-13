// Landmark elevations share a common east road and a continuous promenade at z=5.
import {Model,pi,rand} from './model'
import {glass,poster,shop,sign,trim} from './paint'
import {tree,palm,hedge} from './life'
import {fountain,symphony} from './street'
import {arcade,arch,barrel,black,bridge,bronze,champagne,dome,highlight,ice,ivory,line,marquee,roof,sides,skin,steel,steps,wing,type Point} from './facade'
import {merdeka,exchange106} from './skyline'
import {songket} from './festival'

function elevation(m:Model,x:number,z:number,w:number,h:number,color:string,light:string,panes:number,levels:number){
  m.panel(x,h/2,z,w,h,glass(light===ice?0:1))
  for(let j=0;j<=levels;j++){
    const y=h*j/levels
    m.box(x,y,z+.06,w+.14,.235,.34,color)
    m.box(x,y-.11,z+.24,w+.16,.051,.07,j%2?light:steel)
  }
  for(let i=0;i<=panes;i++){
    const end=i===0||i===panes
    m.box(x+w*(i/panes-.5),h*.5,z+.17,end?.26:.067,h,.21,end?color:steel)
  }
}

export function midValley(m:Model){
  const brick='#99503d'
  wing(m,-2.25,26.5,9.91,-1.61,brick)
  roof(m,-2.25,-5.94,26.6,8.74,10.02)
  barrel(m,-2.25,9.98,-4.75,9.04,10.3,2.23)
  for(const s of sides){
    const x=-2.25+s*9
    m.box(x,5.1,-.29,8.63,10.21,2.6,brick)
    for(let i=-1;i<=1;i++){
      const X=x+2.73*i
      arch(m,X,1.06,2.19,7.14,1.541,ivory)
      m.panel(X,5.51,1.227,1.98,3.574,poster(i===0?'bag':'watch',i===0?'COACH':'OMEGA'))
    }
    for(const y of [3.22,8.99,10.1]){
      m.box(x,y,1.15,8.74,.373,.46,ivory)
      m.box(x,y-.169,1.41,8.82,.063,.075,highlight)
    }
    arcade(m,x,1.424,8.5,s===1?['AEON','MUJI']:['ZARA','ISETAN'])
    const X=x+s*3.11
    m.shape('disc',X,5.36,.65,1.46,10.59,1.43,'#934531')
    for(const y of [3.11,7.56,10.45]){
      m.shape('disc',X,y,.65,1.65,.28,1.65,ivory)
      m.shape('disc',X,y-.15,.65,1.66,.055,1.66,highlight)
    }
    for(let i=-4;i<=4;i++)m.at(X,0,.65,i*pi/8,()=>{
      m.panel(0,5.31,1.47,.475,3.92,glass(2))
      m.box(-.27,6.73,1.488,.085,7.02,.161,ivory)
    })
    dome(m,X,10.62,.65,1.62,1.62,1.32,highlight)
  }
  arch(m,-2.25,-1.39,8.88,6.43,3.661,ivory)
  marquee(m,'MID VALLEY',-2.25,7.21,-.923,8.84,1.58)
  m.panel(-2.25,6.03,-.94,5.26,.64,sign('M E G A M A L L',brick))
  barrel(m,-2.25,3.46,.87,8.67,4.37,1.24)
  for(let i=-2;i<=2;i++)m.box(-2.25+i*2.04,1.72,2.85,.143,3.44,.143,champagne)
  fountain(m,-2.25,4.37)
}

// A stepped nemes and a sculpted, layered muzzle frame the lion entrance.
function lion(m:Model){
  const gold='#dd994c',sand='#fec27a',lapis='#163d64'
  m.at(-2,0,1.17,0,()=>{
    m.shape('orb',0,6.37,.23,6.91,5.83,3.8,gold)
    for(let j=0;j<18;j++){
      const u=j/17,span=2.04+Math.sin(pi*u)*.97
      for(const s of sides){
        m.shape('rounded',s*span,3.65+j*.345,.516,1.99,.397,2.53,j%2?lapis:gold,0,0,s*.052)
        m.box(s*span,3.509+j*.345,1.784,1.69,.039,.05,highlight)
      }
    }
    m.shape('orb',0,6.12,1.37,5.18,5.63,3.67,gold)
    for(const s of sides){
      m.shape('orb',s*1.78,7.54,1.91,1.4,1.64,.487,lapis)
      m.shape('orb',s*1.78,7.51,2.05,1.13,1.22,.424,gold)
      m.shape('orb',s*1.06,6.56,3,1.69,.54,.37,'#4b2b29',0,0,.24*s)
      m.shape('orb',s*1.01,6.55,3.119,1.157,.263,.212,'!#ffb938',0,0,.21*s)
      m.shape('orb',s*1.04,6.56,3.24,.2,.224,.06,black)
      m.shape('orb',s*.97,6.944,3.036,2.1,.43,.63,sand,0,0,.16*s)
      m.shape('orb',s*.61,5.01,3.03,1.592,1.33,1.33,sand)
      for(let j=0;j<3;j++)m.rod([s*.78,5.04-.16*j,3.64],[s*1.72,5.144-.22*j,3.094],.029,bronze)
      m.shape('rounded',s*3.21,.68,1.76,1.97,1.219,2.35,gold)
      for(let j=0;j<4;j++)m.shape('orb',s*(2.49+j*.48),.683,2.77,.572,.89,.86,sand)
    }
    m.shape('orb',0,5.957,2.965,1.157,1.921,1.03,gold)
    m.shape('rounded',0,5.537,3.583,1.176,.479,.509,'#523225')
    m.shape('rounded',0,4.417,2.722,2.169,.682,1.27,gold)
    for(let j=0;j<4;j++)m.shape('rounded',0,7.85+.31*j,1.71,5.691-j*.41,.36,1.788,j%2?gold:lapis)
    m.shape('orb',0,8.42,2.65,.952,1.721,.57,gold)
    m.shape('orb',0,8.57,2.954,.573,.97,.271,'!#04c8ed')
    m.glow(0,8.57,3.21,1.59,'#36ddff')
  })
}

export function sunway(m:Model){
  const gold='#bf8a52',blue='#123750'
  wing(m,-2,27,6.11,-2.52,gold)
  for(let j=0;j<4;j++){
    const corner=(s:number):Point=>[-2+Math.cos(pi*.25+s*pi*.5)*9.15,6.22,-4.29+Math.sin(pi*.25+s*pi*.5)*9.15]
    const a=corner(j),b=corner(j+1)
    const at=(u:number,v:number):Point=>[(a[0]+u*(b[0]-a[0]))*(1-v)-2*v,6.22+v*11.59,(a[2]+u*(b[2]-a[2]))*(1-v)-4.29*v]
    skin(m,18,at,glass(j%2?0:2))
    for(let i=0;i<19;i++){
      m.rod(at(0,i/19),at(1,i/19),.049,i%3?champagne:highlight)
      m.rod(at(i/18,0),at(i/18,1-i/18),.031,champagne)
      m.rod(at(i/18,0),at(0,1),i?.041:.105,i?gold:highlight)
    }
  }
  m.glow(-2,17.76,-4.29,3.53,'#ffad41')
  for(const s of sides){
    const x=-2+s*9.69
    wing(m,x,7.7,8.85,1.46,gold)
    arcade(m,x,1.52,7.68,s===1?['PARKSON','SUNWAY']:['AEON','TGV'])
    m.panel(x,5.63,1.47,7.41,4.89,trim())
    m.panel(x,5.84,1.49,6.66,1.8,songket())
    for(let i=-3;i<=3;i++){
      const X=x+i*1.179
      m.rod([X,3.24,1.81],[X,8.16,1.81],.254,champagne,'taper')
      m.shape('bowl',X,8.111,1.81,.38,.516,.38,gold)
      m.glow(X,3.25,1.871,1.3,'#ff9d40')
    }
    for(let j=0;j<4;j++)m.box(x,8.284+.186*j,1.85,7.84,.185,.88+j*.112,j%2?blue:highlight)
    const X=x+s*3.18
    m.shape('pyramid',X,10.51,2.06,1.012,1.89,1.012,champagne,pi/4)
    m.box(X,4.838,2.06,1.285,9.676,1.285,gold)
    m.panel(X,5.43,2.71,.817,6.939,songket())
  }
  m.panel(-2,2.41,.171,11.79,4.59,shop(1))
  lion(m)
  marquee(m,'SUNWAY PYRAMID',-2,3.319,3.81,7.63,1.088)
}

export function utama(m:Model){
  const moss='#307869',lime='!#c3f57f'
  wing(m,-2,26.79,9.78,-2.38,moss)
  elevation(m,-2,-2.34,10.2,9.6,moss,lime,10,6)
  for(const s of sides){
    const x=-2+s*9.612
    wing(m,x,7.61,10.15,.39,steel)
    for(let j=0;j<4;j++){
      const y=1.53+j*2.44
      m.shape('disc',x,y,.12,3.88,2.52,2.05,'#243f44')
      const at=(u:number,v:number):Point=>[x+3.92*Math.cos(pi*u),y-1.135+2.333*v,.12+2.1*Math.sin(pi*u)]
      skin(m,24,at,j===0?shop(2):glass(j%2))
      for(let k=0;k<=20;k++)m.rod(at(k/20,0),at(k/20,1),.049,steel)
      m.shape('disc',x,y+1.12,.109,4.23,.457,2.44,ivory)
      m.shape('disc',x,y+.91,.109,4.26,.048,2.47,lime)
      if(j===3)for(let k=0;k<6;k++)hedge(m,x+(k-2.5)*1.17,y+1.34,2.27-.25*Math.abs(k-2.5),1.14,.352)
    }
    dome(m,x,10.24,-5.23,3.59,4.21,1.76,lime)
    for(let i=0;i<5;i++)tree(m,x+rand(-3,3),10.19,rand(-1.7,.44),rand(.48,.782))
  }
  barrel(m,-2,10.15,-4,11.41,11.71,2.41)
  for(let j=0;j<3;j++){
    for(const s of sides){
      const x=-2+s*(4.28-j*.5)
      tree(m,x,.15+j*2.73,-.29,.89)
      if(j>0)m.box(x,j*2.73,-1.03,2.52,.39,3.31,moss)
    }
  }
  for(const s of sides)palm(m,-2+4.67*s,.154,2.47,1.55)
  bridge(m,-2,4.5,1.253,12.54,0,'Rainforest')
  marquee(m,'1 UTAMA',-2,9.635,1.827,9.57,1.96,false)
  fountain(m,-2,3.94,false)
}

export function trx(m:Model){
  const edge=(v:number,t:number):Point=>[-2+13.37*Math.sin(t*pi*.5),v,2.23-4.52*t*t+.53*Math.sin(5*t+.53*v)]
  wing(m,-2,26.89,8.82,-3.79,steel)
  exchange106(m)
  for(let i=0;i<5;i++){
    const floor=i*1.722+.17
    const arc=(t:number,j:number)=>edge(floor+j*1.72,t*2-1)
    skin(m,50,arc,i===0?shop(3):glass(i%2))
    for(let k=0;k<=50;k++)m.rod(arc(k/50,0),arc(k/50,1),.042,champagne)
    for(let j=0;j<3;j++){
      const y=floor+1.61+.107*j
      line(m,56,t=>edge(y,t*2-1),j===0?.19:.069,j===2?highlight:j===1?bronze:champagne)
    }
    for(let k=0;k<30;k++){
      const [x,,z]=edge(floor+1.62,(k+.5)/15-1)
      m.box(x,floor+1.63,(z-4.07)/2,.64,.23,z+4.07,bronze)
    }
  }
  for(let i=0;i<26;i++){
    const u=(i+.5)/13-1
    const [x,y,z]=edge(8.98,u)
    tree(m,x,y-.11,z-rand(1.11,2.49),rand(.38,.94))
    hedge(m,x,y-.16,z-.57,1.12,.63)
  }
  for(const s of sides){
    for(let i=0;i<5;i++){
      const x=s*10-2+rand(-1.5,1.5)
      tree(m,x,8.88,rand(-9,-5),rand(.59,1))
    }
    m.panel(s*13.46-2,4.5,-2.77,3.36,7.14,poster('bag','COACH'),s*pi/2)
  }
  dome(m,-6.71,8.91,-5.09,4.13,3.71,1.31,highlight)
  marquee(m,'THE EXCHANGE  TRX',-2,5.9,2.86,11.97,1.62,false)
  m.box(-2,3.43,2.76,12.41,.195,1.65,champagne)
  m.box(-2,3.34,3.61,12.47,.065,.086,highlight)
  fountain(m,-2,4.35)
}

export function jalil(m:Model){
  wing(m,-2,26.83,10.58,-2.86,bronze)
  arch(m,-2,-2.75,13.53,6.1,4.14,champagne)
  for(const s of sides){
    const x=-2+9.832*s
    wing(m,x,7.06,10.982,.739,bronze)
    arcade(m,x,.841,7.13,s>0?['PARKSON','TSUTAYA']:['COACH','MUJI'])
    m.panel(x,6.84,.751,6.95,7.51,trim('ivory'))
    for(let i=-8;i<=8;i++){
      const u=i/8
      const end=10.72+1.05*Math.cos(2*u)
      m.box(x+u*3.43,(end+3.19)/2,1.153,.255,end-3.19,.531,champagne,u*.86)
      m.box(x+u*3.43+.14,(end+3.19)/2,1.453,.038,end-3.19,.03,highlight)
    }
    m.panel(x,6.79,1.68,3.97,5.66,poster(s>0?'woman':'watch',s>0?'CELINE':'OMEGA'))
  }
  for(let k=0;k<3;k++){
    const y=9.72+k*.512
    m.shape('disc',-2,y,-2.31,9.71-.6*k,.42,5.47-.357*k,bronze)
    m.shape('disc',-2,y+.169,-2.31,9.76-.6*k,.08,5.54-.357*k,highlight)
  }
  dome(m,-2,10.94,-2.31,7.64,4.35,2.18,highlight)
  for(const s of sides)for(let j=0;j<8;j++){
    const foot:Point=[-2+7.94*s,.17,1.43]
    const tip:Point=[-2+(2.78+j*.806)*s,9.53,2.44-j*.29]
    line(m,18,t=>[foot[0]+(tip[0]-foot[0])*t*t,foot[1]+9.33*t,foot[2]+(tip[2]-foot[2])*t],.105,champagne)
  }
  marquee(m,'P A V I L I O N',-2,9.13,2.889,11.12,1.46)
  m.panel(-2,7.885,2.597,5.643,.796,sign('B U K I T   J A L I L'))
  symphony(m,-2,3.455,7.64,1.72,'piazza')
}

export function lalaport(m:Model){
  wing(m,-2,26.7,6.64,-3.15,ivory)
  merdeka(m)
  elevation(m,-2,-3,11.38,6.69,steel,ice,14,4)
  steps(m,-2,3.42,8.295,6.275,3.784,27,true)
  for(const s of sides){
    const x=-2+s*8.913
    wing(m,x,8.66,8.301,.95,ivory)
    arcade(m,x,1.081,8.64,s<0?['NITORI','BOOKXCESS']:['UNIQLO','NOJIMA'])
    for(let j=0;j<3;j++){
      const y=4.042+j*1.723
      m.panel(x,y,.99,8.47,1.731,glass(2-j))
      m.box(x,y+.755,1.47,8.76,.387,1.12,ivory)
      m.box(x,y+.556,2.036,8.775,.044,.061,highlight)
    }
    for(let i=-12;i<=12;i++){
      const h=4.94+1.37*Math.sin(i*.245*s)
      m.box(x+i*.339,3.17+h/2,2.145,.184,h,.36,i%2?ivory:'#be9069',-.58*s)
    }
    for(let i=0;i<7;i++)tree(m,x+rand(-3.89,3.89),8.33,rand(-2,.31),rand(.39,.71))
    for(let i=0;i<3;i++){
      const X=-2+s*4.27
      hedge(m,X,.156+i*1.144,2.489-1.94*i,.56,1.792)
    }
  }
  bridge(m,-2,6.574,-.97,12.3,0,'MITSUI SHOPPING PARK')
  marquee(m,'LaLaport',-2,8.967,-.58,7.56,1.615,false)
  m.panel(-2,5.931,-2.62,6.148,.778,sign('B B C C','#35263e'))
}

export function nu(m:Model){
  const navy='#253349'
  wing(m,-2,26.69,10.53,-1.84,navy)
  for(const s of sides){
    const x=-2+9.12*s,h=s>0?15.16:13.64
    wing(m,x,8.44,h,1.32,navy)
    roof(m,x,-4.45,8.41,11.5,h)
    elevation(m,x,1.365,8.3,h,steel,ice,12,9)
    for(let i=-3;i<=3;i++){
      m.rod([x+i*1.033*s,3.09,1.74],[x+(i-1.212)*1.033*s,h,1.74],.082,i%3?steel:ice)
    }
    m.panel(x,7.755,1.881,4.82,7.04,poster(s>0?'model':'shoes',s>0?'Dior':'NIKE'))
    arcade(m,x,1.93,8.42,s<0?['PADINI','H&M']:['F.O.S','PARKSON'])
  }
  elevation(m,-2,-1.783,10.26,10.72,ivory,ice,14,7)
  barrel(m,-2,10.57,-4.205,10.424,12.427,2.033)
  for(const s of sides)for(let i=0;i<5;i++){
    m.rod([-2+4.73*s,.172,2.34-i*.57],[-2+2.371*s,10.67,2.34-i*.57],.136,ivory)
  }
  marquee(m,'NU  SENTRAL',-2,10.83,2.247,10.25,1.983,false)
  bridge(m,-2,6.256,2.237,15.4,0,'KL Sentral   ↗')
}
