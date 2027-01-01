import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { course,demoLesson } from '../src/data/veraChange.js'
const port=5271,url='http://127.0.0.1:'+port
const server=await createServer({envDir:false,server:{host:'127.0.0.1',port,strictPort:true}})
await server.listen()
let browser
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']})
 const context=await browser.newContext({viewport:{width:1360,height:900},reducedMotion:'reduce'})
 const uid='00000000-0000-4000-8000-000000000001',u={id:uid,email:'synthetic@example.test',email_confirmed_at:'2027-01-01T00:00:00Z',aud:'authenticated',app_metadata:{provider:'email'},user_metadata:{}}
 const sample=Array.from({length:30},(_,i)=>({day_number:i+1,content:{...demoLesson,day:i+1,module:Math.ceil((i+1)/5),title:'Synthetic mission '+(i+1)}}))
 let authorized=false,saved=[],privateRequests=0
 await context.route('**/*',async r=>{
   const req=r.request(),target=new URL(req.url())
   if(target.origin===url)return r.continue()
   if(target.hostname!=='placeholder.supabase.co')return r.abort()
   const json=data=>r.fulfill({json:data,status:200,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, POST, OPTIONS'}})
   if(req.method()==='OPTIONS')return json({})
   if(target.pathname==='/auth/v1/user')return json(u)
   const table=target.pathname.split('/').at(-1)
   if(table==='digital_courses')return json([{title:course.title,price_cop:99900}])
   if(table==='digital_entitlements')return json(authorized?[{course_slug:course.slug}]:[])
   if(table==='digital_lessons'){privateRequests++;return json(authorized?sample:[])}
   if(table==='digital_progress'){
     if(req.method()==='POST'){const p=req.postDataJSON();saved=saved.filter(x=>x.day_number!==p.day_number).concat(p);return json(p)}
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
 await page.locator('[data-flip]').click()
 assert.match(await page.locator('[data-flip]').textContent(),/ESPAÑOL/)
 await page.locator('.vc-tabs [data-tab="listen"]').click()
 await page.locator('[data-transcript]').click()
 assert.equal(await page.locator('.vc-dialogue').isVisible(),true)
 async function finish(){
  await page.locator('.vc-tabs [data-tab="practice"]').click()
  for(const [i,q] of demoLesson.questions.entries())await page.locator('input[name="q'+i+'"][value="'+q.correct+'"]').check()
  await page.locator('#vc-quiz button[type="submit"]').click()
  await page.locator('.vc-result').waitFor();assert.match(await page.locator('.vc-result').textContent(),/5\/5/)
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
 await finish()
 await page.getByText('¡Misión completada! Progreso guardado.').waitFor()
 assert.equal(saved[0].completed,true)
 await page.reload();await page.getByRole('heading',{name:'Synthetic mission 2'}).waitFor()
 await page.locator('[data-review]').click()
 assert.equal(await page.locator('#vc-words > div').count(),120)
 await page.locator('#vc-search').fill('no-match-synthetic')
 assert.match(await page.locator('#vc-words').textContent(),/Sin resultados/)
 console.log('Vera Change: responsive landing, free demo, no-entitlement gate, 30 private synthetic lessons, persistent progress and vocabulary passed.')
}finally{await browser?.close();await server.close()}
