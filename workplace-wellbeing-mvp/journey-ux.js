// Mobile onboarding interactions. Values are committed only by explicit user input.
const ratingPath = 'M36.2 123.8 A62 62 0 1 1 123.8 123.8';
function ratingMarkup(value) {
  const selected = Number.isInteger(value) && value >= 1 && value <= 10;
  const v = selected ? value : 5;
  const fraction = (v - 1) / 9;
  const angle = (135 + 270 * fraction) * Math.PI / 180;
  return `<div class="rating-panel"><div class="rating-dial ${selected?'has-value':''}" data-rating-dial role="slider" tabindex="0" aria-labelledby="rating-question" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${v}" aria-valuetext="${selected?v+' out of 10':'Not yet rated; adjust to select'}">
    <svg viewBox="0 0 160 160" aria-hidden="true"><path class="rating-track" d="${ratingPath}" pathLength="100"/><path class="rating-fill" d="${ratingPath}" pathLength="100" style="stroke-dasharray:${selected?fraction*100:0} 100"/><circle class="rating-thumb" cx="${80+62*Math.cos(angle)}" cy="${80+62*Math.sin(angle)}" r="8"/></svg>
    <div class="rating-value" aria-hidden="true"><strong>${selected?v:'–'}</strong><span>${selected?'out of 10':'Choose a rating'}</span></div>
    <span class="rating-min">1</span><span class="rating-max">10</span></div>
    <div class="rating-endpoints"><span>Not at all</span><span>Very much</span></div>
    <div class="rating-adjust"><button type="button" data-rating-adjust="-1" aria-label="Decrease rating" ${selected&&v===1?'disabled':''}>−</button><span>Drag or tap the arc<br><small>or adjust with + / −</small></span><button type="button" data-rating-adjust="1" aria-label="Increase rating" ${selected&&v===10?'disabled':''}>+</button></div></div>`;
}
assessment = function() {
  const q = questions[state.questionIndex];
  return shell(`<section class="narrow assessment-v2"><div class="step-meta"><span>Work balance</span><span>${state.questionIndex+1} of ${questions.length}</span></div><div class="progress"><span style="width:${(state.questionIndex+1)/questions.length*100}%"></span></div><p class="eyebrow">${q[1]}</p><h1 id="rating-question">${q[2]}</h1><p class="lead">Choose the number that best reflects how work feels right now.</p>${ratingMarkup(state.answers[state.questionIndex])}<div class="guided-footer"><div class="nav-row">${button('Back',state.questionIndex?'previous':'rating-back','secondary')}${button(state.questionIndex===9?'See my snapshot':'Continue','next','primary',!state.answers[state.questionIndex])}</div></div></section>`);
};
function updateRating(value) {
  const v = Math.max(1,Math.min(10,Math.round(value)));
  state.answers[state.questionIndex] = v; save();
  const dial = document.querySelector('[data-rating-dial]'); if(!dial) return;
  const fraction=(v-1)/9, angle=(135+270*fraction)*Math.PI/180;
  dial.classList.add('has-value'); dial.setAttribute('aria-valuenow',v); dial.setAttribute('aria-valuetext',`${v} out of 10`);
  dial.querySelector('.rating-value strong').textContent=v; dial.querySelector('.rating-value span').textContent='out of 10';
  dial.querySelector('.rating-fill').style.strokeDasharray=`${fraction*100} 100`;
  const thumb=dial.querySelector('.rating-thumb'); thumb.setAttribute('cx',80+62*Math.cos(angle));thumb.setAttribute('cy',80+62*Math.sin(angle));
  document.querySelector('[data-action="next"]').disabled=false;
  document.querySelector('[data-rating-adjust="-1"]').disabled=v===1;document.querySelector('[data-rating-adjust="1"]').disabled=v===10;
}
function ratingFromPointer(event,dial) {
  const r=dial.getBoundingClientRect();const x=event.clientX-r.left-r.width/2,y=event.clientY-r.top-r.height/2;
  if(Math.hypot(x,y)<r.width*.20)return;
  let travel=((Math.atan2(y,x)*180/Math.PI-135)+360)%360;
  if(travel>270)travel=travel>315?0:270;
  updateRating(1+travel/270*9);
}
document.addEventListener('pointerdown',e=>{const dial=e.target.closest('[data-rating-dial]');if(!dial)return;dial.setPointerCapture(e.pointerId);ratingFromPointer(e,dial);});
document.addEventListener('pointermove',e=>{const dial=e.target.closest('[data-rating-dial]');if(dial?.hasPointerCapture(e.pointerId))ratingFromPointer(e,dial);});
document.addEventListener('keydown',e=>{if(!e.target.matches('[data-rating-dial]'))return;const v=state.answers[state.questionIndex]||5;const values={ArrowRight:v+1,ArrowUp:v+1,ArrowLeft:v-1,ArrowDown:v-1,Home:1,End:10};if(e.key in values){e.preventDefault();updateRating(values[e.key]);}});

