import { MALL_EGGS, type MallEggId, type MallEggMeta } from './easter'

export interface MallPerfSnapshot {
  fps: number
  frameMs: number
  drawCalls: number
  triangles: number
  geometries: number
  textures: number
  dpr: number
  qualityTier: 'ULTRA' | 'HIGH' | 'BALANCED'
  easterEggsFound: number
  mood: string
}

export interface MallStudioHooks {
  moods: string[]
  getMood: () => number
  setMood: (index: number) => void
  setExposure: (v: number) => void
  setWetness: (v: number) => void
  setRain: (v: number) => void
  setBloom: (v: number) => void
  setBokeh: (v: number) => void
  setVolume: (v: number) => void
  getVolume: () => number
  isAudioEnabled: () => boolean
  enableAudio: () => void
  enterPhotoMode: () => void
  exitPhotoMode: () => void
  capturePhoto: () => void
  triggerEgg: (id: MallEggId) => void
  getFoundEggs: () => MallEggId[]
  getVisitedCount: () => number
}

export class MallStudioDirector {
  private drawer: HTMLElement
  private photoBar: HTMLElement
  private photoGrid: HTMLElement
  private letterbox: HTMLElement
  private hoverPill: HTMLElement
  private toast: HTMLElement
  private toastTimer = 0
  private open = false
  private photoActive = false
  private eggListEl: HTMLElement
  private eggCountEl: HTMLElement
  private passportEl: HTMLElement
  private perfEl: HTMLElement
  private audioBadge: HTMLElement
  private moodBtns: HTMLButtonElement[] = []
  private hooks: MallStudioHooks

