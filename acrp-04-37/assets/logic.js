"use strict";
function createPreview(definition) {
  const qs = definition.questions;
  const profiles = {
    workforce:{A1:'ground',A2:'frontline',A2a:['ground'],A0:'medium',A3:'no',A4:'yes',A5:'1to3'},
    program:{A1:'operator',A2:'manager',A2a:['safety','operations'],A0:'ga',A3:'direct',A4:'no',A5:'4to9'}
  };
  let answers={},page=0,role='';
  const get=id=>answers[id];
  const condition=c=>{
    if(!c) return true;
    if(c.all) return c.all.every(condition);
    const a=get(c.question);
    if(c.operator==='eq') return a===c.value;
    if(c.operator==='in') return [a].flat().some(v=>c.value.includes(v));
    return false;
  };
  function visible(p=page) {return qs.filter(q=>q.page===p && condition(q.condition));}
  const ids=q=>q.items?q.items.map(i=>i.id):[q.id];
  function clearInvisible() {
    for(const q of qs) if(!condition(q.condition)) for(const key of ids(q)) delete answers[key];
  }
  function update(key,val){
    const q=qs.find(s=>ids(s).includes(key));
    if(!q||!condition(q.condition)) return false;
    if(val===null || val==='') delete answers[key];
    else if(q.type==='text') answers[key]=val.slice(0,q.max_length);
    else {
      const match=q.choices.find(c=>c.id===val);
      if(!match) return false;
      if(q.type==='multi'){
        const was=get(key)||[];
        const other=was.filter(v=>!q.choices.find(c=>c.id===v).exclusive);
        const next=was.includes(val)?was.filter(v=>v!==val):match.exclusive?[val]:[...other,val];
        if(next.length>q.max_select) return false;
        if(next.length) answers[key]=next;else delete answers[key];
      } else answers[key]=val;
    }
    clearInvisible();
    return true;
  }
  function start(example){
    answers={};role=example || '';
    if(profiles[role]){
      answers={CONSENT:'yes',AGE18:'yes',ELIG:'yes',...profiles[role]};
      page=2;
    } else page=1;
  }
  function move(target) {page=Math.max(1,Math.min(10,target));}
  function reset(){answers={};page=0;role='';}
  function ended(){return ['CONSENT','AGE18','ELIG'].some(id=>!!get(id)&&get(id)!=='yes');}
  function missing(){return visible().find(q=>q.required&&!get(q.id));}
  return {start,get,update,move,reset,visible,ended,missing,get page(){return page;},get role(){return role;}};
}
