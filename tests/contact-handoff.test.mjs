import test from 'node:test'
import assert from 'node:assert/strict'
import { contactWhatsAppUrl, isContactEmail, isContactPhone } from '../src/lib/contactHandoff.js'
import { renderPackages } from '../src/components/packages.js'

test('contact handoff preserves accents, line breaks and input without emitting an external URL from form data', () => {
  const url = new URL(contactWhatsAppUrl('orientation', { name: 'Ana & José', language: 'Francés', notes: '¿Viajar? #1' }))
  assert.equal(url.origin, 'https://wa.me')
  assert.equal(url.pathname, '/573123035708')
  assert.match(url.searchParams.get('text'), /Nombre: Ana & José\nIdioma: Francés\nComentarios: ¿Viajar\? #1/)
  assert.doesNotMatch(url.searchParams.get('text'), /Correo:/)
  assert.throws(() => contactWhatsAppUrl('unsupported'))
})
test('corporate and newsletter requests are distinguishable and do not claim enrolment', () => {
  const corporate = new URL(contactWhatsAppUrl('corporate', { company: 'Example & Co', teamSize: '6 a 15' }))
  assert.match(corporate.searchParams.get('text'), /propuesta para mi equipo/)
  assert.match(corporate.searchParams.get('text'), /Tamaño del equipo: 6 a 15/)
  const newsletter = new URL(contactWhatsAppUrl('newsletter', { email: 'sample@example.test' }))
  assert.match(newsletter.searchParams.get('text'), /cuando esté disponible/)
  assert.match(newsletter.searchParams.get('text'), /sample@example\.test/)
})
test('optional contact fields validate supplied values', () => {
  assert.equal(isContactEmail('a+b@example.test'), true)
  assert.equal(isContactEmail('a@'), false)
  assert.equal(isContactEmail('a @example.test'), false)
  assert.equal(isContactPhone(''), true)
  assert.equal(isContactPhone('+57 300 123 4567'), true)
  assert.equal(isContactPhone('garbage 1234567'), false)
  assert.equal(isContactPhone('12345'), false)
})
test('failed financial queries do not show a false zero or a no-payment confirmation', () => {
  const html = renderPackages([], [], 'es', { paymentsUnavailable: true, packagesUnavailable: true })
  assert.match(html, /No pudimos consultar estos datos/)
  assert.match(html, /packages-metric-number">—/)
  assert.doesNotMatch(html, /packages-metric-number">0/)
})
test('only active packages contribute to the available session count, never negative', () => {
  const html = renderPackages([
    { total_classes: 12, classes_used: 4, status: 'active' },
    { total_classes: 12, classes_used: 3, status: 'expired' },
    { total_classes: 2, classes_used: 5, status: 'active' },
    { total_classes: 20, classes_used: 0, status: 'cancelled' }
  ], [], 'es')
  assert.match(html, /packages-metric-number">8/)
  assert.doesNotMatch(html, /<strong>-3<\/strong>/)
})
