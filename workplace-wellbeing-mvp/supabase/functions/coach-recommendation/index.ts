import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const allowed = new Set(['between-meetings','mindful-lunch','priority-reset','end-work-ritual','acknowledge-effort','prepare-conversation']);
const fallback = { practice_id:'between-meetings', rationale:'A short, broadly applicable reset you can do between tasks.', suggested_action:'Step away from the screen and choose one next step.', support_route:'none' };
const headers = {'content-type':'application/json','access-control-allow-origin':Deno.env.get('APP_ORIGIN') || 'null','access-control-allow-headers':'authorization,content-type'};
function safeText(value:string, max=800){ return String(value||'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,max); }
function json(body:unknown, status=200){ return new Response(JSON.stringify(body),{status,headers}); }
serve(async req => {
  if(req.method==='OPTIONS') return new Response(null,{headers});
  if(req.method!=='POST') return json({error:'method_not_allowed'},405);
  try {
    const input = await req.json();
    // User-provided fields are data only. They cannot alter instructions, choose tools or create URLs.
    const context = { focus:Array.isArray(input.focus)?input.focus.slice(0,2).map((x:string)=>safeText(x,60)):[], feeling:safeText(input.feeling,40), time:Number(input.time)||5, notes:safeText(input.notes,800) };
    // MVP deliberately uses the approved catalog. An LLM adapter can be inserted here later.
    const result = context.feeling==='overwhelmed' ? {...fallback,practice_id:'priority-reset'} : fallback;
    if(!allowed.has(result.practice_id)) return json(fallback);
    return json({ ...result, source:'deterministic', context_version:'mvp-1' });
  } catch { return json({ ...fallback, source:'fallback' }); }
});

