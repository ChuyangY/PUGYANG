/* THE PUG. Each visit increments one daily region bucket. No unique IDs. */
(() => {
  'use strict';
  const host = 'chuyangy.github.io';
  const launched = '2026-12-15';
  const service = 'https://abacus.jasoncameron.dev/';
  const base = '/PUGYANG/';
  const current = document.currentScript;
  const onSite = location.hostname === host && location.pathname.startsWith(base);
  const local = new URL('../analytics/daily.json',current.src).href;
  const codes = ['na','sa','eu','af','as','oc','other'];
  const dayMs = 86400000;
  const dayOf = ms => new Date(ms).toISOString().slice(0,10);
  const stamp = 'pugyang.activity.v1';
  const activeFor = 30*60*1000;
  const blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
      window.doNotTrack === '1' || navigator.msDoNotTrack === '1' || navigator.webdriver === true;
  const privacyKey = 'pugyang.exclude.visits';
  function excluded(){
    if(blocked) return true;
    try {return localStorage.getItem(privacyKey)==='yes';} catch{return true;}
  }
  const valid = n => Number.isSafeInteger(n) && n>=0;
  const sum = array => array.reduce((a,b)=>a+b,0);

  // IANA time zones are a rough regional signal only. UTC and offsets stay unplaced.
  function area(z) {
    if (!z) return 'other';
    if (/^America\//.test(z)) {
      return /^America\/(Argentina\/.*|Araguaina|Asuncion|Bahia|Belem|Boa_Vista|Bogota|Buenos_Aires|Campo_Grande|Caracas|Catamarca|Cayenne|Cordoba|Coyhaique|Cuiaba|Eirunepe|Fortaleza|Guayaquil|Jujuy|La_Paz|Lima|Maceio|Manaus|Mendoza|Montevideo|Noronha|Paramaribo|Porto_Acre|Porto_Velho|Punta_Arenas|Recife|Rio_Branco|Rosario|Santarem|Santiago|Sao_Paulo|Guyana)$/.test(z) ? 'sa' : 'na';
    }
    if (/^(Pacific\/(Easter|Galapagos)|Atlantic\/(Stanley|South_Georgia))$/.test(z)) return 'sa';
    if (/^(Atlantic\/Bermuda|US\/.+|Canada\/.+|Mexico\/.+)$/.test(z)) return 'na';
    if (/^(Europe\/|Atlantic\/(Azores|Faroe|Faeroe|Madeira|Reykjavik)|Arctic\/)/.test(z)) return 'eu';
    if (/^(Australia\/|Pacific\/|Indian\/(Christmas|Cocos))/.test(z)) return 'oc';
    if (/^(Asia\/|Indian\/(Maldives|Chagos))/.test(z)) return 'as';
    if (/^(Africa\/|Indian\/(Antananarivo|Comoro|Mahe|Mauritius|Mayotte|Reunion)|Atlantic\/(Canary|Cape_Verde|St_Helena))/.test(z)) return 'af';
    return 'other';
  }

  async function request(url,hit=false) {
    const ctrl=new AbortController();
    const timer=setTimeout(()=>ctrl.abort(),8500);
    try {
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
        redirect:'error',signal:ctrl.signal,keepalive:hit});
      return [r.status, await r.json()];
    } finally { clearTimeout(timer); }
  }
  async function count(date,code,hit=false) {
    const key='pugyang-v1-'+date.replaceAll('-','')+'-'+code;
    const [status,body]=await request(service+(hit?'hit':'get')+'/'+host+'/'+key,hit);
    if (!hit && status===404 && body.error==='Key not found') return 0;
    if (status!==200 || !valid(body.value)) throw Error('Counter unavailable');
    return body.value;
  }

  function enter() {
    if(excluded()) return;
    const now=Date.now();
    let last=0;
    try {
      last=Number(localStorage.getItem(stamp));
      localStorage.setItem(stamp,String(now));
    } catch { return; } // Avoid counting page loads as sessions when storage is disabled.
    if (last>0 && now>=last && now-last<activeFor) return;
    let region='other';
    try { region=area(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch {}
    return count(dayOf(now),region,true).catch(()=>{});
  }

  function validArchive(data) {
    if (data.start!==launched || data.regions.join()!==codes.join() || !data.days.length ||
      !Number.isFinite(Date.parse(data.asOf)) || data.days.at(-1)[0]!==data.asOf.slice(0,10)) return false;
    return data.days.every((row,i)=>row.length===8 && row[0]===dayOf(Date.parse(launched)+i*dayMs)
      && row.slice(1).every(valid));
  }

  async function archive(){
    for(const url of [local,'https://raw.githubusercontent.com/ChuyangY/PUGYANG/main/analytics/daily.json']){
      try{
        const [status,d]=await request(url);
        if(status===200 && validArchive(d)) return d;
      }catch{}
    }
    throw Error('Archive unavailable');
  }

  const panel=document.getElementById('visits');
  async function dashboard(entered) {
    const el=id=>panel.querySelector('#wv-'+id);
    const buttons=[...panel.querySelectorAll('[data-days]')];
    const regions=[...panel.querySelectorAll('[data-region]')];
    const list=[...panel.querySelectorAll('.wv-entry')];
    const names=list.map(b=>b.querySelector('span').textContent);
    const format=n=>n.toLocaleString('en-US');
    const dateTime=s=>new Date(s).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC',hour12:false})+' UTC';
    let data, days=0, selected=-1;
    let preview=-1;
    function focusInfo(values,total){
      const i=preview<0?selected:preview;
      const start=data.days[days?Math.max(0,data.days.length-days):0][0];
      el('label').textContent=i<0?(days===1?'Report date':'From'):names[i];
      el('selected').textContent=i<0?new Date(start).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):format(values[i])+(values[i]===1?' visit':' visits');
      el('focus-info').textContent=i<0?(total?'Choose a region to see its share of visits.':'No visits recorded for this period.') :
        names[i]+' · '+format(values[i])+(values[i]===1?' visit':' visits')+(total?' · '+(100*values[i]/total).toLocaleString('en-US',{maximumFractionDigits:1})+'% of visits':'');
    }
    function show(){
      const rows=data.days.slice(days?-days:0);
      const values=codes.map((_,i)=>sum(rows.map(r=>r[i+1])));
      const total=sum(values);
      el('total').textContent=format(total);
      el('regions').textContent=String(values.slice(0,6).filter(n=>n>0).length);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.days===days)));
      regions.forEach(b=>{
        const i=codes.indexOf(b.dataset.region);
        const n=values[i];
        b.setAttribute('aria-pressed',String(i===selected));
        b.setAttribute('aria-label',names[i]+', '+format(n)+(n===1?' visit':' visits'));
        b.classList.toggle('has-visits',n>0);
        if (b.classList.contains('wv-entry')){
          b.querySelector('b').textContent=format(n);
          b.style.setProperty('--portion',(total?100*n/total:0)+'%');
        }
      });
      focusInfo(values,total);
    }
    try {
      data=await archive();
      function status(live){
        const today=data.asOf.slice(0,10)===dayOf(Date.now());
        buttons[0].textContent=today?'Today':'Last day';
        el('status').textContent=(live?'Updated ':'Daily snapshot from ')+dateTime(data.asOf)+'.';
      }
      status(false);
      show();
      // Keep the report, methodology and privacy settings usable without live data.
      panel.querySelector('.wv-period').hidden=false;
      panel.querySelector('.wv-layout').hidden=false;
      buttons.forEach(b=>b.addEventListener('click',()=>{days=+b.dataset.days;preview=-1;show();}));
      regions.forEach(b=>{
        const i=codes.indexOf(b.dataset.region);
        b.addEventListener('click',()=>{ selected=selected===i?-1:i;preview=-1;show(); });
        if (b.classList.contains('wv-pin')) {
          b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){preview=i;show();}});
          b.addEventListener('pointerleave',()=>{if(preview!==-1){preview=-1;show();}});
        }
      });
      panel.addEventListener('keydown',e=>{
        if(e.key==='Escape'){selected=preview=-1;show();}
      });
      if (!onSite || excluded()) return;
      // Only visitors approaching the dashboard request current regional totals.
      if ('IntersectionObserver' in window) await new Promise(resolve=>{
        const observer=new IntersectionObserver(items=>{
          if(items.some(x=>x.isIntersecting)){observer.disconnect();resolve();}
        },{rootMargin:'350px'});
        observer.observe(panel);
      });
      await entered;
      if(excluded()) return;
      const now=Date.now(), from=Date.parse(data.days.at(-1)[0]);
      const missing=Math.round((Date.parse(dayOf(now))-from)/dayMs);
      if (missing<0 || missing>1) return;
      const rows=data.days.slice(0,-1);
      for(let i=0;i<=missing;i++) {
        const date=dayOf(from+i*dayMs);
        const values=await Promise.all(codes.map(c=>count(date,c)));
        if(i===0 && values.some((v,j)=>v<data.days.at(-1)[1+j])) return;
        rows.push([date,...values]);
      }
      data={days:rows,asOf:new Date(now).toISOString()};
      status(true);
      show();
    } catch{
      if(!data) {
        el('status').textContent='Visit totals are temporarily unavailable. The most recent Excel report is linked here.';
        buttons.concat(regions).forEach(b=>{b.disabled=true;});
        el('focus-info').textContent='No data available.';
      }
    }
  }
  function start(){
    let entered;
    if(onSite && !excluded() && dayOf(Date.now())>=launched){
      entered=navigator.locks?.request ? navigator.locks.request('pugyang-visit',enter).catch(()=>{}) : enter();
    }
    if(!panel) return;
    dashboard(entered);
    const toggle=panel.querySelector('#wv-privacy');
    if(!toggle || !onSite) return;
    toggle.hidden=false;
    if(blocked){
      toggle.textContent='Counting is off for this browser';
      toggle.disabled=true;
      return;
    }
    const update=()=>{
      toggle.textContent=excluded()?'Include future visits from this browser':'Exclude future visits from this browser';
    };
    update();
    toggle.addEventListener('click',()=>{
      try{
        if (excluded()) localStorage.removeItem(privacyKey);
        else localStorage.setItem(privacyKey,'yes');
        update();
      }catch{toggle.textContent='Browser storage is disabled. This visit is excluded.'; toggle.disabled=true;}
    });
  }
  if(panel) panel.querySelector('#wv-status').textContent='Loading visit totals…';
  if (document.visibilityState==='visible') start();
  else document.addEventListener('visibilitychange',function visible(){
    if(document.visibilityState!=='visible') return;
    document.removeEventListener('visibilitychange',visible);
    start();
  });
})();
