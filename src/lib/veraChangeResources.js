import {escapeHtml as esc} from './auth.js'
import {course} from '../data/veraChange.js'
import {rhythm,summarizeProgress} from './veraChangeCourse.js'
const b=(label,attrs='',primary=false)=>`<button type="button" class="vc-btn vc-btn-${primary?'primary':'outline'}" ${attrs}>${label}</button>`
const heading=(k,t,d)=>`<div class="vc-lesson-top"><div><p class="vc-label">${k}</p><h1>${t}</h1><p>${d}</p></div></div>`
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function printable(title,body,filename){
 const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>${esc(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px/1.6 system-ui,sans-serif;color:#183b66;background:#fff9f0;margin:auto;max-width:850px;padding:40px}h1,h2{font-family:Georgia,serif;line-height:1.15}h1{font-size:42px}header{border-bottom:4px solid #6c3bff;padding-bottom:18px;margin-bottom:24px}small{color:#6c3bff;font-weight:700;letter-spacing:.1em}li{margin:6px 0}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #ccc;padding:8px}article{break-inside:avoid}footer{margin-top:32px;border-top:1px solid #ccc;padding-top:12px;font-size:13px}@media print{body{background:white;padding:12mm}h1{font-size:32px}}</style><header><small>VERA ORBIS · VERA CHANGE</small><h1>${esc(title)}</h1></header>${body}<footer>© Vera Orbis · Material de uso individual. Learn it · Live it · Speak it.</footer></html>`
 download(new Blob([html],{type:'text/html;charset=utf-8'}),filename+'.html')
}
function kitBody(lessons,m){
 const ls=lessons.filter(l=>l.module===m.number),kit=ls[0]?.kit
 if(!kit)return null
 return {title:kit.title,body:`<p>${esc(m.goal)}</p><h2>Checklist para la vida real</h2><ul>${kit.checklist.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>${ls.map(l=>`<article><h2>Día ${l.day} · ${esc(l.title)}</h2><table>${l.phrases.map(p=>`<tr><td><strong>${esc(p.en)}</strong></td><td>${esc(p.es)}</td></tr>`).join('')}</table><p><strong>Try it:</strong> ${esc(l.mission)}</p></article>`).join('')}`}
}
function openDB(){
 return new Promise((resolve,reject)=>{
  if(!window.indexedDB)return reject(new Error('El navegador no permite guardar audios.'))
  const req=indexedDB.open('vera-change-local-audio-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('recordings')
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
}
async function audioStore(key,action,blob){
 const db=await openDB()
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('recordings',action==='get'?'readonly':'readwrite'),store=tx.objectStore('recordings'),r=action==='get'?store.get(key):action==='put'?store.put(blob,key):store.delete(key);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
 finally{db.close()}
}
function recordings(root,userId){
 let closed=false,active=null,stream=null,time=null,urls=[]
 const status=root.querySelector('[data-record-status]')
 const setStatus=x=>{if(status.isConnected)status.textContent=x}
 const stop=()=>{if(time){clearTimeout(time);time=null}if(active&&active.state==='recording')active.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;active=null}
 const load=async slot=>{
  try{
   const blob=await audioStore(userId+':'+slot,'get');if(closed)return
   const target=root.querySelector('[data-audio-slot="'+slot+'"]')
   if(!blob){target.innerHTML='<p class="vc-small">Aún no tienes una grabación guardada.</p>';return}
   const url=URL.createObjectURL(blob);urls.push(url)
   target.innerHTML='<audio controls preload="metadata" src="'+url+'"></audio><div class="vc-buttons">'+b('Descargar audio','data-download-audio')+b('Eliminar audio','data-delete-audio')+'</div>'
   target.querySelector('[data-download-audio]').onclick=()=>download(blob,'vera-change-'+slot+(blob.type.includes('mp4')?'.m4a':'.webm'))
   target.querySelector('[data-delete-audio]').onclick=async()=>{if(!window.confirm('¿Eliminar esta grabación de este dispositivo?'))return;try{await audioStore(userId+':'+slot,'delete');await load(slot)}catch{setStatus('No se pudo eliminar la grabación.')}}
  }catch{setStatus('No se pudo acceder al almacenamiento de audio en este navegador.')}
 }
 for(const slot of ['before','after'])load(slot)
 root.querySelectorAll('[data-record]').forEach(btn=>btn.onclick=async()=>{
  if(active){setStatus('Termina la grabación activa primero.');return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setStatus('Este navegador no permite grabar. Puedes usar tu grabadora del dispositivo.');return}
  const slot=btn.dataset.record
  root.querySelectorAll('[data-record]').forEach(x=>x.disabled=true)
  setStatus('Solicitando permiso del micrófono…')
  try{
   const media=await navigator.mediaDevices.getUserMedia({audio:true})
   if(closed){media.getTracks().forEach(t=>t.stop());return}
   stream=media;const rec=new MediaRecorder(media),chunks=[];active=rec
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onstop=async()=>{
    media.getTracks().forEach(t=>t.stop());if(time)clearTimeout(time);time=null;active=null;stream=null
    if(closed)return
    try{const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});if(!blob.size)throw Error();await audioStore(userId+':'+slot,'put',blob);await load(slot);setStatus('Grabación guardada en este dispositivo.')}
    catch{setStatus('No pudimos guardar la grabación.')}
    finally{if(!closed){root.querySelectorAll('[data-record]').forEach(x=>x.disabled=false);root.querySelector('[data-stop-record]').disabled=true}}
   }
   rec.onerror=()=>{stop();setStatus('La grabación se interrumpió.')}
   rec.start();root.querySelector('[data-stop-record]').disabled=false;setStatus('Grabando… máximo 90 segundos.');time=setTimeout(stop,90000)
  }catch{stop();if(!closed){root.querySelectorAll('[data-record]').forEach(x=>x.disabled=false);setStatus('No se pudo iniciar el micrófono. Comprueba tus permisos.')}}
 })
 root.querySelector('[data-stop-record]').onclick=stop
 return ()=>{closed=true;stop();urls.forEach(URL.revokeObjectURL)}
}
export function renderResourceHub(main,ctx){
 const {lessons,progress,journal,profile,user,onBack,onGoDay,onSaveProfile,speak}=ctx
 let cleanup=()=>{},section='dashboard'
 function open(id){
  cleanup();cleanup=()=>{};section=id
  const s=summarizeProgress(progress,lessons),r=rhythm(progress),complete=s.completed===30&&Number(ctx.profile.final_score)>=7
  const nav=`<nav class="vc-resource-nav" aria-label="Recursos de Vera Change">${[['dashboard','Mi recorrido'],['passport','Passport'],['record','Before & After'],['kits','Survival Kits'],['journal','Change Journal'],['final','Final Experience']].map(([key,title])=>b(title,'data-resource="'+key+'"'+(id===key?' aria-current="page"':''),id===key)).join('')}</nav>`
  let body=''
  if(id==='dashboard')body=heading('CHALLENGE TRACKER','Tu cambio, día a día.','Registra tu constancia y enfócate en la siguiente misión.')+
   `<div class="vc-stat-grid"><article><strong>${s.completed}/30</strong><span>Misiones completadas</span></article><article><strong>${r.streak}</strong><span>Días de racha</span></article><article><strong>${r.week}/${ctx.profile.weekly_goal||5}</strong><span>Misiones en 7 días</span></article></div><div class="vc-panel-card"><h2>Últimos siete días</h2><div class="vc-week">${r.days.map(x=>`<div class="${x.done?'done':''}"><span>${esc(x.date.slice(-2))}</span><strong>${x.done?'✓':'·'}</strong></div>`).join('')}</div><p class="vc-small">Racha calculada a partir de las misiones completadas (hora de Colombia).</p><form data-goal-form><label>Mi objetivo personal<textarea name="personal" maxlength="300" rows="3" placeholder="Quiero hablar con más confianza…">${esc(ctx.profile.personal_goal||'')}</textarea></label><label>Misiones por semana<select name="weekly">${[1,2,3,4,5,6,7].map(n=>`<option value="${n}" ${n===(ctx.profile.weekly_goal||5)?'selected':''}>${n}</option>`).join('')}</select></label><button class="vc-btn vc-btn-primary" type="submit">Guardar mi objetivo</button><p data-goal-status role="status"></p></form></div>`
  if(id==='passport')body=heading('VERA PASSPORT','Your world is growing.','Cada etapa completada te concede un sello.')+`<div class="vc-passport-grid">${s.modules.map(m=>`<article class="vc-passport ${m.done===5?'earned':''}"><span class="vc-stamp ${m.accent}">${m.done===5?'✓':m.number}</span><h3>${esc(m.title)}</h3><p>${m.done}/5 misiones</p><small>${m.done===5?'Sello obtenido':'En progreso'}</small></article>`).join('')}</div><div class="vc-panel-card"><h2>Constancia de finalización</h2><p>${complete?'Has completado las 30 misiones y la simulación final.':'Completa 30 misiones y alcanza 7 de 9 en la simulación final.'}</p><p class="vc-small">Constancia de participación y práctica autónoma; no acredita nivel oficial ni competencia lingüística.</p>${complete?'<form data-certificate><label>Tu nombre para la constancia<input name="name" maxlength="80" required autocomplete="name"></label><button class="vc-btn vc-btn-primary" type="submit">Descargar constancia imprimible</button></form>':b('Ir a Final Experience','data-resource="final"')}</div>`
  if(id==='record')body=heading('BEFORE & AFTER','Listen to your change.','Repite el mismo reto al comienzo y al final para observar tu progreso.')+`<div class="vc-note"><strong>Reto de 90 segundos</strong><p>Di quién eres, describe tu rutina, cuenta una experiencia, comparte una preferencia y termina con una meta. Escucha ambas grabaciones y observa claridad, pausas y expresiones. No es una prueba oficial.</p></div><p class="vc-small">El micrófono solo se activa al pulsar el botón y aceptar el permiso. Los audios se guardan exclusivamente en este navegador; no se suben a Vera ni a una IA. Descárgalos para conservarlos antes de usar otro dispositivo o limpiar el navegador.</p><div class="vc-resource-grid">${[['before','Day 1 · Before'],['after','Day 30 · After']].map(([slot,t])=>`<article class="vc-panel-card"><h2>${t}</h2>${b('Grabar 90 segundos','data-record="'+slot+'"',true)}<div class="vc-local-audio" data-audio-slot="${slot}">Cargando…</div></article>`).join('')}</div><div class="vc-buttons">${b('Detener grabación','data-stop-record disabled')}</div><p role="status" data-record-status class="vc-status"></p>`
  if(id==='kits')body=heading('SURVIVAL KITS','Tu inglés de bolsillo.','Seis guías imprimibles con los contenidos de cada etapa. Descárgalas y ábrelas en tu navegador; puedes imprimirlas o guardarlas como PDF.')+`<div class="vc-resource-grid">${course.modules.map(m=>`<article class="vc-panel-card"><p class="vc-label">ETAPA ${m.number}</p><h2>${esc(lessons.find(l=>l.module===m.number)?.kit?.title||m.title)}</h2><p>${esc(m.goal)}</p><p class="vc-small">40 expresiones, checklist y cinco retos.</p>${b('Descargar guía','data-kit="'+m.number+'"',true)}</article>`).join('')}</div>`
  if(id==='journal')body=heading('CHANGE JOURNAL','Your words, your progress.','Revisa tus reflexiones, practica escritura y detecta lo que aún quieres mejorar.')+`<div class="vc-journal-list">${lessons.map(l=>{const j=ctx.journal.find(x=>x.day_number===l.day);return `<article class="vc-panel-card"><p class="vc-label">DÍA ${l.day}</p><h3>${esc(l.title)}</h3><p>${esc(j?.reflection||j?.writing||'Aún no hay una entrada.')}</p><small>${j?.confidence?'Confianza: '+j.confidence+'/5':''}</small>${b(j?'Editar entrada':'Escribir entrada','data-journal-day="'+l.day+'"')}</article>`}).join('')}</div>`
  if(id==='final'){
   const scenarios=[lessons[11],lessons[24],lessons[28]].filter(Boolean),items=scenarios.flatMap(l=>l.roleplay.map(step=>({...step,title:l.title})))
   body=heading('FINAL EXPERIENCE','One day. Many conversations.','Simula transporte, resolución de un problema y un encuentro en el extranjero.')+`<div class="vc-panel-card"><p class="vc-small">9 decisiones guiadas. No se evalúa pronunciación; necesitas 7 respuestas situacionalmente adecuadas para la constancia.</p><form data-final-form>${items.map((step,i)=>`<fieldset><legend>${i+1}. ${esc(step.title)} — ${esc(step.prompt)}</legend>${step.options.map((o,j)=>`<label class="vc-option"><input type="radio" name="f${i}" required value="${j}"><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}<button type="submit" class="vc-btn vc-btn-primary">Comprobar experiencia final</button></form><div data-final-result role="status"></div><p class="vc-small">Mejor resultado guardado: ${ctx.profile.final_score||0}/9.</p><div class="vc-note"><strong>Reto oral de cierre</strong><p>Sin leer las respuestas, simula las tres interacciones en voz alta. Puedes registrar tu voz en Before & After.</p></div></div>`
   ctx.finalItems=items
  }
  main.innerHTML=`<div class="vc-buttons vc-resource-back">${b('← Volver a mi misión','data-resource-back')}</div>${nav}${body}`
  main.querySelector('[data-resource-back]').onclick=onBack
  main.querySelectorAll('[data-resource]').forEach(x=>x.onclick=()=>open(x.dataset.resource))
  main.querySelector('[data-goal-form]')?.addEventListener('submit',async e=>{
   e.preventDefault();const f=new FormData(e.target),status=e.target.querySelector('[data-goal-status]'),btn=e.target.querySelector('button');btn.disabled=true
   try{ctx.profile=await onSaveProfile(f.get('personal'),Number(f.get('weekly')),ctx.profile.final_score||0);open('dashboard');main.querySelector('[data-goal-status]').textContent='Objetivo guardado.'}catch(err){status.textContent=err.message;btn.disabled=false}
  })
  if(id==='record')cleanup=recordings(main,user.id)
  main.querySelectorAll('[data-kit]').forEach(x=>x.onclick=()=>{const m=course.modules[Number(x.dataset.kit)-1],kit=kitBody(lessons,m);if(kit)printable(kit.title,kit.body,'vera-change-survival-kit-'+m.number)})
  main.querySelectorAll('[data-journal-day]').forEach(x=>x.onclick=()=>{cleanup();onGoDay(Number(x.dataset.journalDay),'write')})
  main.querySelector('[data-final-form]')?.addEventListener('submit',async e=>{
   e.preventDefault();const f=new FormData(e.target),items=ctx.finalItems,n=items.reduce((sum,x,i)=>sum+Number(Number(f.get('f'+i))===x.correct),0),out=main.querySelector('[data-final-result]'),btn=e.target.querySelector('button');btn.disabled=true
   try{ctx.profile=await onSaveProfile(ctx.profile.personal_goal,ctx.profile.weekly_goal,n);if(!out.isConnected)return;out.innerHTML=`<div class="vc-result"><strong>${n}/9</strong><span>${n>=7?'Simulación completada.':'Puedes reintentar.'} Mejor resultado guardado: ${ctx.profile.final_score}/9.</span></div><ul>${items.map((x,i)=>'<li>'+esc((i+1)+'. '+x.feedback)+'</li>').join('')}</ul>`;btn.disabled=false}catch(err){out.textContent=err.message;btn.disabled=false}
  })
  main.querySelector('[data-certificate]')?.addEventListener('submit',e=>{
   e.preventDefault();if(!complete)return;const name=String(new FormData(e.target).get('name')).trim();if(!name)return
   printable('Certificate of Completion',`<div style="border:3px double #183b66;padding:35px;text-align:center"><p>Vera Change · English for Real Life</p><h2>${esc(name)}</h2><p>Ha registrado 30 misiones completadas y una simulación final de práctica autónoma.</p><p>Emitida el ${esc(new Date().toLocaleDateString('es-CO'))}.</p><p><small>Constancia autogenerada de participación; no certifica un nivel de competencia ni una titulación oficial.</small></p></div>`,'vera-change-constancia')
  })
 }
 open('dashboard');return ()=>cleanup()
}
