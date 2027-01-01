import '../style.css'
import '../commercial.css'
import { renderSiteNav, initSiteNav } from '../components/siteNav.js'
import { renderSiteFooter } from '../components/siteFooter.js'
import { renderConversionModals, initConversionModals } from '../components/conversionModals.js'
import { products } from '../data/digitalProducts.js'

const isDigital = location.pathname.startsWith('/digital')
const whatsapp = message => 'https://wa.me/573123035708?text=' + encodeURIComponent(message)
const assessment = '<button type="button" class="shop-primary" data-assessment>Solicitar orientación sin costo <span aria-hidden="true">→</span></button>'
const programs = `
  <section class="shop-hero shop-programs">
    <div class="shop-container shop-hero-grid">
      <div class="shop-hero-copy">
        <p class="shop-eyebrow">VERA ORBIS · PROGRAMAS 2027</p>
        <h1>Aprende un idioma.<br><em>Abre un mundo.</em></h1>
        <p>Clases personalizadas para adultos (18+) que quieren comunicarse en situaciones reales, con seguimiento, materiales y acceso a tu entorno de aprendizaje.</p>
        <div class="shop-actions">${assessment}<a href="#modalidades" class="shop-secondary">Ver modalidades</a></div>
      </div>
      <figure class="shop-hero-photo"><img src="/images/hero-conversation.jpg" alt="Conversación entre estudiantes de idiomas" fetchpriority="high"></figure>
    </div>
  </section>
  <section class="shop-container shop-pricing" id="modalidades" aria-labelledby="pricing-title">
    <div class="shop-heading"><p class="shop-eyebrow">ELIGE CÓMO APRENDER</p><h2 id="pricing-title">Tu objetivo. Tu plan.</h2><p>Empieza con una orientación y definamos juntos la intensidad y el formato que necesitas.</p></div>
    <div class="shop-plan-grid">
      <article class="shop-plan featured">
        <div><span class="shop-tag">PERSONALIZADO · 1 A 1</span><h3>Clases individuales</h3><p>Un plan adaptado a tu nivel, metas y disponibilidad.</p></div>
        <div class="shop-price"><span>Tarifa base individual 2027</span><strong>$55.000 <small>COP</small></strong><span>por hora de clase</span></div>
        <ul><li>Sesiones virtuales o presenciales en el norte de Bogotá y alrededores, según disponibilidad.</li><li>Materiales, actividades y seguimiento.</li><li>Acceso a la plataforma de estudiantes.</li></ul>
        <button class="shop-primary" type="button" data-assessment>Solicitar orientación →</button>
      </article>
      <article class="shop-plan">
        <div><span class="shop-tag mint">APRENDE EN COMPAÑÍA</span><h3>Clases en grupo</h3><p>Construye confianza y practica conversaciones en un entorno compartido.</p></div>
        <div class="shop-price"><strong class="shop-quote">Por cotización</strong><span>Según integrantes y objetivos</span></div>
        <ul><li>Consulta grupos disponibles o crea uno con tus compañeros.</li><li>Plan de aprendizaje alineado con el nivel del grupo.</li><li>Modalidad e intensidad por acordar.</li></ul>
        <a class="shop-outline" href="${whatsapp('Hola Vera Orbis. Quiero información sobre clases grupales.')}" target="_blank" rel="noopener noreferrer">Consultar grupos →</a>
      </article>
      <article class="shop-plan">
        <div><span class="shop-tag orange">EQUIPOS · EMPRESAS</span><h3>Formación corporativa</h3><p>Un programa de idiomas enfocado en las necesidades de tu organización.</p></div>
        <div class="shop-price"><strong class="shop-quote">Por cotización</strong><span>Propuesta a medida</span></div>
        <ul><li>Identificación de objetivos de comunicación.</li><li>Formato adaptado a tu equipo.</li><li>Consulta de alcance y calendario.</li></ul>
        <a class="shop-outline" href="/contact/#empresas">Solicitar propuesta →</a>
      </article>
    </div>
    <p class="shop-note">La tarifa indicada es la base individual; el valor final, las condiciones y la disponibilidad se confirman antes de contratar. Consulta los programas de idiomas <a href="/languages/">aquí</a>.</p>
  </section>
  <section class="shop-band"><div class="shop-container shop-band-inner"><div><h2>No todo aprendizaje necesita una clase en vivo.</h2><p>Descubre Vera Digital y prueba nuestros recursos a tu ritmo.</p></div><a class="shop-outline" href="/digital/">Explorar Vera Digital →</a></div></section>
`
const digital = `
  <section class="shop-hero shop-digital">
    <div class="shop-container shop-hero-grid">
      <div class="shop-hero-copy">
        <p class="shop-eyebrow">VERA DIGITAL</p><h1>Un mundo por descubrir,<br><em>a tu ritmo.</em></h1>
        <p>Recursos de aprendizaje para adultos (18+), creados para llevar el inglés de la teoría a tu vida real. Empieza con una muestra interactiva gratuita.</p>
        <a class="shop-primary" href="#recursos">Explorar recursos <span aria-hidden="true">↓</span></a>
      </div>
      <figure class="shop-hero-photo"><img src="/images/method-learn.jpg" alt="Material de aprendizaje" fetchpriority="high"></figure>
    </div>
  </section>
  <section class="shop-container" style="padding-top:50px">
    <div class="vo-shop-home" style="display:block"><article>
      <p class="vo-shop-kicker">VERA DIGITAL · EXPERIENCIA INSIGNIA</p><h2>Vera Change — English for Real Life</h2>
      <p>30 misiones, seis etapas, práctica interactiva y un recorrido a tu ritmo. Explora una misión gratuita.</p>
      <a class="vo-shop-link" href="/digital/change/">Descubrir Vera Change →</a>
    </article></div>
  </section>
  <section class="shop-container shop-pricing" id="recursos">
    <div class="shop-heading"><p class="shop-eyebrow">COLECCIÓN EN DESARROLLO</p><h2>Pequeños pasos. Grandes conexiones.</h2><p>Prueba estos ejercicios gratuitos. Las colecciones completas y sus precios se anunciarán cuando estén disponibles.</p></div>
    <div class="shop-plan-grid shop-product-grid">
      ${products.map(p=>`<article class="shop-product">
        <img src="${p.image}" alt="${p.alt}" loading="lazy">
        <div class="shop-product-body">
          <span class="shop-tag ${p.color}">${p.level} · INGLÉS</span>
          <h3>${p.name}</h3><p>${p.description}</p>
          <div class="shop-product-actions"><button class="shop-primary" type="button" data-sample="${p.id}" aria-controls="free-sample">Probar muestra gratuita →</button><a class="shop-text-link" href="${whatsapp('Hola Vera Orbis. Me interesa recibir información cuando esté disponible ' + p.name + '.')}" target="_blank" rel="noopener noreferrer">Consultar lanzamiento</a></div>
        </div></article>`).join('')}
    </div>
    <section id="free-sample" class="shop-sample" hidden aria-labelledby="sample-title"></section>
  </section>
  <section class="shop-band"><div class="shop-container shop-band-inner"><div><h2>¿Prefieres aprender con acompañamiento?</h2><p>Conoce nuestros programas y elige un camino personalizado.</p></div><a class="shop-outline" href="/programas/">Ver programas →</a></div></section>
`
document.querySelector('#app').innerHTML = `${renderSiteNav({activePage:isDigital?'digital':'programs'})}<main id="main-content" class="shop-main">${isDigital?digital:programs}</main>${renderSiteFooter()}${renderConversionModals()}`
initSiteNav()
initConversionModals()
document.querySelectorAll('[data-assessment]').forEach(btn=>btn.addEventListener('click',()=>window.__voOpenOrientationModal?.()))

