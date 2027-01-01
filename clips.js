// Short clips under the first screen, drawn as its film is (film.js): a camera, a mouse, everything a function of the time.
// Any moment can be looked at: document.querySelector('[data-clip=dock]').seek(2.4)
window.makeClips = ({ T, icon, covers, files, el, clamp, lerp, ease, still, app }) => {
const { at, back, out, line, track, css, move, text, kids, sym, between, MOUSE } = window.filmKit({ el, clamp, lerp, ease })
const L = T.clips, N = T.film, all = []
const put = (n, x, y, w, h) => { Object.assign(n.style, { left: x + 'px', top: y + 'px', width: w + 'px', ...(h && { height: h + 'px' }) }); return n }
const show = (n, cls, on) => n.classList.toggle(cls, on)

// A clip on a stage of 640 × 400. draw(t) puts everything in its place; camera and mouse as in the film; seen: when there's a mouse
function clip(name, { length, poster, things, camera, mouse, clicks, seen, says = [], draw }) {
  const root = document.querySelector(`[data-clip=${name}]`), cam = el('div', 'f-cam'), world = el('div', 'c-world')
  const cursor = kids(MOUSE, 'f-abs f-cursor'), ring = kids('', 'f-abs f-ring')
  world.append(...things, ring, cursor); cam.append(world); root.append(cam)
  const said = says.length && el('div', 'f-caption c-says', '<span></span>'); if (said) root.append(said) // says: [from, to, words]
  let w = 640, h = 400
  const c = { root, t: still.matches ? poster : 0, on: false, render() {
    const t = c.t, [cx, cy, span, ry, rx] = track(t, camera), s = w / span
    css(cam, { transform: `translate(${w / 2}px,${h / 2}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${(-cx).toFixed(2)}px,${(-cy).toFixed(2)}px)`, opacity: between(t, 0, length, .35).toFixed(3) })
    const [mx, my] = track(t, mouse), hit = clicks.find(k => t >= k - .1 && t < k + .5), press = hit ? Math.sin(Math.PI * clamp((t - hit + .1) / .25)) : 0, big = Math.pow(640 / span, -.5)
    move(cursor, mx, my, big * (1 - press * .16), 0, between(t, ...seen, .25))
    const wave = hit ? clamp((t - hit) / .5) : 1; move(ring, mx, my, big * lerp(.2, 1.3, out(wave)), 0, hit && t >= hit ? 1 - wave : 0)
    if (said) { const line = says.find(([a, b]) => t >= a && t < b); if (line) text(said.firstChild, line[2]); const k = line ? between(t, line[0], line[1], .25) : 0; css(said, { opacity: k.toFixed(2), transform: `translate(-50%,${((1 - k) * 12).toFixed(1)}px)` }) }
    draw(t, mx, my)
  }, step(dt) { c.t = (c.t + dt) % length; c.render() } }
  new ResizeObserver(() => { w = root.clientWidth; h = root.clientHeight; c.render() }).observe(root)
  new IntersectionObserver(es => { c.on = es.at(-1).isIntersecting; wake() }, { threshold: .3 }).observe(root)
  root.seek = t => { c.t = t; play(false); c.render() }
  all.push(c)
}

// A small Shelver window: rows of the sidebar [symbol, name], what the folder is called, its files
function pane(x, y, w, h, rows, name, own) {
  const win = put(kids(`<div class="f-abs f-body"><div class="f-tabs"><span class="f-tab"><b>${name}</b></span></div><div class="c-cells"></div></div><div class="f-abs f-side"><div class="f-lights"><i></i><i></i><i></i></div></div>`, 'f-abs f-win c-win'), x, y, w, h)
  const side = win.querySelector('.f-side'), body = win.querySelector('.c-cells')
  win.rows = rows.map(([s, n], i) => { const r = kids(`<i>${sym(s)}</i><span>${n}</span><u></u>`, 'f-abs f-row'); side.append(r); move(r, 0, 50 + i * 38); return r })
  win.cells = own.map(i => { const c = kids(icon(files[i].kind, files[i].color) + `<span>${files[i].name}</span>`, 'c-cell'); body.append(c); return c })
  return win
}

/* ---------- The desktop: one switch, and the icons gather in zones; a click rolls a zone up ---------- */
{
  const ZONES = [[20, 24, 180, 352, 2, 0], [214, 24, 406, 168, 5, 1], [214, 206, 406, 170, 5, 2]], HEAD = 32
  const zones = ZONES.map(([x, y, w, h], i) => put(kids(`<b>${N.zones[i]}</b>`, 'f-abs f-zone c-zone'), x, y, w, h))
  const icons = ZONES.flatMap(([x, y, w, h, cols, z]) => files.filter(f => f.zone === z).slice(0, z ? 5 : 6).map((f, i, own) =>
    ({ z, n: kids(icon(f.kind, f.color), 'f-abs c-icon'), x: x + w / cols * (i % cols + .5), y: y + HEAD + (h - HEAD) / Math.ceil(own.length / cols) * ((i / cols | 0) + .5) })))
  icons.forEach((it, i) => { const a = i * 2.399 + .5, d = Math.sqrt((i + .8) / icons.length); it.mx = 320 + Math.cos(a) * d * 285; it.my = 200 + Math.sin(a) * d * 165; it.r = i * 47 % 50 - 25 })
  const pen = document.createElement('canvas').getContext('2d'); pen.font = '700 18px system-ui, -apple-system, sans-serif'
  // (A long text gets smaller: the switch stays where the pointer clicks it)
  const card = put(kids(`<b style="font-size:${Math.min(18, 18 * 290 / pen.measureText(L.use).width).toFixed(1)}px">${L.use}</b><i></i>`, 'f-abs c-card'), 110, 160, 420, 80), FLIP = 1.7, ROLL = 5.3, OPEN = 6.7, TITLE = [417, 222]
  clip('desktop', {
    length: 8.2, poster: 4.6, things: [...zones, ...icons.map(i => i.n), card], clicks: [FLIP, ROLL, OPEN], seen: [.4, 7.9],
    camera: [[0, [322, 200, 540, 12, -6]], [1.7, [322, 200, 480, 5, -3], line], [2.9, [320, 200, 650, 0, 0]], [4.4, [320, 200, 640, 0, 0], line], [5.2, [410, 250, 480, -8, 3]], [8.2, [410, 245, 460, -5, 2], line]],
    mouse: [[.4, [590, 370]], [1.45, [486, 203]], [2.1, [486, 203]], [3, [560, 340]], [4.3, [560, 340]], [5.1, TITLE], [8, TITLE]],
    draw(t) {
      show(card, 'on', t > FLIP); move(card, 0, -60 * at(t, 2.15, 2.7), 1, 0, 1 - at(t, 2.15, 2.6))
      const rolled = at(t, ROLL, ROLL + .4) - at(t, OPEN, OPEN + .45)
      zones.forEach((z, i) => { const k = at(t, 2.3 + i * .14, 2.9 + i * .14, back); move(z, 0, 0, lerp(.9, 1, k), 0, clamp(k)); if (i === 2) css(z, { clipPath: `inset(0 0 ${(rolled * (170 - HEAD)).toFixed(1)}px 0 round 16px)` }) })
      icons.forEach((it, i) => { const k = at(t, 2.4 + i * .05, 3.25 + i * .05), arc = Math.sin(Math.PI * k), up = it.z === 2 ? rolled : 0
        move(it.n, lerp(it.mx, it.x, k) + arc * 30 * (i % 2 ? 1 : -1), lerp(it.my, it.y, k) - arc * 40 - up * 70, (1 + arc * .25) * (1 - up * .7), it.r * (1 - k), 1 - clamp(up * 1.6)) })
    },
  })
}

/* ---------- The Dock: a click on Finder, and Shelver comes out ---------- */
{
  const FINDER = [152, 356], GAP = 56, HIT = 1.6
  const dock = put(kids('', 'f-abs c-dock'), 112, 320, 416, 72)
  const tiles = ['', '#33cc5c', '#ff9330', '#8a5cf6', '#ee4f8b', '#ffce46', '#9fb0d0'].map((c, i) => { const n = kids('', 'f-abs c-tile' + (i ? '' : ' c-finder')); if (c) n.style.background = c; return n })
  const tip = kids('Finder', 'f-abs c-tip'), logo = kids(`<img src="${app}" alt="">`, 'f-abs c-logo')
  const win = pane(75, 28, 490, 268, [['desktop', N.desktop], ['downloads', N.downloads], ['documents', N.documents], ['movies', N.movies]], N.downloads, [0, 1, 2, 5, 7, 9])
  win.rows[1].classList.add('on')
  clip('dock', {
    length: 6.6, poster: 4.5, things: [win, dock, ...tiles, tip, logo], clicks: [HIT], seen: [.2, 3.4],
    camera: [[0, [235, 330, 320, 13, -7]], [1.6, [200, 326, 280, 5, -4], line], [2.9, [320, 200, 660, 0, 0]], [6.6, [320, 202, 610, -4, 2], line]],
    mouse: [[.2, [330, 395]], [1.25, FINDER], [2, FINDER], [3.2, [470, 330]]],
    draw(t) {
      const near = at(t, .95, 1.3) - at(t, 2.2, 2.6), hop = Math.abs(Math.sin(Math.PI * 2 * at(t, HIT + .05, HIT + .75, line))) * 14
      tiles.forEach((n, i) => move(n, FINDER[0] + i * GAP + near * (i ? 12 : 0), FINDER[1] - (i ? 0 : hop), 1 + near * ([.36, .14][i] || 0)))
      move(tip, FINDER[0], 280 + (1 - near) * 6, 1, 0, near)
      const fly = at(t, 1.95, 2.6, out), big = at(t, 2.35, 3, back)
      move(logo, lerp(FINDER[0], 320, fly), lerp(FINDER[1], 165, fly), lerp(.4, 1.5, fly), 0, between(t, 1.95, 2.75, .15))
      move(win, 0, 0, lerp(.25, 1, big), 0, at(t, 2.35, 2.6))
      win.cells.forEach((n, i) => { const k = at(t, 2.75 + i * .07, 3.25 + i * .07, back); move(n, 0, 0, lerp(.4, 1, k), 0, clamp(k)) })
    },
  })
}

/* ---------- An NTFS disk: plugged in, and a film is written to it ---------- */
{
  const PLUG = 1.25, WX = 210, WY = 46, ROW = [WX + 80, WY + 50 + 3 * 38 + 17], TAKE = 2.75, DROP = 3.85, DONE = 5.5
  const win = pane(WX, WY, 410, 308, [['mac', N.mac], ['downloads', N.downloads], ['movies', N.movies], ['disk', N.disk]], N.movies, [3, 4, 5, 6])
  const stick = kids('<i></i><b>NTFS</b><s></s>', 'f-abs c-stick'), ok = kids('<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', 'f-abs c-ok'), film = kids(icon(files[3].kind, files[3].color), 'f-abs c-icon'), row = win.rows[3], FILM = [WX + 215, WY + 105]
  clip('ntfs', {
    length: 7.4, poster: 6.4, things: [stick, win, film, ok], clicks: [TAKE], seen: [1.9, 4.6],
    camera: [[0, [130, 235, 330, 16, -7]], [1.2, [160, 230, 310, 9, -4], line], [2.2, [340, 205, 590, 0, 0]], [3.2, [340, 205, 570, 0, 0], line], [4.3, [195, 215, 370, 10, -4]], [7.4, [185, 215, 345, 6, -3], line]],
    mouse: [[1.9, [520, 330]], [2.6, FILM], [2.85, FILM], [3.75, ROW], [3.95, ROW], [4.6, [360, 330]]],
    draw(t, mx, my) {
      const k = at(t, .25, PLUG, k => k * k), jolt = Math.sin(Math.PI * at(t, PLUG, PLUG + .3, line))
      move(stick, WX - 158 - (1 - k) * 230 + jolt * 3, ROW[1] - 32 + (1 - k) * 40, 1, (1 - k) * -14)
      move(win, jolt * 6, 0)
      const came = at(t, PLUG + .05, PLUG + .6, back); move(row, (1 - came) * -120, 50 + 3 * 38, 1, 0, clamp(came * 1.5))
      show(row, 'over', t > 3.55 && t < DROP + .15); show(win.rows[2], 'on', true)
      css(row.lastChild, { transform: `scaleX(${at(t, DROP + .1, DONE).toFixed(3)})`, opacity: between(t, DROP + .1, DONE + .3).toFixed(2) })
      css(win.cells[0], { opacity: t > TAKE && t < DROP ? '.35' : '1' })
      if (t < DROP) move(film, mx + 8, my + 6, .95, -6, between(t, TAKE, DROP + .1, .1))
      else { const f = at(t, DROP, DROP + .8); move(film, lerp(ROW[0] + 8, WX - 112, f), ROW[1] - Math.sin(Math.PI * f) * 70, lerp(.95, .62, f), -6 * (1 - f), 1 - at(t, DROP + .7, DROP + .85)) }
      css(stick.lastChild, { opacity: t > DROP && t < DONE ? (.35 + .65 * Math.abs(Math.sin(t * 11))).toFixed(2) : t > PLUG ? '1' : '.2' })
      const good = at(t, DONE, DONE + .45, back); move(ok, WX - 100, ROW[1] - 44, Math.max(0, good), 0, clamp(good * 2))
    },
  })
}

/* ---------- A server: its folder is connected over SSH, stands among the others and works as they do ---------- */
{
  const ADDRESS = 'ssh://alex@server/projects', ENTER = 2, JOIN = 2.9, IN = 3.75, OPEN = 4.6, TAKE = 5.75, DROP = 6.6, WX = 252, WY = 46, Y = 204
  const rack = put(kids('<div><i></i><i></i></div>'.repeat(3), 'f-abs c-rack'), 24, 126, 132, 156), wire = put(kids('', 'f-abs c-wire'), 156, Y - 4, WX - 156, 8)
  const card = put(kids(`<b>${L.connectTo}</b><p><em></em></p><span>${L.connect}</span>`, 'f-abs c-ask'), 120, 110, 400, 176), address = card.querySelector('em')
  const win = pane(WX, WY, 376, 308, [['documents', N.documents], ['downloads', N.downloads], ['movies', N.movies], ['folder', 'projects']], N.documents, [0, 9, 12, 13])
  const [docs, loads, , row] = win.rows, near = win.querySelector('.c-cells'), far = near.cloneNode(false), tab = win.querySelector('.f-tab b')
  const cells = [1, 11, 5, 17].map(i => { const c = kids(icon(files[i].kind, files[i].color) + `<span>${files[i].name}</span>`, 'c-cell'); far.append(c); return c })
  near.after(far)
  const spot = i => [WX + 80, WY + 50 + i * 38 + 17], ROW = spot(3), LOADS = spot(1), FILE = [WX + 316, WY + 92]
  const folder = kids(icon('folder', '#45a5ff'), 'f-abs c-icon'), file = kids(icon(files[11].kind, files[11].color), 'f-abs c-icon')
  clip('server', {
    length: 8.4, poster: 5.5, things: [rack, wire, win, folder, file, card], clicks: [ENTER, OPEN, TAKE], seen: [.9, 7.6],
    camera: [[0, [322, 200, 520, 12, -6]], [2, [322, 200, 460, 4, -3], line], [3, [326, 200, 640, 0, 0]], [3.9, [326, 200, 625, 0, 0], line], [4.8, [425, 195, 460, -8, 3]], [8.4, [420, 195, 440, -4, 2], line]],
    mouse: [[.9, [580, 360]], [1.8, [452, 256]], [2.15, [452, 256]], [3.2, [520, 340]], [3.8, [520, 340]], [4.4, ROW], [4.8, ROW], [5.6, FILE], [5.85, FILE], [6.5, LOADS], [6.75, LOADS], [7.6, [470, 320]]],
    draw(t, mx, my) {
      text(address, ADDRESS.slice(0, Math.round(at(t, .25, 1.5, line) * ADDRESS.length)))
      show(card, 'on', t > ENTER - .05 && t < ENTER + .15); move(card, 0, -50 * at(t, 2.2, 2.7), 1, 0, 1 - at(t, 2.2, 2.6))
      const came = at(t, 2.2, 2.9, out); move(rack, (1 - came) * -90, 0, 1, 0, came); move(win, (1 - came) * 90, 0, 1, 0, came)
      css(wire, { transformOrigin: '0 50%', transform: `scaleX(${at(t, JOIN - .25, JOIN + .1).toFixed(3)})` })
      // The folder leaves the server along the wire and becomes a row of the sidebar
      const go = at(t, JOIN + .1, IN); move(folder, lerp(90, ROW[0] - 60, go), lerp(Y, ROW[1], go) - Math.sin(Math.PI * go) * 46, lerp(1.1, .4, go) + Math.sin(Math.PI * go) * .35, 0, between(t, JOIN, IN + .06, .1))
      const k = at(t, IN - .1, IN + .4, back); move(row, (1 - k) * -40, 50 + 3 * 38, 1, 0, clamp(k * 1.4))
      const open = t > OPEN; show(docs, 'on', !open); show(row, 'on', open); text(tab, open ? 'projects' : N.documents)
      css(near, { display: open ? 'none' : '' }); css(far, { display: open ? '' : 'none' })
      cells.forEach((n, i) => { const k = at(t, OPEN + .05 + i * .08, OPEN + .5 + i * .08, back); move(n, 0, 0, lerp(.4, 1, k), 0, clamp(k) * (i === 1 && t > TAKE && t < DROP ? .35 : 1)) })
      // A file from it goes where any other would
      show(loads, 'over', t > DROP - .3 && t < DROP + .15); css(loads.lastChild, { transform: `scaleX(${at(t, DROP + .1, DROP + .9).toFixed(3)})`, opacity: between(t, DROP + .1, DROP + 1.2).toFixed(2) })
      move(file, mx + 8, my + 6, .95 * (1 - .7 * at(t, DROP - .05, DROP + .15)), -6, between(t, TAKE, DROP + .15, .1))
    },
  })
}

/* ---------- The right-click menu: a folder coloured, a photo turned, an app removed whole, apps of one's own ---------- */
{
  const M = T.menu, X = 262, Y = 18, W = 298, ROW = 31, AT = [150, 172], glyph = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`
  const I = {
    cut: 'M8.6 8.5L21 16M8.6 15.5L21 8M6 4a3 3 0 100 6 3 3 0 000-6M6 14a3 3 0 100 6 3 3 0 000-6', copy: 'M4 8h11v13H4zM9 5V3h11v14h-2', rename: 'M5 19l1-4L17 4l3 3L9 18z', share: 'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2', bin: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
    open: 'M3 19V5h6l2 3h10v11z', tab: 'M3 6h18v13H3zM3 10h18M10 6v4', with: 'M4 4h16v16H4zM9 15l6-6M10 9h5v5', right: 'M19 12a7 7 0 11-3-5.7M20 3v5h-5', left: 'M5 12a7 7 0 103-5.7M4 3v5h5', wall: 'M3 5h18v12H3zM8 21h8M3 14l5-4 4 3 4-4 5 4',
    path: 'M10 14l4-4M8 11l-3 3a3.5 3.5 0 005 5l3-3M16 13l3-3a3.5 3.5 0 00-5-5l-3 3', compress: 'M3 4h18v5H3zM5 9v11h14V9M9 13h6', tags: 'M4 12V4h8l9 9-8 8zM8 8h.1', customize: 'M4 20c4 0 5-2 5-4l9-11 2 2-10 10', properties: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 11v6M12 7.5v.5',
  }
  const COLORS = ['#ff4d4a', '#ff9330', '#ffce46', '#33cc5c', '#3b9dff', '#d24bf0', '#9a9aa2'], PICK = 5
  const OWN = [['Visual Studio Code', '#1f8ad6'], ['Obsidian', '#8a5cf6']], badge = c => `<b class="c-badge" style="background:${c}"></b>`

  // One menu for each file; '-' is a line between groups, a row with an app of one's own opens up later
  function menu(rows) {
    const n = put(kids(`<div class="c-top">${M.top.map((w, i) => `<span>${glyph(I[['cut', 'copy', 'rename', 'share', 'bin'][i]])}${w}</span>`).join('')}</div>`, 'f-abs c-menu'), X, Y, W)
    n.tops = [...n.firstChild.children]; n.rows = {}; n.list = []; let y = Y + 71
    for (const r of rows) {
      if (r === '-') { n.append(el('hr')); y += 9; continue }
      const [key, html, h = ROW] = r, row = el('div', key === 'dots' ? 'c-dots' : 'c-item', html)
      n.append(row); n.rows[key] = row; n.list.push(row); row.at = [X + 90, y + h / 2]; y += h
    }
    return n
  }
  const item = (key, icon, more) => [key, glyph(I[icon]) + `<span>${M[key]}</span>` + (more ? '<i>›</i>' : '')]
  const forFolder = menu([item('open', 'open'), item('tab', 'tab'), '-', ['dots', COLORS.map(c => `<b style="background:${c}"></b>`).join(''), 34], item('tags', 'tags'), item('customize', 'customize'), '-', item('properties', 'properties')])
  const forPhoto = menu([item('open', 'open'), item('openWith', 'with', 1), '-', item('right', 'right'), item('left', 'left'), item('wall', 'wall'), '-', item('properties', 'properties')])
  const forApp = menu([item('open', 'open'), '-', item('path', 'path'), item('compress', 'compress', 1), '-', item('uninstall', 'bin'), item('properties', 'properties')])
  const forNote = menu([item('open', 'open'), item('openWith', 'with', 1), ...OWN.map(([name, c], i) => ['own' + i, badge(c) + `<span>${M.openIn.includes('{n}') ? M.openIn.replace('{n}', name) : M.openIn + name}</span>`, 0]), '-', item('path', 'path'), '-', item('properties', 'properties')])

  const player = '<svg viewBox="0 0 64 64"><rect x="5" y="5" width="54" height="54" rx="14" fill="#ff5c7a"/><circle cx="32" cy="32" r="17" fill="#fff"/><path d="M27 23v18l15-9z" fill="#ff5c7a"/></svg>'
  const thing = (html, name) => { const n = kids(`<div>${html}</div><span>${name}</span>`, 'f-abs c-thing'); n.pic = n.firstChild; return n }
  const blue = '#45a5ff', folder = thing(icon('folder', blue), M.folder), photo = thing(icon('image', '#ff7a45'), M.photo), player1 = thing(player, M.app), note = thing(icon('doc', '#8b98b8'), M.note)
  const painted = kids(icon('folder', COLORS[PICK]), 'c-painted'); folder.pic.append(painted)

  // Removing an app: what it left, and the Trash all of it goes to
  const ask = put(kids(`<b>${M.ask}</b>`, 'f-abs c-gone'), 262, 58, 300, 256), trash = kids(sym('trash'), 'f-abs c-trash')
  const parts = M.parts.map(([a, size], i) => { const n = put(kids(`<i>${glyph('M5 12.5l4.5 4.5L19 7.5')}</i><span>${a}</span><em>${size}</em>`, 'f-abs c-part'), 280, 118 + i * 34, 264, 30); return n })
  const remove = put(kids(M.remove, 'f-abs c-do'), 452, 266, 92, 32)
  // Settings: which apps have a line of their own
  const settings = put(kids(`<p><span>${M.apps}</span><span>${M.inMenu}</span></p>` + OWN.map(([name, c]) => `<div>${badge(c)}<span>${name}</span><i>${glyph('M5 12.5l4.5 4.5L19 7.5')}</i></div>`).join(''), 'f-abs c-set'), 18, 196, 232, 126), boxes = [...settings.querySelectorAll('i')]

  const S1 = 0, S2 = 4.3, S3 = 7.9, S4 = 13.3, END = 18.6
  const PAINT = 3, TURN = S2 + 2, UNINSTALL = S3 + 2, GONE = S3 + 3.6, TICK = [S4 + 2.1, S4 + 3.2], CHECK = [[233, 254], [233, 290]]
  const DOT = [X + 14 + 33 * PICK + 12, forFolder.rows.dots.at[1]], RIGHT = forPhoto.rows.right.at, KILL = forApp.rows.uninstall.at, HAND = [AT[0] + 22, AT[1] + 6], REST = [205, 330]
  // A file comes in, is clicked at a + .75 and its menu opens; shut: when the menu closes
  const open = (t, n, from, shut) => {
    const k = at(t, from, from + .3, back) , gone = at(t, shut, shut + .18), o = clamp(k) * (1 - gone)
    move(n, 0, 0, lerp(.8, 1, k) - gone * .05, 0, o); css(n, { visibility: o ? 'visible' : 'hidden' })
    n.tops.forEach((b, i) => { const k = at(t, from + .1 + i * .06, from + .45 + i * .06, back); move(b, 0, (1 - k) * -16, lerp(.4, 1, k), 0, clamp(k)) })
    n.list.forEach((r, i) => { const k = at(t, from + .15 + i * .04, from + .45 + i * .04, out); move(r, (1 - k) * 22, 0, 1, 0, k) })
  }
  const enter = (t, n, a, b, x = AT[0], y = AT[1], s = 1) => { const k = at(t, a, a + .45, back), g = at(t, b - .3, b); move(n, x - g * 40, y, lerp(.5, 1, k) * s, 0, clamp(k) * (1 - g)) }
  const hot = (row, my, mx, on) => show(row, 'hot', on && mx > X && Math.abs(my - row.at[1]) < 15)

  clip('menu', {
    length: END, poster: S4 + 4.6, things: [folder, photo, player1, note, trash, forFolder, forPhoto, forApp, forNote, ask, ...parts, remove, settings], seen: [.3, END - .4],
    clicks: [.75, PAINT, S2 + .75, TURN, S3 + .75, UNINSTALL, GONE, S4 + .75, ...TICK],
    says: [[S1 + .5, S2 - .1, M.says[0]], [S2 + .2, S3 - .1, M.says[1]], [S3 + .2, S4 - .1, M.says[2]], [S4 + .2, END - .2, M.says[3]]],
    camera: [
      [0, [290, 125, 440, 12, -6]], [1.5, [310, 130, 430, 5, -3], line], [2.6, [322, 192, 600, 0, 0]], [3.2, [322, 192, 590, 0, 0], line], [3.8, [165, 190, 380, 8, -3]], [S2, [165, 190, 370, 7, -3], line],
      [S2 + .8, [322, 192, 610, 0, 0]], [TURN, [322, 192, 596, -3, 2], line], [TURN + .6, [165, 185, 380, 8, -3]], [S3, [165, 185, 365, 6, -2], line],
      [S3 + .8, [322, 192, 610, 0, 0]], [UNINSTALL, [322, 192, 596, 0, 0], line], [UNINSTALL + .7, [330, 195, 560, -5, 2]], [GONE, [330, 195, 545, -4, 2], line], [GONE + .8, [230, 215, 520, 5, -2]], [S4, [205, 215, 490, 4, -2], line],
      [S4 + .8, [296, 194, 620, 0, 0]], [S4 + 1.7, [296, 194, 616, 0, 0], line], [S4 + 2.4, [292, 194, 606, 4, -2]], [END, [294, 194, 600, -3, 2], line],
    ],
    mouse: [
      [.3, [60, 330]], [.65, HAND], [1.1, HAND], [1.9, [DOT[0] - 160, DOT[1]]], [2.75, DOT], [3.2, DOT], [4, REST], [S2 + .3, REST], [S2 + .65, HAND], [S2 + 1, HAND], [TURN - .25, RIGHT], [TURN + .2, RIGHT], [TURN + .9, REST],
      [S3 + .3, REST], [S3 + .65, HAND], [S3 + 1, HAND], [UNINSTALL - .25, KILL], [UNINSTALL + .6, KILL], [GONE - .25, [500, 284]], [GONE + .25, [500, 284]], [GONE + 1, [430, 330]], [S4 + .2, [260, 330]], [S4 + .65, [HAND[0], 108]], [S4 + 1.1, [HAND[0], 108]],
      [TICK[0] - .25, CHECK[0]], [TICK[0] + .5, CHECK[0]], [TICK[1] - .25, CHECK[1]], [TICK[1] + .4, CHECK[1]], [TICK[1] + 1.2, [X + 120, forNote.rows.own0.at[1] + 16]], [END, [X + 120, forNote.rows.own0.at[1] + 16]],
    ],
    draw(t, mx, my) {
      // A folder takes the colour that was clicked
      enter(t, folder, S1, S2); open(t, forFolder, .8, PAINT + .15)
      const wash = at(t, PAINT + .15, PAINT + .75); css(painted, { clipPath: `circle(${(wash * 75).toFixed(1)}% at 50% 55%)` }); move(folder.pic, 0, 0, 1 + Math.sin(Math.PI * wash) * .14)
      ;[...forFolder.rows.dots.children].forEach((d, i) => move(d, 0, 0, 1 + .45 * clamp(1 - Math.hypot(mx - (X + 14 + 33 * i + 12), my - DOT[1]) / 34)))
      // A photo lying on its side gets up
      enter(t, photo, S2, S3); open(t, forPhoto, S2 + .8, TURN + .15); hot(forPhoto.rows.right, my, mx, t < S3)
      const turn = at(t, TURN + .2, TURN + .8, back); move(photo.pic, 0, 0, 1 + Math.sin(Math.PI * clamp(turn)) * .12, -90 + turn * 90)
      // An app goes with its settings, cache and data
      const drop = i => at(t, GONE + .15 + i * .1, GONE + .7 + i * .1, k => k * k), card = at(t, UNINSTALL + .2, UNINSTALL + .6, back), bin = at(t, UNINSTALL + .3, UNINSTALL + .7, back) * (1 - at(t, S4 - .35, S4 - .1)), left = at(t, GONE + .5, GONE + .8)
      enter(t, player1, S3, S4); const fall = drop(4); move(player1.pic, 0, fall * 108, 1 - fall * .8, fall * 40, 1 - at(t, GONE + 1, GONE + 1.1)); css(player1.lastChild, { opacity: (1 - at(t, GONE + .4, GONE + .6)).toFixed(2) })
      open(t, forApp, S3 + .8, UNINSTALL + .15); hot(forApp.rows.uninstall, my, mx, t < UNINSTALL + .2)
      move(ask, 0, 0, lerp(.85, 1, card), 0, clamp(card) * (1 - left)); move(remove, 0, 0, t > GONE - .05 && t < GONE + .12 ? .94 : 1, 0, clamp(card) * (1 - left))
      parts.forEach((n, i) => { const k = at(t, UNINSTALL + .4 + i * .1, UNINSTALL + .75 + i * .1, back), d = drop(i); move(n, d * (AT[0] - 412), (1 - k) * 14 + d * (292 - 133 - i * 34) - Math.sin(Math.PI * d) * 60, 1 - d * .85, d * -14, clamp(k) * (1 - at(d, .92, 1))) })
      const gulp = between(t, GONE + .6, GONE + 1.3, .1) * Math.abs(Math.sin(t * 16)); move(trash, AT[0], 294, bin * (1 + gulp * .16), 0, clamp(bin * 2))
      // Two apps get lines of their own
      enter(t, note, S4, END + 1, AT[0] - 16, 100, .8); open(t, forNote, S4 + .8, END + 1)
      const set = at(t, S4 + 1.2, S4 + 1.6, back); move(settings, (1 - set) * -60, 0, 1, 0, clamp(set))
      boxes.forEach((b, i) => { show(b, 'on', t > TICK[i]); const row = forNote.rows['own' + i], k = at(t, TICK[i] + .1, TICK[i] + .5, out), fly = at(t, TICK[i] + .15, TICK[i] + .75, back); css(row, { height: (k * ROW).toFixed(1) + 'px' }); move(row, (1 - fly) * -150, 0, lerp(.7, 1, fly), 0, clamp(fly * 1.3)); show(row, 'new', t > TICK[i] && t < TICK[i] + 1.1); show(row, 'hot', i === 0 && t > TICK[1] + 1.2) })
    },
  })
}

/* ---------- To an iPhone: a song, a film and a book, each into its own app ---------- */
{
  const TM = T.media, PICKS = [[0, 'audio', '#ee4f8b'], [2, 'movie', '#12306f'], [4, 'doc', '#2f6fe4']], HOME = [[110, 84], [262, 196], [104, 292]], PX = 418, PY = 12
  const phone = put(kids('<i></i>', 'f-abs c-phone'), PX, PY, 196, 376), files = PICKS.map(([i, kind, color]) => { const n = kids(`<div>${icon(kind, color)}</div><span>${TM.items[i][0].replace(/([._])/g, '$1<wbr>')}</span>`, 'f-abs c-send'); n.pic = n.firstChild; return n })
  const slots = PICKS.map(([i], a) => { const n = put(kids(`<b>${TM.apps[a]}</b><div></div><strong>${TM.items[i][1]}</strong><em>${TM.items[i][2]}</em>`, 'f-abs c-slot'), 12, 38 + a * 110, 156); phone.append(n); return n })
  const art = PICKS.map(([i]) => kids(covers[i], 'f-abs c-art' + (covers[i].includes('0 0 80') ? ' tall' : ''))), S = T.iphone.says
  const from = i => .5 + i * 3, GRAB = .7, DROP = 1.6, LAND = 2.2, END = 12.6, ALL = 9.4, spot = i => [PX + 8 + 12 + (i ? 26 : 33), PY + 8 + 38 + i * 110 + 61] /* 8 is the phone's frame */, target = i => [PX + 60, PY + 100 + i * 60]
  clip('iphone', {
    length: END, poster: 10.8, things: [phone, ...files, ...art], seen: [.2, 9.4], clicks: [0, 1, 2].map(i => from(i) + GRAB),
    says: [...[0, 1, 2].map(i => [from(i) + .3, from(i) + 3.1, S[i]]), [ALL + .3, END - .2, S[3]]],
    camera: [[0, [200, 180, 470, 13, -6]], [1.2, [230, 180, 480, 6, -3], line], [2.2, [350, 190, 590, 0, 0]], [2.8, [400, 175, 500, -7, 3]], [3.9, [320, 194, 620, 0, 0]], [5.2, [330, 194, 610, 0, 0], line], [5.8, [400, 195, 500, -7, 2]], [6.9, [320, 194, 620, 0, 0]], [8.2, [330, 196, 610, 0, 0], line], [8.8, [400, 215, 500, -7, -2]], [ALL + .7, [500, 226, 640, -10, 4]], [END, [500, 226, 615, -3, 2], line]],
    mouse: [[.2, [250, 330]], ...[0, 1, 2].flatMap(i => { const b = from(i), h = [HOME[i][0] + 8, HOME[i][1] + 8]; return [[b + GRAB - .1, h], [b + GRAB + .1, h], [b + DROP - .1, target(i)], [b + DROP + .1, target(i)], [b + 2.4, [330, 250]]] })],
    draw(t, mx, my) {
      let near = 0, bump = 0
      files.forEach((n, i) => {
        const b = from(i), k = at(t, .05 + i * .12, .5 + i * .12, back), held = t > b + GRAB && t < b + DROP, gone = at(t, b + DROP, b + DROP + .12), fly = at(t, b + DROP, b + LAND), [x, y] = spot(i)
        move(n, held ? mx - 8 : t >= b + DROP ? target(i)[0] : HOME[i][0], held ? my - 8 : t >= b + DROP ? target(i)[1] : HOME[i][1], lerp(.5, 1, k) * (held ? 1.08 : 1) * (1 - gone * .3), held ? -5 : 0, clamp(k) * (1 - gone))
        css(n.lastChild, { opacity: held ? '0' : '1' })
        move(art[i], lerp(target(i)[0], x, fly), lerp(target(i)[1], y, fly) - Math.sin(Math.PI * fly) * 30, lerp(1.7, .86, fly), Math.sin(Math.PI * fly) * -10, at(t, b + DROP, b + DROP + .12))
        const name = at(t, b + LAND - .1, b + LAND + .25); for (const w of [slots[i].children[2], slots[i].children[3]]) move(w, (1 - name) * 14, 0, 1, 0, name)
        near = Math.max(near, between(t, b + 1.2, b + DROP + .15, .2)); bump += Math.sin(Math.PI * at(t, b + LAND - .05, b + LAND + .3, line))
      })
      move(phone, 0, 0, 1 + near * .02 + bump * .018); css(phone, { boxShadow: `0 0 0 ${(near * 5).toFixed(1)}px #ffce46, 0 24px 50px #0a2f8f66` })
    },
  })
}

