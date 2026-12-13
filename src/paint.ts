import {finish} from './finishes'
import {painting,pick,rand,pi,tau} from './model'
type C = CanvasRenderingContext2D
const images:Record<string,HTMLImageElement>={}
export async function loadAds(){
  await Promise.all(['woman','model','bag','watch','shoes'].map(async name=>{
    const img=new Image()
    img.src='/'+name+'.jpg'
    try{await img.decode();images[name]=img}catch{}
  }))
}
function rect(c:C,color:string|CanvasGradient,x:number,y:number,w:number,h:number){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function grad(c:C,w:number,h:number,colors:string[]){
  const g=c.createLinearGradient(0,0,w,h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function radial(c:C,x:number,y:number,r:number,color:string){
  const g=c.createRadialGradient(x,y,1,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  rect(c,g,x-r,y-r,2*r,2*r)
}
function noise(c:C,w:number,h:number,intensity:number){
  const img=c.getImageData(0,0,w,h)
  for(let i=0;i<img.data.length;i+=4){
    const n=rand(-intensity,intensity)
    for(let j=0;j<3;j++)img.data[i+j]+=n
  }
  c.putImageData(img,0,0)
}
function lettering(c:C,text:string,x:number,y:number,w:number,h:number,ink:string,serif:boolean,glow:number){
  c.textBaseline='middle';c.textAlign='center'
  c.font=(serif?'normal ':'600 ')+h+'px '+(serif?'Times New Roman, serif':'Arial, sans-serif')
  c.shadowColor=ink;c.shadowBlur=glow;c.fillStyle=ink
  c.fillText(text,x,y,w)
  c.shadowBlur=0
}
export function sign(text:string,bg='#100f14',ink='#fff7e1',serif=false,glow=7){
  return painting([text,bg,ink,serif,glow].join('|'),Math.min(2048,Math.max(128,text.length*85)),160,(c,w,h)=>{
    if(bg!=='clear')rect(c,bg,0,0,w,h)
    lettering(c,text,w/2,h*.536,w*.93,119,ink,serif,glow)
  },bg==='clear'?.999:1)
}
export function poster(image:string,brand:string){
  return painting(image+brand,480,680,(c,w,h)=>{
    const pic=images[image]
    rect(c,'#1e1f26',0,0,w,h)
    if(pic){
      const s=Math.max(w/pic.width,h/pic.height)
      c.filter='brightness(1.15) contrast(1.06)'
      c.drawImage(pic,(w-pic.width*s)/2,0,pic.width*s,pic.height*s)
      c.filter='none'
    }
    rect(c,grad(c,0,h,['#35255714','transparent','#00000005','#05030eb3']),0,0,w,h)
    lettering(c,brand,w/2,h*.84,w*.86,91,'#fff9f5',true,4)
    lettering(c,'K U A L A   L U M P U R',w/2,h*.927,w,17,'#ffffff',false,2)
    for(let i=0;i<h;i+=4)rect(c,'#17163530',0,i,w,1)
  })
}
export function trim(style='gold'){
  return painting('finish'+style,512,512,(c,w,h)=>{
    const gold=style==='gold'
    rect(c,grad(c,0,h,gold?['#8a5035','#ffda97','#e4ab66','#8b5332']:['#765444','#f7ddac','#a17e66','#fff1c6']),0,0,w,h)
    for(let i=-16;i<16;i++){
      for(let j=0;j<12;j++){
        c.save();c.translate(44*i,44*j);c.rotate(pi/4)
        c.strokeStyle='#fff8db98';c.lineWidth=2
        c.strokeRect(-15,-15,30,30)
        c.strokeStyle='#5f301b6b'
        c.strokeRect(-12,-12,24,24)
        for(let k=0;k<4;k++){
          c.rotate(pi*.5);c.beginPath();c.ellipse(0,7,3,7,0,0,tau);c.stroke()
        }
        c.restore()
      }
    }
    for(let i=0;i<5;i++)radial(c,i*128,15,110,'#fffed9bd')
    noise(c,w,h,13)
  })
}
export function surface(kind:string){
  return finish(kind==='tile'?'paving':kind==='wall'?'ceramic':'slate')
}
export function glass(variant:number){
  return painting('glass'+variant,512,512,(c,w,h)=>{
    const blue=variant===0, dark=variant===1
    rect(c,grad(c,0,h,blue?['#122034','#46556a','#131728','#314354']:dark?['#0b1124','#26354a','#4e4343','#131728']:['#594847','#e6b580','#794a2c','#4f3631']),0,0,w,h)
    for(let i=0;i<16;i++){
      const x=i*32
      rect(c,pick(['#ffffff08','#1412152b','#1412151c']),x,0,32,h)
      rect(c,'#ffdaa457',x,0,1,h)
      for(let y=0;y<h;y+=64){
        if(rand()<.68){
          rect(c,pick(blue?['#89aacc33','#35271275','#ffde9d87','#91d4ff7a']:['#713a1986','#efaa634a','#2c1919aa','#ffd57bb4']),x,y,31,43)
          for(let n=0;n<6;n++)rect(c,'#10091555',x+rand(0,27),y+32,rand(2,6),rand(-20,6))
          rect(c,pick(['#ffd19976','#ffffda96','#2c3b587a']),x+4,y+4,22,2)
        }
        rect(c,'#141320ca',x,y+44,32,4)
      }
    }
    noise(c,w,h,6)
  })
}
export function shop(variant:number){
  // Window dressing, merchandise, spotlights and reflections seen through the curtain wall.
  return painting('store'+variant,640,384,(c,w,h)=>{
    const colors=[['#733d23','#ffca76','#f4b871'],['#867366','#fff2d8','#ffcf99'],['#65231d','#ffd090','#feb764'],['#473833','#ffcc87','#dfa86d'],['#473c4a','#ffe1bb','#ffffdb']][variant%5]
    rect(c,grad(c,0,h,[colors[0],colors[1],colors[0],'#23151a',colors[2]]),0,0,w,h)
    for(let i=0;i<10;i++){
      rect(c,'#eeb46625',i*64,0,58,h)
      const x=i*64+32
      radial(c,x,64,80,colors[1])
      rect(c,'#fffedd',x-4,27,10,5)
    }
    for(let j=0;j<4;j++){
      const x=j*168
      rect(c,colors[0],x,98,150,188)
      for(let k=0;k<4;k++){
        const y=104+46*k
        rect(c,'#fff7c5',x,y,150,4)
        rect(c,grad(c,0,300,[colors[2],colors[1]+'82','#2b1a1d6a']),x,y+5,148,38)
        for(let n=0;n<8;n++){
          rect(c,pick(['#ffcca3','#eed09b','#8a512f','#df985e','#351c1c','#fff4dc']),x+n*18+4,y+41,rand(5,16),-rand(10,29))
        }
      }
    }
    for(let x=0;x<640;x+=110){
      rect(c,'#492411',x,0,6,329)
      rect(c,'#ffe5ae',x+5,0,5,329)
      radial(c,x,69,103,'#fff6cfb9')
    }
    for(let i=0;i<3;i++){
      const x=84+220*i
      rect(c,'#f7daaf',x-67,284,132,62)
      rect(c,'#904a23',x-67,290,132,5)
      for(let j=0;j<2;j++){
        const xx=x+45*j-20
        const y=rand(137,161)
        rect(c,'#e4bb90',xx-8,y,16,134)
        c.fillStyle='#eac39b';c.beginPath();c.ellipse(xx,y-11,10,14,0,0,tau);c.fill()
        c.fillStyle=pick(['#b93c23','#fbe2be','#392628','#49383d','#ad6a52'])
        c.beginPath();c.moveTo(xx-17,y+10);c.lineTo(xx+17,y+10);c.lineTo(xx+11,y+49);c.lineTo(xx+24,y+99);c.lineTo(xx-24,y+99);c.lineTo(xx-11,y+47);c.fill()
      }
    }
    rect(c,grad(c,w,90,['#20305290','transparent','#fffaff3c','#18102239','transparent','#40302b39']),0,0,w,h)
    rect(c,'#160d1573',0,0,w,15)
    rect(c,'#160d1573',0,h-17,w,17)
    noise(c,w,h,7)
  })
}
// Individual panes are narrower than a train car. A separate view through the
// door glass keeps riders at the same scale from window to window.
export function cabin(variant=0,door=false){
  const v=Math.abs(variant)%7
  return painting('cabin'+v+door,door?96:192,144,(c,w,h)=>{
    rect(c,grad(c,0,h,['#66869a','#f7ebd3','#e4bd95','#34405b']),0,0,w,h)
    rect(c,'#fffee6',0,11,w,6)
    rect(c,'#465163',8,39,w-16,79)
    rect(c,grad(c,0,h,['#527698','#162239','#293243']),11,42,w-22,74)
    rect(c,'#e5cead',w*.48,38,5,86)
    for(let i=0;i<3;i++){
      const x=i*68+27
      rect(c,'#30364a',x,10,2,26)
      c.lineWidth=4;c.strokeStyle='#f3a950';c.beginPath();c.arc(x,41,6,0,tau);c.stroke()
    }
    rect(c,'#335785',0,109,w,26)
    for(let i=0;i<(door?1:2+v%3);i++){
      const x=rand(6,w-6),y=rand(61,107)
      const skin=pick(['#905235','#d59161','#fbb880'])
      c.fillStyle='#231a21';c.beginPath();c.arc(x,y,15,0,tau);c.fill()
      c.fillStyle=skin;c.beginPath();c.ellipse(x+3,y+6,12,13,0,0,tau);c.fill()
      rect(c,skin,x-5,y+15,10,9)
      c.fillStyle=pick(['#095f78','#ed8148','#647aa6','#592833','#252441','#fff0ca'])
      c.beginPath();c.roundRect(x-21,y+19,42,68,12);c.fill()
      rect(c,'#241921',x+8,y+4,2,2)
    }
    rect(c,'#766c69',w*.18,0,5,h)
    rect(c,'#ffedcf',w*.18,0,2,h)
    rect(c,grad(c,w,h,['#0e26545e','#e6f6ff52','#251e450c','#0c254277']),0,0,w,h)
    rect(c,'#23324759',0,0,w,h)
    c.strokeStyle='#c0f2ff33';c.lineWidth=12;c.beginPath();c.moveTo(w-17,0);c.lineTo(w-81,h);c.stroke()
  })
}

export function route(color:string,stop:string){
  return painting('route'+color+stop,1024,196,(c,w,h)=>{
    rect(c,'#ecf0ed',0,0,w,h)
    rect(c,color,0,0,w,16)
    lettering(c,stop,512,52,900,51,'#192031',false,0)
    rect(c,'#182835',48,116,928,9)
    for(let j=0;j<13;j++){
      const x=48+j*928/12
      c.fillStyle=j===6?color:'#253142';c.beginPath();c.arc(x,121,j===6?23:13,0,tau);c.fill()
      c.fillStyle='#ffffff';c.beginPath();c.arc(x,121,7,0,tau);c.fill()
      rect(c,'#354253',x-22,154,44,6)
      rect(c,'#354253',x-16,165,32,4)
    }
  })
}
// Light trails sweep across a single display texture, including the corner.
export function silk(){
  return painting('led silk',1536,640,(c,w,h)=>{
    rect(c,grad(c,w,h,['#310f4c','#c02359','#361d82','#0c2e7d','#51cddd']),0,0,w,h)
    for(let i=0;i<170;i++){
      const y=i/170
      c.strokeStyle=grad(c,w,0,['#ffb875','#ff198c','#fd88ff','#41d6ff','#23ffda'])
      c.globalAlpha=.09+.75*Math.pow(Math.sin(y*6.28),16)
      c.lineWidth=3
      c.beginPath()
      c.moveTo(0,170+250*y)
      c.bezierCurveTo(360,-500+660*y,870,1190-920*y,w,20+550*y)
      c.stroke()
    }
    c.globalAlpha=1
    radial(c,760,330,315,'#150829')
    // Swept gold threads, with a repeating batik flower edge on the LED wall.
    for(let n=0;n<5;n++){
      c.beginPath();c.lineWidth=n?1.9:4
      c.strokeStyle=grad(c,w,0,['#ffcf63','#ffcce5','#d8f9ff','#eea461'])
      c.moveTo(0,420+n*13);c.bezierCurveTo(573,180,811,963-n*32,w,164+n*23);c.stroke()
    }
    for(const [x,y,r] of [[155,179,113],[296,70,39],[314,302,55],[1402,445,139],[1258,547,45]]){
      c.save();c.translate(x,y);c.strokeStyle='#ffd89a';c.fillStyle='#ff707947';c.lineWidth=2
      for(let j=0;j<8;j++){
        c.rotate(pi/4)
        c.beginPath()
        c.moveTo(0,0);c.bezierCurveTo(-.4*r,.55*r,-.34*r,.77*r,0,r)
        c.bezierCurveTo(.34*r,.77*r,.4*r,.55*r,0,0);c.fill();c.stroke()
        c.beginPath();c.ellipse(0,r*.51,.086*r,.32*r,0,0,tau);c.stroke()
        c.beginPath();c.arc(0,r*1.09,.026*r,0,tau);c.stroke()
      }
      c.restore()
    }
    for(let i=0;i<230;i++){
      const x=rand(0,w),y=rand(0,h)
      radial(c,x,y,rand(3,21),'#fff4d7bc')
      rect(c,'#fffadd',x,y,3,3)
    }
    for(let y=0;y<h;y+=4)rect(c,'#0b051f66',0,y,w,1)
    for(let x=0;x<w;x+=4)rect(c,'#08042255',x,0,1,h)
  })
}