  constructor(hooks: MallStudioHooks) {
    this.hooks = hooks
    this.drawer = document.createElement('aside')
    this.drawer.id = 'studioDirector'
    this.drawer.className = 'studio-drawer'
    this.drawer.setAttribute('aria-label', 'Studio Director & Photo Mode')
    this.drawer.hidden = true

    this.drawer.innerHTML = `
      <div class="sd-head">
        <div>
          <div class="sd-kicker">STUDIO DIRECTOR · F2</div>
          <h3>Nocturnal Optics &amp; Rain Lab</h3>
        </div>
        <button type="button" class="sd-close" id="sdClose" aria-label="Close Studio Director">×</button>
      </div>
      <div class="sd-section">
        <label class="sd-label">Klang Valley Mood</label>
        <div class="sd-moods">
          ${hooks.moods.map((m, i) => `<button type="button" data-sd-mood="${i}" title="${m}">${m}</button>`).join('')}
        </div>
      </div>
      <div class="sd-section sd-sliders">
        <label class="sd-row"><span>Exposure</span><output id="sdExpVal">1.06</output><input id="sdExp" type="range" min="0.78" max="1.38" step="0.01" value="1.06"></label>
        <label class="sd-row"><span>Asphalt Wetness</span><output id="sdWetVal">1.00</output><input id="sdWet" type="range" min="0.30" max="1.50" step="0.05" value="1.00"></label>
        <label class="sd-row"><span>Monsoon Rain</span><output id="sdRainVal">0.35</output><input id="sdRain" type="range" min="0.00" max="1.40" step="0.05" value="0.35"></label>
        <label class="sd-row"><span>Neon Bloom</span><output id="sdBloomVal">1.00</output><input id="sdBloom" type="range" min="0.30" max="1.70" step="0.05" value="1.00"></label>
        <label class="sd-row"><span>Skyline Bokeh</span><output id="sdBokehVal">0.86</output><input id="sdBokeh" type="range" min="0.30" max="1.25" step="0.02" value="0.86"></label>
        <label class="sd-row"><span>Master Audio <em id="sdAudioState" class="sd-muted">(Muted)</em></span><output id="sdVolVal">${Math.round(hooks.getVolume() * 100)}%</output><input id="sdVol" type="range" min="0" max="1" step="0.02" value="${hooks.getVolume()}"></label>
      </div>
      <div class="sd-section sd-actions">
        <button type="button" id="sdPhoto" class="sd-btn sd-accent">Photo Mode <kbd>P</kbd></button>
        <button type="button" id="sdReset" class="sd-btn">Reset Optics</button>
      </div>
      <div class="sd-section">
        <div class="sd-row-head">
          <span class="sd-label">Klang Valley Mall Passport</span>
          <span class="sd-badge" id="sdPassport">1 / 10</span>
        </div>
        <div class="sd-row-head" style="margin-top:4px">
          <span class="sd-label">Malaysian Secrets</span>
          <span class="sd-badge" id="sdEggCount">0 / ${MALL_EGGS.length}</span>
        </div>
        <div class="sd-eggs" id="sdEggs"></div>
      </div>
      <div class="sd-section sd-perf" id="sdPerf">60 FPS · 16.6ms · DPR 1.0 · ULTRA</div>
    `
    document.body.appendChild(this.drawer)

    this.photoBar = document.createElement('div')
    this.photoBar.id = 'photoBar'
    this.photoBar.className = 'photo-bar'
    this.photoBar.hidden = true
    this.photoBar.innerHTML = `
      <span class="pb-tag">PHOTO MODE</span>
      <button type="button" id="pbGrid" class="pb-btn">3×3 Grid</button>
      <button type="button" id="pbBars" class="pb-btn">2.39:1</button>
      <button type="button" id="pbSnap" class="pb-btn pb-snap">Snap HD PNG</button>
      <button type="button" id="pbExit" class="pb-btn">Exit <kbd>P</kbd></button>
    `
    document.body.appendChild(this.photoBar)

    this.photoGrid = document.createElement('div')
    this.photoGrid.className = 'photo-grid'
    this.photoGrid.hidden = true
    document.body.appendChild(this.photoGrid)

    this.letterbox = document.createElement('div')
    this.letterbox.className = 'photo-letterbox'
    this.letterbox.hidden = true
    document.body.appendChild(this.letterbox)

    this.hoverPill = document.createElement('div')
    this.hoverPill.className = 'hover-pill'
    this.hoverPill.hidden = true
    document.body.appendChild(this.hoverPill)

    this.toast = document.createElement('div')
    this.toast.id = 'studioToast'
    this.toast.className = 'studio-toast'
    this.toast.setAttribute('role', 'status')
    this.toast.setAttribute('aria-live', 'polite')
    this.toast.hidden = true
    document.body.appendChild(this.toast)

    this.eggListEl = this.drawer.querySelector('#sdEggs')!
    this.eggCountEl = this.drawer.querySelector('#sdEggCount')!
    this.passportEl = this.drawer.querySelector('#sdPassport')!
    this.perfEl = this.drawer.querySelector('#sdPerf')!
    this.audioBadge = this.drawer.querySelector('#sdAudioState')!
    this.moodBtns = [...this.drawer.querySelectorAll<HTMLButtonElement>('[data-sd-mood]')]

    this.drawer.querySelector('#sdClose')!.addEventListener('click', () => this.toggle(false))
    this.moodBtns.forEach((b, i) => b.addEventListener('click', () => this.hooks.setMood(i)))

    const bind = (id: string, valId: string, fn: (v: number) => void, fmt = (v: number) => v.toFixed(2)) => {
      const inp = this.drawer.querySelector<HTMLInputElement>(id)!
      const out = this.drawer.querySelector<HTMLOutputElement>(valId)!
      inp.addEventListener('input', () => {
        const v = Number(inp.value)
        out.textContent = fmt(v)
        fn(v)
      })
      return { inp, out }
    }
    const sExp = bind('#sdExp', '#sdExpVal', hooks.setExposure)
    const sWet = bind('#sdWet', '#sdWetVal', hooks.setWetness)
    const sRain = bind('#sdRain', '#sdRainVal', hooks.setRain)
    const sBloom = bind('#sdBloom', '#sdBloomVal', hooks.setBloom)
    const sBokeh = bind('#sdBokeh', '#sdBokehVal', hooks.setBokeh)
    bind(
      '#sdVol',
      '#sdVolVal',
      (v) => {
        if (v > 0 && !hooks.isAudioEnabled()) hooks.enableAudio()
        hooks.setVolume(v)
        this.syncAudio(hooks.isAudioEnabled())
      },
      (v) => `${Math.round(v * 100)}%`,
    )

    this.drawer.querySelector('#sdReset')!.addEventListener('click', () => {
      sExp.inp.value = '1.06'; sExp.out.textContent = '1.06'; hooks.setExposure(1.06)
      sWet.inp.value = '1.00'; sWet.out.textContent = '1.00'; hooks.setWetness(1.0)
      sRain.inp.value = '0.35'; sRain.out.textContent = '0.35'; hooks.setRain(0.35)
      sBloom.inp.value = '1.00'; sBloom.out.textContent = '1.00'; hooks.setBloom(1.0)
      sBokeh.inp.value = '0.86'; sBokeh.out.textContent = '0.86'; hooks.setBokeh(0.86)
    })
    this.drawer.querySelector('#sdPhoto')!.addEventListener('click', () => this.setPhotoMode(true))

    this.photoBar.querySelector('#pbGrid')!.addEventListener('click', (e) => {
      this.photoGrid.hidden = !this.photoGrid.hidden
      ;(e.currentTarget as HTMLElement).classList.toggle('active', !this.photoGrid.hidden)
    })
    this.photoBar.querySelector('#pbBars')!.addEventListener('click', (e) => {
      this.letterbox.hidden = !this.letterbox.hidden
      ;(e.currentTarget as HTMLElement).classList.toggle('active', !this.letterbox.hidden)
    })
    this.photoBar.querySelector('#pbSnap')!.addEventListener('click', () => {
      hooks.capturePhoto()
      this.showToast('PHOTO CAPTURED', 'Klang Valley Postcard Saved', 'Clean HD snapshot downloaded.', 2200, true)
    })
    this.photoBar.querySelector('#pbExit')!.addEventListener('click', () => this.setPhotoMode(false))

    this.syncMood(hooks.getMood())
    this.syncAudio(hooks.isAudioEnabled())
    this.renderEggs()
    this.syncPassport()
  }

