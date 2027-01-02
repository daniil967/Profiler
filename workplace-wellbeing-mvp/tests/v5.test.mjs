import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync as read} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../worker/index.js';
const src=['app.js','journey-ux.js','pilot-v3.js','audio-v4.js','experience.js','analytics.js'].map(f=>read(f,'utf8')).join('\n');
function setup(){
 const root={innerHTML:''},events=[];
 const c=vm.createContext({URLSearchParams,location:{search:''},queueMicrotask:fn=>fn(),window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},document:{querySelector(k){return k==='#app'?root:k==='[data-action="next"]'?{}:null},querySelectorAll(){return []},addEventListener(k,f,capture){if(k==='click')events.push({f,capture})}},console});
 const run=x=>vm.runInContext(x,c);run(src);
 function click(dataset){let stop=false;const el={dataset,hasAttribute(k){return false},closest(sel){return Object.keys(dataset).some(k=>sel.includes('[data-'+k+']'))?el:null}};for(const {f} of [...events].sort((a,b)=>Number(!!b.capture)-Number(!!a.capture))){f({target:el,stopImmediatePropagation(){stop=true}});if(stop)break}}
 return {root,run,click}
}
test('all ten screens, back, skip manager, edit and finish',()=>{
 const {root,run,click}=setup();run("setScreen('assessment')");
 for(let i=0;i<10;i++){assert.equal(run('state.questionIndex'),i);assert.match(root.innerHTML,/data-action="next" disabled/);if(i<3)run('updateRating(7)');else click({choice:i===4?'4':'2'});if(i===7){click({action:'previous'});assert.match(root.innerHTML,/aria-pressed="true"/);click({action:'next'})}click({action:'next'})}
 assert.equal(run('state.screen'),'results');assert.equal(run('scoreCategories().relationships'),7);assert.equal(run('state.assessment.labels[7]'),'Mostly focused');assert.equal(run('stageToday()'),0);
});
test('five guided tracks, corresponding local assets, stopped sessions and duplicate days',()=>{
 const {run,root}=setup();for(const [id,n] of [['body-scan',5],['body-scan',15],['mindful-lunch',3],['mindful-lunch',6],['mindful-lunch',15]]){
 run("pickPractice({...catalog.find(p=>p.id==='"+id+"'),duration:"+n+"})");assert.match(root.innerHTML,/Start guided practice/);const asset=run('audioTrack(state.activePractice).src');assert.ok(read(asset).length>1000000);run("finishPractice('stopped')")}
 assert.equal(run('stageToday()'),0);for(const [d,i] of [[1,0],[3,1],[12,2],[28,3]])assert.equal(run("state.sessions=Array.from({length:"+d+"},(_,j)=>({completedAt:new Date(2026,1,j+1).toISOString()}));state.sessions.push(...state.sessions);stageToday()"),i);
});
test('shared play ledger deduplicates resumes and rejects unauthorised reads',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(read('drizzle/0000_audio.sql','utf8'));const env={DB:{prepare(sql){return {bind:(...args)=>({run:()=>db.prepare(sql).run(...args)})}}}};
 const url='https://example.test/api/audio';
 assert.equal((await worker.fetch(new Request(url),env)).status,401);
 for(const finished of [false,false,true,false])assert.equal((await worker.fetch(new Request(url,{method:'POST',headers:{origin:'https://example.test','content-type':'application/json'},body:JSON.stringify({track:'body-5',origin:'library',id:'practice-1234567890123-abcdefg',finished})}),env)).status,200);
 assert.equal(db.prepare('SELECT count(*) as n FROM audio_plays WHERE finished=1').get().n,1);
});
test('only one Other field per step, including restored notes',()=>{
 const {run,root}=setup();
 run("state.screen='reflection';state.reflections.custom={drains:'One & two'};render()");
 for(let i=0;i<3;i++){
  run('moveReflection('+i+')');
  assert.equal(root.innerHTML.match(/<textarea/g)?.length,1);
  assert.doesNotMatch(root.innerHTML,/data-tag="[^"]+\|Other"/);
  if(!i)assert.match(root.innerHTML,/One &amp; two/);
 }
});
test('exit goes home without progress and completion opens feedback',()=>{
 const {run}=setup();
 run("pickPractice(recommend('good',2));finishPractice('stopped')");
 assert.equal(run('state.screen'),'home');
 assert.equal(run('completedSessions().length'),0);
 run("pickPractice(recommend('good',2));finishPractice('completed')");
 assert.equal(run('state.screen'),'feedback');
 assert.equal(run('completedSessions().length'),1);
});
