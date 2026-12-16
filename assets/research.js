/* The map enhances the same topic articles and archive links used without JavaScript. */
(() => {
  'use strict';
  const map = document.querySelector('.atlas');
  if (!map) return;
  const one = (selector, parent=map) => parent.querySelector(selector);
  const all = (selector, parent=map) => Array.from(parent.querySelectorAll(selector));
  const root = one('.atlas-overview');
  const groups = all('[data-group]');
  const topics = all('[data-branch]');
  const heading = one('h1');
  const lead = one('.atlas-intro');
  const crumb = one('.atlas-crumbs');
  const parent = one('[data-parent]');
  const notice = one('.atlas-notice');
  const search = one('.atlas-query');
  const input = one('input',search);
  const choices = one('.atlas-suggestions');
  const original = [heading.textContent,lead.textContent];
  const canWrite = /^https?:$/.test(location.protocol);
  // The height of a topic changes when the other five branches collapse.
  // Restore the selected map view before scrolling to any saved output.
  if (canWrite && 'scrollRestoration' in history) history.scrollRestoration='manual';
  const groupOf = id => groups.find(el=>el.dataset.group===id);
  const topicOf = id => topics.find(el=>el.id===id);
  const still = () => document.documentElement.classList.contains('still') ||
    matchMedia('(prefers-reduced-motion:reduce)').matches;
  let currentGroup, currentTopic;
  let previousURL = '';

  // Each topic and the search menu owns its page of results.
  function paginate(list,bar,offset,onPage) {
    const size=10;
    const pageCount=Math.ceil(list.length/size);
    const page=Math.min(Math.max(1,pageCount),offset);
    list.forEach((item,i)=>{item.hidden=Math.floor(i/size)!==page-1;});
    bar.hidden=pageCount<=1;
    bar.replaceChildren();
    if (bar.hidden) return;
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Result pages');
    for(let i=1;i<=pageCount;i++){
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent=i;
      btn.setAttribute('aria-label','Page '+i+' of '+pageCount);
      if (i===page) btn.setAttribute('aria-current','page');
      btn.addEventListener('click',()=>onPage(i));
      bar.append(btn);
    }
  }
  function filterOutputs(topic,type='all',page=1) {
    if (canWrite && topic===currentTopic && topic.id===location.hash.slice(1))
      history.replaceState({...history.state,outputType:type,outputPage:page},'',location.href);
    const buttons=all('button[data-kind]',topic);
    for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.kind===type));
    const records=all('li[data-kind]',topic).filter(item=>{
      item.hidden=type!=='all' && type!==item.dataset.kind;
      return !item.hidden;
    });
    paginate(records,one('.atlas-pages',topic),page,next=>{
      filterOutputs(topic,type,next);
      one('a.output',records[(next-1)*10]).focus();
    });
    if (topic===currentTopic) notice.textContent=records.length+' matching outputs. Page '+page+'.';
  }
  const narrow=matchMedia('(max-width: 840px)');
  function summaryLayout() {
    for(const article of topics) {
      const btn=one('.atlas-expand',article);
      btn.hidden=!narrow.matches;
      one('.atlas-summary',article).hidden=narrow.matches && btn.getAttribute('aria-expanded')!=='true';
    }
  }
  narrow.addEventListener('change',summaryLayout);
  summaryLayout();
  for(const topic of topics) {
    const disclosure=one('.atlas-expand',topic);
    disclosure.addEventListener('click',()=>{
      disclosure.setAttribute('aria-expanded',String(disclosure.getAttribute('aria-expanded')!=='true'));
      summaryLayout();
    });
    for(const btn of all('button[data-kind]',topic)) {
      btn.addEventListener('click',()=>filterOutputs(topic,btn.dataset.kind));
    }
  }

  function closeSearch(clear=false) {
    choices.hidden=true;
    input.setAttribute('aria-expanded','false');
    if (clear) input.value='';
  }
  const steps=all('.atlas-steps button');
  steps[0].addEventListener('click',()=>visit('all'));
  steps[1].addEventListener('click',()=>visit(currentGroup?.dataset.group));
  function render(group,topic,mode) {
    closeSearch(true);
    const layer = topic?3:group?2:1;
    const key = group?.dataset.group || '';
    const oldLayer = Number(map.dataset.level)||1;
    const target = topic || group || root;
    const index=group && topic ? all('[data-topic]',group).findIndex(el=>el.dataset.topic===topic.id) : -1;
    map.dataset.level=String(layer);
    map.dataset.place=key;
    map.dataset.side=index===0?'west':'east';
    map.classList.toggle('multi-topic',!topic && !!group?.classList.contains('atlas-many'));
    root.hidden=!!group;
    for (const pair of groups) pair.hidden=pair!==group || !!topic;
    for (const leaf of topics) leaf.hidden=leaf!==topic;
    for(const a of all('.atlas-index a',document)) {
      if (topic ? a.dataset.topic===topic.id : group && a.dataset.area===key) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    one('.kicker').hidden=!!group;
    crumb.hidden=!group;
    parent.hidden=!topic;
    if (topic) {
      parent.href='?type='+key+'#projects';
      parent.dataset.area=key;
      parent.textContent=group.dataset.title;
      const saved=mode==='action'?null:history.state;
      const type=all('button[data-kind]',topic).find(b=>b.dataset.kind===saved?.outputType)?.dataset.kind;
      filterOutputs(topic,type||'all',Number.isInteger(saved?.outputPage)?saved.outputPage:1);
    }
    heading.textContent=topic?one('h2',topic).textContent:group?.dataset.title||original[0];
    lead.hidden=!!topic;
    lead.textContent=group?.dataset.question||original[1];
    steps.forEach((s,n)=>{
      s.disabled = n>=layer-1;
      if (n===layer-1) s.setAttribute('aria-current','step');
      else s.removeAttribute('aria-current');
    });
    currentGroup=group;
    currentTopic=topic;
    notice.textContent=heading.textContent+'. '+(topic?all('.output',topic).length+' outputs.':
      group?all('[data-topic]',group).length+' topics.':groups.length+' research areas.');
    previousURL=location.href;
    if(mode==='action'){
      map.scrollIntoView({behavior:'instant',block:'start'});
      heading.focus({preventScroll:true});
    }
    if (mode!=='init' && !still() && target.animate) {
      const start=oldLayer>layer?1.09:.89;
      target.animate([{opacity:0,transform:'scale('+start+')'},{opacity:1,transform:'scale(1)'}],
        {duration:440,easing:'cubic-bezier(.16,.82,.32,1)',delay:65,fill:'backwards'});
    }
    document.dispatchEvent(new Event('lab-sections'));
  }
  function visit(areaID,topicID) {
    const topic=topicOf(topicID);
    const group=groupOf(topic?.dataset.branch||areaID);
    const url=new URL(location.href);
    if (group && !topic) url.searchParams.set('type',group.dataset.group);
    else url.searchParams.delete('type');
    url.searchParams.delete('page');
    url.hash=topic?.id||'projects';
    if (canWrite && url.href!==location.href) history.pushState(null,'',url);
    render(group,topic,'action');
  }
  function restore(mode) {
    if (mode!=='init' && location.href===previousURL) return;
    const url=new URL(location.href);
    const id=url.hash.slice(1);
    const topic=topicOf(id);
    const group=groupOf(topic?.dataset.branch||url.searchParams.get('type'));
    if (mode!=='init' && ['topic-index','approach'].includes(id)) {
      previousURL=location.href;
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'}));
      return;
    }
    render(group,topic,mode);
    if (topic || id==='projects' || !id || id==='main') {
      const reposition=()=>{
        if (location.href!==url.href) return;
        const savedLink=history.state?.lastOutput;
        const output=topic && savedLink && all('.output',topic).find(x=>x.href===savedLink && !x.parentElement.hidden);
        if (output && mode==='init' && performance.getEntriesByType('navigation')[0]?.type==='back_forward') {
          output.scrollIntoView({behavior:'instant',block:'center'});
        } else map.scrollIntoView({behavior:'instant',block:'start'});
      };
      requestAnimationFrame(reposition);
      if(mode==='init' && document.readyState!=='complete') window.addEventListener('load',reposition,{once:true});
    }
  }
  document.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination=event.target.closest('a.output');
    if (destination && canWrite)
      history.replaceState({...history.state,lastOutput:destination.href},'',location.href);
    const a=event.target.closest('a[data-area],a[data-topic]');
    if (!a) return;
    event.preventDefault();
    visit(a.dataset.area,a.dataset.topic);
  });
  window.addEventListener('popstate',()=>restore('history'));
  window.addEventListener('hashchange',()=>restore('history'));
  window.addEventListener('pageshow',e=>{
    if(e.persisted && location.href!==previousURL) restore('history');
  });

  // Search the checked topic associations, using long and short titles and authors.
  const normalize = value=>value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,' ').trim();
  const catalog=[];
  function add(label,kind,tokens,area,topic,href) {
    const words=normalize([label,kind,tokens].join(' '));
    catalog.push({label,kind,words:words+' '+words.replaceAll(' ',''),area,topic,href});
  }
  const aliases={mobility:'AAM eVTOL',drones:'UAS unmanned uncrewed',safety:'ATC'};
  for (const g of groups) add(g.dataset.title,'Area',aliases[g.dataset.group]||'',g.dataset.group);
  for (const article of topics) {
    const title=one('h2',article).textContent;
    add(title,'Topic',one('.atlas-context',article).textContent+' '+groupOf(article.dataset.branch).dataset.title,
      '',article.id);
  }
  const seen=new Set();
  for (const link of all('.output')) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    add(one('.output-title',link).textContent,one('.output-type',link).textContent,
        link.dataset.terms+' '+one('.atlas-journal',link).textContent,'','',link.href);
  }
  function suggest(page=1) {
    const q=normalize(input.value);
    if (!q) return closeSearch();
    const words=q.split(' ');
    const matches=catalog.filter(rec=>words.every(w=>rec.words.includes(w)));
    const list=[];
    const note=document.createElement('p');
    note.textContent=matches.length?matches.length+' result'+(matches.length===1?'':'s'):'No matches. Try an author, topic or title.';
    notice.textContent=note.textContent;
    choices.replaceChildren(note);
    for (const hit of matches) {
      const link=document.createElement('a');
      if (hit.topic) link.dataset.topic=hit.topic;
      if (hit.area) link.dataset.area=hit.area;
      link.href=hit.href||(hit.topic?'#'+hit.topic:'?type='+hit.area+'#projects');
      const tag=document.createElement('small');
      tag.textContent=hit.kind;
      link.append(tag,hit.label);
      choices.append(link);
      list.push(link);
    }
    const pager=document.createElement('div');
    pager.className='atlas-pages';
    choices.append(pager);
    paginate(list,pager,page,n=>{suggest(n);one('a:not([hidden])',choices)?.focus();});
    choices.hidden=false;
    choices.scrollTop=0;
    input.setAttribute('aria-expanded','true');
  }
  choices.id='map-matches';
  input.setAttribute('aria-controls',choices.id);
  input.addEventListener('input',()=>suggest());
  input.addEventListener('focus',()=>suggest());
  search.addEventListener('keydown',event=>{
    if (event.key==='Escape') {
      event.stopPropagation();
      event.preventDefault();
      input.focus();
      closeSearch(true);
      return;
    }
    const results=all('a:not([hidden])',choices);
    if (choices.hidden || !results.length) return;
    if (event.key==='Enter' && event.target===input) { event.preventDefault();results[0].click(); }
    if (event.key==='ArrowDown' || event.key==='ArrowUp') {
      event.preventDefault();
      const i=results.indexOf(document.activeElement)+(event.key==='ArrowDown'?1:-1);
      (results[i]||input).focus();
    }
  });
  document.addEventListener('pointerdown',e=>{if(!search.contains(e.target)) closeSearch();});
  document.addEventListener('focusin',e=>{if(!search.contains(e.target)) closeSearch();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !e.defaultPrevented && currentGroup &&
       !document.querySelector('#site-nav.is-open,.section-dock.expanded') &&
       !e.target.closest('.site-header,.section-dock')) visit(currentTopic?currentGroup.dataset.group:'all');
  });
  search.hidden=false;
  one('.atlas-key').hidden=false;
  map.classList.add('atlas-ready');
  restore('init');
})();
