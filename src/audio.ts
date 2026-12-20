// 3D camera-coupled spatial Web Audio stack for Klang Valley After Dark.
// Master HPF + warm shelf + DynamicsCompressorNode prevents clipping across street, transit & rain beds.
export class Ambience {
  private context?: AudioContext
  private master?: GainNode
  private volumeNode?: GainNode
  private street?: GainNode
  private platform?: GainNode
  private rainBus?: GainNode
  private rolling?: GainNode
  private pan?: StereoPannerNode
  private motor?: OscillatorNode
  private noiseBuf?: AudioBuffer
  private mode = 0
  private outdoor = false
  private weatherMood = 0
  private vol = 0.8
  private camPos = [0, 20, 60]
  private camRight = [1, 0, 0]
  private nextAmbientNote = 0
  private nextThunder = 0
  active = false

  constructor() {
    document.addEventListener('visibilitychange', this.onVisChange)
  }

  private onVisChange = () => {
    if (!this.context || !this.master) return
    const audible = this.active && !document.hidden
    this.master.gain.setTargetAtTime(audible ? this.vol : 0, this.context.currentTime, 0.14)
  }

  setCamera(px: number, py: number, pz: number, rx: number, ry: number, rz: number) {
    this.camPos[0] = px
    this.camPos[1] = py
    this.camPos[2] = pz
    this.camRight[0] = rx
    this.camRight[1] = ry
    this.camRight[2] = rz
  }

  private spatialize(x: number, y: number, z: number) {
    const dx = x - this.camPos[0]
    const dy = y - this.camPos[1]
    const dz = z - this.camPos[2]
    const dist = Math.max(1, Math.hypot(dx, dy, dz))
    const dotR = (dx * this.camRight[0] + dy * this.camRight[1] + dz * this.camRight[2]) / dist
    const pan = Math.max(-0.9, Math.min(0.9, dotR * 1.15))
    const atten = Math.max(0.28, Math.min(1.15, 42 / Math.max(14, dist)))
    return { pan, atten }
  }

  setVolume(v: number) {
    this.vol = Math.max(0, Math.min(1, v))
    if (this.context && this.master && this.active && !document.hidden) {
      this.master.gain.setTargetAtTime(this.vol, this.context.currentTime, 0.08)
    }
  }

  getVolume() {
    return this.vol
  }

  setMood(moodIndex: number) {
    this.weatherMood = moodIndex
    if (!this.context || !this.rainBus) return
    const rainLvl = moodIndex === 1 ? 0.42 : 0.08
    this.rainBus.gain.setTargetAtTime(rainLvl, this.context.currentTime, 0.35)
  }