/* ---------- Renaming: one name for all, numbers, and every name is seen before ---------- */
{
  const R = T.rename, OLD = ['IMG_4021.jpg', 'IMG_4022.jpg', 'IMG_4025.heic', 'DSC00817.png', 'IMG_4038.mov'], TYPE = [1, 2], START = 3.7, GO = 5.7, END = 8.8
  const sheet = put(kids(`<label>${R.name}<p><em></em></p></label><label>${R.numbering}<p class="c-seg"><u></u>${R.nums.map(n => `<span>${n}</span>`).join('')}</p></label>`, 'f-abs c-sheet'), 30, 16, 580, 330)
  const heads = [R.before, R.after].map((w, i) => put(kids(w, 'f-abs c-head'), 54 + i * 262, 102, 240)), rows = OLD.map((n, i) => { const r = put(kids(`<span>${n}</span><b></b><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>`, 'f-abs c-ren'), 46, 126 + i * 34, 548, 32); return r })
  const go = put(kids(R.go, 'f-abs c-go'), 344, 302, 250, 34), typed = sheet.querySelector('em'), thumb = sheet.querySelector('u'), nums = sheet.querySelectorAll('.c-seg span')
  clip('rename', {
    length: END, poster: 5.2, things: [sheet, ...heads, ...rows, go], seen: [.2, 7.4], clicks: [.7, START, GO],
    says: [[.4, 3, R.says[0]], [3.2, 5.2, R.says[1]], [5.4, END - .2, R.says[2]]],
    camera: [[0, [255, 166, 510, 12, -6]], [1, [258, 166, 500, 5, -3], line], [2.4, [320, 194, 630, 0, 0]], [3, [320, 194, 625, 0, 0], line], [3.7, [380, 178, 520, -7, 3]], [4.3, [380, 178, 510, -5, 2], line], [5.4, [330, 196, 610, 0, 0]], [6.6, [300, 200, 560, 6, -2]], [END, [310, 200, 545, 2, -1], line]],
    mouse: [[.2, [330, 320]], [.6, [150, 66]], [2.2, [170, 78]], [3.5, [440, 66]], [3.9, [440, 66]], [GO - .15, [470, 320]], [GO + .2, [470, 320]], [7, [560, 370]]],
    draw(t) {
      const word = R.to.slice(0, Math.round(at(t, ...TYPE, line) * R.to.length)); text(typed, word); css(typed, { borderColor: t > .7 && t < 2.6 && (t * 2 % 1 < .6 || t < 2.1) ? '#1054d6' : 'transparent' })
      const [a, b] = [nums[1], nums[2]], k = at(t, START, START + .25); css(thumb, { transform: `translateX(${lerp(b.offsetLeft, a.offsetLeft, k).toFixed(1)}px)`, width: lerp(b.offsetWidth, a.offsetWidth, k).toFixed(1) + 'px' }); show(a, 'on', k > .5); show(b, 'on', k <= .5)
      rows.forEach((r, i) => {
        const old = OLD[i], ext = old.slice(old.lastIndexOf('.')), n = '0' + (i + 1), front = t > START + .1 + i * .07, w = R.to.slice(0, Math.round(at(t, TYPE[0] + i * .05, TYPE[1] + i * .05, line) * R.to.length)), [was, now, tick] = r.children
        text(now, !w ? R.same : front ? `${n} ${w}${ext}` : `${w} ${n}${ext}`); show(now, 'same', !w)
        // The new names take the place of the old ones
        const pop = Math.sin(Math.PI * at(t, START + .1 + i * .07, START + .45 + i * .07, line)), g = at(t, GO + .15 + i * .09, GO + .6 + i * .09)
        move(was, -g * 30, 0, 1, 0, 1 - g); move(now, -262 * g, 0, 1 + pop * .06); const ok = at(t, GO + .5 + i * .09, GO + .9 + i * .09, back); move(tick, 0, 0, Math.max(0, ok), 0, clamp(ok * 2)); show(r, 'done', g > .6)
      })
      const done = at(t, GO + .1, GO + .4); move(go, 0, 0, t > GO - .05 && t < GO + .12 ? .95 : 1, 0, 1 - done); css(heads[0], { opacity: (1 - done).toFixed(2) }); css(heads[1], { transform: `translateX(${(-262 * at(t, GO + .15, GO + .6)).toFixed(1)}px)` })
    },
  })
}

