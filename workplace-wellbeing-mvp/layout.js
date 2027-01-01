// Shared mobile layout and navigation.
const companionImage=()=>'<img class="portrait" alt="" src="stage-'+companionFiles[stageToday()]+'.png">';
feedback=function(){
 const stopped=state.sessions.find(x=>x.id===state.lastSessionId)?.status==='stopped';
 const answer=(key,current,values)=>values.map(([id,label])=>`<button data-${key}="${id}" aria-pressed="${current===id}">${label}</button>`).join('');
 return shell(`<section class="narrow feedback-screen">
 <div class="recap">${companionImage()}<p class="eyebrow">${stopped?'Practice stopped':'Practice complete'}</p><h1>${stopped?'Take a moment.':'A little time for yourself'}</h1></div>
 <fieldset><legend>How do you feel now?</legend><div class="answers feelings">${answer('feedback',state.feedbackFeeling,[['calmer','Calmer'],['same','About the same'],['less comfortable','Less comfortable']])}</div></fieldset>
 <fieldset><legend>Would you like to repeat this practice?</legend><div class="answers">${answer('repeat',state.repeatPreference,[['yes','Yes'],['no','No'],['not sure','Not sure']])}</div></fieldset>
 <p class="optional">Both questions are optional.</p>${button('Return to home','home')}</section>`);
};
const feedbackState=setFeedback;
setFeedback=(key,value)=>{
 const name=key==='afterState'?'feedback':'repeat';
 const prop=key==='afterState'?'feedbackFeeling':'repeatPreference';
 const session=state.sessions.find(x=>x.id===state.lastSessionId);
 const next=state[prop]===value?null:value;
 state[prop]=next;if(session)session[key]=next;save();
 document.querySelectorAll('[data-'+name+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[name]===next)));
};
const priorFocus=focus;
focus=()=>priorFocus().replaceAll('<small>Practical skills and small experiments</small>','').replace('</section>',button('Back',state.editingFocus?'progress':'results','text')+'</section>');
const oldPracticeIntro6=practiceIntro;
practiceIntro=()=>oldPracticeIntro6().replace('data-action="home"','data-action="return-source"');
const render6=render;
let previousView='';
render=function(){
 render6();
 const view=state.screen+':'+(state.screen==='assessment'?state.questionIndex:'');
 if(view!==previousView){previousView=view;window.scrollTo(0,0)}
};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-action]')?.dataset.action;
 if(a==='return-source'){
  e.stopImmediatePropagation();const s=state.activePractice?.source;state.activePractice=null;
  setScreen(['library','progress','reset','journey-intro'].includes(s)?s:'home');
 }
 if(a==='results'){e.stopImmediatePropagation();setScreen('results')}
},true);
render();

const manageDemo=admin;
admin=()=>manageDemo().replace('</section>',(sessionStorage.getItem('undoJourney')?'<button class="secondary" data-undo>Restore previous journey</button>':'')+'</section>');
document.addEventListener('click',e=>{if(e.target.closest('[data-undo]')){const previous=sessionStorage.getItem('undoJourney');if(previous){state=JSON.parse(previous);sessionStorage.removeItem('undoJourney');save();render()}}});