  private start() {
    const c = (this.context = new AudioContext())
    const hpf = c.createBiquadFilter()
    hpf.type = 'highpass'
    hpf.frequency.value = 32
    const warmth = c.createBiquadFilter()
    warmth.type = 'lowshelf'
    warmth.frequency.value = 135
    warmth.gain.value = 2.0
    const comp = c.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 18
    comp.ratio.value = 4

    this.master = c.createGain()
    this.master.gain.value = 0
    const output = (this.volumeNode = c.createGain())
    output.gain.value = 0.72
    output.connect(hpf).connect(warmth).connect(comp).connect(this.master).connect(c.destination)

    const street = (this.street = c.createGain())
    const platform = (this.platform = c.createGain())
    this.rainBus = c.createGain()
    this.rainBus.gain.value = this.weatherMood === 1 ? 0.42 : 0.08
    street.connect(output)
    platform.connect(output)
    this.rainBus.connect(output)

    const length = c.sampleRate * 8
    const buf = (this.noiseBuf = c.createBuffer(2, length, c.sampleRate))
    for (let ch = 0; ch < 2; ch++) {
      const wave = buf.getChannelData(ch)
      let b0 = 0, b1 = 0, b2 = 0
      for (let n = 0; n < length; n++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.055
        b1 = 0.985 * b1 + white * 0.12
        b2 = 0.94 * b2 + white * 0.25
        wave[n] = (b0 + b1 + b2 + white * 0.35) * 0.35
      }
    }
    const drizzle = c.createBufferSource()
    drizzle.buffer = buf
    drizzle.loop = true

    function band(bus: AudioNode, hz: number, bw: number, level: number, frequency = 0) {
      const filter = c.createBiquadFilter()
      const gain = c.createGain()
      filter.type = 'bandpass'
      filter.frequency.value = hz
      filter.Q.value = bw
      gain.gain.value = level
      drizzle.connect(filter).connect(gain).connect(bus)
      if (frequency) {
        const lfo = c.createOscillator()
        const mod = c.createGain()
        lfo.frequency.value = frequency
        mod.gain.value = level * 0.56
        lfo.connect(mod).connect(gain.gain)
        lfo.start()
      }
      return filter
    }
    // Rain & midnight boulevard spray
    band(this.rainBus, 2800, 0.55, 0.14)
    band(this.rainBus, 920, 0.7, 0.11, 0.18)
    // Street traffic & fountain shimmer
    band(street, 368, 0.85, 0.065, 0.147)
    band(street, 93, 1.3, 0.2, 0.097)
    band(street, 1794, 1.15, 0.03, 0.34)
    const passing = c.createStereoPanner()
    passing.connect(street)
    const tires = band(passing, 610, 0.76, 0.072, 0.172)
    const pass = c.createOscillator()
    const sweep = c.createGain()
    sweep.gain.value = 220
    pass.frequency.value = 0.086
    pass.connect(passing.pan)
    pass.connect(sweep).connect(tires.frequency)
    pass.start()

    // Underground MRT / LRT concourse fans & arriving train traction
    band(platform, 139, 2, 0.17, 0.116)
    band(platform, 777, 1.65, 0.044)
    this.rolling = c.createGain()
    this.rolling.gain.value = 0
    this.pan = c.createStereoPanner()
    this.rolling.connect(this.pan).connect(platform)
    band(this.rolling, 180, 0.78, 0.34, 4.24)
    band(this.rolling, 2200, 2, 0.06, 0.81)
    this.motor = c.createOscillator()
    const hum = c.createGain()
    hum.gain.value = 0.02
    this.motor.type = 'triangle'
    this.motor.connect(hum).connect(this.rolling)
    this.motor.start()
    drizzle.start()
    this.focus(this.mode, this.outdoor)
  }

  toggle(rail: boolean) {
    if (!this.context) this.start()
    const c = this.context!
    void c.resume()
    this.active = !this.active
    this.master!.gain.setTargetAtTime(this.active ? this.vol : 0, c.currentTime, 0.14)
    if (this.active && rail) this.chime()
  }

  focus(mode: number, outdoor: boolean) {
    this.outdoor = outdoor
    this.mode = mode
    if (!this.context) return
    const t = this.context.currentTime
    this.street!.gain.setTargetAtTime([0.85, 1.19, outdoor ? 0.97 : 0.16][mode], t, 0.22)
    this.platform!.gain.setTargetAtTime([0.42, 0.12, outdoor ? 0.71 : 1.11][mode], t, 0.22)
  }

