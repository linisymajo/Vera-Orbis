export const leadStages = [
  ['new', 'Nuevo'], ['contacted', 'Contactado'], ['assessment', 'Diagnóstico'],
  ['offer', 'Propuesta enviada'], ['payment_pending', 'Pago pendiente'],
  ['converted', 'Convertido'], ['lost', 'No continúa']
]
const closed = new Set(['converted', 'lost'])
export function followUpStatus(lead, now = new Date()) {
  if (closed.has(lead.stage)) return 'closed'
  if (!lead.next_follow_up_at) return 'unscheduled'
  const due = new Date(lead.next_follow_up_at)
  if (!Number.isFinite(due.getTime())) return 'unscheduled'
  if (due <= now) return 'overdue'
  const localDay = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year:'numeric', month:'2-digit', day:'2-digit' }).format(d)
  return localDay(due) === localDay(now) ? 'today' : 'upcoming'
}
export function pipelineSummary(leads, now = new Date()) {
  return {
    open: leads.filter(l=>!closed.has(l.stage)).length,
    overdue: leads.filter(l=>followUpStatus(l,now)==='overdue').length,
    today: leads.filter(l=>followUpStatus(l,now)==='today').length,
    pending: leads.filter(l=>l.stage==='payment_pending').length
  }
}
export function filterLeads(leads, {stage='all', followUp='all', search='', now=new Date()}={}) {
  const query=search.trim().toLocaleLowerCase('es')
  const priority={overdue:0,today:1,upcoming:2,unscheduled:3,closed:4}
  return leads.filter(l=>(stage==='all'||l.stage===stage)&&(followUp==='all'||followUpStatus(l,now)===followUp)&&(!query||[l.name,l.email,l.phone,l.language,l.notes].some(v=>String(v??'').toLocaleLowerCase('es').includes(query)))).sort((a,b)=>
    priority[followUpStatus(a,now)]-priority[followUpStatus(b,now)] ||
    (a.next_follow_up_at||'9999').localeCompare(b.next_follow_up_at||'9999'))
}
export function leadWhatsApp(phone) {
  const raw=String(phone??'').trim()
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null
  const digits=raw.replace(/\D/g,'')
  if (raw.startsWith('+') && /^[1-9]\d{7,14}$/.test(digits)) return 'https://wa.me/'+digits
  if (/^3\d{9}$/.test(digits)) return 'https://wa.me/57'+digits
  return null
}
export function bogotaInput(value) {
  if (!value) return ''
  const d = new Date(value)
  if (!Number.isFinite(d.getTime())) return ''
  return new Date(d.getTime()-5*60*60*1000).toISOString().slice(0,16)
}
export function bogotaISO(value) {
  if (!value) return null
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Fecha de seguimiento inválida.')
  const date=new Date(value+'-05:00')
  if (!Number.isFinite(date.getTime())||bogotaInput(date)!==value) throw new Error('Fecha de seguimiento inválida.')
  return date.toISOString()
}
