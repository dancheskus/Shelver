// What the film and the clips (clips.js) are drawn with
window.filmKit = ({ el, clamp, lerp, ease }) => {
const out = k => 1 - Math.pow(1 - k, 3), back = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2), line = k => k
const at = (t, a, b, e = ease) => e(clamp((t - a) / (b - a)))
// Keys [time, values, easing on the way there] → the values at t
function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, from] = keys[i - 1], [b, to, e] = keys[i], k = at(t, a, b, e); return from.map((v, n) => lerp(v, to[n], k)) }
  return keys.at(-1)[1]
}
const css = (n, p) => { for (const k in p) if (n['_' + k] !== p[k]) n.style[k] = n['_' + k] = p[k] }
const move = (n, x, y, s = 1, r = 0, o = 1) => css(n, { transform: `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`, opacity: o.toFixed(3), visibility: o > .004 ? 'visible' : 'hidden' })
const text = (n, s) => { if (n._t !== s) n.textContent = n._t = s }
const kids = (html, cls = 'f-abs') => el('div', cls, html)
const between = (t, a, b, f = .2) => Math.min(at(t, a, a + f, line), 1 - at(t, b - f, b, line))
const SYM = {
  desktop: 'M3 5h18v11H3zM9 20h6M12 16v4', downloads: 'M12 4v10M8 10.5l4 4 4-4M4 16v4h16v-4', documents: 'M6 3h8l4 4v14H6zM14 3v4h4', movies: 'M3 5h18v14H3zM7 5v14M17 5v14M3 12h18',
  folder: 'M3 6h6l2 2h10v11H3z', mac: 'M5 5h14v10H5zM2 19h20', disk: 'M4 13l3-8h10l3 8v6H4zM4 13h16M16 16h1', server: 'M4 4h16v7H4zM4 13h16v7H4zM7 7.5h1M7 16.5h1', phone: 'M7 2.5h10v19H7zM11 18.5h2', trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15',
}
const sym = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SYM[n]}"/></svg>`
return { out, back, line, at, track, css, move, text, kids, SYM, sym, between, MOUSE: '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M2 2v22l5.5-5 3.7 8.6 4.2-1.8-3.7-8.4H19z"/></svg>' }
}
window.filmKit.button = playing => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 4.5l11 7.5-11 7.5z'}"/></svg>`