/* ---------- What else: six small ones. They're shown at two thirds of the size, so things in them are large ---------- */
const S = T.small, AWAY = { mouse: [[0, [0, 0]]], clicks: [], seen: [-2, -1] }, board = (x, y, w, h, html = '') => put(kids(html, 'f-abs c-board'), x, y, w, h)
const keys = words => { const n = kids(words.map(w => `<kbd>${w}</kbd>`).join(''), 'f-abs c-keys'); return n }

// Views: ⌘ and the wheel, from a list to large previews
{
  const own = [5, 0, 9, 7, 3, 11, 6, 16], b = board(110, 36, 420, 260), pics = own.map(i => kids(icon(files[i].kind, files[i].color), 'f-abs c-pic')), beside = own.map(i => kids(files[i].name, 'f-abs c-beside')), under = own.map(i => kids(files[i].name, 'f-abs c-under'))
  b.append(...pics, ...beside, ...under); const hud = keys(['⌘']); hud.append(el('i', 'c-wheel', '<u></u>'))
  clip('views', { ...AWAY, length: 7.4, poster: 2.9, things: [b, hud], camera: [[0, [320, 197, 575, 8, -4]], [7.4, [320, 197, 560, -8, 3], line]], draw(t) {
    const g = at(t, 1.2, 2.1), big = at(t, 3.4, 4.3) , home = at(t, 6, 6.8), a = g * (1 - home), c = big * (1 - home), turn = between(t, 1, 2.2, .15) + between(t, 3.2, 4.4, .15) - between(t, 5.8, 6.9, .15)
    own.forEach((_, i) => {
      const L1 = [34, 28 + i * 40, .5], L2 = [60 + i % 4 * 100, 62 + (i >> 2) * 116, 1.15], L3 = [112 + i % 2 * 196, 92 + (i >> 1) * 190, 2.5], p = [0, 1, 2].map(n => lerp(lerp(L1[n], L2[n], a), L3[n], c))
      move(pics[i], p[0], p[1], p[2]); move(beside[i], p[0] + 26, p[1], 1, 0, clamp(1 - a * 3)); move(under[i], p[0], p[1] + 32 * p[2] + 12, 1, 0, clamp(a * 3 - 2))
    })
    move(hud, 320, 334, 1, 0, 1); show(hud, 'lit', Math.abs(turn) > .3); css(hud.querySelector('u'), { transform: `translateY(${(turn ? -(t * 26 % 8) * Math.sign(turn) + 4 * Math.sign(turn) : 0).toFixed(1)}px)` })
  } })
}