  toggle(force?: boolean) {
    this.open = force !== undefined ? force : !this.open
    this.drawer.hidden = !this.open
    this.drawer.classList.toggle('open', this.open)
    const btn = document.getElementById('studio-btn')
    if (btn) btn.setAttribute('aria-expanded', String(this.open))
    if (this.open) {
      this.syncMood(this.hooks.getMood())
      this.syncAudio(this.hooks.isAudioEnabled())
      this.renderEggs()
      this.syncPassport()
    }
  }

  isOpen() {
    return this.open
  }

  isPhotoMode() {
    return this.photoActive
  }

  setPhotoMode(on: boolean) {
    this.photoActive = on
    this.photoBar.hidden = !on
    if (!on) {
      this.photoGrid.hidden = true
      this.letterbox.hidden = true
      this.photoBar.querySelectorAll('.active').forEach((el) => el.classList.remove('active'))
      this.hooks.exitPhotoMode()
    } else {
      this.toggle(false)
      this.hooks.enterPhotoMode()
    }
  }

  setHoverLabel(text: string | null, x = 0, y = 0) {
    if (!text || this.photoActive) {
      this.hoverPill.hidden = true
      return
    }
    this.hoverPill.textContent = text
    this.hoverPill.style.left = Math.min(innerWidth - 150, Math.max(110, x)) + 'px'
    this.hoverPill.style.top = Math.max(64, y - 36) + 'px'
    this.hoverPill.hidden = false
  }

  syncMood(index: number) {
    this.moodBtns.forEach((b, i) => b.classList.toggle('active', i === index))
  }

  syncAudio(enabled: boolean) {
    this.audioBadge.textContent = enabled ? '(Live)' : '(Muted)'
    this.audioBadge.classList.toggle('live', enabled)
  }

  syncPassport() {
    this.passportEl.textContent = `${this.hooks.getVisitedCount()} / 10`
  }

  renderEggs() {
    const found = new Set(this.hooks.getFoundEggs())
    this.eggCountEl.textContent = `${found.size} / ${MALL_EGGS.length}`
    this.eggListEl.innerHTML = MALL_EGGS.map((egg) => {
      const ok = found.has(egg.id)
      return `<button type="button" class="sd-egg ${ok ? 'found' : ''}" data-egg="${egg.id}" data-found="${ok ? '1' : '0'}" title="${ok ? 'Replay moment' : 'Explore the 3D diorama to discover'}">
        <span class="sd-dot"></span>
        <span><strong>${ok ? egg.title : 'Undiscovered Secret'}</strong><small>${ok ? egg.desc : egg.hint}</small></span>
      </button>`
    }).join('')
    this.eggListEl.querySelectorAll<HTMLButtonElement>('[data-egg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.egg as MallEggId
        if (btn.dataset.found === '1') {
          this.hooks.triggerEgg(id)
        } else {
          const meta = MALL_EGGS.find((e) => e.id === id)
          if (meta) this.showToast('DIORAMA CLUE', 'Explore the Mall Block', meta.hint, 2800)
        }
      })
    })
  }

  private showToast(kicker: string, title: string, desc: string, duration = 3400, allowInPhoto = false) {
    if (this.photoActive && !allowInPhoto) return
    this.toast.innerHTML = `<div class="st-kicker">${kicker}</div><strong>${title}</strong><p>${desc}</p>`
    this.toast.hidden = false
    this.toast.classList.remove('show')
    requestAnimationFrame(() => this.toast.classList.add('show'))
    window.clearTimeout(this.toastTimer)
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove('show')
      window.setTimeout(() => {
        if (!this.toast.classList.contains('show')) this.toast.hidden = true
      }, 280)
    }, duration)
  }

  notifyDiscovery(egg: MallEggMeta, newlyFound: boolean) {
    this.renderEggs()
    const count = this.hooks.getFoundEggs().length
    if (newlyFound && count === MALL_EGGS.length) {
      this.showToast(`ALL ${MALL_EGGS.length}/${MALL_EGGS.length} SECRETS FOUND!`, egg.title, 'Klang Valley Midnight Explorer — every secret unlocked!', 4600)
      return
    }
    const prefix = newlyFound ? `SECRET DISCOVERED (${count}/${MALL_EGGS.length})` : 'KLANG VALLEY MOMENT'
    this.showToast(prefix, egg.title, egg.desc)
  }

  updatePerf(p: MallPerfSnapshot) {
    if (!this.open) return
    this.perfEl.textContent = `${p.fps} FPS · ${p.frameMs.toFixed(1)}ms · ${p.drawCalls} draws · ${(p.triangles / 1000).toFixed(0)}k tris · DPR ${p.dpr.toFixed(2)} · ${p.qualityTier}`
  }

  dispose() {
    window.clearTimeout(this.toastTimer)
    this.drawer.remove()
    this.photoBar.remove()
    this.photoGrid.remove()
    this.letterbox.remove()
    this.hoverPill.remove()
    this.toast.remove()
  }
}
