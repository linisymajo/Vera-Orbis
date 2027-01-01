import test from 'node:test'
import assert from 'node:assert/strict'
import { followUpStatus, pipelineSummary, filterLeads, leadWhatsApp, bogotaInput, bogotaISO } from '../src/lib/commercialCRM.js'
import { products } from '../src/data/digitalProducts.js'
const now=new Date('2027-01-01T16:00:00Z')
const leads=[
 {name:'A',stage:'new',next_follow_up_at:'2027-01-01T15:00:00Z'},
 {name:'B',stage:'payment_pending',next_follow_up_at:'2027-01-02T02:00:00Z'},
 {name:'C',stage:'converted',next_follow_up_at:'2027-01-01T13:00:00Z'},
 {name:'D',stage:'offer',language:'Francés',next_follow_up_at:'2027-01-02T05:00:00Z'},
 {name:'E',stage:'contacted'}
]
test('CRM deadlines and metrics use Colombia days, exclude closed leads',()=>{
 assert.deepEqual(leads.map(l=>followUpStatus(l,now)),['overdue','today','closed','upcoming','unscheduled'])
 assert.deepEqual(pipelineSummary(leads,now),{open:4,overdue:1,today:1,pending:1})
 assert.deepEqual(filterLeads(leads,{now}).map(l=>l.name),['A','B','D','E','C'])
 assert.deepEqual(filterLeads(leads,{search:'francés',now}).map(l=>l.name),['D'])
 assert.deepEqual(filterLeads(leads,{stage:'payment_pending',now}).map(l=>l.name),['B'])
})
test('CRM follow-up dates roundtrip in Colombia regardless of device timezone',()=>{
 assert.equal(bogotaInput('2027-01-02T02:00:00Z'),'2027-01-01T21:00')
 assert.equal(bogotaISO('2027-01-01T21:00'),'2027-01-02T02:00:00.000Z')
 assert.equal(bogotaISO(''),null)
 assert.throws(()=>bogotaISO('2027-02-30T12:00'))
})
test('WhatsApp only uses valid explicit international or Colombian mobile numbers',()=>{
 assert.equal(leadWhatsApp('312 303 5708'),'https://wa.me/573123035708')
 assert.equal(leadWhatsApp('+1 555 123 4567'),'https://wa.me/15551234567')
 assert.equal(leadWhatsApp('javascript:alert(1)'),null)
 assert.equal(leadWhatsApp('123'),null)
})
test('Digital samples contain unique, solvable exercises and explanatory feedback',()=>{
 assert.equal(products.length,3)
 assert.equal(new Set(products.map(p=>p.id)).size,3)
 for(const p of products){assert.equal(p.lessons.length,3);for(const q of p.lessons){assert.equal(q.options.length,3);assert.ok(q.options[q.correct]);assert.ok(q.feedback.length>10)}}
})
