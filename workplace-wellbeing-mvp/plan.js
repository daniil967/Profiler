// Recovery review. Only the accepted plan can supply a weekly suggestion.
const api8=async(route,data)=>{
 const r=await fetch('/api/coach/'+route,{method:data?'POST':'GET',cache:'no-store',headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(22000)});
 if(!r.ok)throw Error(String(r.status));return r.json();
};
const context8=()=>{
 const a=state.assessment||state.answers,r=state.reflections;
 const fields={answers:prompts5.map((_,i)=>a[i]??null),focus:[...state.focus],feedback:state.corrections||[],previous:state.plan?JSON.stringify(state.plan).slice(0,2400):''};
 for(const k of ['drains','restores','improvement']){
  fields[k]=r[k].filter(x=>x!=='Other');
  const note=r.custom?.[k]??(k==='improvement'?r.notes:'');
  if(note?.trim())fields[k].push(note.trim());
 }
 return fields;
};
const habits8={
 workload:[['Before opening your inbox, choose one task to finish first.','priority-reset'],['As you close your laptop, note where to start tomorrow and leave the rest for then.','end-work-ritual']],
 clarity:[['Before switching tasks, name the next small step and close one unrelated tab.','priority-reset'],['After a meeting, pause for one breath and choose what needs your attention next.','between-meetings']],
 relationships:[['In your next conversation, let the other person finish and reflect one point back.','mindful-listening'],['Before a check-in, choose one thing you want to clarify and ask about it directly.','prepare-conversation']],
 recovery:[['As you sit down for lunch, put the screen aside for the first few bites.','mindful-lunch'],['At your next pause, feel your feet on the floor and notice where your body is supported.','body-scan']],
 joy:[['At the end of the day, recall one moment you enjoyed, however small.','gratitude'],['When you finish a task, pause to acknowledge one thing you did well.','acknowledge-effort']]
};
function localPlan8(d){
 const a=d.answers,latest=d.feedback.at(-1),all=d.feedback.join(' ').toLowerCase();
 const habit=k=>{
  let i=Number(({workload:a[1]<a[0],clarity:d.drains.includes('Constant meetings'),relationships:a[4]!=null&&a[4]<a[5],recovery:!d.restores.includes('A proper lunch break'),joy:d.improvement.includes('More recognition')})[k]);
  if(latest)i=(i+d.feedback.length)%2;
  let [action,practice]=habits8[k][i];
  if(k==='recovery'&&/walk/i.test(d.restores.join(' '))&&!latest){action='On your next walk away from your desk, notice the rhythm of your first few steps.';practice='mindful-walking'}
  if(k==='recovery'&&/no lunch|avoid lunch|skip lunch/.test(all))[action,practice]=habits8.recovery[1];
  return {action,practice};
 };
 const phrase=x=>x.slice(0,2).map(v=>v.slice(0,60)).join(' and ');
 const ix=a.map((v,i)=>[v,i]).filter(([v,i])=>v&&questions[i]&&d.focus.includes(questions[i][0])).sort((x,y)=>x[0]-y[0])[0];
 const metric=['managing your workload','switching off','starting the week refreshed'];
 const lines=[ix?(ix[1]<3?'You rated '+metric[ix[1]]+' '+ix[0]+'/10.':'You described '+areas[questions[ix[1]][0]].toLowerCase()+' as “'+(choices5[ix[1]-3][[1,4,7,10].indexOf(ix[0])]||ix[0]+'/10')+'”.'):'',d.drains.length?'What takes energy: '+phrase(d.drains)+'.':'',d.restores.length?'What helps: '+phrase(d.restores)+'.':'',d.improvement.length?'You’d like '+phrase(d.improvement)+'.':''];
 const support=/meeting|workload|tasks|priorities|interruptions/.test([...d.drains,...d.improvement].join(' ').toLowerCase())?'Your team can agree on what can wait when priorities compete. A pause alone cannot change the workload.':'Your team can help protect break time and make space to raise concerns during existing check-ins.';
 return {summary:latest?'Your correction: “'+latest.slice(0,220)+'” '+lines.slice(1).filter(Boolean).join(' '):lines.filter(Boolean).join(' '),first:habit(d.focus[0]),second:habit(d.focus[1]),support};
}
let request8=0,loading8=false;
const b8=(label,act,cls='primary')=>'<button class="'+cls+'" data-plan="'+act+'">'+label+'</button>';
function reviewPlan(){
 state.reviewMode='loading';state.planApproved=false;state.draft8='';setScreen('review');
 generate8();
}
finishReflection=reviewPlan;
async function generate8(){
 const id=++request8,d=context8();let result,ai=false;
 try{
  const status=await api8('status');
  if(status.enabled){
   const timer=setTimeout(()=>{
    if(id!==request8||state.screen!=='review'||state.reviewMode!=='loading')return;
    document.querySelector('.plan8 progress')?.insertAdjacentHTML('beforebegin','<img class="wait9" src="stage-0.png" alt="">');
   },1200);
   try{result=await api8('generate',d);ai=true}finally{clearTimeout(timer)}
  }
 }catch{}
 if(id!==request8||state.screen!=='review')return;
 state.plan=result||localPlan8(d);state.planAI=ai;state.reviewMode='read';setScreen('review');
}
const currentHabit=()=>state.plan?.[state.currentWeek?.week%2===0?'second':'first'];
function weeklyPractice(){
 const p=state.planApproved&&catalog.find(x=>x.id===currentHabit()?.practice);
 return p?{...p,duration:p.durations[0]}:recommend();
}
function weekCard(){
 const w=state.currentWeek;
 if(!state.planApproved||!w)return '';
 return `<article class="week8"><p class="eyebrow">Week ${w.week} of 6 · ${esc(weekThemes[w.week-1])}</p><p>${esc(w.cue)}</p><strong>${esc(currentHabit().action)}</strong></article>`;
}
async function unlock8(accept=false){
 if(loading8)return;
 loading8=true;
 const token=state.planToken||crypto.randomUUID();state.planToken=token;save();
 const status=document.querySelector('#status8');if(status)status.textContent='Checking this week…';
 try{
  const data=await api8('week',{token,start:accept});
  if(token!==state.planToken||accept&&state.screen!=='review')return;
  state.currentWeek=data;state.journeyStart=new Date(data.started).toISOString();
  if(accept){state.planApproved=true;state.reviewMode='read';state.journeyStarted=false;setScreen('begin-journey')}
  else {save();if(['home','progress','begin-journey'].includes(state.screen))render()}
 }catch{
  if(status)status.textContent='Couldn’t connect. Please try again.';
 }finally{loading8=false}
}
function reviewPage(){
 const p=state.plan;
 const top='<section class="narrow plan8"><p class="eyebrow">Your recovery plan</p>';
 if(state.reviewMode==='loading')return shell(top+'<h1 role="status">Putting your answers together…</h1><progress aria-label="Preparing your plan"></progress>'+b8('Back to reflections','back','text')+'</section>');
 if(state.reviewMode==='edit')return shell(top+`<h1>What did we miss?</h1><label for="correction8">What feels inaccurate or would you change?</label><textarea id="correction8" maxlength="600" placeholder="A few words are enough.">${esc(state.draft8||'')}</textarea><p class="hint8">Your feedback stays with this plan, even if you restart the questions. Leave out names and confidential details.</p>
 <p role="status" id="status8"></p>${b8('Regenerate my plan','again')}${b8('Restart questionnaire','restart','secondary')}${b8('Back to my plan','read','text')}</section>`);
 const row=(h,i)=>{
  const practice=catalog.find(x=>x.id===h.practice);
  return `<article class="habit8"><h2>${esc(areas[state.focus[i]])}</h2><p>${esc(h.action)}</p>${practice?'<small>Try '+esc(practice.title)+' · '+practice.durations[0]+' min</small>':''}</article>`;
 };
 return shell(top+`<h1>Does this sound like you?</h1><p class="summary8">${esc(p.summary)}</p>
 ${row(p.first,0)}${row(p.second,1)}
 <div class="support8"><strong>Where your team can help</strong><p>${esc(p.support)}</p></div>

 ${state.corrections?.length?'<details><summary>Saved feedback ('+state.corrections.length+')</summary>'+state.corrections.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':''}
 <p id="status8" role="status"></p><div class="vote8">${b8('Yes, I agree','agree')}${b8('Not quite','edit','secondary')}</div>${b8('Review my answers','back','text')}</section>`);
}
const originalRender8=render,progress8=progress,home8=showHome,intro8=journeyIntro,admin8=admin,week8=journeyWeek,reflect8=reflection;
journeyWeek=(at=Date.now())=>state.planApproved&&state.currentWeek?state.currentWeek.week:week8(at);
reflection=()=>reflect8().replace('Private to you. You can skip any question.','You can skip any question.').replace('<p class="reflection-private">',reflectionStepIndex()===2?'<p class="hint8">When AI is enabled, your answers and corrections go to OpenAI to prepare your plan. Leave out identifying details.</p><p class="reflection-private">':'<p class="reflection-private">');
showHome=()=>home8().replace(tree(),tree()+weekCard());
journeyIntro=()=>intro8().replace(tree(),'').replace('<p class="lead">Your seed grows as you make time for practice across the weeks.</p>','').replace('<p class="eyebrow">Your journey begins</p>','').replace('<div class="focus-pills">',weekCard()+'<div class="focus-pills">');
progress=()=>progress8().replace('<div class="journey-timeline">','<div class="journey-timeline">'+(state.planApproved?weekCard():b8('Create my recovery plan','existing','secondary'))).replace(/<h2>[^<]+<\/h2>(?=<div class="theme-row)/,state.planApproved?'':'$&');
admin=()=>admin8().replace('<h1>People and progress</h1>', '<h1>Pilot admin</h1><section class="card prompt9"><h2>Recovery plan prompt</h2><div id="prompt8"><p role="status">Loading coaching instructions…</p></div></section>');
render=function(){
 if(state.screen==='review'){document.querySelector('#app').innerHTML=reviewPage();return}
 originalRender8();if(state.screen==='admin')loadPrompt9();
};
function retain8(){
 const note=state.draft8?.trim();
 if(!note)return false;
 state.corrections??=[];
 if(state.corrections.length>=40){document.querySelector('#status8').textContent='Feedback history is full. Review your answers to make further changes.';return false}
 state.corrections.push(note);state.draft8='';save();return true;
}
document.addEventListener('input',e=>{if(e.target.id==='correction8'){state.draft8=e.target.value.slice(0,600);save()}});
document.addEventListener('click',e=>{
 const act=e.target.closest('[data-plan]')?.dataset.plan;
 if(!act||loading8&&state.screen==='review')return;
 if(act==='existing'){state.editingFocus=false;state.reflectionStep=0;setScreen(state.focus.length===2?'reflection':'focus')}
 if(act==='agree')unlock8(true);
 if(act==='back'){request8++;state.reflectionStep=2;state.editingFocus=false;setScreen('reflection')}
 if(act==='edit'||act==='read'){state.reviewMode=act;setScreen('review');if(act==='edit')document.querySelector('#correction8').focus()}
 if(act==='again'){if(retain8())reviewPlan();else if(!state.draft8?.trim())document.querySelector('#status8').textContent='Please add a correction first.'}
 if(act==='restart'){
  if(state.draft8?.trim()&&!retain8())return;
  Object.assign(state,{answers:{},labels:{},assessment:null,focus:[],reflections:initial().reflections,reflectionStep:0,questionIndex:0,editingFocus:false,retaking:false,journeyStarted:false,plan:null,planApproved:false});
  setScreen('assessment');
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&state.planApproved&&state.currentWeek&&Date.now()-state.currentWeek.started>=state.currentWeek.week*604800000&&state.currentWeek.week<6)unlock8();
});
if(state.screen==='review'&&(!state.plan||state.reviewMode==='loading'))reviewPlan();
else {render();if(state.planApproved)unlock8()}

async function loadPrompt9(){
 const box=document.querySelector('#prompt8');if(!box)return;
 try{
  const config=await api8('prompt',{});
  if(!box.isConnected)return;
  box.innerHTML='<p class="hint8">'+(config.enabled?'AI generation enabled':'AI generation is off. Saved edits apply when OpenAI is connected.')+'</p><label for="template8">Coaching instructions</label><textarea id="template8" maxlength="6000"></textarea><details><summary>Required variables</summary><p class="hint8"></p></details><button class="primary">Save prompt</button><p role="status"></p>';
  const field=box.querySelector('textarea'),msg=box.querySelector('[role=status]'),saveButton=box.querySelector('button');
  field.value=config.prompt;
  const vars=config.vars.map(k=>'{{'+k+'}}');
  box.querySelector('details p').textContent=vars.join('  ');
  saveButton.disabled=true;
  field.oninput=()=>{const missing=vars.filter(x=>!field.value.includes(x));msg.textContent=missing.length?'Restore '+missing.join(', '):'';saveButton.disabled=!!missing.length||field.value===config.prompt};
  saveButton.onclick=async()=>{
   field.readOnly=true;saveButton.disabled=true;msg.textContent='Saving…';
   try{const next=await api8('prompt',{prompt:field.value,revision:config.revision});Object.assign(config,next);msg.textContent='Saved · Version '+next.revision}
   catch(err){msg.textContent=err.message==='409'?'The prompt changed. Reopen Admin before saving.':'Could not save. Please try again.';saveButton.disabled=false}
   finally{field.readOnly=false}
  };
 }catch(err){
  if(err.message==='401'||err.message==='403'){
   box.innerHTML='<p>Review and edit the instructions used to turn onboarding answers into a recovery plan.</p>'+(err.message==='403'?'<p>This account does not have pilot admin access.</p><a target="_top" href="/signout-with-chatgpt?return_to=%2F%3Fadmin">Switch account</a>':'<a class="primary" target="_top" href="/signin-with-chatgpt?return_to=%2F%3Fadmin">Sign in with ChatGPT</a>');
  }else{box.innerHTML='<button class="secondary">Retry loading prompt</button>';box.querySelector('button').onclick=loadPrompt9}
 }
}
