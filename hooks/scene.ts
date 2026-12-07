// The whole page as an Iron Man style JARVIS HUD, drawn behind the conversation (the theme's backdrop).
// Layout from Ran's reference: header top left, clock top right, vitals and telemetry on the left,
// radar, audio and today's data on the right, a particle sphere in the middle behind the words.
// Every moving part has a resting position, so reduced motion shows a finished picture.

export type SceneData = {
  busy: boolean
  time: string            // HH:MM
  date: string            // Hebrew date line
  session: string
  objective: string
  log: string[]           // newest last
  day: string[]           // today's events, one line each
  actions: { text: string; done: boolean }[]
  mail: string
  compact: boolean        // a phone: header and sphere only
}

const C = '#59e0ff'
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
// Hebrew line, its right end at x.
const he = (x: number, y: number, size: number, s: string, n: number, cls = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" direction="rtl"${cls ? ` class="${cls}"` : ''}>${esc(cut(s, n))}</text>`
// A panel: chamfered frame and an uppercase title.
const panel = (x: number, y: number, w: number, h: number, title: string) =>
  `<path d="M${x + 14} ${y}H${x + w}V${y + h - 14}L${x + w - 14} ${y + h}H${x}V${y + 14}Z" class="pf"/>` +
  `<path d="M${x} ${y + 30}H${x + w}" class="pl"/><text x="${x + 12}" y="${y + 21}" font-size="13" letter-spacing="3" class="t">${title}</text>`

function sphere(cx: number, cy: number, R: number): string {
  let out = ''
  for (let i = 0; i < 11; i++) {
    const lat = -75 + i * 15
    const r = R * Math.cos((lat * Math.PI) / 180)
    const y = cy + R * Math.sin((lat * Math.PI) / 180) * 0.92
    const n = Math.max(8, Math.round(30 * Math.cos((lat * Math.PI) / 180)))
    let dots = ''
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.4
      dots += `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${(2.2 + (k % 3) * 0.6).toFixed(1)}"/>`
    }
    out += `<g transform="translate(${cx} ${y.toFixed(1)}) scale(1 0.3)"><g class="lat l${i % 3}">${dots}</g></g>`
  }
  return `<g class="dots">${out}</g>`
}

function bars(x: number, y: number, w: number, h: number, n: number): string {
  let out = ''
  for (let i = 0; i < n; i++) {
    out += `<rect class="wv" x="${(x + (i * w) / n).toFixed(1)}" y="${y}" width="${((w / n) * 0.5).toFixed(1)}" height="${h}" style="animation-delay:-${((i * 0.29) % 1.1).toFixed(2)}s"/>`
  }
  return out
}

const VITALS = ['CORE', 'MEMORY', 'UPLINK', 'TOOLS', 'POWER', 'FOCUS']
const PILLS = ['ONLINE', 'SECURE', 'ENCRYPTED', 'AUTO-LVL8']