// The film on the first screen: Shelver shown in seven scenes, by a camera, a mouse and a window drawn here.
// Everything is a function of the time (render), so any moment can be looked at: document.querySelector('.film').seek(9.5)
window.makeFilm = ({ T, icon, covers, files, el, clamp, lerp, ease, still }) => {
const L = T.film
const { out, back, line, at, track, css, move, text, kids, SYM, sym, between, MOUSE: MOUSE_ARROW } = window.filmKit({ el, clamp, lerp, ease })

/* ---------- The set, 1200 × 760 ---------- */
const root = el('div', 'film'), cam = el('div', 'f-cam'), world = el('div', 'f-world')
root.setAttribute('role', 'img'); root.setAttribute('aria-label', L.about)

const shade = kids('', 'f-abs f-shade'), win = kids('', 'f-abs f-win'), side = kids('<div class="f-lights"><i></i><i></i><i></i></div>', 'f-abs f-side')
const body = kids(`<div class="f-tabs"><span class="f-tab">${sym('movies')}<b></b></span><span>+</span></div><div class="f-path"><span>←&ensp;↑</span><span class="f-crumb"></span></div><div class="f-content"></div>`, 'f-abs f-body')
const tab = body.querySelector('b'), tabPic = body.querySelector('path'), pill = body.querySelector('.f-crumb'), content = body.querySelector('.f-content')
win.append(body, side)

// The sidebar's rows: [symbol, text or null for a heading, y]
const ROWS = [[null, L.favorites, 56], ['desktop', L.desktop, 80], ['downloads', L.downloads, 114], ['documents', L.documents, 148], ['movies', L.movies, 182],
  [null, L.places, 232], ['mac', L.mac, 256], ['disk', L.disk, 290], ['server', L.server, 324], ['phone', 'iPhone', 358], ['trash', L.trash, 392]]
const rows = ROWS.map(([s, name, y], i) => { const n = kids(s ? `<i>${sym(s)}</i><span>${name}</span><u></u>` : name, 'f-abs ' + (s ? 'f-row' : 'f-head')); side.append(n); return { n, y, key: s, i } })
const ROW = key => rows.find(r => r.key === key), rowSpot = key => [255, 70 + ROW(key).y + 17]

// The films, the iPhone's page, two folders
const films = el('div', 'f-pane'), device = el('div', 'f-pane f-device'), pair = el('div', 'f-pane f-pair')
content.append(films, device, pair)
const FILM = T.media.items[2][0], CELL = [230, 230]
const GRID = [[covers[3], T.media.items[3][0]], [covers[2], FILM], [icon('movie', '#12306f'), files[3].name], [icon('movie', '#5a1f66'), files[4].name], [icon('movie', '#1f9d57'), L.clips[0]], [icon('movie', '#e5484d'), L.clips[1]]]
const cells = GRID.map(([pic, name], i) => { const n = kids(`<div>${pic}</div><span>${name}</span>`, 'f-abs f-cell'); films.append(n); return { n, x: i % 3 * CELL[0], y: (i / 3 | 0) * CELL[1] + 8 } })
device.innerHTML = `<div class="f-dev"><i>${sym('phone')}</i><div><b>iPhone</b><small>${L.storage}</small><u><i></i></u></div></div><div class="f-seg">${L.tabs.map((n, i) => `<span${i === 3 ? ' class="on"' : ''}>${n}</span>`).join('')}</div><div class="f-lines">${'<i></i>'.repeat(5)}</div>`
const list = (own, n) => { const d = el('div', 'f-half', `<b>${n}</b>`); own.forEach(f => { const r = kids(icon(f.kind, f.color) + `<span>${f.name}</span>`, 'f-abs f-file'); d.append(r); f.n = r }); return d }
const pick = (...is) => is.map(i => ({ ...files[i] }))
const LEFT = pick(0, 9, 11, 13, 7, 5, 14, 16), RIGHT = pick(1, 10, 12), SENT = [1, 2, 3], RAR = 6, COPY = SENT.map(i => ({ ...LEFT[i] })), CUT = [4, 5], PASTED = CUT.map(i => ({ ...LEFT[i] }))
LEFT[RAR].name = L.rar + '.rar'
LEFT.push({ name: L.rar, kind: 'folder', color: '#45a5ff' })
const half1 = list(LEFT, L.downloads), half2 = list([...RIGHT, ...COPY, ...PASTED], files[0].name)
pair.append(half1, half2)
const INSIDE = pick(1, 10, 12), inside = el('div', 'f-pane'); inside.append(list(INSIDE, files[0].name)); inside.firstChild.style.width = '100%'; content.append(inside)
INSIDE.forEach((f, i) => move(f.n, 8, 36 + i * 40))

// The path in the address bar: a step, the › after it, the next step… Their widths are set here, so that the mouse knows where they are
const HOME = [L.mac, 'Macintosh HD', L.users, 'alex'], DEEP = [...HOME, L.downloads, files[0].name], ink = document.createElement('canvas').getContext('2d')
ink.font = '500 13px ' + getComputedStyle(document.body).fontFamily
const parts = path => path.flatMap(n => [[n, Math.ceil(ink.measureText(n).width) + 12], ['›', 18]])
const spot = i => { const all = parts(DEEP); return 455 + all.slice(0, i).reduce((x, p) => x + p[1], 0) + all[i][1] / 2 }
const showPath = path => { const key = path.join('/'); if (pill._t !== key) { pill._t = key; pill.innerHTML = parts(path).map(([n, w]) => `<i style="width:${w}px">${n}</i>`).join('') } }
const SIBLINGS = [L.desktop, L.documents, L.downloads, L.movies, files[2].name].sort((a, b) => a.localeCompare(b))
const drop = kids(SIBLINGS.map(n => `<span>${icon('folder', '#45a5ff')}${n}${n === L.downloads ? '<b>✓</b>' : ''}</span>`).join(''), 'f-abs f-menu f-drop')

// The phone
const phone = kids(`<div class="f-glass"><i></i><b>${T.media.apps[1]}</b><div class="f-poster">${covers[3]}</div><div class="f-poster f-empty">${covers[2]}</div><small>${T.media.items[3][1]}</small><small>${T.media.items[2][1]}</small></div>`, 'f-abs f-phone')
const landed = phone.querySelectorAll('small')[1], slot = phone.querySelector('.f-empty svg')

// The archive's menu and its password, the files that fly, the disk's analysis
const menu = kids(L.extract.map(s => `<span>${s.replace('{n}', L.rar)}</span>`).join(''), 'f-abs f-menu')
const ask = kids(`<b>${L.ask.replace('{n}', L.rar + '.rar')}</b><p>${L.locked}</p><div class="f-pass"><em></em></div><div class="f-ask"><span>${L.cancel}</span><span>${L.open}</span></div>`, 'f-abs f-dialog'), pass = ask.querySelector('em')
const moved = CUT.map(i => kids(icon(LEFT[i].kind, LEFT[i].color), 'f-abs f-bit')), dashes = kids('', 'f-abs f-dashes')
const scissors = kids('<svg viewBox="0 0 48 48" aria-hidden="true"><g><circle cx="9" cy="14" r="5.5"/><path d="M14 17l30 16"/></g><g><circle cx="9" cy="34" r="5.5"/><path d="M14 31l30-16"/></g></svg>', 'f-abs f-scissors'), blades = scissors.querySelectorAll('g')
const burst = ['#ff7a45', '#2ba88c', '#45a5ff', '#f0b429', '#8a5cf6'].map(c => kids(icon('image', c), 'f-abs f-bit'))
const SPACE = [[L.movies, 142, '#0a84ff'], [L.tabs[2], 96, '#af52de'], [L.apps, 61, '#ff2d55'], [files[2].name, 38, '#ff9500'], [L.downloads, 29, '#34c759'], [L.documents, 18, '#30b0c7'], [L.other, 9, '#8e94a3']], CHECKED = 4
const size = gb => gb + ' ' + T.gb
const space = kids(`<div class="f-lights"><i></i><i></i><i></i><b>${L.space}</b></div><div class="f-sizes">${SPACE.map(([n, gb, c]) => `<div><s></s><span>${n}<u><i style="width:${gb / 1.42}%;background:${c}"></i></u></span><small>${size(gb)}</small></div>`).join('')}</div><div class="f-bubbles"></div><div class="f-foot"><span></span><b>${L.review}</b></div>`, 'f-abs f-space')
const foot = space.querySelector('.f-foot'), tick = space.querySelectorAll('.f-sizes > div')[CHECKED]
// Bubbles, each put against two others as near to the middle as it fits, then the whole fitted into its place
const bubbles = SPACE.map(([n, gb, c]) => ({ n: kids(`<b>${n}</b><small>${size(gb)}</small>`, 'f-abs f-bubble'), r: Math.sqrt(gb) + .25, x: 0, y: 0, c }))
bubbles.forEach((b, i) => {
  if (i === 1) b.x = bubbles[0].r + b.r
  if (i < 2) return
  let best = Infinity
  for (const p of bubbles.slice(0, i)) for (const q of bubbles.slice(0, i)) {
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), R = p.r + b.r, S = q.r + b.r
    if (p === q || d > R + S) continue
    const a = (R * R - S * S + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R * R - a * a)), x = p.x + (a * dx - h * dy) / d, y = p.y + (a * dy + h * dx) / d
    if (bubbles.slice(0, i).every(o => Math.hypot(o.x - x, o.y - y) > o.r + b.r - .01) && Math.hypot(x - 4, y) < best) { best = Math.hypot(x - 4, y); b.x = x; b.y = y }
  }
})
{
  const lo = k => Math.min(...bubbles.map(b => b[k] - b.r)), hi = k => Math.max(...bubbles.map(b => b[k] + b.r)), x0 = lo('x'), x1 = hi('x'), y0 = lo('y'), y1 = hi('y'), f = Math.min(560 / (x1 - x0), 510 / (y1 - y0))
  for (const b of bubbles) {
    b.x = 300 + (b.x - (x0 + x1) / 2) * f; b.y = 265 + (b.y - (y0 + y1) / 2) * f; const r = (b.r - .25) * f
    Object.assign(b.n.style, { width: r * 2 + 'px', height: r * 2 + 'px', margin: `${-r}px 0 0 ${-r}px`, background: b.c, fontSize: Math.min(26, r * .29) + 'px' }); space.querySelector('.f-bubbles').append(b.n)
  }
}