// Windows: ⌃⌥ and an arrow
{
  const wins = [['#eaf0fc', '#1054d6'], ['#fff4cf', '#d99a00']].map(([c, d], i) => { const n = kids(`<div class="f-lights"><i></i><i></i><i></i></div><p style="background:${c}">${i ? '<u></u><u></u><u></u><u></u>' : [0, 5, 9, 2].map(f => icon(files[f].kind, files[f].color)).join('')}</p>`, 'f-abs c-pane'); n.style.setProperty('--c', d); return n }), ks = ['←', '→'].map(a => keys(['⌃', '⌥', a]))
  const FREE = [[90, 40, 280, 190], [280, 110, 270, 180]], HALF = [[78, 26, 238, 280], [324, 26, 238, 280]], HIT = [1.3, 3]
  clip('snap', { ...AWAY, length: 6, poster: 4.4, things: [wins[1], wins[0], ...ks], camera: [[0, [320, 192, 580, -9, 4]], [1.2, [320, 192, 575, -4, 2], line], [6, [320, 192, 565, 6, -2], line]], draw(t) {
    wins.forEach((n, i) => { const k = at(t, HIT[i], HIT[i] + .5, back), [x, y, w, h] = FREE[i].map((v, j) => lerp(v, HALF[i][j], k)); move(n, x, y); css(n, { width: w.toFixed(1) + 'px', height: h.toFixed(1) + 'px' }) })
    ks.forEach((n, i) => { move(n, 320, 338, 1, 0, i ? at(t, 2.2, 2.4) : 1 - at(t, 2.1, 2.3)); show(n, 'lit', t > HIT[i] - .12 && t < HIT[i] + .35) })
  } })
}

