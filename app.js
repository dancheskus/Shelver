(() => {
'use strict' // without it a function inside a block replaces the one of the same name outside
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
  const W = stage.clientWidth, H = stage.clientHeight, phone = matchMedia('(max-width: 860px)').matches // as in style.css: a scrollbar takes its part of W
  const x = phone ? 0 : W * .375, y = phone ? hero.offsetTop + hero.offsetHeight + 20 : 0
  Object.assign(film.root.style, { left: x + 'px', top: y + 'px' })
  film.btn.style.top = phone ? hero.offsetTop + $('.cap-hero .row').offsetTop + 4 + 'px' : ''
  film.size(W - x, H - y, phone)
}
layout()
let running = false
function roll(now) { if (running) { film.tick(now); requestAnimationFrame(roll) } }
vis(stage, on => { if (on && !running) requestAnimationFrame(roll); running = on })

/* ---------- Three seconds on the first screen without scrolling: a hint that there is more below ---------- */
{
  const below = $('#below'), WAIT = 3
  let seen = 0, tick = 0
  const done = () => { clearInterval(tick); below.classList.remove('on'); removeEventListener('scroll', scrolled) }
  const scrolled = () => { if (scrollY > 24) done() }
  // (Only the time the page is really looked at counts, not a tab opened in the background)
  tick = setInterval(() => { if (!document.hidden && (seen += .25) >= WAIT) { clearInterval(tick); below.classList.add('on') } }, 250)
  addEventListener('scroll', scrolled, { passive: true }); scrolled()
  below.addEventListener('click', e => { e.preventDefault(); done(); $('#finder').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }) })
}

/* ---------- The clips under it ---------- */
window.makeClips({ T, icon, covers: COVERS, files: F, el, clamp, lerp, ease, still, app: $('link[rel=icon]').href })