export function hudScene(d: SceneData): string {
  const css = `
.pf { fill: #59e0ff; fill-opacity: 0.05; stroke: #59e0ff; stroke-opacity: 0.55; stroke-width: 1.2; }
.pl { stroke: #59e0ff; stroke-opacity: 0.3; }
text { font-family: monospace; fill: #8feaff; }
.t { fill: #59e0ff; }
.dim { fill-opacity: 0.55; }
.lat { transform-origin: 0 0; animation: turn 28s linear infinite; }
.l1 { animation-duration: 36s; } .l2 { animation-duration: 22s; }
.busy .lat { animation-duration: 7s; }
.dots { fill: #bff4ff; fill-opacity: 0.75; }
.ring { transform-origin: 800px 470px; animation: turn 80s linear infinite; }
.ring2 { transform-origin: 800px 470px; animation: turn 120s linear infinite reverse; }
.busy .ring { animation-duration: 16s; } .busy .ring2 { animation-duration: 24s; }
.core { animation: pulse 5s ease-in-out infinite; } .busy .core { animation-duration: 1.2s; }
.sweep { transform-origin: 180px 330px; animation: turn 5s linear infinite; }
.vb { fill: #59e0ff; fill-opacity: 0.75; transform-box: fill-box; transform-origin: left center; animation: vit 4s ease-in-out infinite alternate; }
.busy .vb { animation-duration: 0.9s; }
.wv { fill: #59e0ff; fill-opacity: 0.7; transform-box: fill-box; transform-origin: center; transform: scaleY(0.12); }
.busy .wv { animation: wave 0.7s ease-in-out infinite; }
.blink { animation: pulse 2s ease-in-out infinite; }
.scan { animation: scan 14s linear infinite; }
@keyframes turn { to { transform: rotate(360deg); } }
@keyframes pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
@keyframes vit { from { transform: scaleX(0.35); } to { transform: scaleX(1); } }
@keyframes wave { 0%, 100% { transform: scaleY(0.15); } 50% { transform: scaleY(1); } }
@keyframes scan { from { transform: translateY(-120px); } to { transform: translateY(1120px); } }`

  const header = `<svg width="1600" height="1000" viewBox="0 0 1000 1000" preserveAspectRatio="xMinYMin meet">
<path d="M24 70V24H70" fill="none" stroke="${C}" stroke-width="2"/>
<text x="44" y="78" font-size="46" letter-spacing="12" class="t" filter="url(#glow)">J.A.R.V.I.S.</text>
<text x="46" y="104" font-size="12" letter-spacing="4" class="dim">JUST A RATHER VERY INTELLIGENT SYSTEM</text>
<text x="46" y="134" font-size="13" letter-spacing="2" class="t">OBJECTIVE:</text>
${he(560, 134, 14, d.objective, 40)}
${PILLS.map((p, i) => `<rect x="${46 + i * 128}" y="150" width="118" height="24" rx="12" fill="none" stroke="${C}" stroke-opacity="0.6"/><circle cx="${62 + i * 128}" cy="162" r="4" fill="#4fe0a0" class="blink"/><text x="${74 + i * 128}" y="167" font-size="11" letter-spacing="2">${p}</text>`).join('')}
</svg>`

  const clock = `<svg width="1600" height="1000" viewBox="0 0 1000 1000" preserveAspectRatio="xMaxYMin meet">
<path d="M930 24H976V70" fill="none" stroke="${C}" stroke-width="2"/>
<text x="950" y="96" font-size="72" text-anchor="end" letter-spacing="4" class="t" filter="url(#glow)">${esc(d.time)}<tspan font-size="26" class="blink">:00</tspan></text>
${he(950, 128, 16, d.date, 30)}
<text x="950" y="152" font-size="11" text-anchor="end" letter-spacing="3" class="dim">SESSION ${esc(d.session)}</text>
</svg>`

  const centre = `<svg width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid meet">
<circle class="core" cx="800" cy="470" r="230" fill="url(#halo)"/>
<g class="ring2"><circle cx="800" cy="470" r="330" fill="none" stroke="${C}" stroke-opacity="0.35" stroke-width="14" stroke-dasharray="2 12"/></g>
<g class="ring"><circle cx="800" cy="470" r="300" fill="none" stroke="${C}" stroke-opacity="0.6" stroke-width="4" stroke-dasharray="260 140 60 140"/></g>
<g class="ring2"><circle cx="800" cy="470" r="285" fill="none" stroke="${C}" stroke-opacity="0.25" stroke-width="1.5"/></g>
${sphere(800, 470, 220)}
</svg>`

  const left = `<svg width="1600" height="1000" viewBox="0 0 400 1000" preserveAspectRatio="xMinYMid meet">
${panel(24, 220, 340, 260, 'SYSTEM VITALS')}
${VITALS.map((v, i) => `<text x="40" y="${280 + i * 32}" font-size="11" letter-spacing="2" class="dim">${v}</text><rect x="130" y="${270 + i * 32}" width="210" height="8" fill="${C}" fill-opacity="0.12"/><rect class="vb" x="130" y="${270 + i * 32}" width="${150 + ((i * 37) % 60)}" height="8" style="animation-delay:-${(i * 0.7).toFixed(1)}s"/>`).join('')}
${panel(24, 500, 340, 330, 'TELEMETRY')}
${(d.log.length ? [...d.log].reverse().slice(0, 9) : ['מערכות מוכנות.']).map((l, i) => he(350, 562 + i * 30, 15, l, 30, i ? 'dim' : '')).join('')}
<rect x="40" y="${560 + Math.min(d.log.length, 9) * 30 - 10}" width="9" height="14" fill="${C}" class="blink"/>
</svg>`

  const right = `<svg width="1600" height="1000" viewBox="0 0 400 1000" preserveAspectRatio="xMaxYMid meet">
${panel(36, 210, 340, 220, 'PROXIMITY')}
<g transform="translate(26 0)"><circle cx="180" cy="330" r="80" fill="none" stroke="${C}" stroke-opacity="0.5"/><circle cx="180" cy="330" r="50" fill="none" stroke="${C}" stroke-opacity="0.3"/><circle cx="180" cy="330" r="20" fill="none" stroke="${C}" stroke-opacity="0.3"/>
<path d="M100 330H260M180 250V410" stroke="${C}" stroke-opacity="0.2"/>
<g class="sweep"><path d="M180 330L180 250A80 80 0 0 1 249 290Z" fill="url(#beam)"/></g>
<circle cx="214" cy="300" r="3" fill="#ffb347" class="blink"/><circle cx="150" cy="362" r="3" fill="${C}" class="blink"/></g>
${panel(36, 450, 340, 110, 'AUDIO I/O')}
${bars(52, 500, 308, 44, 40)}
${panel(36, 580, 340, 300, 'TODAY · היום')}
${(d.day.length ? d.day : ['אין אירועים ביומן.']).slice(0, 3).map((l, i) => he(362, 640 + i * 28, 15, l, 30, 'dim')).join('')}
${d.actions.slice(0, 3).map((a, i) => he(362, 740 + i * 34, 16, `${a.done ? '☑' : '☐'} ${i + 1}. ${a.text}`, 30)).join('')}
${he(362, 862, 14, `מיילים: ${d.mail}`, 34, 'dim')}
</svg>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid meet" direction="ltr" class="${d.busy ? 'busy' : 'idle'}">
<style>${css}</style>
<defs>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${C}" stroke-opacity="0.07"/></pattern>
<radialGradient id="shade" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#0b1a2b"/><stop offset="1" stop-color="#03070c"/></radialGradient>
<radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e8fbff" stop-opacity="0.55"/><stop offset="0.35" stop-color="#59e0ff" stop-opacity="0.25"/><stop offset="1" stop-color="#59e0ff" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#59e0ff" stop-opacity="0"/><stop offset="1" stop-color="#59e0ff" stop-opacity="0.45"/></linearGradient>
<linearGradient id="scanline" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59e0ff" stop-opacity="0"/><stop offset="1" stop-color="#59e0ff" stop-opacity="0.08"/></linearGradient>
<filter id="glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect x="-2000" y="-2000" width="5600" height="5000" fill="#03070c"/>
<rect width="1600" height="1000" fill="url(#shade)"/>
<rect x="-2000" y="-2000" width="5600" height="5000" fill="url(#grid)"/>
<rect class="scan" width="1600" height="120" fill="url(#scanline)"/>
${centre}
${header}
${d.compact ? '' : clock + left + right}
</svg>`
}
