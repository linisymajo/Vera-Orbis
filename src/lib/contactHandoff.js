// Public website contact flows. Preparing a message is not sending it or booking a slot.
// No personal information is stored in the browser or sent to an unverified endpoint.
const VERA_WHATSAPP = '573123035708'

export function isContactEmail(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isContactPhone(value) {
  if (!value) return true
  return /^[+\d ()-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''))
}

export function contactWhatsAppUrl(kind, fields = {}) {
  const lines = {
    orientation: ['Hola, Vera Orbis. Quiero solicitar una orientación sin costo.',
      ['Nombre', fields.name], ['Idioma', fields.language], ['Objetivo', fields.goal],
      ['Horario preferido (Colombia)', fields.time], ['Correo', fields.email],
      ['Otro teléfono', fields.phone], ['Comentarios', fields.notes]],
    corporate: ['Hola, Vera Orbis. Quiero solicitar una propuesta para mi equipo.',
      ['Empresa', fields.company], ['Contacto', fields.name], ['Idioma', fields.language],
      ['Tamaño del equipo', fields.teamSize], ['Correo', fields.email],
      ['Otro teléfono', fields.phone], ['Necesidades', fields.notes]],
    newsletter: ['Hola, Vera Orbis. Quiero recibir información sobre la Carta Living Connections cuando esté disponible.',
      ['Correo', fields.email]]
  }[kind]
  if (!lines) throw new TypeError('Unsupported Vera contact type')
  const text = lines.map(line => Array.isArray(line)
    ? (String(line[1] ?? '').trim() ? line[0] + ': ' + String(line[1]).trim().slice(0, 500) : '')
    : line).filter(Boolean).join('\n')
  return 'https://wa.me/' + VERA_WHATSAPP + '?text=' + encodeURIComponent(text)
}

export function selectedOptionLabel(select) {
  return select?.value ? (select.selectedOptions?.[0]?.textContent || select.value).trim() : ''
}
