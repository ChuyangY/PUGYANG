// Public daily aggregates only. Re-read the partial day once it closes in UTC.
import {readFile, writeFile} from 'node:fs/promises';
import {setTimeout as wait} from 'node:timers/promises';
import {workbook} from './workbook.mjs';

const folder = new URL('./',import.meta.url);
const now = new Date();
const asOf = now.toISOString().slice(0,19)+'Z';
const today = asOf.slice(0,10);
const start = '2026-12-15';
const regions = ['na','sa','eu','af','as','oc','other'];
const next = d => new Date(Date.parse(d)+86400000).toISOString().slice(0,10);
const valid = n => Number.isSafeInteger(n) && n>=0;
const file = new URL('daily.json',folder);
const prev = JSON.parse(await readFile(file,'utf8'));
if(prev.start!==start || prev.regions.join()!=regions.join() || prev.asOf>asOf) throw Error('Incompatible archive');
let day=start;
for(const row of prev.days){
  if(row[0]!==day || row.length!==8 || !row.slice(1).every(valid)) throw Error('Invalid visit series');
  day=next(day);
}
if(prev.days.length && prev.days.at(-1)[0]!==prev.asOf.slice(0,10)) throw Error('Incomplete history');
const days = prev.days.slice(0,-1);
day=days.length ? next(days.at(-1)[0]) : start;
if(Date.parse(today)-Date.parse(day)>150*86400000) throw Error('Verify missing dates against the provider before rebuilding');
async function readDay(date,code) {
  const key = 'pugyang-v1-'+date.replaceAll('-','')+'-'+code;
  const url = 'https://abacus.jasoncameron.dev/get/chuyangy.github.io/'+key;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',cache:'no-store'});
      const body=await response.json();
      if(response.ok && valid(body.value)) return body.value;
      if(response.status===404 && body.error==='Key not found') return 0;
      throw Error('Unexpected response '+response.status);
    }catch(e){
      if(attempt===2) throw Error('Missing region '+code+' on '+date+': '+e.message);
      await wait(11500);
    }
  }
}
while(day<=today){
  const values=await Promise.all(regions.map(code=>readDay(day,code)));
  const old=prev.days.at(-1);
  if(old && old[0]===day && values.some((v,i)=>v<old[i+1])) throw Error('Counter decreased. Preserving archive.');
  days.push([day,...values]);
  day=next(day);
  if(day<=today) await wait(3500);
}
if(!days.length || days.at(-1)[0]!==today) throw Error('No complete snapshot');
const data={start,asOf,regions,days};
const bytes=workbook(data);
await writeFile(new URL('Worldwide-visits.xlsx',folder),bytes);
await writeFile(file,JSON.stringify(data,null,0)+'\n');
console.log('Saved '+days.length+' UTC dates through '+asOf+'.');
