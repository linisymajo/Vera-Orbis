import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import {readFile} from 'node:fs/promises'
import { createServer } from 'vite'
import { course,demoLesson } from '../src/data/veraChange.js'
const port=5271,url='http://127.0.0.1:'+port
const server=await createServer({envDir:false,server:{host:'127.0.0.1',port,strictPort:true}})
await server.listen()
let browser
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']})
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:1360,height:900},reducedMotion:'reduce'})
 const uid='00000000-0000-4000-8000-000000000001',u={id:uid,email:'synthetic@example.test',email_confirmed_at:'2027-01-01T00:00:00Z',aud:'authenticated',app_metadata:{provider:'email'},user_metadata:{}}
 const sample=Array.from({length:30},(_,i)=>({day_number:i+1,content:{...demoLesson,day:i+1,module:Math.ceil((i+1)/5),title:'Synthetic mission '+(i+1),kit:i%5===0?{title:'Synthetic kit',checklist:['Practice']}:undefined}}))
 let authorized=false,saved=[],entries=[],profile=[],privateRequests=0
 await context.route('**/*',async r=>{
   const req=r.request(),target=new URL(req.url())
   if(target.origin===url)return r.continue()
   if(target.hostname!=='placeholder.supabase.co')return r.abort()
   const json=data=>r.fulfill({json:data,status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, POST, OPTIONS'}})
   if(req.method()==='OPTIONS')return json({})
   if(target.pathname==='/auth/v1/user')return json(u)
   const table=target.pathname.split('/').at(-1)
   if(table==='digital_audio_natural'){
      assert.equal(authorized,true)
      return json([{mp3_base64:(await readFile(new URL('../public/audio/vera-change/demo/phrase-1.mp3',import.meta.url))).toString('base64')}])
    }
    if(table==='digital_courses')return json([{title:course.title,price_cop:99900,access_days:90}])
   if(table==='digital_entitlements')return json(authorized?[{course_slug:course.slug,expires_at:'2027-04-01T00:00:00Z'}]:[])
   if(table==='digital_lessons'){privateRequests++;return json(authorized?sample:[])}
   if(table==='digital_journal'){if(req.method()==='POST'){const p=req.postDataJSON();entries=entries.filter(x=>x.day_number!==p.day_number).concat(p);return json(p)}return json(entries)}
   if(table==='digital_study_profile'){if(req.method()==='POST'){const p=req.postDataJSON();profile=[{...p,final_score:Math.max(p.final_score,profile[0]?.final_score||0)}];return json(profile[0])}return json(profile)}
   if(table==='digital_progress'){
     if(req.method()==='POST'){const p=req.postDataJSON();if(p.completed)p.completed_at=new Date().toISOString();saved=saved.filter(x=>x.day_number!==p.day_number).concat(p);return json(p)}
     return json(saved)
   }
   return r.abort()
 })
 const page=await context.newPage()
 for(const width of [360,768,1360]){
  await page.setViewportSize({width,height:900});await page.goto(url+'/digital/change/')
  await page.locator('.vc-hero h1').waitFor()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Landing overflow: '+width)
 }
 await page.waitForFunction(()=>/99[.,]900/.test(document.querySelector('#vc-price')?.textContent||''),{},{timeout:10000})
 await page.goto(url+'/digital/change/?demo=1')
 // Test the MP3 playback in a browser with no usable local English voice.
 await page.evaluate(()=>{Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true})})
 await page.locator('[data-phrase-audio]').click()
 await page.waitForFunction(()=>{const a=document.querySelector('audio.vc-lesson-audio');return a&&a.currentTime>0&&!a.paused&&a.duration>0},{},{timeout:10000})
 await page.locator('[data-flip]').click()
 assert.match(await page.locator('[data-flip]').textContent(),/ESPAÑOL/)
 await page.locator('.vc-tabs [data-tab="listen"]').click()
 await page.locator('[data-rate="0.75"]').click()
 await page.waitForFunction(()=>{const a=document.querySelector('audio.vc-lesson-audio');return a&&a.currentTime>0&&!a.paused&&a.playbackRate===0.75},{},{timeout:10000})
 await page.locator('[data-stop]').click()
 assert.equal(await page.locator('audio.vc-lesson-audio').count(),0)
 await page.locator('[data-read-audio]').click()
 await page.waitForFunction(()=>(()=>{const a=document.querySelector('audio.vc-lesson-audio');return a&&a.currentTime>0&&a.playbackRate===1})(),{},{timeout:10000})
 await page.locator('[data-transcript]').click()
 assert.equal(await page.locator('.vc-dialogue').isVisible(),true)
 async function finish(){
  await page.locator('.vc-tabs [data-tab="practice"]').click()
  for(const [i,q] of demoLesson.questions.entries())await page.locator('input[name="q'+i+'"][value="'+q.correct+'"]').check()
  await page.locator('#vc-quiz button[type="submit"]').click()
  await page.locator('.vc-result').waitFor();assert.match(await page.locator('.vc-result').textContent(),/10\/10/)
  await page.locator('.vc-tabs [data-tab="speak"]').click()
  await page.locator('#vc-spoken').check()
  await page.locator('[data-save-speak]').click()
  await page.getByText('✓ Misión completada',{exact:true}).first().waitFor()
 }
 await finish()
 assert.equal(privateRequests,0)
 await page.setViewportSize({width:360,height:800})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Demo overflow')
 const exp=Math.floor(Date.now()/1000)+3600
 const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
 await page.evaluate(({u,exp,token})=>localStorage.setItem('sb-placeholder-auth-token',JSON.stringify({access_token:token,refresh_token:'synthetic-test-token',expires_in:3600,expires_at:exp,token_type:'bearer',user:u})),{u,exp,token:b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:uid,exp,aud:'authenticated'})+'.synthetic'})
 await page.goto(url+'/digital/change/?aula=1')
 await page.getByRole('heading',{name:'Tu acceso aún no está habilitado'}).waitFor({timeout:15000})
 assert.equal(privateRequests,0)
 authorized=true
 await page.locator('[data-retry]').click()
 await page.getByRole('heading',{name:'Synthetic mission 1'}).waitFor()
 assert.equal(await page.locator('.vc-day').count(),30)
 await page.locator('[data-phrase-audio]').click()
 await page.waitForFunction(()=>{const a=document.querySelector('audio.vc-lesson-audio');return a&&a.src.startsWith('blob:')&&a.currentTime>0},{},{timeout:10000})
 await finish()
 await page.getByText('¡Misión completada! Progreso guardado.').waitFor()
 assert.equal(saved[0].completed,true)
 await page.reload();await page.getByRole('heading',{name:'Synthetic mission 2'}).waitFor()
 await page.locator('[data-review]').first().click()
 assert.equal(await page.locator('#vc-words > div').count(),240)
 await page.locator('#vc-search').fill('no-match-synthetic')
 assert.match(await page.locator('#vc-words').textContent(),/Sin resultados/)
 await page.locator('#vc-review-back').click()
 await page.locator('.vc-tabs [data-tab="write"]').click()
 await page.locator('[name="writing"]').fill('Synthetic written response.')
 await page.locator('[name="reflection"]').fill('Synthetic reflection.')
 await page.locator('[name="confidence"]').selectOption('4')
 await page.locator('#vc-journal-form button[type="submit"]').click()
 await page.getByText('Entrada guardada en tu cuenta.').waitFor()
 assert.equal(entries[0].confidence,4)
 await page.locator('.vc-tabs [data-tab="voice"]').click()
 for(const step of demoLesson.roleplay){await page.locator('[data-role-choice="'+step.correct+'"]').click();await page.locator('[data-role-next]').click()}
 assert.match(await page.locator('.vc-result').textContent(),/3\/3/)
 await page.locator('[data-resources]').first().click()
 await page.getByRole('heading',{name:'Tu cambio, día a día.'}).waitFor()
 await page.locator('[name="personal"]').fill('Practice every day')
 await page.locator('[name="weekly"]').selectOption('6')
 await page.locator('[data-goal-form] button[type="submit"]').click()
 await page.getByText('Objetivo guardado.').waitFor()
 assert.equal(profile[0].weekly_goal,6)
 await page.locator('[data-resource="kits"]').click()
 const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('[data-kit="1"]').click()])
 assert.equal(dl.suggestedFilename(),'vera-change-survival-kit-1.html')
 await page.locator('[data-resource="passport"]').click()
 assert.equal(await page.locator('.vc-passport').count(),6)
 assert.equal(await page.locator('[data-certificate]').count(),0)
 await page.locator('[data-resource="record"]').click()
 await page.getByRole('heading',{name:'Listen to your change.'}).waitFor()
 assert.equal(await page.locator('[data-record]').count(),2)
 await page.locator('[data-resource="journal"]').click()
 assert.match(await page.locator('.vc-journal-list').textContent(),/Synthetic reflection/)
 await page.locator('[data-resource="final"]').click()
 for(let i=0;i<9;i++){await page.locator('input[name="f'+i+'"][value="'+demoLesson.roleplay[i%3].correct+'"]').check()}
 await page.locator('[data-final-form] button').click()
 await page.getByText('Simulación completada.',{exact:false}).waitFor()
 assert.equal(profile[0].final_score,9)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Final experience overflow')
 console.log('Vera Change: responsive landing, free demo, no-entitlement gate, 30 private synthetic lessons, persistent progress and vocabulary passed.')
}finally{await browser?.close();await server.close()}
