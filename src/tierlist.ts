import { malls as places } from './data'

export type TierKey = 'S' | 'A' | 'B' | 'C' | 'D' | 'E'
type Format = 'story' | 'square'

interface TierMeta {
  key: TierKey
  label: string
  bg: string
  bg2: string
  ink: string
}

const TIERS: TierMeta[] = [
  { key: 'S', label: 'GOAT', bg: '#ff4d5a', bg2: '#f59e0b', ink: '#140905' },
  { key: 'A', label: 'TOP TIER', bg: '#f97316', bg2: '#fb923c', ink: '#140905' },
  { key: 'B', label: 'SOLID', bg: '#eab308', bg2: '#facc15', ink: '#140905' },
  { key: 'C', label: 'OKAY LAH', bg: '#22c55e', bg2: '#4ade80', ink: '#06130b' },
  { key: 'D', label: 'MEH', bg: '#38bdf8', bg2: '#60a5fa', ink: '#06101a' },
  { key: 'E', label: 'SKIP', bg: '#a855f7', bg2: '#c084fc', ink: '#12061c' },
]

const SHORT_NAME: Record<string, string> = {
  pavilion: 'Pavilion KL',
  klcc: 'Suria KLCC',
  midValley: 'Mid Valley',
  sunway: 'Sunway Pyramid',
  utama: '1 Utama',
  trx: 'Exchange TRX',
  ioi: 'IOI City Mall',
  jalil: 'Pavilion BJ',
  lalaport: 'LaLaport BBCC',
  nuSentral: 'NU Sentral',
}

const DEFAULT_SAMPLE: Record<TierKey, number[]> = {
  S: [0, 5],
  A: [1, 4],
  B: [2, 3],
  C: [6, 7],
  D: [8],
  E: [9],
}

