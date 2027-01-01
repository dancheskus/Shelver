/* The list of languages, on every page */
(() => {
const menu = document.querySelector('.langs'), links = [...menu.querySelectorAll('[data-lang]')]
// Opened as a file, a folder link needs its page's name
if (location.protocol === 'file:') links.forEach(a => a.href = a.getAttribute('href') + 'index.html')
// The choice is kept, and so is the place on the page
links.forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.dataset.lang) } catch {} ; a.hash = location.hash }))
// With the pointer on the open list the page behind it stays where it is, also when the list has nowhere further to go
const list = menu.querySelector('ul')
menu.addEventListener('wheel', e => {
  if (!menu.open || e.ctrlKey) return
  const room = e.deltaY < 0 ? list.scrollTop : list.scrollHeight - list.clientHeight - list.scrollTop
  if (!list.contains(e.target) || room < 1) e.preventDefault()
}, { passive: false })
document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false })
menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false })
menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus() } })
})()
