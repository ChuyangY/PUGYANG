document.documentElement.classList.add('js');
/* Progressive enhancement: all pages and their content also work without JS. */
(() => {
  'use strict';
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#site-nav');
  function closeNavigation() {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  }
  if (toggle && nav) {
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
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeNavigation();
        toggle.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-header')) closeNavigation();
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', event => {
      if (event.matches) closeNavigation();
    });
  }
  document.querySelectorAll('[data-filter-container]').forEach(container => {
    const controls = [...container.querySelectorAll('[data-filter]')];
    if (!controls.length) return;
    const entries = [...container.querySelectorAll('[data-theme]')];
    const facet = container.querySelector('[data-recipient],[data-funding]');
    const funding = facet?.hasAttribute('data-funding');
    const paramName = funding ? 'funding' : 'member';
    const search = container.querySelector('[data-search]');
    const reset = container.querySelector('[data-reset]');
    const empty = container.querySelector('.empty');
    const count = container.querySelector('[data-count]');
    const status = container.querySelector('.filter-status');
    const caption = container.querySelector('[data-metrics-caption]');
    let type = 'all';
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
    function readSelection(url) {
      type = controls.find(el => el.dataset.filter === url.searchParams.get('type'))?.dataset.filter || 'all';
      if (facet) {
        facet.value = url.searchParams.get(paramName) || '';
        if (facet.selectedIndex < 0) facet.value = '';
      }
      if (search) search.value = url.searchParams.get('q') || '';
    }
    readSelection(new URL(location.href));

    function apply(updateUrl = true) {
      const key = facet?.value || '';
      const text = search?.value.trim() || '';
      const words = normalize(text).split(' ');
      let visible = 0;
      controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === type)));
      entries.forEach((entry, i) => {
        const match = (type === 'all' || entry.dataset.theme === type)
          && (!key || (funding ? entry.dataset.fundingSource === key : entry.dataset.members.split(' ').includes(key)))
          && (!text || words.every(word => titles[i].includes(word)));
        entry.hidden = !match;
        if (match) visible += 1;
      });
      if (reset) reset.hidden = !(key || text || type !== 'all');
      if (empty) empty.hidden = visible > 0;
      if (caption) caption.hidden = !entries.some(e => e.dataset.theme === 'journal' && !e.hidden);
      const noun = count?.dataset.count || (count ? 'honor' : 'item');
      const summary = visible + ' ' + noun + (visible === 1 ? '' : 's');
      if (count) count.textContent = summary;
      if (status) status.textContent = summary + ' shown.';
      if (updateUrl) {
        const updated = new URL(location.href);
        if (updated.hash && document.getElementById(updated.hash.slice(1))?.hidden) {
          updated.hash = container.id;
        }
        for (const [param, value] of [['type', type === 'all' ? '' : type], [paramName, key], ['q', text]]) {
          if (value) updated.searchParams.set(param, value);
          else updated.searchParams.delete(param);
        }
        if (/^https?:$/.test(location.protocol)) history.replaceState(null, '', updated);
      }
    }
    controls.forEach(control => control.addEventListener('click', () => {
      type = control.dataset.filter;
      apply();
    }));
    facet?.addEventListener('change', () => apply());
    search?.addEventListener('input', () => apply());
    reset?.addEventListener('click', () => {
      if (search) search.value = '';
      if (facet) facet.value = '';
      type = 'all';
      apply();
      (facet || !search ? controls[0] : search).focus();
    });
    // A link from the gallery can point into a previously filtered list.
    function revealEntry() {
      if (!location.hash) return;
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.hidden || !entries.includes(target)) return;
      if (search) search.value = '';
      if (facet) facet.value = '';
      type = 'all';
      apply();
      target.scrollIntoView({block:'start'});
    }
    const gallery = document.querySelector('.exhibit');
    gallery?.addEventListener('click', event => {
      const link = event.target.closest('a[href^="?"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const dest = new URL(link.href);
      if (dest.hash !== '#' + container.id || !/^https?:$/.test(dest.protocol)) return;
      event.preventDefault();
      readSelection(dest);
      apply(false);
      history.pushState(null, '', dest);
      container.tabIndex = -1;
      container.focus({preventScroll:true});
      container.scrollIntoView({block:'start',behavior:document.documentElement.classList.contains('still') ? 'instant':'smooth'});
    });
    function restore() {
      readSelection(new URL(location.href));
      apply(false);
      revealEntry();
    }
    restore();
    window.addEventListener('hashchange', revealEntry);
    window.addEventListener('popstate', restore);
    window.addEventListener('pageshow', restore);
  });
})();

(() => {
  'use strict';
  const plot = document.querySelector('.plot');
  if (plot) {
    const controls = plot.querySelectorAll('[data-coverage]');
    controls.forEach(control => control.addEventListener('click', () => {
      controls.forEach(button => button.setAttribute('aria-pressed', String(control === button)));
      plot.querySelector('[data-target]').textContent = control.dataset.coverage + '% target coverage.';
      for (const kind of ['nominal','degraded']) {
        const value = control.dataset[kind];
        plot.querySelector('#' + kind).setAttribute('r', Number(value) * Number(plot.dataset.scale));
        plot.querySelector('[data-' + kind + '-value]').textContent = value + ' km';
      }
    }));
  }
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
      const caption = link.closest('figure').querySelector('figcaption').cloneNode(true);
      name.textContent = caption.querySelector('.image-category').textContent;
      caption.querySelector('.image-category').remove();
      figure.replaceChildren(image, caption);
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
  const narrow = matchMedia('(max-width: 760px)');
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
