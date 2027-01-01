import '../style.css'
import '../commercial.css'
import '../vera-change.css'
import {renderSiteNav,initSiteNav} from '../components/siteNav.js'
import {renderSiteFooter} from '../components/siteFooter.js'
import {renderConversionModals,initConversionModals} from '../components/conversionModals.js'
import {supabase} from '../lib/supabase.js'
import {escapeHtml as esc} from '../lib/auth.js'
import {course,demoLesson} from '../data/veraChange.js'
import {fetchCourse,persistProgress,summarizeProgress,scoreLesson,calculateProgress} from '../lib/veraChangeCourse.js'

const app=document.querySelector('#app')
const base='/digital/change/'
const qs=new URLSearchParams(location.search)
const isDemo=qs.get('demo')==='1'
const inRoom=qs.get('aula')==='1'||isDemo
const phone='573123035708'
const wa=msg=>'https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
const contact=wa('Hola Vera Orbis. Me interesa Vera Change — English for Real Life. Quiero información sobre el acceso.')
const logo='/logo/Logo%20Vera%20Orbis%20recoloreado.png'
const icon=(name)=>{
 const paths={book:'<path d="M4 5h7a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4z"/><path d="M20 5h-3a3 3 0 0 0-3 3v12a3 3 0 0 1 3-3h3z"/>',audio:'<path d="M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2z"/>',check:'<path d="m5 12 4 4L19 6"/>',mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>'}
 return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.arrow)+'</svg>'
}
function renderLanding(){
 app.innerHTML=`${renderSiteNav({activePage:'digital'})}<main class="vc-public">
 <section class="vc-hero"><div class="vc-wrap vc-hero-grid"><div>
 <p class="vc-label">VERA DIGITAL · ENGLISH FOR REAL LIFE</p>
 <h1>English that<br> <em>changes you.</em></h1>
 <p class="vc-lead">Vera Change es tu recorrido de 30 misiones para pasar de conocer palabras a comunicarte en situaciones de verdad.</p>
 <div class="vc-hero-meta"><span>Inglés A1–A2</span><span>Adultos 18+</span><span>A tu ritmo</span></div>
 <div class="vc-buttons"><a class="vc-btn vc-btn-gold" href="${base}?demo=1">Prueba una misión gratis ${icon('arrow')}</a><a class="vc-btn vc-btn-glass" href="${base}?aula=1">Entrar al aula</a></div></div>
 <div class="vc-hero-visual"><img src="/images/hero-conversation.jpg" alt="Personas que comparten una experiencia de viaje"><div class="vc-ticket"><div><small>VERA CHANGE</small><strong>30</strong><span>misiones para vivir el inglés</span></div><div class="vc-ticket-stamp">LEARN<br>LIVE<br>SPEAK</div></div></div></div></section>
 <section class="vc-wrap vc-value"><div class="vc-value-intro"><p class="vc-label">TU EXPERIENCIA</p><h2>Un idioma se vive, no solo se estudia.</h2><p>Cada misión combina lo que aprendes, lo que escuchas y lo que puedes decir. Empieza con 15–25 minutos de práctica y avanza según tu ritmo.</p></div><div class="vc-value-grid">
 ${[['book','Learn it','120 expresiones bilingües, notas de uso y tarjetas de vocabulario.'],['audio','Live it','30 diálogos con transcripción y lectura en voz del dispositivo cuando esté disponible.'],['check','Practice it','150 preguntas de práctica con resultado y retroalimentación inmediata.'],['mic','Speak it','30 retos de conversación, autoevaluación y progreso guardado al contar con acceso.']].map(([i,t,d])=>`<article><span class="vc-feature-icon">${icon(i)}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></section>
 <section class="vc-road"><div class="vc-wrap"><p class="vc-label">TU RECORRIDO</p><h2>Seis etapas. Un nuevo tú.</h2><div class="vc-road-grid">${course.modules.map(m=>`<article class="vc-road-card vc-${m.accent}"><span class="vc-road-no">0${m.number}</span><p class="vc-label">DÍAS ${(m.number-1)*5+1}–${m.number*5}</p><h3>${m.title}</h3><p>${m.goal}</p></article>`).join('')}</div></div></section>
 <section class="vc-wrap vc-purchase" id="acceso"><div><p class="vc-label">VERA CHANGE · EDICIÓN 01</p><h2>Tu siguiente conversación comienza aquí.</h2><p>Acceso individual al aula de aprendizaje autónomo. No incluye clases en vivo ni certificación oficial.</p><p class="vc-small">La práctica auditiva usa voces sintéticas locales compatibles con tu dispositivo; si no hay una voz disponible, conserva la transcripción. La práctica oral es guiada y autoevaluada, no corregida por IA.</p></div><div class="vc-order"><p class="vc-label">ACCESO AL PROGRAMA</p><p class="vc-price" id="vc-price">Consulta de lanzamiento</p><p id="vc-offer-status">La oferta y las condiciones se confirman por WhatsApp.</p><a class="vc-btn vc-btn-primary" id="vc-buy" href="${contact}" target="_blank" rel="noopener noreferrer">Consultar acceso ${icon('arrow')}</a><a class="vc-text-link" href="${base}?demo=1">Probar gratis antes de decidir</a><small>La solicitud no equivale a un pago ni activa tu acceso automáticamente.</small></div></section>
 </main>${renderSiteFooter()}${renderConversionModals()}`
 initSiteNav();initConversionModals()
 loadOffer()
}
async function loadOffer(){
 try{
 const {data,error}=await supabase.from('digital_courses').select('title,price_cop').eq('slug',course.slug).maybeSingle()
 if(error||!data||!Number.isInteger(data.price_cop)||data.price_cop<=0)return
 const el=document.querySelector('#vc-price');if(!el)return
 el.textContent=new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(data.price_cop)+' COP'
 document.querySelector('#vc-offer-status').textContent='Pago único. Solicita los datos de compra y, después de confirmar el pago y los requisitos de acceso, Vera Orbis habilita tu cuenta.'
 const button=document.querySelector('#vc-buy');button.textContent='Solicitar compra por WhatsApp →';button.href=wa('Hola Vera Orbis. Quiero comprar Vera Change — English for Real Life. Mi intención es solicitar los datos de pago y las condiciones de acceso.')
 }catch{/* no false availability */}
}
let user=null,lessons=[],progress=[],currentDay=0,tab='learn',demoProgress=null,answers=null,score=null,showTranscript=false,cardIndex=0,cardBack=false,busy=false,timer=null
let speakSupported=Boolean(window.speechSynthesis&&window.SpeechSynthesisUtterance)
function stopSpeech(){if(speakSupported)window.speechSynthesis.cancel()}
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function localVoice(){return speakSupported?window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en')):null}
function speech(text,rate,el){
 const voice=localVoice()
 if(!voice){el.textContent='No encontramos una voz local de inglés compatible. Puedes seguir la transcripción.';return}
 stopSpeech()
 const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=rate
 utterance.onstart=()=>{if(el.isConnected)el.textContent='Reproduciendo…'}
 utterance.onend=()=>{if(el.isConnected)el.textContent='Audio terminado.'}
 utterance.onerror=()=>{if(el.isConnected)el.textContent='No se pudo reproducir. Consulta la transcripción.'}
 window.speechSynthesis.speak(utterance)
}
function roomHeader(){
 return `<header class="vc-room-header"><a class="vc-brand" href="${base}"><img src="${logo}" alt="Vera Orbis"><span>Vera <strong>Change.</strong></span></a><span class="vc-room-edition">ENGLISH FOR REAL LIFE</span><div class="vc-room-header-actions"><a href="/platform.html" class="vc-header-link">Plataforma</a>${user&&!isDemo?'<button type="button" data-signout class="vc-header-link">Cerrar sesión</button>':`<a href="${base}" class="vc-header-link">Ver programa</a>`}</div></header>`
}
function bindHeader(){app.querySelector('[data-signout]')?.addEventListener('click',async()=>{stopSpeech();stopTimer();await supabase.auth.signOut();user=null;lessons=[];progress=[];renderSignIn()})}
function renderGate(message,detail){
 app.innerHTML=roomHeader()+`<main class="vc-gate"><div class="vc-gate-card"><p class="vc-label">VERA CHANGE · TU AULA</p><h1>${esc(message)}</h1><p>${esc(detail)}</p><div class="vc-buttons"><a class="vc-btn vc-btn-primary" href="${contact}" target="_blank" rel="noopener noreferrer">Contactar a Vera</a><a class="vc-btn vc-btn-outline" href="${base}?demo=1">Probar misión gratuita</a></div><button class="vc-text-link" type="button" data-retry>Volver a comprobar acceso</button></div></main>`
 bindHeader();app.querySelector('[data-retry]').onclick=initializeRoom
}
function renderSignIn(){
 app.innerHTML=roomHeader()+`<main class="vc-gate"><div class="vc-gate-card"><p class="vc-label">VERA CHANGE · TU AULA</p><h1>Welcome back.</h1><p>Usa la misma cuenta de Vera Orbis. Tu acceso al curso se habilita tras confirmar la compra y la admisión.</p>
 <form id="vc-auth"><label>Correo electrónico<input name="email" type="email" autocomplete="username" required maxlength="254"></label><label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><button class="vc-btn vc-btn-primary" type="submit">Entrar al aula ${icon('arrow')}</button><p role="status" id="vc-auth-status"></p></form>
 <a class="vc-text-link" href="/register.html">Crear una cuenta Vera Orbis (18+)</a><p class="vc-small">Confirma tu correo y vuelve a esta aula. Tener una cuenta no significa que el producto ya esté comprado. <a href="/login.html">Solicitar recuperación de contraseña</a>.</p><a class="vc-text-link" href="${base}?demo=1">Aún no tengo acceso: probar gratis</a></div></main>`
 const form=app.querySelector('#vc-auth')
 form.onsubmit=async e=>{e.preventDefault();const btn=form.querySelector('button'),status=form.querySelector('#vc-auth-status');btn.disabled=true;status.textContent='Verificando…';try{
 const v=new FormData(form);const {error}=await supabase.auth.signInWithPassword({email:String(v.get('email')).trim(),password:String(v.get('password'))});if(error)throw new Error()
 form.reset();await initializeRoom()
 }catch{status.textContent='No pudimos iniciar sesión. Revisa tus datos y confirma tu correo.';btn.disabled=false}}
}
async function initializeRoom(){
 stopSpeech();stopTimer()
 app.innerHTML=roomHeader()+'<p class="vc-loading" role="status">Cargando tu aula…</p>'
 if(isDemo){lessons=[demoLesson];progress=[];currentDay=0;renderRoom();return}
 try{
 const {data,error}=await supabase.auth.getUser()
 if(!data?.user){user=null;renderSignIn();return}
 if(error||!data.user.email_confirmed_at){user=data.user;renderGate('Confirma tu correo','Verifica tu dirección antes de acceder.');return}
 user=data.user
 const result=await fetchCourse(supabase,user.id)
 if(!result){renderGate('Tu acceso aún no está habilitado','Si ya compraste, contacta a Vera para confirmar tu pago y activar tu acceso. Este paso es independiente de los paquetes de clases.');return}
 lessons=result.lessons;progress=result.progress;currentDay=summarizeProgress(progress,lessons).next;tab='learn';answers=null;score=null;renderRoom()
 }catch(e){renderGate('No pudimos abrir el aula',e.message||'Vuelve a intentar más tarde.')}
}
const getProgress=day=>isDemo?demoProgress:progress.find(p=>p.day_number===day)
const activeLesson=()=>lessons.find(l=>l.day===currentDay)
function goDay(day){if(busy||!lessons.some(l=>l.day===day))return;stopSpeech();stopTimer();currentDay=day;tab='learn';answers=null;score=null;cardIndex=0;cardBack=false;showTranscript=false;renderRoom();app.querySelector('#vc-lesson-title')?.focus()}
function renderRoom(){
 const l=activeLesson();if(!l)return
 const s=summarizeProgress(progress,lessons)
 const module=course.modules[l.module-1]
 const p=getProgress(l.day)
 app.innerHTML=roomHeader()+`<div class="vc-room">
 <aside class="vc-sidebar"><div class="vc-sidebar-top"><p class="vc-label">${isDemo?'VISTA PREVIA':'MI RECORRIDO'}</p><h2>${isDemo?'Tu primera misión':'Your journey.'}</h2>${isDemo?'<p class="vc-small">Muestra independiente. No guarda progreso en tu cuenta.</p>':`<div class="vc-progress-row"><strong>${s.completed}/30</strong><span>${s.percent}%</span></div><progress max="30" value="${s.completed}">${s.completed} de 30</progress><button type="button" data-review class="vc-sidebar-review">${icon('book')} Mi vocabulario</button>`}</div>
 ${isDemo?'<div class="vc-demo-side"><span class="vc-label">MUESTRA GRATUITA</span><p>Explora las cuatro etapas de una misión.</p></div>':s.modules.map(m=>`<details class="vc-module" ${m.number===l.module?'open':''}><summary><span class="vc-module-icon vc-${m.accent}">${m.done===5?'✓':m.number}</span><span><strong>${esc(m.title)}</strong><small>${m.done}/5 misiones</small></span><span class="vc-chevron">⌄</span></summary><div>${lessons.filter(x=>x.module===m.number).map(x=>`<button type="button" data-day="${x.day}" class="vc-day ${x.day===l.day?'active':''}" ${x.day===l.day?'aria-current="step"':''}><span>${getProgress(x.day)?.completed?'✓':String(x.day).padStart(2,'0')}</span>${esc(x.title)}</button>`).join('')}</div></details>`).join('')}</aside>
 <main class="vc-main"><div class="vc-lesson-top"><div><p class="vc-label">${isDemo?'MISIÓN DE PRUEBA':`ETAPA 0${module.number} · MISIÓN ${String(l.day).padStart(2,'0')}/30`}</p><h1 id="vc-lesson-title" tabindex="-1">${esc(l.title)}</h1><p>${esc(l.goal)}</p></div><span class="vc-lesson-badge ${p?.completed?'vc-completed':''}">${p?.completed?'✓ Misión completada':'A1–A2 · 15–25 min'}</span></div>
 <nav class="vc-tabs" aria-label="Etapas de la misión">${[['learn','book','Learn'],['listen','audio','Listen'],['practice','check','Practice'],['speak','mic','Speak']].map(([id,i,t])=>`<button type="button" data-tab="${id}" class="${tab===id?'active':''}" aria-pressed="${tab===id}">${icon(i)}<span>${t}</span></button>`).join('')}</nav>
 <section id="vc-panel">${renderPanel(l,p)}</section><div id="vc-action-status" role="status" class="vc-status"></div><footer class="vc-room-footer">${isDemo?`<a class="vc-btn vc-btn-outline" href="${base}#acceso">Conocer el programa completo →</a>`:`<button type="button" class="vc-btn vc-btn-outline" data-day="${l.day-1}" ${l.day===1?'disabled':''}>← Anterior</button><span>Misión ${l.day} de 30</span><button type="button" class="vc-btn vc-btn-primary" data-day="${l.day+1}" ${l.day===30?'disabled':''}>Siguiente →</button>`}</footer></main></div>`
 bindHeader();bindRoom()
}
function renderPanel(l,p){
 if(tab==='learn')return `<article class="vc-panel-card"><p class="vc-label">LEARN IT</p><h2>Useful expressions</h2><p class="vc-subtitle">Toca la tarjeta para revelar el significado.</p><button class="vc-flashcard" type="button" data-flip aria-label="Girar tarjeta"><span class="vc-label">${cardBack?'ESPAÑOL':'ENGLISH'} · ${cardIndex+1}/4</span><strong>${esc(cardBack?l.phrases[cardIndex].es:l.phrases[cardIndex].en)}</strong><small>Girar tarjeta ↻</small></button><div class="vc-flash-actions"><button class="vc-btn vc-btn-outline" data-card-prev type="button">←</button><button class="vc-btn vc-btn-outline" data-phrase-audio type="button">${icon('audio')} Escuchar expresión</button><button class="vc-btn vc-btn-outline" data-card-next type="button">→</button></div><p class="vc-small" data-audio-status role="status"></p><div class="vc-phrase-list">${l.phrases.map(x=>`<div><strong>${esc(x.en)}</strong><span>${esc(x.es)}</span></div>`).join('')}</div><div class="vc-note"><strong>Language note</strong><p>${esc(l.note)}</p></div><button class="vc-btn vc-btn-primary" type="button" data-tab="listen">Continuar a Listen ${icon('arrow')}</button></article>`
 if(tab==='listen')return `<article class="vc-panel-card"><p class="vc-label">LIVE IT</p><h2>Listen to the dialogue.</h2><p class="vc-subtitle">Escucha primero sin leer. Después reproduce lentamente y comprueba con la transcripción.</p><div class="vc-audio-card"><div class="vc-audio-icon">${icon('audio')}</div><div><strong>Everyday dialogue</strong><p>Voz sintética local · Sin grabación de tu voz</p></div></div><div class="vc-buttons vc-audio-actions"><button class="vc-btn vc-btn-primary" type="button" data-rate="1">▶ Velocidad normal</button><button class="vc-btn vc-btn-outline" type="button" data-rate="0.75">▶ Lenta</button><button type="button" class="vc-btn vc-btn-outline" data-stop>■ Detener</button></div><p role="status" data-audio-status class="vc-small"></p><button type="button" class="vc-text-link" data-transcript aria-expanded="${showTranscript}">${showTranscript?'Ocultar':'Mostrar'} transcripción</button>${showTranscript?`<div class="vc-dialogue">${l.dialogue.map((x,i)=>`<div class="${i%2?'vc-dialogue-right':''}"><small>${esc(x.speaker)}</small><p>${esc(x.line)}</p></div>`).join('')}</div>`:''}<div class="vc-note"><strong>Shadowing</strong><p>Lee una línea, escúchala y repítela intentando imitar el ritmo. No necesitas sonar perfecto: intenta comunicar con claridad.</p></div><button type="button" data-tab="practice" class="vc-btn vc-btn-primary">Continuar a Practice ${icon('arrow')}</button></article>`
 if(tab==='practice')return `<article class="vc-panel-card"><p class="vc-label">PRACTICE IT</p><h2>Check your understanding.</h2><p class="vc-subtitle">Responde las cinco preguntas. Puedes reintentar; 4 de 5 y el reto oral completan la misión.</p><form id="vc-quiz">${l.questions.map((q,i)=>`<fieldset><legend>${i+1}. ${esc(q.prompt)}</legend>${q.options.map((o,j)=>`<label class="vc-option ${answers&&(answers[i]===j)?(q.correct===j?'right':'wrong'):''}"><input type="radio" name="q${i}" value="${j}" required ${answers&&answers[i]===j?'checked':''}><span>${esc(o)}</span></label>`).join('')}${answers?`<p class="vc-feedback ${answers[i]===q.correct?'right':'wrong'}">${answers[i]===q.correct?'✓ Correcto.':'Respuesta correcta: '+esc(q.feedback)}</p>`:''}</fieldset>`).join('')}<button class="vc-btn vc-btn-primary" type="submit" ${busy?'disabled':''}>Comprobar respuestas</button></form>${score!==null?`<div class="vc-result"><strong>${score}/5</strong><span>${score>=4?'¡Bien hecho!':'Vuelve a practicar; puedes intentarlo otra vez.'}</span></div>`:''}${p?`<p class="vc-small">Mejor resultado ${p.quiz_score}/5 ${isDemo?'de esta muestra':'guardado'}.</p>`:''}<button type="button" data-tab="speak" class="vc-btn vc-btn-outline">Ir a Speak →</button></article>`
 return `<article class="vc-panel-card"><p class="vc-label">SPEAK IT</p><h2>Your turn to speak.</h2><div class="vc-mission"><span class="vc-feature-icon">${icon('mic')}</span><h3>Speaking mission</h3><p>${esc(l.mission)}</p></div><div class="vc-timer"><strong id="vc-time">01:00</strong><button type="button" class="vc-btn vc-btn-outline" data-timer>Iniciar 60 segundos</button></div><p class="vc-small">Practica en voz alta. No se graba ni se envía tu voz. La duración es una guía; puedes practicar antes o después del temporizador.</p><label class="vc-self-check"><input id="vc-spoken" type="checkbox" ${p?.speaking_done?'checked':''}> He realizado el reto oral usando las expresiones de esta misión.</label><button type="button" class="vc-btn vc-btn-primary" data-save-speak ${busy?'disabled':''}>Guardar mi práctica</button><div class="vc-note"><strong>Tu progreso</strong><p>${p?.completed?'✓ Misión completada.':`Quiz: ${p?.quiz_score??0}/5 · Reto oral: ${p?.speaking_done?'realizado':'pendiente'}. Completa ambos para desbloquear tu sello.`}</p></div></article>`
}
function refreshPanel(){
 const l=activeLesson();app.querySelector('#vc-panel').innerHTML=renderPanel(l,getProgress(l.day));bindPanel()
}
function bindRoom(){
 app.querySelectorAll('.vc-sidebar [data-day],.vc-room-footer [data-day]').forEach(b=>b.addEventListener('click',()=>goDay(Number(b.dataset.day))))
 app.querySelectorAll('.vc-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)))
 app.querySelector('[data-review]')?.addEventListener('click',()=>renderReview())
 bindPanel()
}
function switchTab(id){if(busy)return;stopSpeech();stopTimer();tab=id;renderRoom();app.querySelector('#vc-panel h2')?.setAttribute('tabindex','-1');app.querySelector('#vc-panel h2')?.focus()}
async function save(scoreValue,spoken){
 const l=activeLesson(),status=app.querySelector('#vc-action-status')
 if(isDemo){demoProgress=calculateProgress(demoProgress,scoreValue,spoken);renderRoom();app.querySelector('#vc-action-status').textContent='Resultado de la muestra actualizado. No se guardan datos de visitantes.';return}
 if(busy)return
 busy=true
 app.querySelectorAll('#vc-panel button').forEach(b=>b.disabled=true)
 status.textContent='Guardando…'
 try{
 const row=await persistProgress(supabase,user.id,l.day,getProgress(l.day),scoreValue,spoken)
 progress=progress.filter(p=>p.day_number!==l.day).concat(row);busy=false;renderRoom();app.querySelector('#vc-action-status').textContent=row.completed?'¡Misión completada! Progreso guardado.':'Progreso guardado.'
 }catch(e){busy=false;app.querySelectorAll('#vc-panel button').forEach(b=>b.disabled=false);status.textContent=e.message}
}
function bindPanel(){
 const l=activeLesson(),panel=app.querySelector('#vc-panel')
 panel.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)))
 panel.querySelector('[data-flip]')?.addEventListener('click',()=>{cardBack=!cardBack;refreshPanel();panel.querySelector('[data-flip]').focus()})
 panel.querySelector('[data-card-prev]')?.addEventListener('click',()=>{stopSpeech();cardIndex=(cardIndex+3)%4;cardBack=false;refreshPanel();panel.querySelector('[data-card-prev]').focus()})
 panel.querySelector('[data-card-next]')?.addEventListener('click',()=>{stopSpeech();cardIndex=(cardIndex+1)%4;cardBack=false;refreshPanel();panel.querySelector('[data-card-next]').focus()})
 panel.querySelector('[data-phrase-audio]')?.addEventListener('click',()=>speech(l.phrases[cardIndex].en,1,panel.querySelector('[data-audio-status]')))
 panel.querySelectorAll('[data-rate]').forEach(b=>b.addEventListener('click',()=>speech(l.dialogue.map(x=>x.line).join(' … '),Number(b.dataset.rate),panel.querySelector('[data-audio-status]'))))
 panel.querySelector('[data-stop]')?.addEventListener('click',()=>{stopSpeech();panel.querySelector('[data-audio-status]').textContent='Reproducción detenida.'})
 panel.querySelector('[data-transcript]')?.addEventListener('click',()=>{showTranscript=!showTranscript;refreshPanel();panel.querySelector('[data-transcript]').focus()})
 panel.querySelector('#vc-quiz')?.addEventListener('change',()=>{
 if(busy)return
 answers=null;score=null;panel.querySelectorAll('.vc-feedback,.vc-result').forEach(x=>x.remove());
 panel.querySelectorAll('.vc-option').forEach(x=>x.classList.remove('right','wrong'))
 })
 panel.querySelector('#vc-quiz')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=new FormData(e.target),values=l.questions.map((_,i)=>form.has('q'+i)?Number(form.get('q'+i)):null);score=scoreLesson(l,values);if(score===null)return;answers=values;refreshPanel();await save(score,false)
 })
 panel.querySelector('[data-save-speak]')?.addEventListener('click',()=>{if(!panel.querySelector('#vc-spoken').checked){app.querySelector('#vc-action-status').textContent='Realiza el reto y confirma la casilla antes de guardar.';return}stopTimer();save(null,true)})
 panel.querySelector('[data-timer]')?.addEventListener('click',e=>{stopTimer();let remaining=60;const counter=panel.querySelector('#vc-time');counter.textContent='01:00';e.target.textContent='Reiniciar 60 segundos';timer=setInterval(()=>{remaining--;counter.textContent='00:'+String(remaining).padStart(2,'0');if(remaining<=0){stopTimer();counter.textContent='¡Tiempo!'}},1000)})
}
function renderReview(){
 if(busy||isDemo)return
 stopSpeech();stopTimer()
 const main=app.querySelector('.vc-main')
 main.innerHTML=`<div class="vc-lesson-top"><div><p class="vc-label">VOCABULARY VAULT</p><h1>Words that travel.</h1><p>Repasa las 120 expresiones de tu recorrido.</p></div></div><div class="vc-panel-card"><label class="vc-search-label">Buscar expresión<input id="vc-search" type="search" placeholder="Ej. coffee, café…"></label><div id="vc-words" class="vc-phrase-list"></div><button class="vc-btn vc-btn-primary" id="vc-review-back" type="button">Volver a mi misión</button></div>`
 const rows=lessons.flatMap(l=>l.phrases.map(p=>({...p,day:l.day})))
 function list(query=''){const q=query.trim().toLocaleLowerCase('es');main.querySelector('#vc-words').innerHTML=rows.filter(x=>(x.en+' '+x.es).toLocaleLowerCase('es').includes(q)).map(x=>`<div><strong>${esc(x.en)}</strong><span>${esc(x.es)} · Día ${x.day}</span></div>`).join('')||'<p>Sin resultados.</p>'}
 list();main.querySelector('#vc-search').oninput=e=>list(e.target.value);main.querySelector('#vc-review-back').onclick=renderRoom
}
window.addEventListener('pagehide',()=>{stopSpeech();stopTimer()})
if(inRoom)initializeRoom();else renderLanding()
