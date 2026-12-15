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
    const member = container.querySelector('[data-recipient]');
    const search = container.querySelector('[data-search]');
    const reset = container.querySelector('[data-reset]');
    const empty = container.querySelector('.empty');
    const count = container.querySelector('[data-count]');
    const status = container.querySelector('.filter-status');
    const url = new URL(location.href);
    const current = url.searchParams.get('type');
    let type = controls.find(el => el.dataset.filter === current)?.dataset.filter || 'all';
    const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const titles = search ? entries.map(row => {
      const record = row.cloneNode(true);
      record.querySelector('.work-image')?.remove();
      return normalize(record.textContent.replace('(opens a new tab)', ''));
    }) : [];
    if (member) {
      member.value = url.searchParams.get('member') || '';
      if (member.selectedIndex < 0) member.value = '';
    }
    if (search) search.value = url.searchParams.get('q') || '';

    function apply(updateUrl = true) {
      const key = member?.value || '';
      const text = search?.value.trim() || '';
      const words = normalize(text).split(' ');
      let visible = 0;
      controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === type)));
      entries.forEach((entry, i) => {
        const match = (type === 'all' || entry.dataset.theme === type)
          && (!key || entry.dataset.members.split(' ').includes(key))
          && (!text || words.every(word => titles[i].includes(word)));
        entry.hidden = !match;
        if (match) visible += 1;
      });
      if (reset) reset.hidden = !(key || text || type !== 'all');
      if (empty) empty.hidden = visible > 0;
      const noun = count ? 'honor' : 'item';
      const summary = visible + ' ' + noun + (visible === 1 ? '' : 's');
      if (count) count.textContent = summary;
      if (status) status.textContent = summary + ' shown.';
      if (updateUrl) {
        const updated = new URL(location.href);
        if (updated.hash && document.getElementById(updated.hash.slice(1))?.hidden) {
          updated.hash = container.id;
        }
        for (const [param, value] of [['type', type === 'all' ? '' : type], ['member', key], ['q', text]]) {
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
    member?.addEventListener('change', () => apply());
    search?.addEventListener('input', () => apply());
    reset?.addEventListener('click', () => {
      search.value = '';
      member.value = '';
      type = 'all';
      apply();
      controls[0].focus();
    });
    apply(false);
    window.addEventListener('pageshow', () => apply(false));
  });
})();

(() => {
  'use strict';
  const callout = document.querySelector('.callout');
  if (callout) {
    document.addEventListener('click', event => {
      if (callout.open && !callout.contains(event.target)) callout.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && callout.open) {
        callout.open = false;
        callout.querySelector('summary').focus();
      }
    });
  }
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
  const revealProject = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.hidden && target.matches('.project')) {
      target.closest('[data-filter-container]').querySelector('[data-filter=all]').click();
      target.scrollIntoView();
    }
  };
  window.addEventListener('hashchange', revealProject);
  window.addEventListener('pageshow', revealProject);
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
