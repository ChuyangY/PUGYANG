document.documentElement.classList.add('js');
/* Progressive enhancement: all pages and their content also work without JS. */
(() => {
  'use strict';
  // Also support filling in the placeholders in a standalone HTML export.
  for (const item of document.querySelectorAll('.profile-links [data-profile]')) {
    const value = item.dataset.profile.trim();
    if (!value || value.startsWith('[INSERT_')) continue;
    if (item.textContent.trim() === 'Contact Dr. Yang' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      item.href = 'mailto:' + value;
      item.lastChild.textContent = 'Email';
    } else {
      try {
        const url = new URL(value);
        if (url.protocol !== 'https:') continue;
        item.href = url.href;
      } catch { continue; }
    }
    item.hidden = false;
  }
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#site-nav');
  const groups = [...document.querySelectorAll('#site-nav details')];
  const closeGroups = except => groups.forEach(group => {
    if (group !== except) group.open = false;
  });
  function closeNavigation() {
    closeGroups();
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  }
  if (toggle && nav) {
    groups.forEach(group => group.addEventListener('toggle', () => {
      if (group.open) closeGroups(group);
    }));
    document.addEventListener('focusin', event => {
      if (!event.target.closest('.site-header')) closeNavigation();
      else closeGroups(event.target.closest('details'));
    });
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('is-open', expanded);
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) closeNavigation();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const open = groups.find(group => group.open);
      if (open) {
        open.open = false;
        open.querySelector('summary').focus();
      } else if (toggle.getAttribute('aria-expanded') === 'true') {
        closeNavigation();
        toggle.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-header')) closeNavigation();
      else closeGroups(event.target.closest('details'));
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', event => {
      if (event.matches) closeNavigation();
    });
  }
  // Retain incoming links to the former homepage dashboard.
  if (document.body.classList.contains('page-home') && location.hash === '#visits') {
    location.replace(new URL('visits/', document.baseURI));
    return;
  }
  const pageSize = 10;
  const writeURL = (url, push=false) => {
    if (/^https?:$/.test(location.protocol) && url.href !== location.href)
      history[push ? 'pushState' : 'replaceState'](null, '', url);
  };
  const anchor = () => document.getElementById(location.hash.slice(1));
  // Each archive owns only its rows and query parameters. Sections below it stay in the page.
  function archive(container, entries, pageKey, label) {
    if (!entries.length) return;
    const filtered = container.hasAttribute('data-filter-container');
    const controls = [...container.querySelectorAll('[data-filter]')];
    const roles = [...container.querySelectorAll('[data-role-filter]')];
    const facet = container.querySelector('[data-recipient],[data-funding]');
    const funding = facet?.hasAttribute('data-funding');
    const facetKey = funding ? 'funding' : 'member';
    const search = container.querySelector('[data-search]');
    const reset = container.querySelector('[data-reset]');
    const empty = container.querySelector('.empty');
    const count = container.querySelector('[data-count]');
    const caption = container.querySelector('[data-metrics-caption]');
    const status = container.querySelector('.filter-status');
    let type = 'all', group = 'all', current = 1;
    const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const titles = search ? entries.map(row => {
      if (row.classList.contains('entry')) {
        const fields = [...row.querySelectorAll('.dateline strong, .dateline span, h2, .story-copy p:not(.milestones)')];
        const source = row.querySelector('h2 a')?.getAttribute('href') || '';
        const text = fields.map(field => field.textContent.replace('(opens a new tab)', '')).join(' ');
        return normalize(text + ' ' + source + ' ' + text.replace(/[-‐‑–]/g, ''));
      }
      const record = row.cloneNode(true);
      record.querySelector('.work-image')?.remove();
      const code = row.querySelector('.study-tag span')?.textContent || '';
      return normalize(record.textContent.replace('(opens a new tab)', '') + ' ' + code.replace(/[^a-z0-9]/gi,'') + ' ' + code.replace(/[^0-9]/g,'') + ' ' + (code.includes('ACRP') ? 'ACRP' + code.replace(/[^0-9]/g,'') : ''));
    }) : [];
    const pagers = [];
    if (entries.length > pageSize) {
      for (const place of ['top','bottom']) {
        const bar = document.createElement('nav');
        bar.className = 'list-pager pager-' + place;
        bar.setAttribute('aria-label',label+' pages, '+place);
        if (place === 'top') entries[0].before(bar);
        else entries.at(-1).after(bar);
        pagers.push(bar);
      }
    }
    function pager(bar, total) {
      const pages = Math.ceil(total / pageSize);
      bar.hidden = pages <= 1;
      bar.replaceChildren();
      if (bar.hidden) return;
      const a = 1 + pageSize * (current-1);
      const range = document.createElement('span');
      range.className = 'pager-range';
      range.textContent = a + '–' + Math.min(current*pageSize,total) + ' of ' + total;
      const steps = document.createElement('div');
      steps.className = 'pager-steps';
      function button(n, caption, aria) {
        const b = document.createElement('button');
        b.type = 'button';
        b.disabled = n < 1 || n > pages;
        b.setAttribute('aria-label',aria);
        b.textContent = caption;
        if (n === current) b.setAttribute('aria-current','page');
        b.addEventListener('click', () => {
          if (n !== current) {
            current = n;
            apply('page');
          }
          const top = pagers[0];
          top.querySelector('[aria-current]')?.focus({preventScroll:true});
          // Bring the search controls back within reach without revisiting the hero.
          container.scrollIntoView({block:'start',behavior:'instant'});
        });
        steps.append(b);
      }
      button(current-1, '‹', 'Previous page');
      const start = pages<=7 ? 1 : Math.min(pages-3,Math.max(2,current-1));
      let last = 0;
      for (let i=1;i<=pages;i++) {
        if (pages>7 && i!==1 && i!==pages && (i<start || i>start+2)) continue;
        if (last && i>last+1) {
          const dots = document.createElement('span');
          dots.textContent = '…'; steps.append(dots);
        }
        button(i, String(i), 'Page '+i+' of '+pages);
        last = i;
      }
      button(current+1, '›', 'Next page');
      bar.append(range,steps);
    }
    function readSelection(url) {
      const params = url.searchParams;
      const page = Number(params.get(pageKey));
      current = Number.isSafeInteger(page) && page>0 ? page : 1;
      if (!filtered) return;
      type = controls.find(el => el.dataset.filter === params.get('type'))?.dataset.filter || 'all';
      group = roles.find(el => el.dataset.roleFilter === params.get('role'))?.dataset.roleFilter || 'all';
      if (facet) {
        facet.value = params.get(facetKey) || '';
        if (facet.selectedIndex<0) facet.value = '';
      }
      if (search) search.value = params.get('q') || '';
    }
    function apply(action='filter') {
      if (action==='filter') current = 1;
      controls.forEach(b => b.setAttribute('aria-pressed',String(type===b.dataset.filter)));
      roles.forEach(b => b.setAttribute('aria-pressed',String(group===b.dataset.roleFilter)));
      if (roles.length) {
        for (const opt of facet.options) {
          opt.hidden = !!opt.value && group!=='all' && opt.dataset.role!==group;
          opt.disabled = opt.hidden;
        }
        if (facet.selectedOptions[0]?.hidden) facet.value = '';
      }
      const key = facet?.value || '';
      const text = search?.value.trim() || '';
      const words = normalize(text).split(' ');
      const matches = entries.filter((entry,i) =>
        (type==='all' || entry.dataset.theme===type) &&
        (group==='all' || entry.dataset.roles.split(' ').includes(group)) &&
        (!key || (funding ? entry.dataset.fundingSource===key : entry.dataset.members.split(' ').includes(key))) &&
        (!text || words.every(word => titles[i].includes(word))));
      const total = matches.length;
      current = Math.max(1,Math.min(current,Math.ceil(total/pageSize)));
      const shown = new Set(matches.slice((current-1)*pageSize,current*pageSize));
      entries.forEach(el => {el.hidden=!shown.has(el);});
      if (reset) reset.hidden = !(key || text || type!=='all' || group!=='all');
      if (empty) empty.hidden = total>0;
      if (caption) caption.hidden = !matches.some(e=>e.dataset.theme==='journal');
      const noun = count?.dataset.count || (count?'honor':'item');
      const summary = total+' '+noun+(total===1?'':'s');
      if (count) count.textContent=summary;
      if (status) status.textContent = summary + (total>pageSize ? '. Page '+current+' of '+Math.ceil(total/pageSize)+'.' : '.');
      for (const bar of pagers) pager(bar,total);
      document.dispatchEvent(new Event('lab-sections'));
      if (action==='read') return;
      const url = new URL(location.href);
      const pairs = [[pageKey,current>1?current:'']];
      if (filtered) pairs.push(['type',type==='all'?'':type],[facetKey,key],['q',text],['role',group==='all'?'':group]);
      for (const [k,v] of pairs) {
        if (v) url.searchParams.set(k,v);
        else url.searchParams.delete(k);
      }
      if (action==='page' || action==='filter' && url.hash && url.hash!=='#'+container.id)
        url.hash = container.id;
      writeURL(url,action==='page');
    }
    function clearAll() {
      if (search) search.value = '';
      if (facet) facet.value = '';
      type = group = 'all';
    }
    controls.forEach(b => b.addEventListener('click',()=>{type=b.dataset.filter;apply();}));
    roles.forEach(b => b.addEventListener('click',()=>{group=b.dataset.roleFilter;apply();}));
    facet?.addEventListener('change',()=>apply());
    search?.addEventListener('input',()=>apply());
    reset?.addEventListener('click',()=>{
      clearAll();
      apply();
      (facet || !search ? controls[0] : search).focus();
    });
    function reveal() {
      const target = anchor();
      if (!target) return;
      const row = entries.find(el=>el.contains(target));
      if (!row || !row.hidden) return;
      // Deep links must reveal the paper, award or talk even if an earlier filter hid it.
      clearAll();
      current = Math.floor(entries.indexOf(row)/pageSize)+1;
      apply('link');
      requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
    if (filtered) document.querySelector('.exhibit')?.addEventListener('click',event=>{
      const link = event.target.closest('a[href^="?"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const dest = new URL(link.href);
      if (dest.hash!=='#'+container.id || !/^https?:$/.test(dest.protocol)) return;
      event.preventDefault();
      readSelection(dest); apply('read'); writeURL(dest,true);
      container.tabIndex = -1;
      container.focus({preventScroll:true});
      container.scrollIntoView({block:'start',behavior:document.documentElement.classList.contains('still')?'instant':'smooth'});
    });
    function restore() {
      readSelection(new URL(location.href));
      apply('read');
      reveal();
    }
    restore();
    window.addEventListener('hashchange',reveal);
    window.addEventListener('popstate',restore);
    window.addEventListener('pageshow',e=>{if(e.persisted) restore();});
  }
  document.querySelectorAll('[data-filter-container]').forEach(container=>{
    archive(container,[...container.querySelectorAll('[data-theme]')],'page',
      ({papers:'News',honors:'Honors',portfolio:'Projects',projects:'Research',publications:'Publications'})[container.id]);
  });
  for (const [selector,rows,name] of [['#mentored','.honor','Team awards'],['#conferences','.meeting','Conferences'],
      ['#past-events','.meeting','Past events'],['.roster','.person','People']]) {
    for (const container of document.querySelectorAll(selector)) {
      const list = [...container.querySelectorAll(rows)];
      if (list.length>pageSize) archive(container,list,container.id+'Page',name);
    }
  }
})();