// Search: a kind, then a size, and only what fits stays
{
  const own = [9, 5, 11, 6, 7, 3, 8, 12], KIND = [null, 0, null, 1, 2, null, 3, null], BIG = [null, 0, null, null, null, null, 1, null], [Q1, Q2] = S.query
  const b = board(90, 34, 460, 320, `<p class="c-find"><svg viewBox="0 0 24 24"><path d="M10 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13M15 15l5 5"/></svg><em></em></p>`), field = b.querySelector('em'), cells = own.map(i => { const n = kids(icon(files[i].kind, files[i].color), 'f-abs c-pic'); b.append(n); return n })
  clip('search', { ...AWAY, length: 7, poster: 5.4, things: [b], camera: [[0, [270, 140, 420, 10, -5]], [1.4, [280, 145, 420, 5, -3], line], [2.4, [320, 194, 530, 0, 0]], [3.2, [320, 190, 520, 0, 0], line], [7, [320, 194, 505, -7, 3], line]], draw(t) {
    text(field, Q1.slice(0, Math.round(at(t, .4, 1.5, line) * Q1.length)) + Q2.slice(0, Math.round(at(t, 3, 3.9, line) * Q2.length)))
    const k = at(t, 1.6, 2.2), m = at(t, 4, 4.6)
    cells.forEach((n, i) => { const A = [72 + i % 4 * 105, 126 + (i >> 2) * 118, 1.3], B = KIND[i] == null ? [...A.slice(0, 2), .2] : [72 + KIND[i] * 105, 184, 1.4], C = BIG[i] == null ? [...B.slice(0, 2), .2] : [130 + BIG[i] * 200, 194, 2.7]
      move(n, ...[0, 1, 2].map(j => lerp(lerp(A[j], B[j], k), C[j], m)), 0, KIND[i] == null ? 1 - k : BIG[i] == null ? 1 - m : 1) })
  } })
}

