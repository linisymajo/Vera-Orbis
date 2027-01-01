import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
const host = '127.0.0.1'
const server = await createServer({ envDir: false, server: { host, port: 5267, strictPort: true } })
await server.listen()
let browser
let checks = 0
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}),
    args: ['--no-sandbox']
  })
  const context = await browser.newContext({ viewport: { width: 1363, height: 900 }, reducedMotion: 'reduce' })
  // Avoid contacting remote providers or sending real inquiries from tests.
  await context.route('**/*', route => route.request().url().startsWith('http://' + host + ':5267') ? route.continue() : route.abort())
  const page = await context.newPage()
  const url = 'http://' + host + ':5267'
  for (const width of [360, 390, 768, 1024, 1363]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(url + '/languages/')
    await page.locator('.lang-showcase-card').first().waitFor()
    const layout = await page.evaluate(() => ({
      width: innerWidth, scroll: document.documentElement.scrollWidth,
      cards: [...document.querySelectorAll('.lang-showcase-card')].map(card => {
        const r = card.getBoundingClientRect()
        return { left: r.left, right: r.right, height: r.height }
      })
    }))
    assert.equal(layout.cards.length, 3)
    assert.ok(layout.scroll <= layout.width + 1, 'Horizontal overflow ' + JSON.stringify(layout))
    for (const card of layout.cards) {
      assert.ok(card.left >= -1 && card.right <= width + 1 && card.height > 0, 'Offscreen language card ' + JSON.stringify(card))
    }
    checks++
  }
  for (const width of [360, 768, 1363]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/who-we-are/', '/method/', '/experiences/', '/contact/', '/programas/', '/digital/']) {
      await page.goto(url + path)
      await page.locator('main').waitFor()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow: ' + path + ' at ' + width)
      checks++
    }
  }
  await page.goto(url + '/languages/')
  const french = page.locator('#frances')
  await french.locator('.btn-card-flip-action').click()
  assert.equal(await french.locator('.lang-card-front').getAttribute('aria-hidden'), 'true')
  assert.equal(await french.locator('.lang-card-back').getAttribute('aria-hidden'), 'false')
  await french.locator('.btn-card-flip-return').click()
  await french.locator('.btn-direct-orient').click()
  assert.equal(await page.locator('#orient-lang').inputValue(), 'frances')
  await page.locator('#orient-name').fill('Prueba sintética')
  await page.locator('#orient-goal').selectOption('viaje')
  await page.locator('#orient-email').fill('incorrecto')
  await page.locator('#orient-submit').click()
  assert.equal(await page.locator('#orient-error-msg').isVisible(), true)
  await page.locator('#orient-email').fill('prueba@example.test')
  await page.locator('#orient-submit').click()
  assert.equal(await page.locator('#orientation-success').isVisible(), true)
  const orientationText = new URL(await page.locator('#orient-whatsapp-link').getAttribute('href')).searchParams.get('text')
  assert.match(orientationText, /Francés/)
  assert.match(orientationText, /Prueba sintética/)
  assert.match(await page.locator('#orientation-success').textContent(), /pulsa Enviar/)
  assert.equal(await page.evaluate(() => localStorage.getItem('vo_inquiries')), null)
  checks++
  await page.goto(url + '/contact/')
  await page.locator('#start-pathfinder-btn').click()
  await page.locator('[data-step="1"][data-val="trabajo"]').click()
  await page.locator('[data-step="2"][data-val="frances"]').click()
  await page.locator('[data-step="3"][data-val="equipo"]').click()
  await page.locator('#pathfinder-action-book').click()
  await page.locator('#corporate-modal').waitFor({ state: 'visible' })
  assert.equal(await page.locator('#corp-lang').inputValue(), 'frances_b2b')
  await page.locator('#corp-name').fill('Contacto sintético')
  await page.locator('#corp-company').fill('Empresa de prueba')
  await page.locator('#corp-submit').click()
  await page.locator('#corporate-success').waitFor({ state: 'visible' })
  const corporateText = new URL(await page.locator('#corp-whatsapp-link').getAttribute('href')).searchParams.get('text')
  assert.match(corporateText, /Francés Corporativo/)
  assert.match(corporateText, /Empresa de prueba/)
  assert.match(await page.locator('#corporate-success').textContent(), /Aún no hemos recibido/)
  await page.locator('#corporate-modal-close-btn').click()
  await page.locator('#corporate-modal').waitFor({ state: 'hidden' })
  checks++
  await page.locator('#newsletter-email').fill('invalid')
  await page.locator('#newsletter-submit-btn').click()
  assert.equal(await page.locator('#newsletter-error').isVisible(), true)
  await page.locator('#newsletter-email').fill('prueba@example.test')
  await page.locator('#newsletter-submit-btn').click()
  const letter = new URL(await page.locator('#newsletter-whatsapp-link').getAttribute('href'))
  assert.match(letter.searchParams.get('text'), /prueba@example.test/)
  assert.match(await page.locator('#newsletter-success').textContent(), /todavía no está registrado/)
  assert.equal(await page.evaluate(() => localStorage.getItem('vo_newsletter_subscribers')), null)
  checks++
  await page.goto(url + '/programas/')
  await page.locator('.shop-plan.featured').waitFor()
  assert.match(await page.locator('.shop-plan.featured').textContent(), /\$55\.000/)
  await page.locator('[data-assessment]').first().click()
  await page.locator('#orientation-modal').waitFor({ state: 'visible' })
  checks++
  await page.goto(url + '/digital/')
  assert.equal(await page.locator('[data-sample]').count(), 3)
  for (const [id,answers] of [['everyday',[1,0,2]],['grammar',[1,2,0]],['travel',[0,1,2]]]) {
    await page.locator('[data-sample="'+id+'"]').click()
    for (const [i,n] of answers.entries()) await page.locator('#sample-form input[name="q'+i+'"][value="'+n+'"]').check()
    await page.getByRole('button',{name:'Comprobar respuestas'}).click()
    assert.match(await page.locator('.shop-score').textContent(), /3 de 3/)
    assert.equal(await page.locator('[data-correct="true"]').count(),3)
    await page.locator('[data-close-sample]').click()
    assert.equal(await page.locator('#free-sample').isVisible(),false)
    checks++
  }
  assert.equal(await page.evaluate(()=>localStorage.length), 0)
  console.log('Public website browser checks passed:', checks)
} finally {
  await browser?.close()
  await server.close()
}