  motion(time: number, train: boolean) {
    if (!this.active || !this.context || document.hidden) return
    const phase = (time + 3) % 23
    const t = this.context.currentTime
    const speed = train ? Math.max(0, 1 - Math.abs(16 - phase) / 7) : 0
    this.rolling!.gain.setTargetAtTime(speed * 0.78, t, 0.21)
    this.pan!.pan.setTargetAtTime(phase < 16 ? speed * 0.75 : -speed * 0.75, t, 0.19)
    this.motor!.frequency.setTargetAtTime(79 + speed * 143, t, 0.11)

    // Subtle Bukit Bintang evening acoustic busker pentatonic shimmer in street/block view
    if (t > this.nextAmbientNote && this.mode < 2) {
      const pent = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33]
      const hz = pent[Math.floor(Math.random() * pent.length)]
      const sp = this.spatialize(-6, 1.2, 6)
      this.tone(hz, t, 1.4, 0.015 * sp.atten, 'triangle', sp.pan)
      this.nextAmbientNote = t + 3.2 + Math.random() * 4.5
    }
    // Distant Monsoon rolling thunder in Monsoon Rainstorm mood
    if (this.weatherMood === 1 && t > this.nextThunder && this.noiseBuf) {
      const src = this.context.createBufferSource()
      src.buffer = this.noiseBuf
      const lp = this.context.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 92
      const g = this.context.createGain()
      const p = this.context.createStereoPanner()
      p.pan.value = (Math.random() - 0.5) * 1.1
      g.gain.setValueAtTime(0.001, t)
      g.gain.linearRampToValueAtTime(0.28, t + 0.55)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6)
      src.connect(lp).connect(g).connect(p).connect(this.volumeNode!)
      src.start(t, Math.random() * 3, 3.8)
      this.nextThunder = t + 11 + Math.random() * 14
    }
  }

  private tone(hz: number, start: number, dur: number, level: number, type: OscillatorType = 'sine', pan = 0, endHz = hz) {
    if (!this.context || !this.volumeNode) return
    const c = this.context
    const o = c.createOscillator()
    const g = c.createGain()
    const p = c.createStereoPanner()
    p.pan.value = Math.max(-0.95, Math.min(0.95, pan))
    o.type = type
    o.frequency.setValueAtTime(hz, start)
    if (endHz !== hz) o.frequency.exponentialRampToValueAtTime(endHz, start + dur)
    g.gain.setValueAtTime(0.0001, start)
    g.gain.linearRampToValueAtTime(level, start + 0.018)
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
    o.connect(g).connect(p).connect(this.volumeNode)
    o.start(start)
    o.stop(start + dur + 0.04)
  }

  chime() {
    if (!this.active || !this.context) return
    const t = this.context.currentTime
    for (const [i, hz] of [659.25, 880, 987.77].entries()) {
      this.tone(hz, t + 0.14 + i * 0.21, 1.5, 0.028, 'sine', (i - 1) * 0.22)
    }
  }

  playTick() {
    if (!this.active || !this.context) return
    this.tone(1160 + Math.random() * 120, this.context.currentTime, 0.045, 0.02, 'triangle')
  }

  playMyviHonk(x = 2, y = 0.4, z = 9.1) {
    if (!this.active || !this.context) return
    const t = this.context.currentTime
    const sp = this.spatialize(x, y, z)
    for (const off of [0, 0.19]) {
      this.tone(440, t + off, 0.12, 0.065 * sp.atten, 'sawtooth', sp.pan)
      this.tone(554.37, t + off, 0.12, 0.055 * sp.atten, 'sawtooth', sp.pan)
    }
  }

  playPurr(x = -10.8, y = 0.3, z = 6.2) {
    if (!this.active || !this.context) return
    const t = this.context.currentTime
    const sp = this.spatialize(x, y, z)
    this.tone(530, t, 0.24, 0.048 * sp.atten, 'sine', sp.pan, 760)
    this.tone(720, t + 0.2, 0.3, 0.036 * sp.atten, 'sine', sp.pan, 590)
  }

  playSizzle(x = 10.6, y = 0.6, z = 5.4) {
    if (!this.active || !this.context || !this.noiseBuf) return
    const c = this.context
    const t = c.currentTime
    const sp = this.spatialize(x, y, z)
    const src = c.createBufferSource()
    src.buffer = this.noiseBuf
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 3200
    const g = c.createGain()
    const p = c.createStereoPanner()
    p.pan.value = sp.pan
    g.gain.setValueAtTime(0.001, t)
    g.gain.linearRampToValueAtTime(0.11 * sp.atten, t + 0.06)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4)
    src.connect(hp).connect(g).connect(p).connect(this.volumeNode!)
    src.start(t, Math.random() * 2, 1.5)
  }

  playWau(x = 0, y = 16, z = 0) {
    if (!this.active || !this.context) return
    const t = this.context.currentTime
    const sp = this.spatialize(x, y, z)
    this.tone(196, t, 2.0, 0.045 * sp.atten, 'triangle', sp.pan, 206)
    for (const [i, hz] of [587.33, 659.25, 880, 1174.66].entries()) {
      this.tone(hz, t + i * 0.11, 1.4, 0.035 * sp.atten, 'sine', sp.pan + (i - 1.5) * 0.2)
    }
  }

  playDiscovery() {
    if (!this.active || !this.context) return
    const t = this.context.currentTime
    for (const [i, hz] of [523.25, 659.25, 783.99, 1046.5].entries()) {
      this.tone(hz, t + i * 0.085, 1.3, 0.052, 'sine', (i - 1.5) * 0.24)
    }
  }

  dispose() {
    document.removeEventListener('visibilitychange', this.onVisChange)
    this.active = false
    if (this.context) {
      void this.context.close()
      this.context = undefined
    }
  }
}