// An archive opens as a folder, and one file goes out of it
{
  const zip = files[14], own = [5, 9, 7, 11], b = board(70, 40, 350, 290, `<p class="c-crumbs"><span>${N.downloads}</span><b>› ${zip.name}</b></p>`), crumb = b.querySelector('b'), big = kids(icon(zip.kind, zip.color), 'f-abs c-pic'), under = kids(zip.name, 'f-abs c-under')
  const cells = own.map(i => kids(icon(files[i].kind, files[i].color), 'f-abs c-pic')), out1 = kids(icon('folder', '#45a5ff'), 'f-abs c-pic'), OPEN = 1.3, TAKE = 3.2, DROP = 4.3, place = i => [168 + i % 2 * 156, 150 + (i >> 1) * 112]; b.append(under)
  clip('archive', { length: 6.4, poster: 3.4, things: [b, out1, big, ...cells], clicks: [OPEN - .25, OPEN, TAKE], seen: [.2, 5.4],
    camera: [[0, [250, 184, 510, 10, -5]], [1.3, [250, 184, 490, 5, -3], line], [2.4, [320, 190, 540, 0, 0]], [6.4, [330, 190, 520, -7, 3], line]],
    mouse: [[.2, [420, 340]], [.9, [255, 205]], [2, [255, 205]], [TAKE - .15, place(1)], [TAKE + .1, place(1)], [DROP - .1, [505, 220]], [DROP + .15, [505, 220]], [5.3, [440, 330]]],
    draw(t, mx, my) {
      const k = at(t, OPEN + .1, OPEN + .55), held = t > TAKE && t < DROP, d = at(t, DROP, DROP + .3)
      move(big, 245, 190, 2.4 + k * 1.6, 0, 1 - k); move(under, 175, 236, 1.2, 0, 1 - at(t, OPEN, OPEN + .2)); move(crumb, (1 - k) * -14, 0, 1, 0, k)
      cells.forEach((n, i) => { const o = at(t, OPEN + .2 + i * .07, OPEN + .75 + i * .07, back), [x, y] = place(i), mine = i === 1 && t > TAKE; move(n, mine ? (held ? mx - 4 : lerp(501, 505, d)) : lerp(245, x, clamp(o)), mine ? (held ? my - 4 : 216) : lerp(190, y, clamp(o)), (mine && !held ? 1.4 * (1 - d) : lerp(.4, 1.4, o)), held && mine ? -6 : 0, mine && !held ? 1 - d : clamp(o)) })
      move(out1, 505, 220, 1.9 + Math.sin(Math.PI * at(t, DROP, DROP + .4, line)) * .25, 0, at(t, OPEN + .5, OPEN + .9))
    } })
}

