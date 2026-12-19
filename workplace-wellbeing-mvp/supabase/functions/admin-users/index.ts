import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const url = Deno.env.get('SUPABASE_URL')!;
const service = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
const headers = {'content-type':'application/json','access-control-allow-origin':Deno.env.get('APP_ORIGIN') || 'null','access-control-allow-headers':'authorization,content-type'};
const json = (body:unknown,status=200) => new Response(JSON.stringify(body),{status,headers});
serve(async req => {
  if(req.method==='OPTIONS') return new Response(null,{headers});
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
  if(!token) return json({error:'unauthorized'},401);
  const caller = createClient(url, anon, {global:{headers:{Authorization:`Bearer ${token}`}}});
  const {data:{user},error:userError} = await caller.auth.getUser();
  if(userError || !user) return json({error:'unauthorized'},401);
  const {data:admin} = await service.from('bw_profiles').select('role').eq('id',user.id).maybeSingle();
  if(admin?.role !== 'admin') return json({error:'forbidden'},403);
  if(req.method==='GET'){
    const {data,error} = await service.from('bw_profiles').select('id,email,display_name,onboarding_stage,login_count,last_login_at,created_at').order('created_at',{ascending:false});
    return error ? json({error:'query_failed'},500) : json({users:data || []});
  }
  if(req.method==='POST'){
    const body = await req.json().catch(()=>({})); const email = String(body.email||'').trim().slice(0,160);
    if(!/^\S+@\S+\.\S+$/.test(email)) return json({error:'invalid_email'},400);
    const {error} = await caller.auth.resetPasswordForEmail(email,{redirectTo:Deno.env.get('PASSWORD_RESET_REDIRECT') || `${url}/auth/v1/callback`});
    await service.from('bw_audit_log').insert({actor_id:user.id,action:'password_reset_requested',target_type:'user',metadata:{email_hash:email.toLowerCase()}});
    return error ? json({error:'reset_failed'},500) : json({ok:true});
  }
  return json({error:'method_not_allowed'},405);
});