const flying = kids(covers[2], 'f-abs f-fly'), stack = kids(SENT.map(i => icon(LEFT[i].kind, LEFT[i].color)).join('') + '<b>3</b>', 'f-abs f-stack')
const cursor = kids(MOUSE_ARROW, 'f-abs f-cursor'), ring = kids('', 'f-abs f-ring')
world.append(shade, win, drop, dashes, scissors, menu, ask, ...moved, ...burst, space, phone, flying, stack, ring, cursor)
cam.append(world)

const caption = el('div', 'f-caption'), words = el('span'), keys = el('span', 'f-keys'), btn = el('button', 'f-btn')
caption.append(words, keys); btn.type = 'button'
root.append(cam, caption); caption.setAttribute('aria-hidden', true)

/* ---------- The script ---------- */
// The camera: the point it looks at, how wide a piece it sees, its tilt
const CAMERA = [[0, [262, 170, 300, 16, -6]], [3.5, [262, 420, 340, 9, 3], line], [5.1, [575, 385, 1010, 0, 0]], [6.3, [390, 410, 600, -6, 2]], [7.5, [625, 385, 1120, 0, 0]], [9, [610, 385, 1080, 2, 0]],
  [10.2, [400, 410, 640, -6, 2]], [10.7, [430, 410, 660, -5, 2]], [11.6, [1010, 400, 440, -11, 3]], [12.5, [1010, 395, 420, -8, 2], line], [13.5, [580, 385, 1010, 0, 0]], [14.7, [672, 340, 790, 5, 2]], [16.9, [680, 335, 770, -3, 2], line]]
