function logAudio(s,finished){
 const track=audioTrack(s).src.split('/').pop().split('.')[0];
 const origin=['library','home','progress','reset'].includes(s.source)?s.source:'intro';
 if(!finished&&s.playLogged)return;
 fetch('/api/audio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({track,id:s.sessionId,origin,finished}),keepalive:true}).then(r=>{if(r.ok)s.playLogged=true}).catch(()=>{});
}
const originalAdmin=admin;
admin=()=>originalAdmin().replace('</section>','<h2>Audio library</h2><div id="stats5" aria-live="polite">Loading play counts…</div></section>');
const statsRender=render;
render=function(){statsRender();const box=document.querySelector('#stats5');if(box)loadStats(box)};
async function loadStats(box,key=""){
 try{
 const r=await fetch('/api/audio',{headers:{'x-pilot-key':key},cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(r.status===401||r.status===403){box.innerHTML=(r.status===403?'Access denied. ':'')+'<label>Admin key<input type="password" id="pilot-key" autocomplete="off"></label><button data-reload class="secondary">Unlock pilot tools</button>';return}
 if(!r.ok)throw Error();
 const data=await r.json();if(key&&typeof unlockPrompt==='function')unlockPrompt(key);
 const names={home:'Home',intro:'First practice',library:'Practices',reset:'Reset',progress:'Journey'};
 box.innerHTML=[...Object.values(audioTracks),...Object.values(bodyTracks)].map(t=>{
 const key=t.src.split('/').pop().split('.')[0],rows=data.filter(x=>x.track===key),total=rows.reduce((n,x)=>n+x.plays,0),done=rows.reduce((n,x)=>n+x.completed,0);
 const p=catalog.find(p=>p.durations.some(duration=>audioTrack({...p,duration})===t));
 return `<article class="track5"><strong>${p?.title||'Unassigned'} · ${audioClock(t.seconds)}</strong><p>${key}.m4a</p><p>${p?'Linked to practice intro and player':'Unused'}</p><p>${total} plays · ${done} completed · ${total?Math.round(100*done/total)+'%':'—'}</p><small>${rows.map(x=>names[x.origin]+' '+Number(x.plays)).join(' · ')||'No plays recorded'}</small></article>`
 }).join('')+'<button class="secondary" data-reload>Lock dashboard</button>';
 }catch{box.innerHTML='Counts unavailable. <button class="secondary" data-reload>Try again</button>'}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-reload]')&&typeof lockPrompt==="function")lockPrompt();if(e.target.closest('[data-reload]'))loadStats(document.querySelector('#stats5'),document.querySelector('#pilot-key')?.value.trim()||'')});
if(new URLSearchParams(location.search).has('admin'))setScreen('admin');else if(state.screen==='admin')render();