/* ---------- Download: the files lying about go onto the shelf, and it comes out as Shelver's mark ---------- */
// Any moment can be looked at: document.querySelector('#shelf').seek(1.6)
{
  const { at, back, out, move } = window.filmKit({ el, clamp, lerp, ease }), shelf = $('#shelf'), world = el('span', 's-world'), H = 300, BOARD = 262, SIZE = 88, FOLDER = [230, 201], END = 3.7
  const add = (cls, html) => { const n = el('span', cls, html); world.append(n); return n }
  const LOW = { image: 53, movie: 52, folder: 55 } // where a picture's lower edge is, of 64
  // [file, place on the shelf from its middle (none: into the folder), where it lies about: part of the width, y, turn]
  const things = [[3, -240, -.43, 40, -24], [9, null, -.3, 165, 18], [5, 240, .4, 20, 22], [14, null, .27, 190, -16], [11, -340, -.47, 205, 14], [16, null, -.2, 15, -30], [7, 340, .46, 190, -20], [13, null, .17, 55, 28], [17, 440, .31, 90, 40], [12, -440, -.35, 105, -38], [1, null, .02, 130, -10]]
    .map(([n, x, fx, y, r], i) => ({ n: add('s-file', icon(F[n].kind, F[n].color)), x, fx, y, r, i, low: (LOW[F[n].kind] || 59) / 64 * SIZE }))
  const board = add('s-board'), sheet = add('s-sheet'), folder = add('s-folder', '<svg viewBox="222 280 410 358"><path fill="#ffce46" d="M268 280h90q31 0 49.6 24.8l31 37.2H586q46 0 46 46V592q0 46-46 46H268q-46 0-46-46V326q0-46 46-46z"/></svg>')
  shelf.append(world)
  let V = 1000, k1 = 1, wide = 1400, from = null, knocked = null, seen = false, running = false
  // t: since the files began to go; knock: 0…1, how far they've been thrown about again
  function draw(t, now, knock) {
    const first = knocked === null, mid = V / 2, gx = mid - 170
    const wood = first ? at(t, 0, .55, out) : 1; board.style.transform = `translate(${mid}px,${BOARD}px) translateX(-50%) scaleX(${wood.toFixed(4)})`; board.style.width = V + 'px'; board.style.opacity = wood > 0 ? 1 : 0
    let gulp = 0
    for (const f of things) {
      const k = knock === null ? at(t, .75 + f.i * .13, 1.5 + f.i * .13) : 1 - out(knock), arc = Math.sin(Math.PI * k), inside = f.x === null || Math.abs(f.x) + SIZE / 2 > mid
      const mx = mid + f.fx * wide, my = f.y + Math.sin(now / 900 + f.i * 1.7) * 6 * (1 - k), tx = inside ? gx + FOLDER[0] / 2 : mid + f.x, ty = inside ? BOARD - 110 : BOARD - f.low + SIZE / 2
      const land = knock === null && !inside ? Math.sin(Math.PI * at(t, 1.5 + f.i * .13, 1.72 + f.i * .13, k => k)) : 0
      if (inside && knock === null) gulp += Math.sin(Math.PI * at(t, 1.4 + f.i * .13, 1.65 + f.i * .13, k => k))
      move(f.n, lerp(mx, tx, k), lerp(my, ty, k) - arc * 95 - land * 7, 1 + arc * .22 - (inside ? k * .45 : 0), f.r * (1 - k), inside ? 1 - clamp((k - .9) * 10) : 1)
    }
    const drop = first ? at(t, .3, .85, back) : 1; move(folder, gx, BOARD - 10 - FOLDER[1] - (1 - drop) * 190, 1 + gulp * .045, 0, first ? clamp(at(t, .3, .5)) : 1)
    const come = first ? at(t, 2.35, 2.9) : 1, lean = first ? at(t, 2.85, 3.4, back) : 1; move(sheet, mid + 110 + (1 - come) * 120, BOARD - 10 - 164, 1, -12 * lean, first ? at(t, 2.35, 2.6) : 1)
  }
  function size() { const w = shelf.clientWidth; V = w < 620 ? 560 : 1000; k1 = w / V; wide = $('#get').clientWidth / k1; shelf.style.height = H * k1 + 'px'; world.style.transform = `scale(${k1})`; frame(performance.now()) }
  function frame(now) {
    if (still.matches) return draw(99, 0, null), false
    if (knocked !== null) { const d = (now - knocked) / 1000; if (d < .7) draw(0, now, clamp(d / .6)); else draw(d - .1, now, null); return d < END + .1 }
    const t = from === null ? 0 : (now - from) / 1000; draw(t, now, null); return t < END
  }
  function roll(now) { running = seen && frame(now); if (running) requestAnimationFrame(roll) }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(roll) } }
  vis($('#get'), on => { seen = on; if (on) wake(); else from = knocked = null })
  new IntersectionObserver(es => { if (es.at(-1).isIntersecting && from === null) { from = performance.now() + 250; wake() } }, { threshold: .75 }).observe(shelf)
  shelf.onclick = () => { if (still.matches || from === null) return; knocked = performance.now(); wake() }
  shelf.seek = t => { seen = false; knocked = null; draw(t, 0, null) }
  new ResizeObserver(size).observe(shelf)
}

/* The latest version, straight from GitHub; without an answer the page keeps the one it was published with */
let asked = false
vis($('#get'), on => { if (!on || asked) return; asked = true
  fetch('https://api.github.com/repos/dancheskus/Shelver/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(j => {
    const z = j.assets.find(a => /^Shelver-[\d.]+\.zip$/.test(a.name)); if (!z) return
    $$('.dl').forEach(a => a.href = z.browser_download_url); $('#ver').textContent = T.version.replace('{v}', j.tag_name.replace(/^v/, '')).replace('{s}', size(Math.round(z.size / 1e6))) + '.'
  }).catch(() => {})
})
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 60) })
})()