(() => {
  const plot = document.querySelector('#spotlight .plot');
  if (!plot) return;
  const controls = plot.querySelectorAll('[data-coverage]');
  const scale = Number(plot.dataset.scale);
  controls.forEach(control => control.addEventListener('click', () => {
    if (control.getAttribute('aria-pressed') === 'true') return;
    controls.forEach(button => button.setAttribute('aria-pressed', String(control === button)));
    plot.querySelector('[data-target]').textContent = control.dataset.coverage + '% target coverage.';
    for (const kind of ['nominal', 'degraded']) {
      const value = control.dataset[kind];
      plot.querySelector('#' + kind).setAttribute('r', Number(value) * scale);
      plot.querySelector('[data-' + kind + '-value]').textContent = value + ' km';
    }
  }));
  plot.querySelectorAll('[data-static-coverage]').forEach(el => el.hidden = true);
  plot.querySelector('.coverage-options').hidden = false;
})();

/* Keep the image itself accessible as a normal link with scripts off. */
(() => {
  const viewer = document.querySelector('.image-viewer');
  if (!viewer || !viewer.showModal) return;
  const figure = viewer.querySelector('.viewer-figure');
  const title = viewer.querySelector('.viewer-title');
  const name = viewer.querySelector('#viewer-name');
  document.querySelectorAll('.work-image .enlarge').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
      event.preventDefault();
      const image = link.querySelector('img').cloneNode();
      image.loading = 'eager';
      const caption = link.closest('figure').querySelector('figcaption')?.cloneNode(true);
      const category = caption?.querySelector('.image-category');
      name.textContent = category?.textContent || 'Illustration';
      category?.remove();
      figure.replaceChildren(image);
      if (caption) figure.append(caption);
      title.textContent = link.dataset.title;
      viewer.showModal();
      viewer.scrollTop = 0;
    });
  });
  viewer.querySelector('.close-view').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => figure.replaceChildren());
})();

