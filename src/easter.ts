import * as T from 'three'

export type MallEggId = 'oyen' | 'myvi' | 'ramly' | 'wau' | 'transit'

export interface MallEggMeta {
  id: MallEggId
  title: string
  hint: string
  desc: string
  label: string
}

export const MALL_EGGS: MallEggMeta[] = [
  {
    id: 'oyen',
    title: 'Bukit Bintang Kucing Oren',
    hint: 'Spot & click the orange street cat lounging beside the west promenade (or press K).',
    desc: 'Oyen guards the golden-lit mall promenade and purrs in the midnight breeze.',
    label: 'Click · Promenade Kucing Oren',
  },
  {
    id: 'myvi',
    title: 'Double-Signal Myvi Salute',
    hint: 'Click Jalan Bukit Bintang’s wet asphalt curbside (or press V).',
    desc: 'Twin high-beams and Malaysian double-signal hazards flash across the puddles!',
    label: 'Click · Boulevard Double-Signal Salute',
  },
  {
    id: 'ramly',
    title: 'Midnight Ramly Burger Stall',
    hint: 'Click the glowing striped burger pushcart on the east corner (or press B).',
    desc: 'Fresh Ramly Burger Special sizzles on the griddle with aromatic midnight steam.',
    label: 'Click · Ramly Burger Pushcart',
  },
  {
    id: 'wau',
    title: 'Golden Wau Bulan Overflight',
    hint: 'Click the mall rooftop crown / flag (or press W) for a skyward glide.',
    desc: 'A gilded Kelantanese Wau Bulan soars above the Klang Valley skyline.',
    label: 'Click · Rooftop Wau Bulan',
  },
  {
    id: 'transit',
    title: 'RapidKL Concourse Light Wave',
    hint: 'Switch to Underground/Transit view (3) & click the subterranean concourse (or press T).',
    desc: 'Emerald and gold transit beacons ripple across the underground platform!',
    label: 'Click · Subterranean RapidKL Platform',
  },
]

const STORAGE_KEY = 'kv_malls_eggs_v1'

export class MallEasterShowcase {
  private root = new T.Group()
  private discovered = new Set<MallEggId>()
  private onDiscover?: (egg: MallEggMeta, newlyFound: boolean) => void

  // Zero-GC rain streaks & Ramly stall steam & midnight mist motes
  private rainLines!: T.LineSegments
  private rainIntensity = 0.25

  private readonly steamCount = 22
  private steamPos = new Float32Array(22 * 3)
  private steamPhase = new Float32Array(22)
  private steamPts!: T.Points
  private sizzleBoost = 0

  private readonly moteCount = 44
  private motePos = new Float32Array(44 * 3)
  private moteSeed = new Float32Array(44)
  private motePts!: T.Points

  // Lit PBR 3D Easter egg actors
  private oyenGroup = new T.Group()
  private oyenPurr = 0

  private ramlyGroup = new T.Group()

  private wauGroup = new T.Group()
  private wauTail!: T.Mesh
  private wauTimer = 0

  private myviBeams = new T.Group()
  private myviTimer = 0

  private transitWave = new T.Group()
  private transitOrbs: T.Mesh[] = []
  private transitTimer = 0

  // Hoisted zero-GC raycast helpers
  private raycaster = new T.Raycaster()
  private ndc = new T.Vector2()
  private scratch = new T.Vector3()
  private hitTargets: { egg: MallEggId; center: T.Vector3; radius: number; transitOnly?: boolean }[] = [
    { egg: 'oyen', center: new T.Vector3(-10.8, 0.55, 6.1), radius: 1.85 },
    { egg: 'myvi', center: new T.Vector3(2.0, 0.45, 9.1), radius: 2.8 },
    { egg: 'ramly', center: new T.Vector3(10.5, 0.9, 5.4), radius: 2.1 },
    { egg: 'wau', center: new T.Vector3(2.0, 12.2, -3.5), radius: 4.5 },
    { egg: 'transit', center: new T.Vector3(0, -3.2, 8.8), radius: 3.6, transitOnly: true },
  ]

