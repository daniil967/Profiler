import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const files=await Promise.all(['app.js','journey-ux.js','pilot-v3.js','audio-v4.js'].map(p=>readFile(new URL('../'+p,import.meta.url),'utf8')));
function setup(){
 const root={innerHTML:''},listeners={};const media={duration:393.024,currentTime:0,paused:true,ended:false,addEventListener(n,f){listeners[n]=f},play(){this.paused=false;listeners.playing?.();return Promise.resolve()},pause(){this.paused=true;listeners.pause?.()}};
 const c=vm.createContext({window:{scrollTo(){}},localStorage:{getItem(){return null},setItem(){}},document:{querySelector(s){return s==='#app'?root:s==='#guided-audio'&&root.innerHTML.includes('id="guided-audio"')?media:null},addEventListener(){}},console});
 vm.runInContext(files.join('\n'),c);return {root,media,listeners,run:code=>vm.runInContext(code,c)};
}
test('Mindful Eating offers 3, 6, 15 with exact audio timestamps; other 5-minute practices remain',()=>{
 const {root,run}=setup();assert.equal(run("catalog[0].durations.join(',')"),'6,3,15');assert.equal(run("catalog.filter(p=>p.durations.includes(5)).length>0"),true);
 run("pickPractice({...catalog[0],duration:6})");for(const t of ['03:41','06:33','14:31'])assert.match(root.innerHTML,new RegExp(t));assert.match(root.innerHTML,/Start guided practice/);
 for(const n of [3,6,15]){run('state.activePractice=null;pickPractice({...catalog[0],duration:'+n+'})');assert.equal(run('audioTrack(state.activePractice).src'), 'audio/mindful-eating-'+n+'.m4a');}
});
test('audio playback is synchronized, pause does not complete, end completes exactly once',()=>{
 const {root,media,listeners,run}=setup();run("pickPractice({...catalog[0],duration:6});beginAudioPractice()");assert.match(root.innerHTML,/06:33/);assert.equal(media.paused,false);media.currentTime=120;listeners.timeupdate();assert.equal(run('state.activePractice.audioPosition'),120);media.pause();assert.equal(run('completedSessions().length'),0);assert.equal(run('state.activePractice.deadline'),null);media.currentTime=393.024;media.ended=true;listeners.ended();assert.equal(run('completedSessions().length'),1);listeners.ended();assert.equal(run('completedSessions().length'),1);assert.equal(run('state.screen'),'feedback');
});
test('all three AAC assets have fast-start metadata and correct container duration',async()=>{
 for(const [n,seconds] of [[3,220.9067],[6,393.024],[15,870.818]]){
  const b=await readFile(new URL('../dist/client/audio/mindful-eating-'+n+'.m4a',import.meta.url));const rootSize=b.readUInt32BE(0);assert.equal(b.toString('ascii',rootSize+4,rootSize+8),'moov');
  const start=b.indexOf(Buffer.from('mvhd'))+4;const v=b[start];const off=v?20:12;const scale=b.readUInt32BE(start+off);const duration=v?Number(b.readBigUInt64BE(start+off+4)):b.readUInt32BE(start+off+4);assert.ok(Math.abs(duration/scale-seconds)<0.01);
 }
});