/* The links beneath each focus view are built from the same records as Research. */
(() => {
  'use strict';
  const logo = document.querySelector('.flight-brand');
  const motion = document.querySelector('.motion');
  const scene = document.querySelector('.airspace');
  const preferred = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const storageKey = 'the-pug-still';
  const movingLogo = logo?.getAttribute('src');
  let paused = preferred.matches;
  let active = -1;
  try { paused ||= localStorage.getItem(storageKey) === '1'; } catch {}
  function refreshMotion() {
    root.classList.toggle('still', paused);
    if (paused && scene) restoreCamera();
    if (logo) {
      const src = paused ? logo.dataset.still : movingLogo;
      if (logo.getAttribute('src') !== src) logo.src = src;
    }
    if (!motion) return;
    motion.hidden = false;
    motion.title = paused ? 'Play motion' : 'Pause motion';
    motion.setAttribute('aria-label', motion.title);
  }
  function restoreCamera() {
    scene.style.removeProperty('--mx');
    scene.style.removeProperty('--my');
  }
  motion?.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem(storageKey, paused ? '1' : '0'); } catch {}
    refreshMotion();
  });
  preferred.addEventListener('change', () => {
    paused = preferred.matches;
    try { paused ||= localStorage.getItem(storageKey) === '1'; } catch {}
    refreshMotion();
  });
  refreshMotion();
  if (!scene) return;
  const map = scene.querySelector('.sky');
  const pins = [...scene.querySelectorAll('[data-zoom]')];
  const panels = pins.map(pin => document.getElementById('view-' + pin.dataset.zoom));
  const models = [...scene.querySelectorAll('.model')];
  const opening = scene.querySelector('.opening');
  const pinGroup = scene.querySelector('.pins');
  const focus = element => element.focus({preventScroll:true});
  const narrow = matchMedia('(max-width: 767px)');
  function select(index, step = null) {
    const prev = active;
    active = index;
    const zoomed = index !== -1;
    const key = zoomed ? pins[index].dataset.zoom : '';
    restoreCamera();
    scene.dataset.active = key;
    scene.classList.toggle('zoom', zoomed);
    models.forEach(model => {
      model.classList.toggle('selected', model.dataset.subject === key);
      model.classList.remove('highlight');
    });
    scene.removeAttribute('data-hover');
    pinGroup.inert = zoomed;
    if (!zoomed) pinGroup.removeAttribute('aria-hidden');
    scene.querySelector('.flight-help span')?.setAttribute('aria-hidden', String(zoomed));
    pins.forEach((pin, i) => {
      pin.setAttribute('aria-expanded',String(i === index));
      pin.classList.remove('highlight');
    });
    opening.hidden = zoomed;
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    if (zoomed) {
      const next = panels[index];
      const target = step ? next.querySelector('[data-step="' + step + '"]') : next.querySelector('h2');
      focus(target);
      pinGroup.setAttribute('aria-hidden','true');
      if (step) live.textContent = next.querySelector('h2').textContent;
      if (narrow.matches && !step && scene.getBoundingClientRect().top < -36)
        scene.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'});
    } else if (prev !== -1) {
      live.textContent = '';
      focus(pins[prev]);
      if (map.getBoundingClientRect().top < -36)
        scene.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'});
    }
  }
  const live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('role','status');
  scene.append(live);
  pins.forEach((pin, index) => {
    pin.setAttribute('aria-controls',panels[index].id);
    pin.setAttribute('aria-expanded','false');
    pin.setAttribute('role','button');
    pin.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
    });
    pin.addEventListener('keydown',event => {
      if (event.key === ' ') {event.preventDefault();pin.click();}
    });
  });
  for (const button of scene.querySelectorAll('.overview')) {
    button.addEventListener('click', () => select(-1));
  }
  for (const button of scene.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      select((active + Number(button.dataset.step) + pins.length) % pins.length, button.dataset.step);
    });
  }
  document.addEventListener('keydown', event => {
    if (active < 0 || !scene.contains(document.activeElement)) return;
    if (event.key === 'Escape') select(-1);
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      select((active + delta + pins.length) % pins.length);
    }
  });
  for (const object of scene.querySelectorAll('[data-subject]')) {
    const index = pins.findIndex(pin => pin.dataset.zoom === object.dataset.subject);
    if (index < 0) continue;
    object.addEventListener('click', () => { if (active < 0) select(index); });
    const pin = pins[index];
    function lift(on) {
      if (active !== -1) return;
      object.classList.toggle('highlight',on);
      pin.classList.toggle('highlight',on);
    }
    pin.addEventListener('focus',() => lift(pin.matches(':focus-visible')));
    pin.addEventListener('blur',() => lift(false));
    for (const el of [object, pin]) {
      el.addEventListener('pointerenter', () => {
        lift(true);
        if (active < 0) scene.dataset.hover = object.dataset.subject;
      });
      el.addEventListener('pointerleave', () => {
        lift(false);
        scene.removeAttribute('data-hover');
      });
    }
  }
  // A horizontal swipe on the enlarged artwork steps through topics.
  let touch = null;
  map.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || active < 0 || event.target.closest('button')) return;
    touch = {id:event.pointerId, x:event.clientX, y:event.clientY};
  });
  map.addEventListener('pointercancel', () => { touch = null; });
  map.addEventListener('pointerup', event => {
    if (!touch || active < 0 || touch.id !== event.pointerId) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 54 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
      select((active + (dx > 0 ? -1 : 1) + pins.length) % pins.length);
    }
  });
  // Pointer displacement is scaled independently at each distance from the camera.
  let frame = null;
  scene.addEventListener('pointermove',event => {
    if (paused || event.pointerType !== 'mouse' || frame || narrow.matches) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      if (paused) return;
      const rect = map.getBoundingClientRect();
      scene.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width - .5).toFixed(3));
      scene.style.setProperty('--my', ((event.clientY - rect.top) / rect.height - .5).toFixed(3));
    });
  },{passive:true});
  scene.addEventListener('pointerleave',() => {
    cancelAnimationFrame(frame);
    frame = null;
    restoreCamera();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      scene.classList.toggle('out-of-view',!entry.isIntersecting);
    });
    observer.observe(scene);
  }
})();

