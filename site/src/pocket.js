import { SITES } from './sites.js';

// Portrait touch targets share the simulated desktop's windows, page and selection.
export function makePocket(os, layoutOS) {
  const get = id => document.getElementById(id);
  const sites = os.apps.sites, entries = get('entries');
  const programs = os.programs.map(({ id, name, tile }) => {
    const button = document.createElement('button');
    button.append(tile, name);
    button.onclick = () => { os.open(id); button.blur(); };
    get('programs').append(button);
    return button;
  });
  get('prev').onclick = () => sites.page(-1);
  get('next').onclick = () => sites.page(1);
  let active, selected = -1, page = -1;
  return function sync() {
    const id = os.wins.at(-1)?.id ?? '';
    if (active !== id) {
      active = id;
      get('osWrap').classList.toggle('browsing', id === 'sites');
      layoutOS();
      programs.forEach((button, i) => button.setAttribute('aria-pressed', String(os.programs[i].id === id)));
    }
    if (id !== 'sites' || selected === sites.sel) return;
    selected = sites.sel;
    const start = selected - selected % sites.perPage;
    if (page !== start) {
      page = start;
      entries.replaceChildren();
      for (const site of SITES.slice(start, start + sites.perPage)) {
        const row = document.createElement(site.url ? 'a' : 'div');
        if (site.url) row.href = site.url;
        const thumb = document.createElement('span');
        thumb.style.backgroundColor = site.colour;
        if (site.poster) thumb.style.backgroundImage = 'url(' + site.poster + ')';
        const copy = document.createElement('span'), name = document.createElement('strong');
        name.textContent = site.name;
        copy.append(name, site.blurb);
        const status = document.createElement('small');
        status.textContent = site.url ? 'OPEN' : 'SOON';
        row.append(thumb, copy, status);
        entries.append(row);
      }
      get('pageNo').textContent = (1 + start / sites.perPage) + ' / ' + Math.ceil(SITES.length / sites.perPage);
      entries.scrollTop = 0;
    }
    const row = entries.children[selected - start];
    entries.querySelector('.selected')?.classList.remove('selected');
    row.classList.add('selected');
    if (row.offsetHeight) row.scrollIntoView({ block: 'nearest' });
  };
}