export function initTierList(onNotify: (msg: string) => void) {
  const trigger = document.getElementById('tier-btn') as HTMLButtonElement | null
  const dialog = document.getElementById('tier-dialog') as HTMLDialogElement | null
  if (!trigger || !dialog) return { open: false }

  const rowsHost = dialog.querySelector('#tier-rows') as HTMLElement
  const benchHost = dialog.querySelector('#tier-bench') as HTMLElement
  const handleInput = dialog.querySelector('#tier-handle') as HTMLInputElement
  const previewCanvas = dialog.querySelector('#tier-preview') as HTMLCanvasElement
  const fmtButtons = [...dialog.querySelectorAll<HTMLButtonElement>('[data-fmt]')]
  const btnClose = dialog.querySelector('#tier-close') as HTMLButtonElement
  const btnSample = dialog.querySelector('#tier-sample') as HTMLButtonElement
  const btnClear = dialog.querySelector('#tier-clear') as HTMLButtonElement
  const btnShare = dialog.querySelector('#tier-share') as HTMLButtonElement
  const btnDownload = dialog.querySelector('#tier-download') as HTMLButtonElement
  const btnCopy = dialog.querySelector('#tier-copy') as HTMLButtonElement
  const countEl = dialog.querySelector('#tier-ranked-count') as HTMLElement

  const board: Record<TierKey, number[]> = { S: [], A: [], B: [], C: [], D: [], E: [] }
  let selectedMall: number | null = null
  let draggedMall: number | null = null
  let format: Format = 'story'
  const thumbCache = new Map<number, HTMLImageElement>()

  // Load saved state from URL (?tiers=...) or localStorage
  function loadState() {
    const params = new URLSearchParams(location.search)
    const raw = params.get('tiers') || localStorage.getItem('kv-mall-tiers')
    const savedHandle = params.get('by') || localStorage.getItem('kv-mall-handle') || ''
    if (savedHandle) handleInput.value = savedHandle.slice(0, 28)
    if (!raw) return
    const used = new Set<number>()
    for (const part of raw.split(';')) {
      const [k, list] = part.split(':')
      if (!list || !(k in board)) continue
      const key = k as TierKey
      for (const s of list.split(',')) {
        const idx = Number(s)
        if (Number.isInteger(idx) && idx >= 0 && idx < places.length && !used.has(idx)) {
          board[key].push(idx)
          used.add(idx)
        }
      }
    }
  }

  function encodeState() {
    return TIERS.map(t => `${t.key}:${board[t.key].join(',')}`).filter(s => !s.endsWith(':')).join(';')
  }

  function persistState() {
    const encoded = encodeState()
    if (encoded) localStorage.setItem('kv-mall-tiers', encoded)
    else localStorage.removeItem('kv-mall-tiers')
    localStorage.setItem('kv-mall-handle', handleInput.value.trim())
  }

  function removeMall(idx: number) {
    for (const t of TIERS) {
      const pos = board[t.key].indexOf(idx)
      if (pos !== -1) board[t.key].splice(pos, 1)
    }
  }

  function assignMall(idx: number, tier: TierKey | null) {
    removeMall(idx)
    if (tier) board[tier].push(idx)
    selectedMall = null
    persistState()
    renderBoard()
    renderPoster()
  }

  function unrankedMalls(): number[] {
    const placed = new Set<number>()
    for (const t of TIERS) board[t.key].forEach(i => placed.add(i))
    return places.map((_, i) => i).filter(i => !placed.has(i))
  }

  function makeChip(idx: number, inTier: boolean) {
    const p = places[idx]
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'mall-chip' + (selectedMall === idx ? ' picked' : '')
    btn.draggable = true
    btn.dataset.mall = String(idx)
    btn.innerHTML = `<img src="/scenes/${idx}.webp" alt="${p.name}" loading="lazy"><span>${SHORT_NAME[p.id] || p.name}</span>${inTier ? '<i class="unrank" title="Move back to bench">×</i>' : ''}`
    btn.addEventListener('dragstart', e => {
      draggedMall = idx
      btn.classList.add('dragging')
      e.dataTransfer?.setData('text/plain', String(idx))
    })
    btn.addEventListener('dragend', () => {
      draggedMall = null
      btn.classList.remove('dragging')
      dialog?.querySelectorAll('.drop-over').forEach(el => el.classList.remove('drop-over'))
    })
    btn.addEventListener('click', e => {
      const target = e.target as HTMLElement
      if (target.classList.contains('unrank')) {
        e.stopPropagation()
        assignMall(idx, null)
        return
      }
      selectedMall = selectedMall === idx ? null : idx
      renderBoard()
    })
    return btn
  }

  function renderBoard() {
    const rankedTotal = TIERS.reduce((acc, t) => acc + board[t.key].length, 0)
    countEl.textContent = `${rankedTotal} / ${places.length} ranked`
    rowsHost.innerHTML = ''
    for (const t of TIERS) {
      const row = document.createElement('div')
      row.className = 'tier-row' + (selectedMall !== null ? ' selectable' : '')
      row.dataset.tier = t.key

      const badge = document.createElement('div')
      badge.className = 'tier-badge'
      badge.style.background = `linear-gradient(135deg, ${t.bg}, ${t.bg2})`
      badge.style.color = t.ink
      badge.innerHTML = `<strong>${t.key}</strong><small>${t.label}</small>`

      const slot = document.createElement('div')
      slot.className = 'tier-slot'
      if (board[t.key].length === 0) {
        const empty = document.createElement('span')
        empty.className = 'slot-hint'
        empty.textContent = selectedMall !== null ? `Tap to place in ${t.key}-tier` : 'Drop malls here'
        slot.appendChild(empty)
      } else {
        for (const idx of board[t.key]) slot.appendChild(makeChip(idx, true))
      }

      row.append(badge, slot)
      row.addEventListener('dragover', e => {
        e.preventDefault()
        row.classList.add('drop-over')
      })
      row.addEventListener('dragleave', () => row.classList.remove('drop-over'))
      row.addEventListener('drop', e => {
        e.preventDefault()
        row.classList.remove('drop-over')
        const idx = draggedMall ?? Number(e.dataTransfer?.getData('text/plain'))
        if (Number.isInteger(idx) && idx >= 0 && idx < places.length) assignMall(idx, t.key)
      })
      row.addEventListener('click', e => {
        if ((e.target as HTMLElement).closest('.mall-chip')) return
        if (selectedMall !== null) assignMall(selectedMall, t.key)
      })
      rowsHost.appendChild(row)
    }

    benchHost.innerHTML = ''
    const rest = unrankedMalls()
    if (rest.length === 0) {
      const done = document.createElement('span')
      done.className = 'slot-hint'
      done.textContent = 'All 10 Klang Valley malls ranked — ready to share!'
      benchHost.appendChild(done)
    } else {
      for (const idx of rest) benchHost.appendChild(makeChip(idx, false))
    }
  }

  benchHost.addEventListener('dragover', e => {
    e.preventDefault()
    benchHost.classList.add('drop-over')
  })
  benchHost.addEventListener('dragleave', () => benchHost.classList.remove('drop-over'))
  benchHost.addEventListener('drop', e => {
    e.preventDefault()
    benchHost.classList.remove('drop-over')
    const idx = draggedMall ?? Number(e.dataTransfer?.getData('text/plain'))
    if (Number.isInteger(idx) && idx >= 0 && idx < places.length) assignMall(idx, null)
  })

  function loadThumb(idx: number): Promise<HTMLImageElement | null> {
    const cached = thumbCache.get(idx)
    if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached)
    return new Promise(resolve => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => { thumbCache.set(idx, img); resolve(img) }
      img.onerror = () => resolve(null)
      img.src = `/scenes/${idx}.webp`
    })
  }

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.closePath()
  }

  async function drawPosterCanvas(fmt: Format): Promise<HTMLCanvasElement> {
    const W = 1080
    const H = fmt === 'story' ? 1920 : 1080
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!

    // Preload all thumbnails placed on the board
    const needed = new Set<number>()
    for (const t of TIERS) board[t.key].forEach(i => needed.add(i))
    const images = new Map<number, HTMLImageElement | null>()
    await Promise.all([...needed].map(async i => images.set(i, await loadThumb(i))))

    // Midnight KL gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#070b14')
    bg.addColorStop(0.45, '#101829')
    bg.addColorStop(1, '#1a1118')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Warm KLCC bokeh glows
    const orbs: [number, number, number, string][] = [
      [W * 0.18, H * 0.14, 340, 'rgba(245,193,108,0.16)'],
      [W * 0.86, H * 0.22, 360, 'rgba(255,90,115,0.13)'],
      [W * 0.5, H * 0.88, 420, 'rgba(56,189,248,0.11)'],
    ]
    for (const [ox, oy, or, col] of orbs) {
      const g = ctx.createRadialGradient(ox, oy, 10, ox, oy, or)
      g.addColorStop(0, col)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }

    // Subtle Petronas Twin Towers silhouette watermark
    ctx.save()
    ctx.fillStyle = 'rgba(255,255,255,0.03)'
    const baseY = H - 70
    for (const dx of [-70, 30]) {
      ctx.fillRect(W - 210 + dx, baseY - 340, 40, 340)
      ctx.fillRect(W - 202 + dx, baseY - 410, 24, 70)
      ctx.fillRect(W - 193 + dx, baseY - 480, 6, 70)
    }
    ctx.fillRect(W - 240, baseY - 210, 140, 14)
    ctx.restore()

    // Outer gold hairline frame
    ctx.strokeStyle = 'rgba(244,199,115,0.28)'
    ctx.lineWidth = 2
    roundRect(ctx, 28, 28, W - 56, H - 56, 36)
    ctx.stroke()

    // Header
    const padX = 56
    const headerTop = fmt === 'story' ? 96 : 56
    ctx.fillStyle = '#f4c773'
    ctx.font = '600 22px Inter, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('✦  KLANG VALLEY AFTER DARK', padX, headerTop)

    ctx.fillStyle = '#f8f5ee'
    ctx.font = `700 ${fmt === 'story' ? 62 : 44}px "Playfair Display", Georgia, serif`
    ctx.fillText('Top 10 Mall Tier List', padX, headerTop + (fmt === 'story' ? 70 : 52))

    const handle = handleInput.value.trim()
    ctx.fillStyle = 'rgba(248,245,238,0.72)'
    ctx.font = `500 ${fmt === 'story' ? 26 : 20}px Inter, system-ui, sans-serif`
    ctx.fillText(
      handle ? `Ranked by ${handle}  ·  Kuala Lumpur & Selangor` : 'My Official Klang Valley Mall Ranking  ·  KL & Selangor',
      padX,
      headerTop + (fmt === 'story' ? 114 : 84)
    )

    // Tier rows layout
    const rowsTop = fmt === 'story' ? 260 : 172
    const footerH = fmt === 'story' ? 140 : 88
    const availH = H - rowsTop - footerH
    const gap = fmt === 'story' ? 18 : 10
    const rowH = Math.floor((availH - gap * (TIERS.length - 1)) / TIERS.length)
    const badgeW = fmt === 'story' ? 124 : 96
    const slotW = W - padX * 2 - badgeW - 14

    for (let r = 0; r < TIERS.length; r++) {
      const t = TIERS[r]
      const y = rowsTop + r * (rowH + gap)

      // Row container
      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      roundRect(ctx, padX, y, W - padX * 2, rowH, 22)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Tier badge
      const bgGrad = ctx.createLinearGradient(padX, y, padX + badgeW, y + rowH)
      bgGrad.addColorStop(0, t.bg)
      bgGrad.addColorStop(1, t.bg2)
      ctx.fillStyle = bgGrad
      roundRect(ctx, padX, y, badgeW, rowH, 22)
      ctx.fill()

      ctx.fillStyle = t.ink
      ctx.textAlign = 'center'
      ctx.font = `800 ${fmt === 'story' ? 58 : 42}px Inter, system-ui, sans-serif`
      ctx.fillText(t.key, padX + badgeW / 2, y + rowH * 0.56)
      ctx.font = `700 ${fmt === 'story' ? 15 : 12}px Inter, system-ui, sans-serif`
      ctx.fillText(t.label, padX + badgeW / 2, y + rowH * 0.8)

      // Mall cards in this tier
      const items = board[t.key]
      const startX = padX + badgeW + 14
      if (items.length === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)'
        ctx.textAlign = 'left'
        ctx.font = `500 ${fmt === 'story' ? 22 : 17}px Inter, system-ui, sans-serif`
        ctx.fillText('—', startX + 20, y + rowH * 0.56)
        continue
      }

      const cardGap = 10
      const maxCols = items.length
      const cardW = Math.min(fmt === 'story' ? 200 : 158, Math.floor((slotW - 14 - cardGap * (maxCols - 1)) / maxCols))
      const cardH = rowH - 18
      const cardY = y + 9

      for (let i = 0; i < items.length; i++) {
        const idx = items[i]
        const cx = startX + 4 + i * (cardW + cardGap)
        ctx.save()
        roundRect(ctx, cx, cardY, cardW, cardH, 14)
        ctx.clip()

        const img = images.get(idx)
        if (img) {
          const ir = img.naturalWidth / img.naturalHeight
          const cr = cardW / cardH
          let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight
          if (ir > cr) { sw = sh * cr; sx = (img.naturalWidth - sw) / 2 }
          else { sh = sw / cr; sy = (img.naturalHeight - sh) / 2 }
          ctx.drawImage(img, sx, sy, sw, sh, cx, cardY, cardW, cardH)
        } else {
          ctx.fillStyle = '#1b2438'
          ctx.fillRect(cx, cardY, cardW, cardH)
        }

        // Bottom readability gradient + mall label
        const scrim = ctx.createLinearGradient(0, cardY + cardH * 0.42, 0, cardY + cardH)
        scrim.addColorStop(0, 'rgba(6,10,18,0)')
        scrim.addColorStop(1, 'rgba(6,10,18,0.92)')
        ctx.fillStyle = scrim
        ctx.fillRect(cx, cardY, cardW, cardH)

        ctx.fillStyle = '#f8f5ee'
        ctx.textAlign = 'center'
        const name = SHORT_NAME[places[idx].id] || places[idx].name
        const fontSize = cardW < 115 ? 13 : cardW < 145 ? 15 : 18
        ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`
        ctx.fillText(name, cx + cardW / 2, cardY + cardH - 12, cardW - 12)
        ctx.restore()

        ctx.strokeStyle = 'rgba(244,199,115,0.35)'
        ctx.lineWidth = 1.5
        roundRect(ctx, cx, cardY, cardW, cardH, 14)
        ctx.stroke()
      }
    }

    // Footer
    const fy = H - (fmt === 'story' ? 68 : 44)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#f4c773'
    ctx.font = `600 ${fmt === 'story' ? 22 : 17}px Inter, system-ui, sans-serif`
    ctx.fillText('RANK YOURS · KLANG VALLEY AFTER DARK', padX, fy)

    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(248,245,238,0.55)'
    ctx.font = `500 ${fmt === 'story' ? 20 : 16}px Inter, system-ui, sans-serif`
    ctx.fillText('#KlangValleyMalls  #KLTierList  #Malaysia', W - padX, fy)

    return c
  }

  let renderSeq = 0
  async function renderPoster() {
    const seq = ++renderSeq
    const full = await drawPosterCanvas(format)
    if (seq !== renderSeq) return
    const ratio = format === 'story' ? 9 / 16 : 1
    previewCanvas.width = 360
    previewCanvas.height = Math.round(360 / ratio)
    const pctx = previewCanvas.getContext('2d')!
    pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
    pctx.drawImage(full, 0, 0, previewCanvas.width, previewCanvas.height)
  }

  function buildShareUrl() {
    const u = new URL(location.href)
    const encoded = encodeState()
    if (encoded) u.searchParams.set('tiers', encoded)
    else u.searchParams.delete('tiers')
    const h = handleInput.value.trim()
    if (h) u.searchParams.set('by', h)
    else u.searchParams.delete('by')
    return u.toString()
  }

  function buildCaption() {
    const lines = ['My Klang Valley Top 10 Mall Tier List:']
    for (const t of TIERS) {
      if (board[t.key].length) {
        const names = board[t.key].map(i => SHORT_NAME[places[i].id] || places[i].name).join(', ')
        lines.push(`${t.key}-Tier: ${names}`)
      }
    }
    lines.push('', `Rank yours: ${buildShareUrl()}`, '#KlangValleyMalls #KLTierList #Malaysia')
    return lines.join('\n')
  }

  async function downloadPng() {
    const full = await drawPosterCanvas(format)
    const link = document.createElement('a')
    link.download = `klang-valley-mall-tier-list-${format === 'story' ? '9x16' : '1x1'}.png`
    link.href = full.toDataURL('image/png')
    link.click()
    onNotify(`Saved ${format === 'story' ? '9:16 Story / TikTok' : '1:1 Square'} PNG`)
  }

  async function shareSocial() {
    const full = await drawPosterCanvas(format)
    const caption = buildCaption()
    const blob = await new Promise<Blob | null>(res => full.toBlob(res, 'image/png'))
    if (blob && navigator.share) {
      const file = new File([blob], `kl-mall-tier-list-${format === 'story' ? '9x16' : '1x1'}.png`, { type: 'image/png' })
      try {
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'My Klang Valley Mall Tier List', text: caption })
          onNotify('Shared tier list card')
          return
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return
      }
    }
    await downloadPng()
    try { await navigator.clipboard.writeText(caption) } catch {}
    onNotify('PNG downloaded & caption copied for IG / TikTok / X')
  }

  trigger.onclick = () => {
    renderBoard()
    renderPoster()
    dialog.showModal()
  }
  btnClose.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  btnSample.onclick = () => {
    for (const t of TIERS) board[t.key] = [...DEFAULT_SAMPLE[t.key]]
    selectedMall = null
    persistState()
    renderBoard()
    renderPoster()
  }
  btnClear.onclick = () => {
    for (const t of TIERS) board[t.key] = []
    selectedMall = null
    persistState()
    renderBoard()
    renderPoster()
  }
  handleInput.oninput = () => {
    persistState()
    renderPoster()
  }
  for (const b of fmtButtons) {
    b.onclick = () => {
      format = b.dataset.fmt as Format
      fmtButtons.forEach(x => x.setAttribute('aria-pressed', String(x === b)))
      renderPoster()
    }
  }
  btnDownload.onclick = () => { void downloadPng() }
  btnShare.onclick = () => { void shareSocial() }
  btnCopy.onclick = async () => {
    const text = buildCaption()
    try {
      await navigator.clipboard.writeText(text)
      onNotify('Copied ranking & share link')
    } catch {
      onNotify('Share link ready in address bar')
    }
  }

  loadState()
  // If someone opened a shared ?tiers=... link, open the tier list automatically!
  if (new URLSearchParams(location.search).has('tiers')) {
    renderBoard()
    renderPoster()
    setTimeout(() => { if (!dialog.open) dialog.showModal() }, 350)
  }

  return {
    get open() { return dialog.open },
  }
}