// A compact outline of the current page. The anchors remain ordinary fragment links.
(() => {
  'use strict';
  const dock = document.querySelector('.section-dock');
  if (!dock) return;
  const toggles = [...dock.querySelectorAll('button')];
  const label = dock.querySelector('.dock-current');
  const items = [...dock.querySelectorAll('a')].map(link=>({
    link, target:document.getElementById(link.hash.slice(1)), title:link.textContent.trim()
  })).filter(i=>i.target);
  if (items.length<2) return;
  const mobile = matchMedia('(max-width: 840px), (max-height: 600px)');
  let expanded=false, queued=false, selected=null, preferred='';
  const position=document.createElement('span');
  position.className='dock-position';
  position.setAttribute('aria-hidden','true');
  toggles[0].append(position);
  dock.hidden=false;
  function expand(open) {
    expanded = open;
    dock.classList.toggle('expanded',open);
    for(const b of toggles) {
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label',(open?'Hide':'Show')+' page sections'+(selected?', current section '+selected.title:''));
    }
  }
  function sync() {
    queued=false;
    const header = document.querySelector('.site-header');
    const top = header ? header.getBoundingClientRect().height : 0;
    const line = top+Math.min(125,innerHeight*.16);
    const visible=[];
    for(const item of items) {
      const rect = item.target.getBoundingClientRect();
      const on = !!(rect.width && rect.height);
      item.link.hidden = !on;
      if (on) visible.push({item,top:rect.top,bottom:rect.bottom});
    }
    if (!visible.length) return;
    const atEnd = scrollY>5 && scrollY+innerHeight>=document.documentElement.scrollHeight-3;
    let active=visible[0];
    // Keep the requested subsection active when two targets share a row.
    for(const v of visible) {
      if (v.top<=line && v.top>active.top+2) active=v;
    }
    if (atEnd) active=visible.at(-1);
    const wanted=visible.find(v=>v.item.link.hash===preferred);
    if (wanted && (Math.abs(active.top-wanted.top)<4 ||
         (atEnd && wanted.top>=0 && wanted.top<innerHeight))) active=wanted;
    if (scrollY<8 && !wanted) active=visible[0];
    const where = (visible.indexOf(active)+1)+' / '+visible.length;
    if (position.textContent!==where) position.textContent=where;
    if (selected!==active.item) {
      selected=active.item;
      for(const item of items) {
        if (item===selected) item.link.setAttribute('aria-current','location');
        else item.link.removeAttribute('aria-current');
      }
      label.textContent=selected.title;
      expand(expanded);
    }
  }
  function queue() {
    if (!queued) {queued=true;requestAnimationFrame(sync);}
  }
  for(const b of toggles) b.addEventListener('click',()=>{
    if (b===label) toggles[0].focus({preventScroll:true});
    expand(!expanded);
  });
  for (const {link,target} of items) {
    link.addEventListener('click', event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preferred=link.hash;
      expand(false);
      if (target.tagName==='DETAILS') target.open=true;
      if (/^https?:$/.test(location.protocol) && location.hash!==link.hash)
        history.pushState(null,'',link.hash);
      if (!target.hasAttribute('tabindex')) target.tabIndex=-1;
      target.focus({preventScroll:true});
      const motion=matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still');
      target.scrollIntoView({block:'start',behavior:motion?'instant':'smooth'});
      queue();
    });
  }
  dock.addEventListener('keydown',event=>{
    if(event.key==='Escape') {expand(false);toggles[0].focus({preventScroll:true});}
  });
  document.addEventListener('pointerdown',event=>{
    if (!dock.contains(event.target)) {
      const focus=event.target.closest('#calendar,.home-feed,.preview,.editor,.join-grid section');
      if (focus) preferred=focus.id?'#'+focus.id:'#lab-news';
      if (expanded) expand(false);
      queue();
    }
  });
  document.addEventListener('focusin',event=>{
    if(!dock.contains(event.target)) {
      if (expanded) expand(false);
      if (event.target.closest('#calendar')) preferred='#calendar';
      if (event.target.closest('.home-feed')) preferred='#lab-news';
      if (event.target.closest('.preview')) preferred='#preview';
      if (event.target.closest('.editor')) preferred='#details';
      queue();
    }
  });
  mobile.addEventListener('change',()=>{expand(false);queue();});
  window.addEventListener('hashchange',()=>{preferred=location.hash;queue();});
  document.addEventListener('lab-sections',queue);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('load',queue);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  preferred=location.hash;
  sync();
})();

