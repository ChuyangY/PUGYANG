'use strict';
const $=s=>document.querySelector(s);
const h=$('#head'), main=$('#screen'), pop=$('#pop');
const state=createPreview(survey);
const isPilot=document.documentElement.dataset.survey==='pilot';
const previewLabel=isPilot?'Pilot preview':'Panel preview';
const reviewText=isPilot?'Please include “Pilot” and the page and item number in any comments you email.':'Please email comments by <b>January 4, 2027</b>. Include the page and item number.';
const introText=isPilot?'Try the full pilot with a fictional profile. It includes 30 or 35 safety climate statements, depending on whether you work with other organizations. No answers are collected.':'Try the shorter field survey from two perspectives. Use sample answers only. Your answers stay in this tab and are cleared when you finish.';
function showFeedback(){
  const body='<p>These eight questions would appear in a separate, optional form after the pilot. This preview does not collect feedback.</p><ol class="feedback-list">'+feedbackPrompts.map(([title,prompt])=>'<li><b>'+txt(title)+'</b><p>'+txt(prompt)+'</p></li>').join('')+'</ol>';
  dialog('Optional pilot feedback',body,button('close','Close','btn teal'));
  pop.scrollTop=0;
}
const icons={
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  hat:'<path d="M2 17v-1a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v1q0 2-10 2T2 17ZM4 15a8 8 0 0 1 5-8m6 0a8 8 0 0 1 5 8m-11-4V5q3-1 6 0v6M6 9l1 2m11-2-1 2"/>',
  clipboard:'<path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><rect x="9" y="2" width="6" height="5" rx="1.5"/><path d="m8 14 3 3 5-6"/>',
  page:'<path d="M6 2h8l5 5v15H5V2zm8 0v6h5M9 12h6m-6 4h6"/>',
  edit:'<path d="m4 16 12-12 4 4-12 12-5 1zm9-9 4 4M12 21h9"/>',
  check:'<circle cx="12" cy="12" r="10"/><path d="m7 12 4 4 6-8"/>',
  eye:'<path d="M1.5 12c5-10 16-10 21 0-5 10-16 10-21 0Z"/><circle cx="12" cy="12" r="3.2"/>',
  switch:'<path d="M4 12a8 8 0 1 1 3 6M4 5v7h7"/>'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const txt=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(action,label,classes='link')=>'<button type="button" class="'+classes+'" data-action="'+action+'">'+label+'</button>';
const newFocus=()=>{main.focus({preventScroll:true});window.scrollTo(0,0);};
const panelTips='<p>Use a fictional role. The shortcuts prefill the profile on pages 2 and 3. Change any selection to see how the questions adapt.</p><ul><li><b>Pages 2–3</b> &nbsp; Can people with several duties describe their work?</li><li><b>Pages 4–5</b> &nbsp; Are these the right questions for someone in that role?</li><li><b>Pages 6–10</b> &nbsp; Which statements are unclear, repetitive or hard to answer?</li></ul><p>Please send comments by <b>January 4, 2027</b>. Give the page and item number in your email or comment in Word. Keep your feedback separate from the practice answers.</p>';
const tips=isPilot?'<p>Use a fictional profile to try the full 10-page pilot. The estimated completion time is 20–25 minutes.</p><ul><li><b>Pages 2–3</b> &nbsp; Select all the work you do. Change A3 and A4 to see how the survey adapts.</li><li><b>Pages 4–5</b> &nbsp; Check whether the questions match the duties of the person you are imagining.</li><li><b>Pages 6–10</b> &nbsp; Look for statements that feel repetitive or hard to rate. Answering Yes to A4 adds one statement per page.</li></ul><p>After the last page, you can review the separate feedback questions. No responses are sent or saved.</p>':panelTips;
function header(active=false){
  h.innerHTML='<div class="wide nav"><div class="brand"><img src="../assets/icon.svg" width="38" height="38" alt="">ACRP 04-37<span>Task 3 &nbsp; / &nbsp; '+(isPilot?'Pilot survey':'Field survey')+'</span></div><div class="tools">'+(active?button('switch',icon('switch')+'Change role','plain'):'')+button('help',icon('info')+'Review tips','plain')+'</div></div>';
}
function home(focus=true){
  state.reset();header();
  document.title='Safety at Your Airport | ACRP 04-37 '+previewLabel;
  main.innerHTML=`
    <div class="panorama"><div class="wide hero">
      <div class="intro"><div class="over">${icon('eye')} ${previewLabel}</div>
      <h1>Safety at Your Airport</h1>
      <p>${introText}</p></div>
    </div></div>
    <section class="wide entry">
      <h2>Choose a sample role</h2>
      <p class="explain">Start on page 2 with a sample profile. You can change any answer.</p>
      <div class="roles">
      <article><div class="roleTitle"><span class="tile">${icon('hat')}</span><h3>Workforce</h3></div>
        <p>Try it as a ground handler who coordinates with an airline and has no airport-wide safety program duties.</p>
        ${button('workforce','Try workforce survey','btn teal')}</article>
      <article><div class="roleTitle"><span class="tile navy">${icon('clipboard')}</span><h3>Airport safety program</h3></div>
        <p>Try it as a safety lead who manages the airport’s program and works within one organization.</p>
        ${button('program','Try program survey','btn navy')}</article>
      </div>
      <div class="fromStart">${icon('page')}<div>${button('full','Start from page 1')}<span>Read the draft study information and choose your own answers.</span></div></div>
      <div class="feedback">${icon('edit')}<span>${reviewText}</span></div>
    </section>`;
  if(focus)newFocus();
}
function dialog(title,body,controls){
  pop.innerHTML='<h2 id="dialogtitle">'+title+'</h2>'+body+'<div class="dialogbuttons">'+controls+'</div>';
  pop.showModal();
}
function rail(p){
  const parts=['Study information','Respondent profile','Gap analysis','Safety climate'];
  const groups=[[1],[2,3],[4,5],[6,7,8,9,10]];
  return `<aside><div class="over">${icon('eye')} ${previewLabel}</div>
    <p class="muted">${state.role?'Sample profile<br><b>'+(state.role==='workforce'?'Ground handler':'Airport safety lead')+'</b>':'Use fictional answers.'}</p>
    <nav aria-label="Survey pages">${groups.map((g,i)=>`<div class="group ${p.section===i?'active':''}"><b>${parts[i]}</b><div class="pagenos">${g.map(n=>`<button type="button" data-page="${n}" aria-label="Page ${n}, ${parts[i]}" ${n===p.page?'aria-current="page"':''}>${n}</button>`).join('')}</div></div>`).join('')}</nav>
    <div class="railnote">Your sample answers stay in this tab. Send comments separately by email.</div></aside>`;
}
function progress(p){
  const names=['Study information','Respondent profile','Gap analysis','Safety climate'];
  return `<div class="progress"><div><strong>${p.section?'Part '+p.section+' &nbsp; / &nbsp; ':''}${names[p.section]}</strong><span>Page ${p.page} of 10</span></div><div class="bar">${survey.pages.map(x=>'<i class="'+(x.page<=p.page?'on':'')+'"></i>').join('')}</div></div>`;
}
function heading(p){
  let msg='';
  if(state.role && (p.page===2||p.page===3)) msg='<div class="note">This sample profile is filled in for you. Change any selection or continue.</div>';
  if(p.page===1)msg='<div class="note"><b>Sample wording only.</b> You are testing the questions. Choosing “I agree” here does not enroll you in a study.</div>';
  return `${progress(p)}<h1>${p.title}</h1>${p.help?'<p class="lead">'+p.help+'</p>':''}${msg}`;
}
function selection(key,o,multi,checked){
  return `<label class="option"><input type="${multi?'checkbox':'radio'}" name="${key}" value="${o.id}"${checked?' checked':''}><span>${txt(o.label)}</span></label>`;
}
function clearBtn(id){
  return `<button class="clear" type="button" aria-label="Clear answer for ${id}" data-clear="${id}"${state.get(id)?'':' hidden'}>Clear</button>`;
}
function question(q){
  const val=state.get(q.id),multi=q.type==='multi';
  const r=q.reading?`<section class="study">${q.reading.map(([heading,body])=>'<h2>'+heading+'</h2><p>'+body+'</p>').join('')}<button type="button" class="link" data-action="print">Print study information</button></section>`:'';
  const label=q.id==='A2a_Other'?'A2a · Other':q.id;
  const input=q.type==='text'?`<textarea name="${q.id}" rows="${q.max_length>100?4:2}" maxlength="${q.max_length}" aria-labelledby="t-${q.id}" autocomplete="off" spellcheck="false">${txt(val)}</textarea><div class="count"><span>${(val||'').length}</span> / ${q.max_length}</div>`:
  `<div class="choices ${q.choices.length<=3&&q.choices.every(c=>c.label.length<15)?'compact':''}">${q.choices.map(c=>selection(q.id,c,multi,multi?(val||[]).includes(c.id):val===c.id)).join('')}</div>`;
  return `<section data-question="${q.id}">${r}${q.context?'<h2 class="context">'+q.context+'</h2>':''}
   <fieldset id="f-${q.id}" tabindex="-1"><legend id="t-${q.id}"><span class="meta"><b>${label}</b>${q.required?'<em>Required</em>':''}</span>${txt(q.prompt)}</legend>
   ${q.help?'<p class="hint">'+txt(q.help)+'</p>':''}
   ${q.url?'<a class="faa" href="'+q.url+'" target="_blank" rel="noopener noreferrer">Look up the FAA category (opens a new tab)</a>':''}
   ${input}${!q.required&&q.type==='single'?clearBtn(q.id):''}
   <div class="warning" role="alert"></div></fieldset></section>`;
}
function ratings(q){
  return `<section class="ratings" data-question="${q.id}"><h2>${q.prompt}</h2>
    ${q.items.map(i=>`<fieldset class="rating"><legend><b class="rowId">${i.id}</b> ${txt(i.label)}</legend>
    <div class="scale">${q.choices.map(c=>`<label><input type="radio" value="${c.id}" name="${i.id}" ${state.get(i.id)===c.id?'checked':''}><span><b>${c.id}</b>${c.label}</span></label>`).join('')}</div>${clearBtn(i.id)}</fieldset>`).join('')}</section>`;
}
function paintQuestions(){
  const root=$('#questions'),allowed=state.visible(),keys=allowed.map(q=>q.id);
  [...root.children].forEach(el=>{if(!keys.includes(el.dataset.question)) el.remove();});
  allowed.forEach((q,i)=>{
    if(root.children[i]?.dataset.question===q.id)return;
    const markup=q.type==='likert'?ratings(q):question(q);
    if(root.children[i])root.children[i].insertAdjacentHTML('beforebegin',markup);
    else root.insertAdjacentHTML('beforeend',markup);
  });
  const end=state.ended();
  $('#stop').hidden=!end;
  $('#next').textContent=end?'End preview':state.page===10?'Finish preview':'Continue';
}
function page(n){
  state.move(n); const p=survey.pages[n-1];
  header(true);
  document.title='Page '+n+' of 10 | Safety at Your Airport | '+previewLabel;
  main.innerHTML=`<div class="wrap wide">${rail(p)}
  <div class="form">${heading(p)}
  <div id="questions"></div>
  <div class="note" role="status" id="stop" hidden>The survey would end here. Choose another answer to try a different path.</div>
  <div class="bottom">${button('back',n===1?'Choose a role':'Back','btn light')}<button type="button" class="btn teal" id="next" data-action="next">Continue</button></div>
  <div class="smallnote">${previewLabel} only. No answers are submitted.</div></div></div>`;
  paintQuestions(); newFocus();
}
function done(stopped){
  const role=state.role;state.reset();header();document.title=previewLabel+' | Safety at Your Airport';
  main.innerHTML=`<section class="finish wide"><div class="over">${icon('check')} ${previewLabel}</div>
   <h1>${stopped?'The survey would end here.':'Thank you for trying the survey.'}</h1>
   <p>Your sample answers have been cleared. Nothing was submitted.</p>
   ${stopped?'<p>The survey requires agreement, age 18 or older and current work at or support for a U.S. airport.</p>':isPilot?'<p>You can review the optional feedback questions or try another role.</p><p>'+button('feedback','View pilot feedback questions')+'</p>':'<p>Please email any suggested changes by <b>January 4, 2027</b>. Include the page and item number so the research team can find your comment.</p>'}
   <div class="actions">${role?button(role==='program'?'workforce':'program',role==='program'?'Try workforce survey':'Try program survey','btn teal'):button('full','Start from page 1','btn teal')}${button('home','Choose a role','btn light')}</div></section>`;
  newFocus();
}
function navigate(n){
  if(n<=state.page)return page(n);
  for(let i=1;i<n&&i<=3;i++){
    const missing=state.visible(i).find(q=>q.required&&!state.get(q.id));
    if(state.ended() && i===1){if(state.page!==1)page(1);$('#stop').scrollIntoView({block:'center'});return;}
    if(missing){
      if(state.page!==i)page(i);
      const fs=$('#f-'+missing.id);
      fs.querySelector('.warning').textContent='Choose an answer here to continue.';
      fs.classList.add('invalid');fs.focus({preventScroll:true});fs.scrollIntoView({block:'center'});return;
    }
  }
  if(n>10)done(false);else page(n);
}
main.addEventListener('change',e=>{
  const el=e.target;
  if(!el.matches('input'))return;
  const fs=el.closest('fieldset'),warn=fs.querySelector('.warning');
  const ok=state.update(el.name,el.value);
  if(warn)warn.textContent=ok?'':'Choose up to two changes. Clear a choice before selecting another.';
  fs.classList.remove('invalid');
  if(el.type==='checkbox'){
    const vals=state.get(el.name)||[];
    fs.querySelectorAll('input').forEach(x=>x.checked=vals.includes(x.value));
  }
  const clear=fs.querySelector('.clear');if(clear)clear.hidden=false;
  paintQuestions();
});
main.addEventListener('input',e=>{
  const el=e.target;
  if(!el.matches('textarea'))return;
  state.update(el.name,el.value);
  el.nextElementSibling.querySelector('span').textContent=el.value.length;
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  const a=b.dataset.action;
  if(b.dataset.clear){
    const fs=b.closest('fieldset');state.update(b.dataset.clear,null);
    fs.querySelectorAll('input').forEach(el=>el.checked=false);
    b.hidden=true;fs.querySelector('input').focus({preventScroll:true});paintQuestions();return;
  }
  if(b.dataset.page){navigate(Number(b.dataset.page));return;}
  if(pop.open)pop.close();
  if(a==='help')dialog('Review tips',tips,button('close','Close','btn teal'));
  if(a==='switch')dialog('Choose another role?','<p>This will clear your sample answers and return to the two example profiles.</p>',button('close','Keep reviewing','btn light')+button('home','Choose a role','btn teal'));
  if(a==='home')home();
  if(a==='back'){if(state.page===1)home();else page(state.page-1);}
  if(a==='next'){if(state.ended())done(true);else navigate(state.page+1);}
  if(a==='feedback' && isPilot) showFeedback();
  if(a==='print')window.print();
  if(['full','workforce','program'].includes(a)){state.start(a==='full'?'':a);page(state.page);}
});
window.addEventListener('pagehide',()=>home(false));
home(false);
