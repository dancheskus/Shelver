(() => {
const T = window.T, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
const still = matchMedia('(prefers-reduced-motion: reduce)')
const vis = (node, cb) => new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting))).observe(node)
const num = n => String(n).replace('.', T.dec)
const size = mb => mb >= 1000 ? num(+(mb / 1000).toFixed(1)) + ' ' + T.gb : mb >= 1 ? num(+mb.toFixed(1)) + ' ' + T.mb : Math.round(mb * 1000) + ' ' + T.kb

/* ---------- Files ---------- */
// kind, colour, zone of the desktop
const DATA = [
  ['folder', '#45a5ff', 0],
  ['folder', '#ff8a5c', 1],
  ['folder', '#c884ff', 2],
  ['movie', '#12306f', 1],
  ['movie', '#5a1f66', 1],
  ['image', '#ff7a45', 1],
  ['image', '#3fb6a8', 1],
  ['image', '#f5b22e', 1],
  ['image', '#39a7f0', 1],
  ['pdf', '#e5484d', 0],
  ['pdf', '#e5484d', 0],
  ['sheet', '#1f9d57', 0],
  ['doc', '#8b98b8', 0],
  ['doc', '#2f6fe4', 0],
  ['zip', '#f0a51c', 2],
  ['zip', '#f0a51c', 2],
  ['audio', '#ee4f8b', 2],
  ['iso', '#6f7fa6', 2],
]
let uid = 0
const FOLD = 'M14 5h26l12 12v38a4 4 0 01-4 4H14a4 4 0 01-4-4V9a4 4 0 014-4z'
function icon(kind, c) {
  const id = 'g' + uid++, svg = s => `<svg viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`
  const page = s => svg(`<path d="${FOLD}" fill="#fff"/><path d="M40 5v8a4 4 0 004 4h8z" fill="#c9d6ee"/>${s}`)
  switch (kind) {
    case 'folder': return svg(`<path d="M5 15a5 5 0 015-5h13c2 0 3 1 4 2l3 4h24a5 5 0 015 5v28H5z" fill="${c}"/><path d="M5 15a5 5 0 015-5h13c2 0 3 1 4 2l3 4h24a5 5 0 015 5v28H5z" fill="#0b1b44" opacity=".22"/><rect x="4" y="21" width="56" height="34" rx="5" fill="${c}"/><rect x="6" y="21" width="52" height="1.6" rx=".8" fill="#fff" opacity=".55"/>`)
    case 'image': return svg(`<rect x="4" y="11" width="56" height="42" rx="5" fill="#fff"/><clipPath id="${id}"><rect x="7" y="14" width="50" height="36" rx="3"/></clipPath><g clip-path="url(#${id})"><path d="M7 14h50v36H7z" fill="${c}"/><circle cx="43" cy="25" r="6" fill="#fff3c4"/><path d="M0 52l19-23 14 16 8-9 20 18z" fill="#0b1b44" opacity=".55"/><path d="M0 56l12-13 14 13z" fill="#0b1b44" opacity=".5"/></g>`)
    case 'movie': return svg(`<rect x="4" y="12" width="56" height="40" rx="6" fill="${c}"/><g fill="#fff" opacity=".75">${[0,1,2,3,4,5].map(i => `<rect x="${8 + i * 8.6}" y="15" width="5" height="4" rx="1"/><rect x="${8 + i * 8.6}" y="45" width="5" height="4" rx="1"/>`).join('')}</g><path d="M27 25v14l12-7z" fill="#fff"/>`)
    case 'pdf': return page(`<rect x="10" y="38" width="42" height="13" fill="${c}"/><text x="31" y="48.3" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" font-family="system-ui">PDF</text><path d="M17 22h16M17 28h26" stroke="#c9d6ee" stroke-width="2.6"/>`)
    case 'sheet': return page(`<path d="M17 26h28v24H17z" fill="${c}"/><path d="M17 34h28M17 42h28M26 26v24" stroke="#fff" stroke-width="2"/>`)
    case 'zip': return page(`<path d="${[0,1,2,3,4].map(i => `M${27 + i % 2 * 4} ${8 + i * 5}h4v3h-4z`).join('')}" fill="${c}"/><rect x="25" y="34" width="12" height="15" rx="3" fill="${c}"/><rect x="29" y="41" width="4" height="5" rx="1" fill="#fff"/>`)
    case 'audio': return page(`<path d="M25 46V27l15-3v18" fill="none" stroke="${c}" stroke-width="3.6"/><circle cx="21.5" cy="46" r="4.5" fill="${c}"/><circle cx="36.5" cy="42.5" r="4.5" fill="${c}"/>`)
    case 'iso': return svg(`<circle cx="32" cy="32" r="27" fill="#dfe7f7"/><path d="M32 32L12 14a27 27 0 0120-9z" fill="#ffd9ec"/><path d="M32 32l20 18a27 27 0 01-20 9z" fill="#c9f0ff"/><circle cx="32" cy="32" r="9" fill="${c}"/><circle cx="32" cy="32" r="4" fill="#fff"/>`)
    default: return page(`<path d="M17 24h28M17 31h28M17 38h28M17 45h17" stroke="${c}" stroke-width="2.8"/>`)
  }
}
const F = DATA.map((d, i) => ({ name: T.files[i], kind: d[0], color: d[1], zone: d[2] }))