const sample = document.querySelector('#free-sample')
function startSample(product) {
  sample.hidden = false
  sample.innerHTML = `<div class="shop-sample-heading"><div><p class="shop-eyebrow">MUESTRA GRATUITA · ${product.level}</p><h2 id="sample-title" tabindex="-1">${product.name}</h2></div><button type="button" class="shop-outline" data-close-sample>Cerrar muestra</button></div>
  <p>Escoge una opción por pregunta y comprueba tus respuestas.</p>
  <form id="sample-form">${product.lessons.map((q,i)=>`<fieldset><legend>${i+1}. ${q.prompt}</legend>${q.options.map((o,n)=>`<label><input type="radio" name="q${i}" value="${n}" required> <span>${o}</span></label>`).join('')}<p class="shop-feedback" data-feedback="${i}" aria-live="polite"></p></fieldset>`).join('')}<button type="submit" class="shop-primary">Comprobar respuestas</button><p class="shop-score" role="status"></p></form>`
  sample.querySelector('#sample-title').focus()
  sample.scrollIntoView({block:'start'})
  const form = sample.querySelector('form')
  form.addEventListener('change',()=>{ form.querySelector('.shop-score').textContent=''; form.querySelectorAll('[data-feedback]').forEach(p=>{p.textContent='';delete p.dataset.correct}) })
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const data = new FormData(form)
    let score=0
    product.lessons.forEach((q,i)=>{
      const correct=Number(data.get('q'+i))===q.correct
      score+=Number(correct)
      const node=form.querySelector('[data-feedback="'+i+'"]')
      node.dataset.correct=String(correct)
      node.textContent=(correct?'¡Correcto! ':'Respuesta correcta: '+q.options[q.correct]+'. ')+q.feedback
    })
    form.querySelector('.shop-score').textContent='Resultado: '+score+' de '+product.lessons.length+'. Puedes practicar de nuevo.'
  })
  sample.querySelector('[data-close-sample]').addEventListener('click',()=>{sample.hidden=true;document.querySelector('[data-sample="'+product.id+'"]')?.focus()})
}
document.querySelectorAll('[data-sample]').forEach(btn=>btn.addEventListener('click',()=>startSample(products.find(p=>p.id===btn.dataset.sample))))