const PHONE = rowSpot('phone'), MOVIES = rowSpot('movies'), START = [150 + 210 + 345, 70 + 92 + 90], GRAB = [470, 70 + 92 + 36 + 1.5 * 40 + 32], DROP = [880, 390]
const MOUSE = [[5, [820, 690]], [6.1, PHONE], [6.9, PHONE], [7.7, MOVIES], [7.9, MOVIES], [8.7, START], [8.9, START], [9.5, [520, 330], line], [10.1, PHONE, out], [10.6, PHONE], [11.4, [420, 560]], [14, [420, 600]], [14.9, GRAB], [15.15, GRAB], [16.1, DROP], [16.4, DROP], [17, [900, 560]]]
const CLICKS = [6.2, 7.8, 8.85, 15.05]
const SHOTS = [[.5, 4.7, 0], [5.6, 12.4, 1], [13, 16.9, 2, ['⌘', '\\'], 13.7]]
// Four scenes were put in later, each on a clock of its own; the clock of the script above stands still meanwhile, at `hold`.
// The camera and the mouse leave from where the script has them and come back there
const scene = (from, hold, length, shot, lit, camera, mouse, clicks, keys) => {
  const c = track(hold, CAMERA), m = track(hold, MOUSE)
  return { from, hold, length, camera: [[0, c], ...camera, [length, c]], mouse: [[0, m], ...mouse, [length, m]], clicks, shot: [.3, length - .3, shot, keys, lit] }
}
const RARROW = [430, 70 + 92 + 36 + (RAR - CUT.length) * 40 + 19], CUTROW = i => 70 + 92 + 36 + CUT[i] * 40 + 19
// The address bar: a click on a step of the path goes to it, the › after a step lists the folders in it
const STEP = 1.15, ENTER = 3.45, PICK = SIBLINGS.indexOf(L.movies), DROP_X = spot(7) - 14, ITEM = [DROP_X + 70, 156 + 6 + PICK * 32 + 16]
const ADDRESS = scene(4, 5.25, 5.6, 0, 9, [[.9, [700, 215, 520, 4, -3]], [1.4, [700, 215, 515, 3, -3], line], [2.2, [spot(7) + 25, 235, 430, -3, -2]], [3.4, [spot(7) + 30, 238, 420, -4, -2], line], [4.5, [590, 385, 1000, 0, 0]]], [[.85, [spot(8), 135]], [1.3, [spot(8), 135]], [1.95, [spot(7), 135]], [2.3, [spot(7), 135]], [3.1, ITEM], [3.55, ITEM], [4.6, [820, 690]]], [1.1, 2.1, 3.35])
ADDRESS.shots = [[.3, 1.9, 3], [2, 5.3, 7]]
// Cut: two files are picked, scissors go over them, they stay faint until they're pasted into the other folder and leave the first
const SNIP = 1.75, PASTE = 3.45
const CUTTING = scene(21.25, 16.9, 5.4, 0, 9, [[.8, [590, 385, 640, 4, 2]], [2.5, [570, 395, 560, 2, 1], line], [3.3, [700, 395, 800, -2, 1]], [4.7, [700, 395, 780, -2, 1], line]], [[.7, [430, CUTROW(0)]], [.85, [430, CUTROW(0)]], [1.15, [450, CUTROW(1)]], [1.4, [450, CUTROW(1)]], [1.8, [600, 520]], [2.4, [600, 520]], [2.95, [890, 560]], [4.6, [890, 560]]], [.75, 1.2, 3])
CUTTING.shots = [[.3, 2.55, 4, ['⌘', 'X'], SNIP - .15], [2.65, 5.1, 8, ['⌘', 'V'], PASTE - .1]]
const UNPACK = scene(26.65, 16.9, 6.3, 5, 9, [[.9, [570, 365, 640, 4, 2]], [3.8, [600, 365, 610, 0, 0]], [4.4, [520, 390, 520, -4, 2]], [5.3, [520, 400, 500, -3, 2], line]], [[.8, RARROW], [1, RARROW], [1.5, [530, 439]], [1.8, [530, 439]], [3.4, [742, 398]], [3.8, [742, 398]], [4.5, [640, 560]]], [.95, 1.7, 3.65])
const SPACED = scene(32.95, 16.9, 4.9, 6, 9, [[.8, [600, 380, 1130, 0, 0]], [2.6, [640, 370, 980, -4, 2]], [4.5, [590, 390, 1000, 3, 1]]], [[2.5, [151, 388]], [3.1, [151, 388]], [4, [950, 680]], [4.6, [950, 680]]], [2.85])
const SCENES = [ADDRESS, CUTTING, UNPACK, SPACED], TOTAL = 37.85
SPACED.camera.pop(); SPACED.mouse.pop() // the last scene: nowhere to come back to
// The time of the whole film → the script's own time
const scripted = now => { if (now < 4) return now * 5.25 / 4; if (now < 9.6) return 5.25; if (now < 21.25) return now - 4.35; return 16.9 }
const WINDOW = [150, 70, 900, 620]