/* ---------- Languages ---------- */
$$('[data-lang]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.dataset.lang) } catch {} }))

// Opened as a file, a folder link needs its page's name
if (location.protocol === 'file:') $$('[data-lang]').forEach(a => a.href = a.getAttribute('href') + 'index.html')

/* ---------- On a phone: the link goes to the Mac ---------- */
const handheld = /iPhone|iPad|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)
if (handheld && navigator.share) {
  $$('.dl').forEach(a => a.hidden = true)
  $$('.send').forEach(b => { b.hidden = false; b.onclick = () => navigator.share({ title: document.title, url: $('link[rel=canonical]').href }).catch(() => {}) })
}

/* ---------- Covers ---------- */
const art = (w, s) => `<svg viewBox="0 0 ${w} 120" aria-hidden="true">${s}</svg>`
const COVERS = [
  art(120, '<path d="M0 0h120v120H0z" fill="#ee4f8b"/><circle cx="84" cy="36" r="20" fill="#ffce46"/><path d="M22 74h70L78 92H38zM56 70V32l26 38z" fill="#fff"/><path d="M0 98q15-10 30 0t30 0 30 0 30 0v22H0z" fill="#a3245a"/>'),
  art(120, '<path d="M0 0h120v120H0z" fill="#0a2f8f"/><path d="M0 0h120v66H0z" fill="#ff8a5c"/><circle cx="60" cy="66" r="28" fill="#ffce46"/><path d="M0 66h120v54H0z" fill="#0a2f8f"/><path d="M36 76h48M44 88h32M52 100h16" stroke="#ffce46" stroke-width="5" stroke-linecap="round"/>'),
  art(80, '<path d="M0 0h80v120H0z" fill="#0b1b44"/><path d="M40 0l34 120H6z" fill="#ffce46" opacity=".28"/><path d="M4 120V74h12V56h12v64zM52 120V48h12v18h12v54z" fill="#3b74c9"/><path d="M28 120V38h6V24h4V10h4v14h4v14h6v82z" fill="#ffce46"/><path d="M34 50h12M34 62h12M34 74h12M34 86h12" stroke="#0b1b44" stroke-width="4"/>'),
  art(80, '<path d="M0 0h80v120H0z" fill="#5a1f66"/><path d="M46 34L0 14v44zM50 34l30-12v28z" fill="#ffce46" opacity=".55"/><path d="M42 44h12l5 54H37z" fill="#fff"/><path d="M41 58h14l1 12H40zM39 82h18l1 10H38z" fill="#ff4d4a"/><path d="M42 28h12v14H42z" fill="#ffce46"/><path d="M40 28l8-9 8 9z" fill="#ff4d4a"/><path d="M0 98h80v22H0z" fill="#2c0d38"/>'),
  art(80, '<path d="M0 0h80v120H0z" fill="#1f9d57"/><path d="M0 0h8v120H0z" fill="#0b1b44" opacity=".25"/><path d="M20 98V68q0-8 8-8h20l4-16 7 8h9l3 9-13 5v32h-8V82H29v16z" fill="#ff8a5c"/><path d="M20 70q-9-4-6-15" fill="none" stroke="#ff8a5c" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="56" r="1.8" fill="#0b1b44"/><path d="M20 18h48M20 27h30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  art(120, '<path d="M0 0h120v120H0z" fill="#39a7f0"/><circle cx="26" cy="28" r="12" fill="#ffce46"/><path d="M0 92q60-34 120 0v28H0z" fill="#f5b22e"/><path d="M64 80q0-26 8-40" fill="none" stroke="#7a4a1d" stroke-width="6" stroke-linecap="round"/><path d="M72 40q-24-14-34 6 18-8 34-6zm0 0q22-16 36 4-18-6-36-4zm0 0q-10-24 14-26-10 12-14 26z" fill="#1f9d57"/><path d="M22 90l12 12M34 90l-12 12" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/>'),
]

/* ---------- The film on the first screen ---------- */
const stage = $('#top'), hero = $('.cap-hero'), film = window.makeFilm({ T, icon, covers: COVERS, files: F, el, clamp, lerp, ease, still })
$('#pin').append(film.root, film.btn)
function layout() { // beside the text; on a phone under it, with the pause next to the download
  const W = stage.clientWidth, H = stage.clientHeight, phone = W <= 860
  const x = phone ? 0 : W * .375, y = phone ? hero.offsetTop + hero.offsetHeight + 20 : 0
  Object.assign(film.root.style, { left: x + 'px', top: y + 'px' })
  film.btn.style.top = phone ? hero.offsetTop + $('.cap-hero .row').offsetTop + 4 + 'px' : ''
  film.size(W - x, H - y, phone)
}
layout()
let running = false
function roll(now) { if (running) { film.tick(now); requestAnimationFrame(roll) } }
vis(stage, on => { if (on && !running) requestAnimationFrame(roll); running = on })

/* ---------- The clips under it ---------- */
window.makeClips({ T, icon, covers: COVERS, files: F, el, clamp, lerp, ease, still, app: $('.brand img').src })

/* ---------- Download: files dive into the folder ---------- */
const BACK = '<svg viewBox="0 0 596 480"><path d="M18 440V50Q18 12 56 12h150q24 0 38 20l28 34h268q38 0 38 38v336z" fill="#e29614"/></svg>'
const FRONT = '<svg class="front" viewBox="0 0 596 480"><rect y="102" width="596" height="368" rx="38" fill="#ffce46"/><path d="M0 330h596v74H0z" fill="#1f79ee"/><rect x="30" y="102" width="536" height="8" rx="4" fill="#fff" opacity=".6"/></svg>'
const mouth = $('#mouth'); mouth.innerHTML = BACK + FRONT
const fly = [1, 5, 3, 9, 14, 7, 11, 16, 13, 6].map((n, i) => { const d = el('span', 'fly', icon(F[n].kind, F[n].color)); mouth.insertBefore(d, mouth.lastChild); return { d, a: Math.PI * (1.04 + .92 * (i * 3 % 10) / 9), dist: 1 + (i % 3) * .22, i, e: 1 } })
let burst = 0
mouth.onclick = () => { burst = performance.now() }
let getOn = false
vis($('#get'), on => { if (on && !getOn) { getOn = true; requestAnimationFrame(dive) } else getOn = on })
function dive(now) {
  if (!getOn) return
  const r = mouth.getBoundingClientRect(), p = clamp((innerHeight * 1.02 - r.top) / (innerHeight * .62)), reach = Math.min(innerWidth * .4, 560), pop = burst ? Math.sin(Math.PI * clamp((now - burst) / 1300)) : 0
  for (const f of fly) {
    const goal = still.matches ? (burst && pop > .1 ? .4 : 1) : Math.min(ease(clamp(p * 1.5 - f.i * .05)), 1 - pop * .85)
    f.e += (goal - f.e) * .16
    const out = 1 - f.e
    f.d.style.transform = `translate(${Math.cos(f.a) * reach * out * f.dist}px,${Math.sin(f.a) * reach * .62 * out * f.dist}px) rotate(${out * 200 * (f.i % 2 ? 1 : -1)}deg) scale(${lerp(.75, 1.15, clamp(out * 2))})`
  }
  requestAnimationFrame(dive)
}

/* The latest version, straight from GitHub; without an answer the page keeps the one it was published with */
let asked = false
vis($('#get'), on => { if (!on || asked) return; asked = true
  fetch('https://api.github.com/repos/dancheskus/WinEx/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(j => {
    const z = j.assets.find(a => /^WinEx-[\d.]+\.zip$/.test(a.name)); if (!z) return
    $$('.dl').forEach(a => a.href = z.browser_download_url); $('#ver').textContent = T.version.replace('{v}', j.tag_name.replace(/^v/, '')).replace('{s}', size(Math.round(z.size / 1e6))) + '.'
  }).catch(() => {})
})
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 60) })
})()