// Copying: the speed as it goes, a pause, and on
{
  const N1 = 44, high = i => 52 + Math.sin(i * .55) * 16 + Math.sin(i * 1.7) * 10 + Math.min(i, 6) * 5, P = [2.6, 4], STOP = .46
  const b = board(100, 50, 440, 280, `<b>${S.copying}</b><strong></strong><div class="c-graph">${Array.from({ length: N1 }, (_, i) => `<i style="height:${high(i).toFixed(0)}px"></i>`).join('')}</div><p class="c-bar"><u></u></p><span></span><em></em>`), bars = [...b.querySelectorAll('.c-graph i')], pct = b.querySelector('strong'), fill = b.querySelector('u'), say = b.querySelector('span'), button = b.querySelector('em')
  button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; const signs = [...button.children]
  clip('copying', { length: 8, poster: 3.4, things: [b], clicks: P, seen: [1.2, 5.2], camera: [[0, [320, 190, 540, 9, -4]], [2.6, [330, 195, 500, 3, -2], line], [3.6, [340, 200, 470, -5, 2]], [4.4, [335, 198, 475, -4, 2], line], [8, [320, 190, 530, -8, 3], line]],
    mouse: [[1.2, [300, 380]], [2.4, [500, 90]], [4.2, [500, 90]], [5.2, [470, 370]]], draw(t) {
      const p = t < P[1] ? at(t, .3, P[0], line) * STOP : STOP + at(t, P[1], 6.6, line) * (1 - STOP), wait = t > P[0] && t < P[1], done = p >= 1
      bars.forEach((n, i) => css(n, { transform: `scaleY(${clamp(p * N1 - i).toFixed(2)})` })); css(fill, { transform: `scaleX(${p.toFixed(4)})` }); text(pct, Math.round(p * 100) + '%'); text(say, wait ? S.paused : done ? '' : S.speed)
      show(b, 'wait', wait); show(button, 'done', done); signs.forEach((n, i) => css(n, { display: i === (done ? 2 : wait ? 1 : 0) ? 'block' : 'none' }))
    } })
}

// Music: a bare file gets its cover and its names
{
  const [, title, artist] = T.media.items[0], b = board(80, 50, 480, 270, [S.song, S.artist, S.album].map(w => `<label>${w}<p></p></label>`).join('') + `<span class="c-ask1">${S.find}</span>`), fields = [...b.querySelectorAll('p')], bare = put(kids(icon('audio', '#a9b6d3'), 'f-abs c-bare'), 104, 76, 176, 176), cover = put(kids(covers[0], 'f-abs c-cover'), 104, 76, 176, 176), ask = b.querySelector('.c-ask1'), HIT = 1.6
  clip('music', { length: 6.2, poster: 4.6, things: [b, bare, cover], clicks: [HIT], seen: [.2, 3], camera: [[0, [320, 190, 540, 10, -5]], [1.6, [330, 195, 500, 4, -2], line], [2.6, [270, 185, 460, 7, -3]], [6.2, [320, 188, 520, -7, 3], line]],
    mouse: [[.2, [560, 370]], [1.35, [430, 290]], [2, [430, 290]], [3, [560, 360]]], draw(t) {
      const spin = at(t, HIT + .4, HIT + 1.1); css(bare, { transform: `rotateY(${(spin * 180).toFixed(1)}deg)`, opacity: spin < .5 ? '1' : '0' }); css(cover, { transform: `rotateY(${(spin * 180 - 180).toFixed(1)}deg) scale(${(1 + Math.sin(Math.PI * spin) * .12).toFixed(3)})`, opacity: spin < .5 ? '0' : '1' })
      ;[title, artist, title].forEach((w, i) => { const from = HIT + .8 + i * .35, n = Math.round(at(t, from, from + .6, line) * w.length); text(fields[i], n ? w.slice(0, n) : i ? '—' : S.was); show(fields[i], 'new', n > 0) })
      show(ask, 'on', t > HIT - .05 && t < HIT + .15)
    } })
}

