// The list of sites lives in index.html, so search engines and people without 3D get it too. This reads it.
export const SITES = [...document.querySelectorAll('#sites li')].map(li => {
  const a = li.querySelector(':scope > a'), d = li.dataset;
  return { name: (a || li.querySelector(':scope > b')).textContent.trim(), url: a ? a.href : null, blurb: d.blurb || '', places: (d.in || '').split(/\s+/), colour: d.colour || '#5a3d26', poster: d.poster || null, img: null };
});
export const sitesIn = place => SITES.filter(s => s.places.includes(place));
export const go = s => { if (!s || !s.url) return; const a = document.createElement('a'); a.href = s.url; document.body.append(a); a.click(); a.remove(); };
// The room's own bitmap type only has plain ASCII
export const ascii = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').normalize('NFD').replace(/[^\x20-\x7e]/g, '');
export const loadPosters = () => Promise.all(SITES.map(s => s.poster && new Promise(res => { const i = new Image(); i.onload = () => { s.img = i; res(); }; i.onerror = res; i.src = s.poster; })));