const reflectionSteps=[
  {key:'drains',title:'What drains your energy at work?',hint:'Choose anything that feels familiar.'},
  {key:'restores',title:'What helps you recharge at work?',hint:'Think about the moments that give you a little energy back.'},
  {key:'improvement',title:'What would make your working day better?',hint:'Choose what would make the biggest difference for you.'}
];
function reflectionStepIndex(){return Math.max(0,Math.min(2,Number(state.reflectionStep)||0));}
function otherReflection(key){
 const value=state.reflections.custom?.[key]??(key==='improvement'?state.reflections.notes:'')??'';
 const filled=!!value.trim();
 return `<details class="other-entry" ${filled?'open':''}>
 <summary>Other (optional)<span class="option-check" aria-hidden="true"></span></summary>
 <textarea data-custom-reflection="${key}" maxlength="1000" aria-label="Other response" placeholder="A few words are enough.">${esc(value)}</textarea></details>`;
}
document.addEventListener('click',e=>{
 const summary=e.target.closest('.other-entry summary');
 if(!summary)return;
 e.preventDefault();
 const box=summary.parentElement;
 box.open=!box.open;
 if(box.open){
  const field=box.querySelector('textarea');
  field.focus({preventScroll:true});
  field.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
});
document.addEventListener('input',e=>{
 const key=e.target.dataset.customReflection;
 if(!reflectionSteps.some(step=>step.key===key))return;
 const value=clean(e.target.value.replace(/\r?\n/g,' '),1000);
 state.reflections.custom={...state.reflections.custom,[key]:value};
 if(key==='improvement')state.reflections.notes=value;
 state.reflections[key]=state.reflections[key].filter(t=>t!=='Other');
 if(value.trim())state.reflections[key].push('Other');
 save();
});
reflection=function(){
  const i=reflectionStepIndex();const step=reflectionSteps[i];const selected=state.reflections[step.key];
  return shell(`<section class="narrow reflection-v2"><div class="step-meta"><span>Personal reflection · Optional</span><span>${i+1} of 3</span></div><nav class="reflection-steps" aria-label="Reflection steps">${reflectionSteps.map((s,n)=>`<button type="button" data-ref-step="${n}" aria-label="Step ${n+1}: ${s.title}" ${n===i?'aria-current="step"':''} class="${n===i?'active':n<i?'visited':''}"></button>`).join('')}</nav><div class="reflection-content"><h1 tabindex="-1" id="reflection-heading">${step.title}</h1><p class="lead">${step.hint} Select as many as you like.</p><div class="reflection-options" aria-label="${step.title}">${tagGroups[step.key].map(t=>`<button type="button" class="reflection-option ${selected.includes(t)?'selected':''}" data-tag="${step.key}|${esc(t)}" aria-pressed="${selected.includes(t)}"><span>${esc(t)}</span><span class="option-check" aria-hidden="true"></span></button>`).join('')}</div>${otherReflection(step.key)}<p class="reflection-private">Private to you. You can skip any question.</p></div><div class="guided-footer"><div class="nav-row">${button('Back','reflection-back','secondary')}${button(i===2?'Begin my journey':'Continue','reflection-next')}</div><button class="text skip-reflection" data-action="reflection-skip">Skip this question</button></div></section>`);
};
function moveReflection(index){state.reflectionStep=index;save();render();window.scrollTo(0,0);document.querySelector('#reflection-heading')?.focus({preventScroll:true});}
function finishReflection(){state.journeyStarted=false;setScreen('begin-journey');}
document.addEventListener('input',e=>{if(e.target.id==='reflection-notes'){state.reflections.notes=clean(e.target.value,1000);save();}});
document.addEventListener('click',e=>{
  const adjust=e.target.closest('[data-rating-adjust]');if(adjust){updateRating((state.answers[state.questionIndex]||5)+Number(adjust.dataset.ratingAdjust));return;}
  const step=e.target.closest('[data-ref-step]');if(step){moveReflection(Number(step.dataset.refStep));return;}
  const tag=e.target.closest('.reflection-option[data-tag]');if(tag){e.stopImmediatePropagation();const [key,value]=tag.dataset.tag.split('|');const values=state.reflections[key];const selected=!values.includes(value);state.reflections[key]=selected?[...values,value]:values.filter(x=>x!==value);save();tag.setAttribute('aria-pressed',String(selected));tag.classList.toggle('selected',selected);return;}
  const a=e.target.closest('[data-action]')?.dataset.action;
  if(a==='reflection'){state.reflectionStep=0;save();return;}
  if(a==='rating-back'){e.stopImmediatePropagation();setScreen('auth');return;}
  if(a==='reflection-back'){e.stopImmediatePropagation();if(reflectionStepIndex()===0)setScreen('focus');else moveReflection(reflectionStepIndex()-1);return;}
  if(a==='reflection-next'||a==='reflection-skip'){e.stopImmediatePropagation();if(reflectionStepIndex()===2)finishReflection();else moveReflection(reflectionStepIndex()+1);}
},true);

// Growth celebrates cumulative self-care, never mood scores, perfect streaks or productivity.
function growthStage(count){return count>=15?3:count>=5?2:count>=1?1:0;}
const growthStages=[{title:'Beginning',next:1},{title:'Recovering',next:5},{title:'Blooming',next:15},{title:'Flourishing',next:null}];
tree=function(){const count=state.sessions.length;const i=growthStage(count);const stage=growthStages[i];const start=[0,1,5,15][i];const percentage=stage.next?100*(count-start)/(stage.next-start):100;
  return `<section class="garden-card" aria-label="Your tree: ${stage.title}. ${count} practices completed"><div class="garden-art stage-${i}" role="img" aria-label="${['A small sapling','A young leafy tree','A flowering tree','A flourishing mature tree'][i]}"></div><div class="garden-info"><div><p class="garden-kicker">My tree</p><h2>${stage.title}</h2></div><div class="garden-count"><strong>${count}</strong><span>${count===1?'practice':'practices'}</span></div></div><div class="garden-progress" aria-hidden="true"><span style="width:${percentage}%"></span></div><p class="garden-caption">${stage.next?`${stage.next-count} ${stage.next-count===1?'practice':'practices'} until ${growthStages[i+1].title.toLowerCase()}.`:'Your tree is flourishing. Keep making space for yourself.'} No progress is lost on rest days.</p></section>`;};
render();