/* ---------- Setting up: the disk image's window (Resources/dmg), past macOS's question, through the assistant ---------- */
{
  const OPEN = 1.1, TAKE = 2.4, DROP = 3.6, LEFT = 195, RIGHT = 445, Y = 190
  const ray = d => `${(115 + 700 * Math.cos(d * Math.PI / 180)).toFixed(0)} ${(130 + 700 * Math.sin(d * Math.PI / 180)).toFixed(0)}`
  const rays = Array.from({ length: 20 }, (_, i) => `<path d="M115 130L${ray(i * 18)}L${ray(i * 18 + 9)}z"/>`).join('')
  const books = [['#ee4f8b', 60, 11, 40], ['#ffce46', 73, 13, 33], ['#22a565', 88, 11, 37], ['#7a5cff', 385, 11, 38], ['#fff', 398, 13, 31], ['#ff7a59', 413, 11, 41]].map(([c, x, w, h]) => `<rect x="${x}" y="${272 - h}" width="${w}" height="${h}" rx="2" fill="${c}"/>`).join('')
  const folders = [['#ffce46', 122], ['#ff9f6b', 180], ['#45a5ff', 238], ['#ee4f8b', 296]].map(([c, x]) => `<path d="M${x} 240a4 4 0 014-4h11l5 6h20a4 4 0 014 4v26h-44z" fill="${c}"/>`).join('')
  const dmg = kids(`<svg viewBox="0 0 64 64"><path d="M12 12h40l8 30v8a5 5 0 01-5 5H9a5 5 0 01-5-5v-8z" fill="#fff"/><path d="M4 42h56v8a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#c9d6ee"/><circle cx="52" cy="48.5" r="2" fill="#22a565"/><image href="${app}" x="19" y="13" width="26" height="26"/></svg><span>Shelver.dmg</span>`, 'f-abs c-thing')
  const win = put(kids(`<svg viewBox="0 0 480 300"><clipPath id="c-dmg"><rect width="480" height="300" rx="14"/></clipPath><g clip-path="url(#c-dmg)"><path d="M0 0h480v300H0z" fill="#1054d6"/><g fill="#1b61e4">${rays}</g><circle cx="115" cy="130" r="68" fill="#ffce46"/><circle cx="365" cy="130" r="68" fill="#a9ceff"/><path d="M0 200h480v100H0z" fill="#0a2f8f"/><rect x="22" y="182" width="436" height="34" rx="10" fill="#fff"/><rect x="22" y="272" width="436" height="9" rx="4.5" fill="#fff"/>
    <path d="M192 88Q240 58 286 84" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/><path d="M286 68l5 19-19 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${books}${folders}
    <path d="M0 0h480v26H0z" fill="#eef1f7"/><circle cx="15" cy="13" r="5" fill="#ff5f57"/><circle cx="31" cy="13" r="5" fill="#febc2e"/><circle cx="47" cy="13" r="5" fill="#28c840"/></g>
    <g font-family="system-ui" font-size="13.5" font-weight="600" text-anchor="middle" fill="#0b1b44"><text x="240" y="18">Shelver</text><text x="115" y="204">Shelver</text><text x="365" y="204">Applications</text></g></svg>`, 'f-abs c-dmg'), 80, 60, 480, 300)
  const apps = kids(icon('folder', '#2f7df6'), 'f-abs c-into'), logo = kids(`<img src="${app}" alt="">`, 'f-abs c-logo'), ring = kids('', 'f-abs c-wave')
  clip('install', { length: 5.8, poster: 3.05, things: [win, apps, ring, logo, dmg], clicks: [OPEN - .22, OPEN, TAKE], seen: [.2, 4.9],
    camera: [[0, [320, 200, 440, 8, -4]], [1.1, [320, 200, 410, 4, -2], line], [2, [320, 210, 560, 0, 0]], [3.6, [325, 210, 540, -3, 2], line], [5.8, [345, 210, 500, -6, 3], line]],
    mouse: [[.2, [470, 350]], [.8, [325, 205]], [1.4, [325, 205]], [2.2, [LEFT + 8, Y + 8]], [2.5, [LEFT + 8, Y + 8]], [DROP - .1, [RIGHT + 6, Y + 8]], [DROP + .15, [RIGHT + 6, Y + 8]], [4.9, [400, 340]]],
    draw(t, mx, my) {
      const o = at(t, OPEN + .1, OPEN + .6, back), seen = clamp(o * 1.5), gone = at(t, DROP, DROP + .3), held = t > TAKE && t < DROP, wave = at(t, DROP, DROP + .7, out)
      move(dmg, 320, 205, 1 + Math.sin(Math.PI * at(t, OPEN, OPEN + .3, line)) * .12, 0, 1 - at(t, OPEN + .15, OPEN + .4))
      move(win, 0, (1 - o) * 14, lerp(.4, 1, o), 0, seen)
      move(apps, RIGHT, Y, lerp(.4, 1, o) * (1 + Math.sin(Math.PI * at(t, DROP + .1, DROP + .5, line)) * .16), 0, seen); show(apps, 'over', held && mx > 390)
      move(ring, RIGHT, Y, lerp(.7, 1.6, wave), 0, wave > 0 ? 1 - wave : 0)
      const lift = held ? Math.sin(Math.PI * clamp((mx - LEFT) / (RIGHT - LEFT))) * 26 : 0
      move(logo, held ? mx - 4 : t < TAKE ? LEFT : RIGHT, held ? my - 6 - lift : Y, lerp(.4, held ? 1.12 : 1, o) * (1 - gone * .7), held ? 5 : 0, seen * (1 - at(t, DROP + .12, DROP + .3)))
    } })
}
{
  const TICK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', TRY = 1, HIT = 3.7
  const card = put(kids(`<b>${L.fromWeb}</b><p><img src="${app}" alt=""><span>Shelver</span><em>${L.open}</em></p>`, 'f-abs c-board c-allow'), 80, 110, 480, 180), logo = kids(`<img src="${app}" alt="">`, 'f-abs c-logo'), yes = kids(TICK, 'f-abs c-ok')
  clip('allow', { length: 6.6, poster: 3.4, things: [card, logo, yes], clicks: [TRY - .22, TRY, HIT], seen: [.2, 4.5],
    camera: [[0, [320, 200, 440, 9, -5]], [1.8, [320, 200, 400, 4, -2], line], [2.7, [320, 200, 580, 0, 0]], [3.9, [350, 205, 520, -5, 2], line], [4.8, [320, 200, 440, 0, 0]], [6.6, [320, 200, 410, 4, -2], line]],
    mouse: [[.2, [450, 330]], [.75, [325, 210]], [1.8, [325, 210]], [3.4, [436, 225]], [3.9, [436, 225]], [4.5, [500, 330]]],
    draw(t) {
      const press = Math.sin(Math.PI * at(t, TRY, TRY + .3, line)) * .12, page = at(t, 2.1, 2.6, back) * (1 - at(t, HIT + .25, HIT + .6)), away = at(t, 1.95, 2.3), again = at(t, HIT + .45, HIT + 1, back)
      move(logo, 320, 200, t < 3 ? 1.7 * (1 + press) * (1 - away * .5) : lerp(.6, 1.7, again), 0, t < 3 ? 1 - away : clamp(again * 1.5))
      const y = at(t, HIT + .85, HIT + 1.25, back); move(yes, 374, 252, Math.max(0, y), 0, clamp(y))
      move(card, 0, (1 - page) * 30, lerp(.85, 1, page), 0, clamp(page)); show(card, 'on', t > HIT - .05 && t < HIT + .3)
    } })
}
{
  const PIC = ['', 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', 'M3 7h18v10H3zM7 10.5h.1M10.5 10.5h.1M14 10.5h.1M17.5 10.5h.1M8 14h8', 'M4 8V5h3M10 5h4M17 5h3v3M20 11v2M20 16v3h-3M14 19h-4M7 19H4v-3M4 13v-2', 'M5 12.5l4.5 4.5L19 7.5'], TINT = ['', '#1fa350', '#8a5cf6', '#1493a8', '#1fa350'], HITS = [1.4, 2.5, 3.6, 4.7]
  const b = put(kids(`<u></u><em>${L.next}</em>`, 'f-abs c-board c-setup'), 110, 50, 420, 300), dots = b.querySelector('u'), button = b.querySelector('em'); dots.innerHTML = '<s></s>'.repeat(5)
  const pages = L.pages.map((name, i) => { const n = kids((i ? `<div style="background:${TINT[i]}"><svg viewBox="0 0 24 24"><path d="${PIC[i]}"/></svg></div>` : `<img src="${app}" alt="">`) + `<b>${name}</b>`, 'f-abs c-page'); b.append(n); return n })
  clip('setup', { length: 7.2, poster: 5.8, things: [b], clicks: HITS, seen: [.3, 5.6],
    camera: [[0, [320, 200, 560, 10, -5]], [1.4, [320, 200, 520, 5, -3], line], [4.7, [330, 200, 500, -5, 2], line], [7.2, [320, 200, 530, 4, -2]]],
    mouse: [[.3, [560, 380]], [1.1, [322, 312]], [4.9, [322, 312]], [5.6, [520, 380]]],
    draw(t) {
      const p = HITS.reduce((k, h) => k + at(t, h + .05, h + .45), 0), now = Math.round(p)
      pages.forEach((n, i) => { const d = i - p; move(n, d * 260, 0, 1 - Math.min(.25, Math.abs(d) * .25), 0, clamp(1 - Math.abs(d) * 1.4)) }); [...dots.children].forEach((n, i) => show(n, 'on', i <= now))
      css(button, { opacity: (1 - at(t, 4.8, 5.1)).toFixed(2) }); show(button, 'on', HITS.some(h => t > h - .05 && t < h + .15))
    } })
}

/* ---------- Playing them: only those on the screen, all with one button ---------- */
const btns = document.querySelectorAll('.clips-btn')
let playing = !still.matches, running = false, last = 0
function play(on) { playing = on; for (const b of btns) { b.setAttribute('aria-label', on ? L.pause : L.play); b.innerHTML = window.filmKit.button(on) } wake() }
function wake() { if (!running && playing && all.some(c => c.on)) { running = true; last = performance.now(); requestAnimationFrame(roll) } }
function roll(now) {
  running = playing && all.some(c => c.on); if (!running) return
  const dt = clamp((now - last) / 1000, 0, .05); last = now
  for (const c of all) if (c.on) c.step(dt)
  requestAnimationFrame(roll)
}
for (const b of btns) b.onclick = () => play(!playing)
play(playing)
}
