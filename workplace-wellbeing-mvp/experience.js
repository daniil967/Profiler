const companionFiles=[0,352,695,1082], companionNames=['Seed','Sprout','Growing','Flourishing'];
function stageToday(){
 const days=new Set(completedSessions().filter(s=>s.completedAt).map(s=>s.day||new Date(s.completedAt).toDateString())).size;
 return days>=28?3:days>=12?2:days>=3?1:0;
}
const oldShell5=shell;
shell=(content,opts)=>oldShell5(content,opts).replace(/<span class="brand-mark">.*?<\/span>/,'<img class="logo5" alt="" src="stage-720.png">').replace(/<span class="user-chip">.*?<\/span>/,'');
tree=()=>{
 const n=completedSessions().length,i=stageToday();
 return `<section class="growth5"><img alt="${companionNames[i]}" src="stage-${companionFiles[i]}.png"><div><h2>${companionNames[i]}</h2><span>${n} practice${n===1?'':'s'} completed</span></div></section>`;
};
const intro5=journeyIntro;
journeyIntro=()=>intro5().replace('Meet your personal sapling.','Your journey begins.').replace('It grows as you invest time in yourself and learn recovery skills.','Your seed grows as you make time for practice across the weeks.');
const prompts5=['How manageable is your workload?','How easily can you switch off from work?','How refreshed do you feel at the beginning of your working week?','How well do you recharge during your working day?','When you need support at work, how does your manager usually respond?','How comfortable do you feel communicating with colleagues?','Which picture best reflects how you feel about your work priorities?','What does your mind usually feel like during work?','How do you usually feel about your working day?','How meaningful does your work feel?'];
const choices5=[
 ['Completely drained','Recover a little','Recover quite well','Feel recharged'],
 ['I rarely feel supported','Sometimes I receive support','I usually feel supported','I know I can rely on my manager','Not applicable / Prefer not to answer'],
 ['I tend to hold back','I speak up with a few people','I usually feel comfortable speaking up','I can say what I think openly'],
 ['Everything feels urgent','Somewhat unclear','Mostly clear','I know what to focus on'],
 ['Overwhelmed','Frequently distracted','Mostly focused','Clear and focused'],
 ['I rarely enjoy it',"It’s mostly just a routine",'I enjoy many parts of it','I genuinely look forward to it'],
 ['I rarely see a purpose in it','Some tasks feel worthwhile','Most of my work feels worthwhile','I feel a strong sense of purpose']
];
function scene5(i,j){
 if(i===3)return '<i class="battery" aria-hidden="true"><b style="width:'+[7,34,67,100][j]+'%"></b></i>';
 if(i===8)return '<span class="mood5" aria-hidden="true">'+['😞','😐','🙂','😊'][j]+'</span>';
 if(i!==6&&i!==7)return '';
 const marks=i===6?['M13 11h30v36H13z M25 19v12m0 6v1 M51 8h25v38H51z M63 16v14m0 6v1','M19 15h44v32H19z M28 24h22m-22 8h12 M56 21q8-9 12 0t-7 12v2m0 6v1','M18 12h53v38H18z M26 22l3 3 6-7m6 5h20M26 34l3 3 6-7m6 5h14 M26 44h31','M23 8h44v44H23z M32 28l9 9 17-18']:['M15 31C-3 5 74 8 65 34S12 46 23 15 83 27 67 43 6 18 37 22 48 60 22 39 47 6 75 25','M44 31L18 13m0 0h12m-12 0v11m26 7 25-18m0 0H57m12 0v11M44 31 20 47m24-16 25 16','M12 12q18 0 30 18h32M12 48q18 0 30-18M12 30h30m23-9 10 9-10 9','M45 9a21 21 0 1 0 .1 0M45 19a11 11 0 1 0 .1 0M45 30 69 6m-9 0h9v9'];
 return '<svg aria-hidden="true" viewBox="0 0 90 60"><path d="'+marks[j]+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
assessment=()=>{
 const i=state.questionIndex,v=state.answers[i],options=choices5[i-3],scores=[1,4,7,10,null];
 const controls=i<3?ratingMarkup(v).replace(/<span>Drag or tap.*?<\/span>/,'<span>Adjust rating</span>'):`<div class="options5 q${i}" role="group" aria-labelledby="rating-question">${options.map((label,j)=>`<button data-choice="${j}" aria-pressed="${v===scores[j]}">${scene5(i,j)}${label}</button>`).join('')}</div>`;
 return shell(`<section class="narrow assessment-v2 survey5"><div class="step-meta"><span>${questions[i][1]}</span><span>${i+1} of 10</span></div><div class="progress"><span style="width:${10*(i+1)}%"></span></div><div class="seednote"><img src="stage-0.png" alt="Seed">Think about your past working week</div><h1 id="rating-question" tabindex="-1">${prompts5[i]}</h1>${controls}<div class="guided-footer"><div class="nav-row">${button('Back',i?'previous':'rating-back','secondary')}${button(i===9?'See my snapshot':'Continue','next','primary',v===undefined)}</div></div></section>`);
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-choice]');
 if(b){const i=state.questionIndex,j=Number(b.dataset.choice);state.answers[i]=[1,4,7,10,null][j];state.labels??={};state.labels[i]=choices5[i-3][j];save();for(const item of document.querySelectorAll('[data-choice]'))item.setAttribute('aria-pressed',String(item===b));document.querySelector('[data-action="next"]').disabled=false;return}
 const a=e.target.closest('[data-action]')?.dataset.action;
 if(a==='next'||a==='previous'){queueMicrotask(()=>{window.scrollTo(0,0);document.querySelector('#rating-question')?.focus({preventScroll:true})})}
 if(a==='rating-back'&&state.retaking){e.stopImmediatePropagation();state.assessment=state.assessmentHistory.pop();state.answers=Object.fromEntries(Object.entries(state.assessment).filter(([k])=>/^\d$/.test(k)));state.retaking=false;setScreen('progress')}
},true);
render();

