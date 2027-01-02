import fs from 'node:fs';
for(const folder of ['dist/client','dist/server','dist/.openai'])fs.mkdirSync(folder,{recursive:true});
for(const file of ['plan.js','plan.css','layout.css','layout.js','index.html','app.js','journey-ux.js','pilot-v3.js','audio-v4.js','experience.js','analytics.js','styles.css','mobile.css','ux.css','v5.css','audio',...fs.readdirSync('.').filter(f=>f.startsWith('stage-'))])fs.cpSync(file,'dist/client/'+file,{recursive:true});
const read=f=>fs.readFileSync(f,'utf8');
function section(f,start,end){const s=read(f);return s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)))}
const constants=section('app.js','const questions =','const practices =')+section('experience.js','const prompts5','function scene5')+section('pilot-v3.js','const catalog=','const tagPreferences');
const content=Function(constants+';return {areas,keys:questions.map(q=>q[0]),questions:prompts5,choices:choices5,library:catalog.map(({id,title,durations,focus,text})=>({id,title,durations,focus,text}))}')();
fs.writeFileSync('worker/content.js','export default '+JSON.stringify(content,null,2)+';\n');
fs.writeFileSync('dist/server/index.js',read('worker/coach.js').replaceAll('export ','')+'\nconst content='+JSON.stringify(content)+';\n'+read('worker/index.js').replace(/^import .*$/gm,''));
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.cpSync('drizzle','dist/.openai/drizzle',{recursive:true});