  constructor(scene: T.Scene, onDiscover?: (egg: MallEggMeta, newlyFound: boolean) => void) {
    this.onDiscover = onDiscover
    this.loadProgress()
    this.buildRain()
    this.buildSteam()
    this.buildMotes()
    this.buildOyen()
    this.buildRamlyStall()
    this.buildWau()
    this.buildMyviBeams()
    this.buildTransitWave()
    scene.add(this.root)
  }

  private loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const arr = JSON.parse(raw)
      if (Array.isArray(arr)) {
        for (const id of arr) {
          if (MALL_EGGS.some((e) => e.id === id)) this.discovered.add(id as MallEggId)
        }
      }
    } catch {}
  }

  private saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.discovered]))
    } catch {}
  }

  private mark(id: MallEggId) {
    const newlyFound = !this.discovered.has(id)
    if (newlyFound) {
      this.discovered.add(id)
      this.saveProgress()
    }
    const meta = MALL_EGGS.find((e) => e.id === id)!
    this.onDiscover?.(meta, newlyFound)
  }

  getFound(): MallEggId[] {
    return [...this.discovered]
  }

  getCount() {
    return this.discovered.size
  }

  setRainIntensity(v: number) {
    this.rainIntensity = Math.max(0, Math.min(1.5, v))
    this.rainLines.visible = this.rainIntensity > 0.05
    ;(this.rainLines.material as T.LineBasicMaterial).opacity = Math.min(0.45, this.rainIntensity * 0.26)
  }

  private buildRain() {
    const count = 900
    const arr = new Float32Array(count * 6)
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 42
      const y = Math.random() * 24 - 2
      const z = (Math.random() - 0.5) * 32
      arr[i * 6] = x
      arr[i * 6 + 1] = y
      arr[i * 6 + 2] = z
      arr[i * 6 + 3] = x + 0.08
      arr[i * 6 + 4] = y - 0.72
      arr[i * 6 + 5] = z + 0.04
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(arr, 3))
    this.rainLines = new T.LineSegments(
      g,
      new T.LineBasicMaterial({ color: 0xbcd8ff, transparent: true, opacity: 0.07, depthWrite: false }),
    )
    this.rainLines.frustumCulled = false
    this.rainLines.visible = false
    this.root.add(this.rainLines)
  }

  private buildSteam() {
    for (let i = 0; i < this.steamCount; i++) this.steamPhase[i] = i / this.steamCount
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(this.steamPos, 3))
    this.steamPts = new T.Points(
      g,
      new T.PointsMaterial({
        color: 0xffecd2,
        size: 0.28,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    this.steamPts.frustumCulled = false
    this.root.add(this.steamPts)
  }

  private buildMotes() {
    for (let i = 0; i < this.moteCount; i++) {
      this.moteSeed[i] = i * 1.6180339
      this.motePos[i * 3] = (Math.random() - 0.5) * 32
      this.motePos[i * 3 + 1] = 1.2 + Math.random() * 11
      this.motePos[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(this.motePos, 3))
    this.motePts = new T.Points(
      g,
      new T.PointsMaterial({
        color: 0xffd792,
        size: 0.16,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    this.motePts.frustumCulled = false
    this.root.add(this.motePts)
  }

  private buildOyen() {
    const fur = new T.MeshStandardMaterial({ color: 0xf48b29, roughness: 0.78 })
    const belly = new T.MeshStandardMaterial({ color: 0xffe4b8, roughness: 0.85 })
    const torso = new T.Mesh(new T.BoxGeometry(0.32, 0.24, 0.52), fur)
    torso.position.set(0, 0.14, 0)
    const head = new T.Mesh(new T.BoxGeometry(0.27, 0.24, 0.27), fur)
    head.position.set(0, 0.31, 0.24)
    const chest = new T.Mesh(new T.BoxGeometry(0.2, 0.16, 0.08), belly)
    chest.position.set(0, 0.16, 0.26)
    const earG = new T.ConeGeometry(0.07, 0.14, 4)
    const earL = new T.Mesh(earG, fur)
    earL.position.set(-0.08, 0.47, 0.24)
    const earR = new T.Mesh(earG, fur)
    earR.position.set(0.08, 0.47, 0.24)
    const tail = new T.Mesh(new T.BoxGeometry(0.07, 0.38, 0.07), fur)
    tail.position.set(0, 0.3, -0.26)
    tail.rotation.x = -0.35
    this.oyenGroup.add(torso, head, chest, earL, earR, tail)
    this.oyenGroup.position.set(-10.8, 0.16, 6.1)
    this.oyenGroup.rotation.y = 0.52
    this.root.add(this.oyenGroup)
  }

  private buildRamlyStall() {
    // Miniature lit Malaysian Ramly Burger pushcart on the east promenade corner
    const counter = new T.Mesh(
      new T.BoxGeometry(1.45, 0.78, 0.82),
      new T.MeshStandardMaterial({ color: 0xc92c28, roughness: 0.45, metalness: 0.25 }),
    )
    counter.position.set(0, 0.45, 0)
    const griddle = new T.Mesh(
      new T.BoxGeometry(0.88, 0.08, 0.52),
      new T.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.3, metalness: 0.85 }),
    )
    griddle.position.set(-0.1, 0.87, 0)
    const poleMat = new T.MeshStandardMaterial({ color: 0xb9c2ce, metalness: 0.75, roughness: 0.35 })
    for (const sx of [-0.66, 0.66]) {
      for (const sz of [-0.36, 0.36]) {
        const p = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.55, 6), poleMat)
        p.position.set(sx, 0.85, sz)
        this.ramlyGroup.add(p)
      }
    }
    for (let i = 0; i < 6; i++) {
      const stripe = new T.Mesh(
        new T.BoxGeometry(0.28, 0.09, 1.15),
        new T.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xe63529 : 0xfff1cc,
          emissive: i % 2 === 0 ? 0x6b1008 : 0x805620,
          emissiveIntensity: 0.38,
          roughness: 0.55,
        }),
      )
      stripe.position.set(-0.7 + i * 0.28, 1.66, 0)
      this.ramlyGroup.add(stripe)
    }
    const bulb = new T.Mesh(
      new T.SphereGeometry(0.11, 8, 8),
      new T.MeshStandardMaterial({ color: 0xffd584, emissive: 0xffb347, emissiveIntensity: 3.2 }),
    )
    bulb.position.set(0, 1.48, 0.1)
    this.ramlyGroup.add(counter, griddle, bulb)
    this.ramlyGroup.position.set(10.5, 0.15, 5.4)
    this.ramlyGroup.rotation.y = -0.35
    this.root.add(this.ramlyGroup)
  }

  private buildWau() {
    const goldMat = new T.MeshStandardMaterial({
      color: 0xffd46c,
      emissive: 0xb86e18,
      emissiveIntensity: 0.72,
      metalness: 0.55,
      roughness: 0.35,
      side: T.DoubleSide,
    })
    const redMat = new T.MeshStandardMaterial({
      color: 0xd9352b,
      emissive: 0x701210,
      emissiveIntensity: 0.55,
      roughness: 0.45,
      side: T.DoubleSide,
    })
    const shape = new T.Shape()
    shape.moveTo(0, 1.1)
    shape.bezierCurveTo(1.1, 0.95, 2.3, 0.5, 2.5, 0)
    shape.bezierCurveTo(1.9, -0.45, 0.95, -0.3, 0.48, -0.6)
    shape.bezierCurveTo(1.3, -1.35, 1.05, -1.9, 0, -1.68)
    shape.bezierCurveTo(-1.05, -1.9, -1.3, -1.35, -0.48, -0.6)
    shape.bezierCurveTo(-0.95, -0.3, -1.9, -0.45, -2.5, 0)
    shape.bezierCurveTo(-2.3, 0.5, -1.1, 0.95, 0, 1.1)
    const body = new T.Mesh(new T.ShapeGeometry(shape, 10), goldMat)
    body.rotation.x = Math.PI * 0.42
    const badge = new T.Mesh(new T.CircleGeometry(0.45, 14), redMat)
    badge.rotation.x = Math.PI * 0.42
    badge.position.y = 0.05
    this.wauTail = new T.Mesh(
      new T.PlaneGeometry(0.32, 2.1),
      new T.MeshStandardMaterial({ color: 0xffc862, emissive: 0x804a10, emissiveIntensity: 0.45, side: T.DoubleSide }),
    )
    this.wauTail.position.set(0, -0.55, -1.35)
    this.wauTail.rotation.x = Math.PI * 0.42
    this.wauGroup.add(body, badge, this.wauTail)
    this.wauGroup.visible = false
    this.root.add(this.wauGroup)
  }

  private buildMyviBeams() {
    const beamMat = new T.MeshBasicMaterial({
      color: new T.Color(2.6, 2.2, 1.4),
      transparent: true,
      opacity: 0.34,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    })
    const amberMat = new T.MeshBasicMaterial({ color: new T.Color(3.0, 1.4, 0.1) })
    const cone = new T.ConeGeometry(0.7, 3.6, 12, 1, true)
    cone.rotateZ(-Math.PI / 2)
    for (const dz of [-0.32, 0.32]) {
      const m = new T.Mesh(cone, beamMat)
      m.position.set(3.8, 0.35, 9.05 + dz)
      this.myviBeams.add(m)
      const sig = new T.Mesh(new T.SphereGeometry(0.16, 8, 8), amberMat)
      sig.position.set(1.8, 0.55, 9.05 + dz * 1.4)
      this.myviBeams.add(sig)
    }
    this.myviBeams.visible = false
    this.root.add(this.myviBeams)
  }

  private buildTransitWave() {
    const cols = [0x00d98b, 0xffd264, 0x3ba8ff]
    const g = new T.SphereGeometry(0.18, 10, 8)
    for (let i = 0; i < 18; i++) {
      const orb = new T.Mesh(
        g,
        new T.MeshStandardMaterial({
          color: cols[i % cols.length],
          emissive: cols[i % cols.length],
          emissiveIntensity: 2.6,
          roughness: 0.2,
        }),
      )
      orb.position.set(-13 + i * 1.55, -2.6, 9.4)
      this.transitOrbs.push(orb)
      this.transitWave.add(orb)
    }
    this.transitWave.visible = false
    this.root.add(this.transitWave)
  }

  trigger(id: MallEggId) {
    if (id === 'oyen') this.oyenPurr = 4.5
    else if (id === 'myvi') {
      this.myviTimer = 3.2
      this.myviBeams.visible = true
    } else if (id === 'ramly') this.sizzleBoost = 5.0
    else if (id === 'wau') {
      this.wauTimer = 15
      this.wauGroup.visible = true
    } else if (id === 'transit') {
      this.transitTimer = 7.5
      this.transitWave.visible = true
    }
    this.mark(id)
  }

  hoverPick(clientX: number, clientY: number, camera: T.Camera, viewMode: number): MallEggMeta | null {
    this.ndc.set((clientX / Math.max(1, innerWidth)) * 2 - 1, -(clientY / Math.max(1, innerHeight)) * 2 + 1)
    this.raycaster.setFromCamera(this.ndc, camera)
    let best: MallEggId | null = null
    let bestDist = Infinity
    for (let i = 0; i < this.hitTargets.length; i++) {
      const h = this.hitTargets[i]
      if (h.transitOnly && viewMode !== 2) continue
      const d = this.raycaster.ray.distanceToPoint(h.center)
      if (d < h.radius) {
        const camD = this.scratch.copy(h.center).distanceTo(camera.position)
        if (camD < bestDist) {
          bestDist = camD
          best = h.egg
        }
      }
    }
    return best ? MALL_EGGS.find((e) => e.id === best) ?? null : null
  }

  tryPick(clientX: number, clientY: number, camera: T.Camera, viewMode: number): MallEggId | null {
    const meta = this.hoverPick(clientX, clientY, camera, viewMode)
    if (meta) {
      this.trigger(meta.id)
      return meta.id
    }
    return null
  }

  update(dt: number, time: number): boolean {
    let active = false
    // Monsoon rain streaks scroll
    if (this.rainLines.visible) {
      this.rainLines.position.y = ((this.rainLines.position.y - dt * 16) % 10)
      active = true
    }

    // Ramly stall griddle steam wisps
    const steamSpeed = this.sizzleBoost > 0 ? 0.52 : 0.24
    if (this.sizzleBoost > 0) {
      this.sizzleBoost = Math.max(0, this.sizzleBoost - dt)
      active = true
    }
    for (let i = 0; i < this.steamCount; i++) {
      this.steamPhase[i] = (this.steamPhase[i] + dt * steamSpeed) % 1
      const p = this.steamPhase[i]
      this.steamPos[i * 3] = 10.4 + Math.sin(time * 1.6 + i) * 0.22 * p
      this.steamPos[i * 3 + 1] = 0.95 + p * (this.sizzleBoost > 0 ? 2.4 : 1.55)
      this.steamPos[i * 3 + 2] = 5.4 + Math.cos(time * 1.2 + i * 0.8) * 0.22 * p
    }
    ;(this.steamPts.geometry.attributes.position as T.BufferAttribute).needsUpdate = true

    // Midnight mist / lantern motes
    for (let i = 0; i < this.moteCount; i++) {
      const s = this.moteSeed[i]
      this.motePos[i * 3] += Math.sin(time * 0.38 + s) * dt * 0.16
      this.motePos[i * 3 + 1] = 1.6 + ((s * 2.13) % 9.5) + Math.sin(time * 0.85 + s) * 0.2
    }
    ;(this.motePts.geometry.attributes.position as T.BufferAttribute).needsUpdate = true

    // Kucing Oyen idle breathing / purr hop
    if (this.oyenPurr > 0) {
      this.oyenPurr = Math.max(0, this.oyenPurr - dt)
      this.oyenGroup.position.y = 0.16 + Math.abs(Math.sin(time * 10)) * 0.32
      this.oyenGroup.scale.setScalar(1.16)
      active = true
    } else {
      this.oyenGroup.position.y = 0.16 + Math.sin(time * 2.4) * 0.015
      this.oyenGroup.scale.setScalar(1)
    }

    // Myvi double-signal flash
    if (this.myviTimer > 0) {
      this.myviTimer = Math.max(0, this.myviTimer - dt)
      this.myviBeams.visible = Math.floor(time * 8) % 2 === 0
      if (this.myviTimer <= 0) this.myviBeams.visible = false
      active = true
    }

    // Golden Wau Bulan soaring above mall roof
    if (this.wauTimer > 0) {
      this.wauTimer = Math.max(0, this.wauTimer - dt)
      const p = 1 - this.wauTimer / 15
      this.wauGroup.position.set(-18 + p * 36, 15.6 + Math.sin(p * Math.PI * 3) * 1.1, -4 + Math.cos(p * Math.PI * 2) * 3.5)
      this.wauGroup.rotation.set(0.15 * Math.sin(time * 2.4), Math.PI * 0.45, Math.sin(time * 3.2) * 0.18)
      this.wauTail.rotation.z = Math.sin(time * 6.5) * 0.22
      if (this.wauTimer <= 0) this.wauGroup.visible = false
      active = true
    }

    // RapidKL Underground light wave
    if (this.transitTimer > 0) {
      this.transitTimer = Math.max(0, this.transitTimer - dt)
      for (let i = 0; i < this.transitOrbs.length; i++) {
        this.transitOrbs[i].position.y = -2.65 + Math.sin(time * 5.2 + i * 0.55) * 0.35
      }
      if (this.transitTimer <= 0) this.transitWave.visible = false
      active = true
    }

    return active
  }

  dispose() {
    this.root.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Points || obj instanceof T.LineSegments) {
        obj.geometry.dispose()
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
        else obj.material.dispose()
      }
    })
  }
}
