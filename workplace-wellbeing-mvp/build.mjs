import fs from 'node:fs';
for(const folder of ['dist/client','dist/server','dist/.openai'])fs.mkdirSync(folder,{recursive:true});
for(const file of ['layout.css','layout.js','index.html','app.js','journey-ux.js','pilot-v3.js','audio-v4.js','experience.js','analytics.js','styles.css','mobile.css','ux.css','v5.css','audio',...fs.readdirSync('.').filter(f=>f.startsWith('stage-'))])fs.cpSync(file,'dist/client/'+file,{recursive:true});
fs.copyFileSync('worker/index.js','dist/server/index.js');
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