let vw = 800, vh = 800, zoom = 2, shot = null
function render(now) {
  const t = scripted(now), sc = SCENES.find(s => now >= s.from && now < s.from + s.length), own = sc ? now - sc.from : t
  const [a, u, r, d] = SCENES.map(s => clamp((now - s.from) / s.length) * s.length)
  const [cx, cy, span, ry, rx] = track(own, sc ? sc.camera : CAMERA), s = Math.min(vw / span, vh / (span * .66))
  css(cam, { transform: `translate(${vw / 2}px,${vh * .49}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${(s / zoom).toFixed(5)}) translate(${(-cx * zoom).toFixed(2)}px,${(-cy * zoom).toFixed(2)}px)`, opacity: Math.min(at(t, 0, .35, line), 1 - at(now, TOTAL - .45, TOTAL - .05, line)).toFixed(3) })

  // The window: its sidebar comes together, the rest slides out of it
  const [x, y, w, h] = WINDOW, grown = at(t, 3.7, 4.7)
  move(win, x, y); css(win, { width: w + 'px', height: h + 'px' })
  move(shade, x, y, 1, 0, grown); css(shade, { width: w + 'px', height: h + 'px' })
  move(side, 0, lerp(60, 0, at(t, 0, .7, out)), 1, 0, at(t, 0, .4))
  css(body, { clipPath: `inset(0 ${((1 - grown) * 100).toFixed(2)}% 0 0)`, visibility: grown ? 'visible' : 'hidden' })
  const on = t < 4.6 ? '' : a < STEP ? 'folder' : a < ENTER ? 'downloads' : t < 6.2 ? 'movies' : t < 7.8 ? 'phone' : t < 13 ? 'movies' : 'downloads', over = t > 9.85 && t < 10.55 ? 'phone' : ''
  for (const r of rows) {
    // One after another, top to bottom: each rises a little into its own place, its picture grows with it
    const a = .3 + r.i * .24, k = at(t, a, a + .6, out)
    move(r.n, 0, r.y + (1 - k) * 20, 1, 0, at(t, a, a + .35, line))
    if (r.key) css(r.n.firstChild, { transform: `scale(${lerp(.55, 1, k).toFixed(3)})` })
    if (r.key) { const c = 'f-abs f-row' + (over === r.key ? ' over' : on === r.key ? ' on' : ''); if (r.n.className !== c) r.n.className = c }
  }
  css(ROW('phone').n.lastChild, { transform: `scaleX(${at(t, 10.3, 11.1).toFixed(3)})`, opacity: between(t, 10.25, 11.6).toFixed(2) })
  const pic = SYM[on || 'movies']; if (tabPic._d !== pic) tabPic.setAttribute('d', tabPic._d = pic)
  const place = on === 'phone' ? 'iPhone' : on === 'folder' ? files[0].name : on === 'downloads' ? L.downloads : L.movies
  text(tab, place); showPath(on === 'phone' ? ['iPhone'] : on === 'folder' ? DEEP : on === 'movies' ? [...HOME, L.movies] : DEEP.slice(0, 5))
  const lit = a > .8 && a < STEP + .15 ? 8 : a > 1.8 && a < ENTER ? 7 : -1
  ;[...pill.children].forEach((n, i) => n.classList.toggle('hot', i === lit))

  // The list under the ›; the line under the mouse is lit
  move(drop, DROP_X, 156, lerp(.92, 1, at(a, 2.15, 2.3)), 0, between(a, 2.15, ENTER + .1, .1))
  const under = a > 2.5 ? Math.floor((track(a, ADDRESS.mouse)[1] - 162) / 32) : -1
  ;[...drop.children].forEach((n, i) => n.classList.toggle('hot', i === under))

  // What the window shows
  move(inside, 0, 0, 1, 0, at(t, 3.7, 4) * (1 - at(a, STEP, STEP + .15)))
  move(films, 0, 0, 1, 0, Math.max(between(t, 4.2, 6.3, .12) * at(a, ENTER, ENTER + .15), between(t, 7.8, 13.05, .12)))
  cells.forEach((c, i) => { const k = at(a, ENTER + i * .07, ENTER + .5 + i * .07, back); move(c.n, c.x, c.y, lerp(.4, 1, k), 0, clamp(k) * (i === 1 && t > 8.95 && t < 10.3 ? .35 : 1)) })
  move(device, 0, 0, 1, 0, between(t, 6.2, 7.85, .12))
  move(pair, 0, 0, 1, 0, Math.max(at(t, 13, 13.15), at(t, 3.7, 4) * (1 - at(a, ENTER, ENTER + .15))))
  const split = at(t, 13.75, 14.45, back), cw = w - 210, hw = cw * (1 - split / 2)
  css(half1, { width: hw + 'px' }); css(half2, { width: cw / 2 + 'px', transform: `translateX(${hw.toFixed(2)}px)` })
  LEFT.forEach((f, i) => {
    const made = i > 7 ? at(r, 4.15, 4.6, back) : 1, shake = i === RAR ? between(r, 3.9, 4.8, .1) * Math.sin(r * 55) * 2.5 : 0
    const isCut = CUT.includes(i), faint = isCut ? (1 - .62 * at(u, SNIP + .15, SNIP + .7)) * (1 - at(u, PASTE, PASTE + .2)) : 1, up = i > CUT[1] ? at(u, PASTE + .3, PASTE + .8) * CUT.length * 40 : 0
    move(f.n, 8 + shake, 36 + i * 40 - up, lerp(.6, 1, made), 0, clamp(made) * faint); const c = 'f-abs f-file' + ((r > .95 ? i === (r > 4.8 ? 8 : RAR) : u > .75 ? CUT.includes(i) && u > (i === CUT[0] ? .75 : 1.2) && u < PASTE : SENT.includes(i) && t > 15) ? ' sel' : ''); if (f.n.className !== c) f.n.className = c })
  RIGHT.forEach((f, i) => move(f.n, 8, 36 + i * 40))
  COPY.forEach((f, i) => { const k = at(t, 16.15 + i * .1, 16.55 + i * .1, back); move(f.n, 8, 36 + (RIGHT.length + i) * 40 + (1 - k) * 22, lerp(.8, 1, k), 0, clamp(k)) })
  PASTED.forEach((f, i) => { const k = at(u, PASTE + .55 + i * .1, PASTE + .85 + i * .1, back); move(f.n, 8, 36 + (RIGHT.length + COPY.length + i) * 40, lerp(.85, 1, k), 0, clamp(k)); const c = 'f-abs f-file' + (r < .9 ? ' sel' : ''); if (f.n.className !== c) f.n.className = c
    const fly = at(u, PASTE + i * .1, PASTE + .7 + i * .1), arc = Math.sin(Math.PI * fly); move(moved[i], lerp(392, 737, fly), lerp(CUTROW(i), CUTROW(i) + 80, fly) - arc * 90, 1 + arc * 1.3, arc * 14, between(u, PASTE + i * .1, PASTE + .76 + i * .1, .06)) })
  const snip = at(u, SNIP, SNIP + .75), taken = at(u, PASTE, PASTE + .25)
  css(dashes, { clipPath: `inset(-4px ${((1 - snip) * 100).toFixed(1)}% -4px -4px)`, opacity: (u > SNIP ? 1 - taken : 0).toFixed(2) })
  move(scissors, lerp(366, 700, snip), (CUTROW(0) + CUTROW(1)) / 2, 1, 0, between(u, SNIP - .15, SNIP + .9, .15)); const bite = Math.abs(Math.sin(u * 13)) * 16 - 6
  css(blades[0], { transform: `rotate(${bite.toFixed(1)}deg)` }); css(blades[1], { transform: `rotate(${(-bite).toFixed(1)}deg)` })

  // The archive: its menu, the password, and the pictures that come out into a folder
  move(menu, 438, 385, lerp(.9, 1, at(r, 1, 1.15)), 0, between(r, 1, 1.85, .1)); const chosen = r > 1.35 ? 'f-abs f-menu on' : 'f-abs f-menu'; if (menu.className !== chosen) menu.className = chosen
  move(ask, 460, 215, lerp(.86, 1, at(r, 1.95, 2.3, back)), 0, between(r, 1.95, 3.95, .15)); text(pass, '•'.repeat(Math.round(at(r, 2.4, 3.2, line) * 9)))
  burst.forEach((n, i) => { const k = at(r, 4 + i * .1, 4.75 + i * .1), arc = Math.sin(Math.PI * k); move(n, 392 + arc * (110 + i * 42), lerp(RARROW[1], RARROW[1] + 80, k) + arc * (i - 2) * 46, .6 + arc * 1.5, arc * (i - 2) * 14, between(r, 4 + i * .1, 4.78 + i * .1, .08)) })

  // What takes up the space
  const wide = at(d, .3, .85, back); move(space, 120, 45, lerp(.8, 1, wide), 0, at(d, .3, .55))
  bubbles.forEach((b, i) => { const k = at(d, .75 + i * .13, 1.45 + i * .13, back); move(b.n, b.x, b.y + Math.sin(d * 2 + i * 2) * 3, Math.max(0, k) * (i === CHECKED ? 1 + .12 * at(d, 2.85, 3.2, back) : 1), 0, clamp(k * 3)); if (i === CHECKED) b.n.classList.toggle('on', d > 2.9) })
  tick.classList.toggle('on', d > 2.9); foot.classList.toggle('on', d > 2.9); text(foot.firstChild, d > 2.9 ? L.picked.replace('{s}', size(SPACE[CHECKED][1])) : L.none)

  // The phone comes up beside the window, and the film lands in it
  const up = at(t, 6.4, 7.3, back), down = at(t, 12.5, 13.1), bump = Math.sin(Math.PI * at(t, 11.35, 11.75, line))
  move(phone, 905, 165 + (1 - up) * 640 + down * 680, 1 + bump * .025, (1 - up) * 16 + down * 9, up > 0 && down < 1 ? 1 : 0)
  const [mx, my] = track(own, sc ? sc.mouse : MOUSE), fly = at(t, 10.6, 11.4)
  if (t < 10.25) move(flying, mx - 32, my - 48, lerp(.8, 1, at(t, 8.9, 9.1)), -6 * at(t, 8.9, 9.3), between(t, 8.9, 10.28, .1))
  else move(flying, lerp(PHONE[0], 1074, fly) - 32, lerp(PHONE[1], 319, fly) - 48 - Math.sin(Math.PI * fly) * 170, lerp(.25, 1.3, fly), Math.sin(Math.PI * fly) * 14, t > 10.6 && t < 11.4 ? 1 : 0)
  css(slot, { opacity: t < 11.4 ? '0' : '1' })
  css(landed, { opacity: at(t, 11.4, 11.7).toFixed(2) })
  move(stack, mx + 6, my + 4, lerp(.7, 1, at(t, 15.15, 15.4, back)), 0, between(t, 15.15, 16.25, .1))

  // The mouse keeps about the same size however close the camera is
  const hit = (sc ? sc.clicks : CLICKS).find(c => own >= c - .1 && own < c + .5), press = hit ? Math.sin(Math.PI * clamp((own - hit + .1) / .25)) : 0, big = Math.pow(s, -.65)
  move(cursor, mx, my, big * (1 - press * .16), 0, Math.max(between(t, 5, 12, .25), between(t, 14.1, 17.2, .25)))
  const wave = hit ? clamp((own - hit) / .5) : 1; move(ring, mx, my, big * lerp(.2, 1.5, out(wave)), 0, hit && own >= hit ? 1 - wave : 0)

  const said = sc ? (sc.shots || [sc.shot]).find(([a, b]) => own >= a && own < b) : SHOTS.find(([a, b]) => t >= a && t < b)
  if (said && said !== shot) { shot = said; words.textContent = L.shots[said[2]]; keys.replaceChildren(...(said[3] || []).map(k => el('kbd', '', k))) }
  if (said) keys.classList.toggle('lit', own > said[4] && own < said[4] + .5)
  const k = said ? between(own, said[0], said[1], .3) : 0
  css(caption, { opacity: k.toFixed(2), transform: `translate(-50%,${((1 - k) * 10).toFixed(1)}px)` })
}

/* ---------- Showing it ---------- */
let t = 0, last = 0, playing = !still.matches
const POSTER = 16.25 // the picture for those who asked for less motion
if (!playing) t = POSTER
const label = () => { btn.setAttribute('aria-label', playing ? L.pause : L.play); btn.innerHTML = window.filmKit.button(playing) }
btn.onclick = () => { playing = !playing; label() }
label()
root.seek = to => { t = to; playing = false; label(); render(t) }
return {
  root, btn,
  size(w, h, small) { vw = w; vh = h; zoom = small ? 1 : 2; world.style.zoom = zoom; render(t) },
  tick(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (playing) { t = (t + dt) % TOTAL; render(t) } },
}
}
