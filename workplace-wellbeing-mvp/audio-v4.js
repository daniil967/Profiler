// Audio recordings are local, same-origin AAC assets; only Mindful Eating has guided audio.
const audioTracks=Object.freeze({
  3:{src:'audio/mindful-eating-3.m4a',seconds:220.90666666666667},
  6:{src:'audio/mindful-eating-6.m4a',seconds:393.024},
  15:{src:'audio/mindful-eating-15.m4a',seconds:870.8179591836735}
});
const bodyTracks={5:{src:"audio/body-5.m4a",seconds:318.784},15:{src:"audio/body-15.m4a",seconds:879.68}};
function audioTrack(s){if(s?.id==="body-scan")return bodyTracks[s.duration];return s?.id==='mindful-lunch'?audioTracks[s.duration]:null;}
function audioClock(seconds){return formatTime(Math.max(0,Math.round(seconds)));}
const priorPracticeIntro=practiceIntro, priorPractice=practice, priorAudioRender=render;
practiceIntro=function(){
  const s=state.activePractice,p=activePractice(),t=audioTrack(s);
  if(!p||!t)return priorPracticeIntro();
  return shell(`<section class="narrow practice-screen practice-intro-v3 audio-intro"><p class="eyebrow">Guided audio</p><h1>${p.title}</h1><p class="lead">${p.text}</p><p class="question-label">Choose your practice length</p><div class="audio-lengths" role="group" aria-label="Practice length">${(s.id==="body-scan"?[5,15]:[3,6,15]).map(n=>`<button class="audio-length ${s.duration===n?'selected':''}" data-audio-length="${n}" aria-pressed="${s.duration===n}"><strong>${n} min</strong><span>${audioClock(audioTrack({...s,duration:n}).seconds)}</span></button>`).join('')}</div><p class="audio-hint">${s.id==="body-scan"?"Settle into a comfortable position, seated or lying down.":"Get your food ready and find a comfortable place."}</p>${button('Start guided practice','begin-timer')}${button('Choose another practice','replace-practice','secondary')}${button('Back','home','text')}</section>`);
};
practice=function(){
  const s=state.activePractice,p=activePractice(),t=audioTrack(s);
  if(!p||!t||s.textOnly)return priorPractice();
  const position=Math.min(t.seconds,Number(s.audioPosition)||0);
  return shell(`<section class="narrow practice-screen audio-session"><p class="eyebrow">Guided audio · ${s.duration} min</p><h1>${p.title}</h1><p class="lead">Settle in and follow the recording at your own pace.</p><div class="audio-player"><div class="audio-symbol" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none"><path d="M12 32h4m5-10v20m7-29v38m8-45v52m8-38v24m7-13h4" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></div><div class="timer" id="audio-remaining">${audioClock(t.seconds-position)}</div><div class="audio-progress-track" role="progressbar" aria-label="Playback progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(position/t.seconds*100)}"><div id="audio-progress" style="width:${position/t.seconds*100}%"></div></div><div class="audio-times"><span id="audio-elapsed">${audioClock(position)}</span><span id="audio-total">${audioClock(t.seconds)}</span></div><audio id="guided-audio" preload="metadata" src="${t.src}" aria-label="Guided practice audio"></audio><p id="audio-status" role="status" aria-live="polite">Ready when you are.</p><button class="primary audio-play" data-audio-action="toggle" id="audio-play">Play audio</button><button class="secondary audio-fallback" data-audio-action="fallback" id="audio-fallback" hidden>Continue without audio</button></div><p class="audio-hint">You can put your phone down while listening.</p><button class="secondary audio-stop" data-action="stop-practice">Exit without completing</button></section>`);
};
let boundAudio=null;
function updateAudioProgress(el,s,force=false){
  if(state.activePractice!==s||state.screen!=='practice')return;
  const track=audioTrack(s);const total=Number.isFinite(el.duration)&&el.duration>0?el.duration:track.seconds;
  const pos=Math.min(total,Math.max(0,el.currentTime||0));
  const progress=Math.min(100,Math.round(pos/total*100));
  const rem=document.querySelector('#audio-remaining'),elapsed=document.querySelector('#audio-elapsed'),duration=document.querySelector('#audio-total'),bar=document.querySelector('#audio-progress');
  if(rem)rem.textContent=audioClock(total-pos);if(elapsed)elapsed.textContent=audioClock(pos);if(duration)duration.textContent=audioClock(total);
  if(bar){bar.style.width=progress+'%';bar.parentElement.setAttribute('aria-valuenow',String(progress));}
  if(force||Math.abs((s.audioPosition||0)-pos)>=2){s.audioPosition=pos;save();}
}
function audioStatus(message,label,failure=false){
  const status=document.querySelector('#audio-status'),play=document.querySelector('#audio-play'),fallback=document.querySelector('#audio-fallback');
  if(status)status.textContent=message;if(play)play.textContent=label;if(fallback)fallback.hidden=!failure;
}
function bindPracticeAudio(){
  const el=document.querySelector('#guided-audio'),s=state.activePractice;
  if(!el||!audioTrack(s)||el===boundAudio)return;
  boundAudio=el;
  const valid=()=>state.activePractice===s&&state.screen==='practice'&&boundAudio===el;
  el.addEventListener('loadedmetadata',()=>{if(!valid())return;const pos=Number(s.audioPosition)||0;if(pos>0&&pos<el.duration)el.currentTime=pos;updateAudioProgress(el,s);});
  el.addEventListener('playing',()=>{if(valid()){audioStatus('Playing','Pause audio');if(typeof logAudio==='function')logAudio(s,false)}});
  el.addEventListener('waiting',()=>{if(valid()&&!el.paused)audioStatus('Loading audio…','Pause audio');});
  el.addEventListener('pause',()=>{if(valid()&&!el.ended){updateAudioProgress(el,s,true);audioStatus('Paused','Resume audio');}});
  el.addEventListener('timeupdate',()=>{if(valid())updateAudioProgress(el,s);});
  el.addEventListener('error',()=>{if(valid())audioStatus('Audio could not load. Try again or continue without audio.','Retry audio',true);});
  el.addEventListener('ended',()=>{if(valid()){if(typeof logAudio==='function')logAudio(s,true);updateAudioProgress(el,s,true);finishPractice('completed');}});
}
function playPracticeAudio(){
  const el=document.querySelector('#guided-audio');if(!el)return;
  if(el.error){const s=state.activePractice;el.load();if(s?.audioPosition)el.addEventListener('loadedmetadata',()=>{if(state.activePractice===s)el.currentTime=Math.min(s.audioPosition,el.duration||s.audioPosition);},{once:true});}
  audioStatus('Loading audio…','Pause audio');
  if(typeof setTimeout==='function')setTimeout(()=>{if(el===boundAudio&&el.readyState<3&&!el.paused)audioStatus('Still loading. You can switch to text.','Pause audio',true)},9000);
  Promise.resolve(el.play()).catch(()=>{if(el===boundAudio&&state.screen==='practice')audioStatus('Could not start playback. Tap to try again.','Play audio',true);});
}
function beginAudioPractice(){
  const s=state.activePractice;s.started=true;s.deadline=null;s.audioPosition=0;setScreen('practice');playPracticeAudio();
}
render=function(){
  if(boundAudio){if(state.screen==='practice'&&state.activePractice&&document.querySelector('#guided-audio')===boundAudio&& !state.activePractice.textOnly){return;}const old=boundAudio;boundAudio=null;old.pause();}
  priorAudioRender();bindPracticeAudio();
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-audio-length],[data-audio-action]');if(!el)return;
  e.stopImmediatePropagation();
  const s=state.activePractice;if(!audioTrack(s))return;
  if(el.hasAttribute('data-audio-length')){const n=Number(el.dataset.audioLength);if(audioTrack({...s,duration:n}))pickPractice({...activePractice(),duration:n});return;}
  const a=el.dataset.audioAction,media=document.querySelector('#guided-audio');
  if(a==='toggle'&&media){if(media.paused||media.error)playPracticeAudio();else media.pause();}
  if(a==='fallback'){const t=audioTrack(s);s.textOnly=true;s.remaining=Math.max(1,Math.ceil(t.seconds-(s.audioPosition||0)));s.deadline=Date.now()+s.remaining*1000;save();render();}
},true);
render();
