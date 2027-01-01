import test from 'node:test'
import assert from 'node:assert/strict'
import {createVoiceHandler,parseInput,MODEL} from '../supabase/functions/vera-change-voice/handler.js'
test('optional coach refuses unauthorized or unconsented requests; no AI calls until enabled and quota checked',async()=>{
 let enabled=false,allowed=true,quota=3,called=0,keys=[]
 const user='synthetic'
 const client=()=>({auth:{getUser:async()=>({data:{user:{id:user,email_confirmed_at:'date'}}})},from(table){return {select(){return this},eq(){return this},maybeSingle:async()=>({data:table==='digital_entitlements'?(allowed?{course_slug:'vera-change-en-a1-a2'}:null):{title:'Synthetic scenario'}})}},rpc:async()=>quota>0?{data:--quota}:{error:{}}})
 const handler=createVoiceHandler({env:n=>n==='VERA_CHANGE_AI_ENABLED'?String(enabled):'synthetic',createClient:client,generate:async x=>{called++;keys=Object.keys(x);assert.equal(x.model,MODEL);return {reply:'How much is it?',feedback:'Bien. Responde con un precio.'}}})
 const invoke=(body,h={})=>handler(new Request('https://test.example/voice',{method:'POST',headers:{Authorization:'Bearer synthetic',Origin:'https://veraorbis.studio',...h},body:JSON.stringify(body)}))
 assert.equal(parseInput({mode:'turn',day:1,message:'Hello',previous:'Hi'}),null)
 assert.equal((await invoke({mode:'status'},{Origin:'https://evil.example'})).status,403)
 assert.equal((await invoke({mode:'status'},{Authorization:''})).status,401)
 const msg={mode:'turn',day:1,message:'Hello',previous:'Hi',consent:true}
 assert.equal((await invoke(msg)).status,503);assert.equal(called,0)
 enabled=true
 allowed=false
 assert.equal((await invoke(msg)).status,403);assert.equal(called,0)
 allowed=true
 assert.equal((await (await invoke({mode:'status'})).json()).enabled,true);assert.equal(called,0)
 assert.equal((await invoke({...msg,consent:false})).status,400)
 for(let i=0;i<3;i++){const r=await invoke(msg);assert.equal(r.status,200);assert.equal((await r.json()).remaining,2-i)}
 assert.equal((await invoke(msg)).status,429);assert.equal(called,3)
 assert.deepEqual(keys.sort(),['key','message','model','previous','scenario','system'].sort())
})