/* Academic dates are civil dates in Daytona Beach. Do date arithmetic in UTC
   after identifying today's local date to avoid daylight-saving shifts. */
(() => {
  'use strict';
  const root = document.getElementById('campus-calendar');
  if (!root) return;
  const items = JSON.parse(root.dataset.events).slice().sort((a,b) => a[0].localeCompare(b[0]));
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit'
  }).formatToParts(new Date());
  const part = key => parts.find(p => p.type === key).value;
  const today = [part('year'), part('month'), part('day')].join('-');
  const iso = d => d.toISOString().slice(0,10);
  const day = key => new Date(key + 'T00:00:00Z');
  const date = (y,m,d) => new Date(Date.UTC(y,m,d));
  const formatter = opts => new Intl.DateTimeFormat('en-US', {timeZone:'UTC', ...opts});
  const monthName = formatter({month:'long',year:'numeric'});
  const fullDate = formatter({dateStyle:'full'});
  const shortDate = formatter({month:'short',day:'numeric'});
  const agendaDate = formatter({weekday:'short',month:'short',day:'numeric'});
  const onDate = key => items.filter(([a,b]) => a <= key && b >= key);
  function span(a,b) {
    const start = shortDate.format(day(a));
    if (a === b) return start;
    return start + '–' + (a.slice(0,7) === b.slice(0,7) ? Number(b.slice(-2)) : shortDate.format(day(b)));
  }
  function make(tag,cls,text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function button(cls,label,fn) {
    const el = make('button',cls);
    el.type = 'button';
    el.setAttribute('aria-label',label);
    el.addEventListener('click',fn);
    return el;
  }
  let cursor = today, selected = '', expanded = false;
  const bar = make('div','cal-bar');
  const title = make('h3','cal-heading');
  title.id = 'campus-month';
  title.setAttribute('aria-live','polite');
  bar.append(title, button('cal-prev','Previous month',()=>shift(-1)),
    button('cal-next','Next month',()=>shift(1)));
  const dates = make('div','cal-dates');
  dates.setAttribute('role','group');
  dates.setAttribute('aria-labelledby',title.id);
  const hint = make('span','sr-only','Use arrow keys to move by day or week. Use Page Up or Page Down to change months. Select a day to see its events.');
  hint.id = 'campus-keys';
  dates.setAttribute('aria-describedby',hint.id);
  const week = make('div','cal-week');
  week.setAttribute('aria-hidden','true');
  for (const letter of 'SMTWTFS') week.append(make('span','',letter));
  const key = make('div','cal-key');
  const reset = button('cal-today','Today in Daytona Beach',()=>showMonth(today));
  reset.textContent = 'Today';
  reset.title = 'Return to ' + monthName.format(day(today));
  key.append(make('span','cal-school','Academic'),make('span','cal-lab','Lab'),reset);
  const agenda = make('div','cal-agenda');
  const notice = make('span','sr-only');
  notice.setAttribute('role','status');
  root.replaceChildren(bar,week,hint,dates,key,agenda,notice);

  function drawAgenda() {
    const month = cursor.slice(0,7);
    const range = selected ? onDate(selected) :
      items.filter(([a,b]) => a.slice(0,7) <= month && b.slice(0,7) >= month);
    const heading = make('div','cal-subhead');
    heading.append(make('strong','',selected ? agendaDate.format(day(selected)) : 'This month'));
    if (selected) {
      const back = button('cal-action','Show all dates this month',()=>showMonth(cursor,true));
      back.textContent = 'View month';
      heading.append(back);
    }
    agenda.replaceChildren(heading);
    const count = range.length;
    const when = selected ? fullDate.format(day(selected)) : monthName.format(day(cursor));
    notice.textContent = when + ', ' + count + (count === 1 ? ' event' : ' events');
    if (!count) {
      agenda.append(make('p','cal-empty',selected ? 'No events listed for this day.' : 'No events listed for this month.'));
      return;
    }
    const list = make('ul','cal-list');
    const visible = () => expanded || selected ? range : range.slice(0,3);
    function rows() {
      list.replaceChildren();
      for (const [a,b,label,detail,link] of visible()) {
        const item = make('li', link ? 'cal-lab' : 'cal-school');
        const stamp = make('span','cal-stamp',span(a,b));
        const desc = make('div');
        desc.append(make('span','sr-only',link ? 'Lab event. ' : 'Academic date. '));
        // Conference links can only point into the local News archive.
        if (/^(?:\.\/)?news\/#[\w.-]+$/.test(link || '')) {
          const anchor = make('a','',label);
          anchor.href = link;
          desc.append(anchor);
        } else desc.append(make('strong','',label));
        if (detail) desc.append(make('span','cal-context',detail));
        item.append(stamp,desc);
        list.append(item);
      }
    }
    rows();
    agenda.append(list);
    if (!selected && count > 3) {
      const more = make('button','cal-action cal-more');
      more.type = 'button';
      function caption() {
        more.textContent = expanded ? 'Show fewer dates' : 'Show all ' + count + ' events';
        more.setAttribute('aria-expanded',String(expanded));
      }
      more.addEventListener('click',()=>{
        expanded = !expanded;
        caption();
        rows();
      });
      caption();
      agenda.append(more);
    }
  }
  function mark() {
    for (const cell of dates.querySelectorAll('button')) {
      cell.tabIndex = cell.dataset.date === cursor ? 0 : -1;
      cell.setAttribute('aria-pressed',String(cell.dataset.date === selected));
    }
  }
  function drawDays() {
    const d = day(cursor), y = d.getUTCFullYear(), m = d.getUTCMonth();
    title.textContent = monthName.format(d);
    dates.replaceChildren();
    for (let n=0;n<date(y,m,1).getUTCDay();n++) dates.append(make('span'));
    for (let n=1;n<=date(y,m+1,0).getUTCDate();n++) {
      const time = date(y,m,n), id = iso(time);
      const events = onDate(id);
      const summary = events.map(row=>row[2]).join(', ');
      const label = fullDate.format(time) + (summary ? '. ' + summary : '');
      const cell = button('cal-day',label,()=>{
        cursor = id;
        selected = selected === id ? '' : id;
        expanded = false;
        mark();
        drawAgenda();
      });
      cell.dataset.date = id;
      cell.textContent = String(n);
      cell.title = label;
      if (id === today) cell.setAttribute('aria-current','date');
      if (events.length) {
        const dots = make('span','cal-dots');
        dots.setAttribute('aria-hidden','true');
        if (events.some(e=>!e[4])) dots.append(make('i','cal-school'));
        if (events.some(e=>e[4])) dots.append(make('i','cal-lab'));
        cell.append(dots);
      }
      dates.append(cell);
    }
    mark();
  }
  const focusDay = () => dates.querySelector('button[tabindex="0"]').focus();
  function showMonth(id,focus=false) {
    cursor = id;
    selected = '';
    expanded = false;
    drawDays();
    drawAgenda();
    if (focus) focusDay();
  }
  function shift(amount,focus=false) {
    const d = day(cursor), y = d.getUTCFullYear(), m = d.getUTCMonth() + amount;
    const n = Math.min(d.getUTCDate(),date(y,m+1,0).getUTCDate());
    showMonth(iso(date(y,m,n)),focus);
  }
  dates.addEventListener('keydown',event=>{
    const d = day(cursor), w = d.getUTCDay();
    const moves = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-w,End:6-w};
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      shift(event.key === 'PageUp' ? -1 : 1,true);
    } else if (Object.hasOwn(moves,event.key)) {
      event.preventDefault();
      d.setUTCDate(d.getUTCDate()+moves[event.key]);
      const next = iso(d);
      if (cursor.slice(0,7) !== next.slice(0,7)) return showMonth(next,true);
      cursor = next;
      mark();
      focusDay();
    }
  });
  showMonth(today);
})();
