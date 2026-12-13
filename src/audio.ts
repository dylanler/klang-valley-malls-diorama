// Only create the Web Audio graph in response to a sound-button gesture.
export class Ambience {
  private context?:AudioContext
  private volume?:GainNode
  private street?:GainNode
  private platform?:GainNode
  private rolling?:GainNode
  private pan?:StereoPannerNode
  private motor?:OscillatorNode
  private mode=0
  private outdoor=false
  active=false

  private start(){
    const c=this.context=new AudioContext()
    const output=this.volume=c.createGain()
    output.gain.value=0
    output.connect(c.destination)
    const street=this.street=c.createGain(),platform=this.platform=c.createGain()
    street.connect(output)
    platform.connect(output)
    const length=c.sampleRate*8
    const buf=c.createBuffer(2,length,c.sampleRate)
    for(let ch=0;ch<2;ch++){
      const wave=buf.getChannelData(ch)
      for(let n=0;n<length;n++)wave[n]=Math.random()*2-1
    }
    const drizzle=c.createBufferSource()
    drizzle.buffer=buf
    drizzle.loop=true
    function band(bus:AudioNode,hz:number,bw:number,level:number,frequency=0){
      const filter=c.createBiquadFilter(),gain=c.createGain()
      filter.type='bandpass'
      filter.frequency.value=hz
      filter.Q.value=bw
      gain.gain.value=level
      drizzle.connect(filter).connect(gain).connect(bus)
      if(frequency){
        const lfo=c.createOscillator(),mod=c.createGain()
        lfo.frequency.value=frequency
        mod.gain.value=level*.59
        lfo.connect(mod).connect(gain.gain)
        lfo.start()
      }
      return filter
    }
    // Drizzle, distant traffic and fountain spray.
    band(street,3400,.5,.022)
    band(street,368,.85,.059,.147)
    band(street,93,1.3,.19,.097)
    band(street,1794,1.15,.027,.34)
    const passing=c.createStereoPanner()
    passing.connect(street)
    const tires=band(passing,610,.76,.065,.172)
    const pass=c.createOscillator(),sweep=c.createGain()
    sweep.gain.value=220
    pass.frequency.value=.086
    pass.connect(passing.pan)
    pass.connect(sweep).connect(tires.frequency)
    pass.start()

    // Under the podium the station fans stay put as the train moves past.
    band(platform,139,2,.173,.116)
    band(platform,777,1.65,.044)
    this.rolling=c.createGain()
    this.rolling.gain.value=0
    this.pan=c.createStereoPanner()
    this.rolling.connect(this.pan).connect(platform)
    band(this.rolling,180,.78,.35,4.24)
    band(this.rolling,2200,2,.064,.81)
    this.motor=c.createOscillator()
    const hum=c.createGain()
    hum.gain.value=.019
    this.motor.type='triangle'
    this.motor.connect(hum).connect(this.rolling)
    this.motor.start()
    drizzle.start()
    this.focus(this.mode,this.outdoor)
  }

  toggle(rail:boolean){
    if(!this.context)this.start()
    const c=this.context!
    void c.resume()
    this.active=!this.active
    this.volume!.gain.setTargetAtTime(this.active?1:0,c.currentTime,.16)
    if(this.active&&rail)this.chime()
  }
  focus(mode:number,outdoor:boolean){
    this.outdoor=outdoor
    this.mode=mode
    if(!this.context)return
    const t=this.context.currentTime
    this.street!.gain.setTargetAtTime([.85,1.19,outdoor?.97:.16][mode],t,.22)
    this.platform!.gain.setTargetAtTime([.42,.12,outdoor?.71:1.11][mode],t,.22)
  }
  motion(time:number,train:boolean){
    if(!this.active||!this.context)return
    const phase=(time+3)%23
    const t=this.context.currentTime
    const speed=train?Math.max(0,1-Math.abs(16-phase)/7):0
    this.rolling!.gain.setTargetAtTime(speed*.81,t,.21)
    this.pan!.pan.setTargetAtTime(phase<16?speed:-speed,t,.19)
    this.motor!.frequency.setTargetAtTime(79+speed*143,t,.11)
  }
  chime(){
    const c=this.context
    if(!this.active||!c)return
    for(const [i,hz] of [659.25,880,987.77].entries()){
      const o=c.createOscillator(),g=c.createGain()
      const t=c.currentTime+.16+i*.227
      o.frequency.value=hz
      g.gain.setValueAtTime(0,t)
      g.gain.linearRampToValueAtTime(.024,t+.025)
      g.gain.exponentialRampToValueAtTime(.00001,t+1.7)
      o.connect(g).connect(this.volume!)
      o.start(t)
      o.stop(t+2)
    }
  }
}
