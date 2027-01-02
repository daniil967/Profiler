import {coach} from './coach.js';
import content from './content.js';
const adminHash='d6b20198aaed42087fccf0b93807d7d351a228a73ceb680e7808dce29e6cef01';
const allowed=['body-5','body-15','mindful-eating-3','mindful-eating-6','mindful-eating-15'];
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/coach/')){
  try{return await coach(req,env,content,adminHash)}catch{return reply({},503)}
 }
 if(url.pathname==='/api/audio'&&req.method==='POST'){
  if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>400)return reply({},403);
  const data=await req.json().catch(()=>null);
  if(!data||!allowed.includes(data.track)||!['library','home','progress','reset','intro'].includes(data.origin)||!/^practice-[0-9]{10,16}-[a-z0-9]{4,12}$/.test(data.id)||typeof data.finished!=='boolean')return reply({},400);
  await env.DB.prepare('INSERT INTO audio_plays(id,track,origin,finished) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET finished=max(finished,excluded.finished) WHERE track=excluded.track').bind(data.id,data.track,data.origin,Number(data.finished)).run();
  return reply({ok:true});
 }
 if(url.pathname==='/api/audio'){
  const email=req.headers.get('x-pilot-key');
  if(!email)return reply({},401);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email))),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==adminHash)return reply({},403);
  return reply((await env.DB.prepare('SELECT track,origin,count(*) AS plays,sum(finished) AS completed FROM audio_plays GROUP BY track,origin').all()).results);
 }
 return env.ASSETS.fetch(req);
}};
