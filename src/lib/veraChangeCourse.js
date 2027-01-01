import { course } from '../data/veraChange.js'
export function validLesson(x) {
  return !!x && Number.isInteger(x.day) && x.day>=0 && x.day<=30 &&
    Number.isInteger(x.module) && x.module>=1 && x.module<=6 &&
    typeof x.title==='string' && typeof x.goal==='string' && typeof x.note==='string' &&
    typeof x.mission==='string' && Array.isArray(x.phrases) && x.phrases.length===4 &&
    x.phrases.every(p=>typeof p.en==='string'&&typeof p.es==='string') &&
    Array.isArray(x.dialogue) && x.dialogue.length>=4 &&
    x.dialogue.every(d=>typeof d.speaker==='string'&&typeof d.line==='string') &&
    Array.isArray(x.questions) && x.questions.length===5 &&
    x.questions.every(q=>typeof q.prompt==='string'&&typeof q.feedback==='string'&&Array.isArray(q.options)&&q.options.length===3&&q.options.every(o=>typeof o==='string')&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<3)
}
export function scoreLesson(lesson,answers) {
  if(!validLesson(lesson)||answers.length!==5||answers.some(a=>!Number.isInteger(a)||a<0||a>2)) return null
  return lesson.questions.reduce((sum,q,i)=>sum+Number(q.correct===answers[i]),0)
}
export function calculateProgress(previous, score, speaking) {
  const best=Math.max(previous?.quiz_score??0,score??0)
  const spoken=Boolean(previous?.speaking_done||speaking)
  return {quiz_score:best,speaking_done:spoken,completed:best>=4&&spoken}
}
export function summarizeProgress(progress,lessons) {
  const byDay=new Map(progress.map(p=>[p.day_number,p]))
  const completed=lessons.filter(l=>byDay.get(l.day)?.completed).length
  const next=lessons.find(l=>!byDay.get(l.day)?.completed)?.day??lessons.at(-1)?.day??1
  const modules=course.modules.map(m=>({...m,done:lessons.filter(l=>l.module===m.number&&byDay.get(l.day)?.completed).length}))
  return {completed,total:lessons.length,percent:lessons.length?Math.round(completed/lessons.length*100):0,next,modules}
}
export async function fetchCourse(client,userId) {
  const {data:access,error:ae}=await client.from('digital_entitlements').select('course_slug').eq('course_slug',course.slug).eq('user_id',userId).maybeSingle()
  if(ae) throw new Error('No pudimos verificar el acceso. Inténtalo de nuevo.')
  if(!access) return null
  const [lessons,progress]=await Promise.all([
    client.from('digital_lessons').select('day_number,content').eq('course_slug',course.slug).order('day_number'),
    client.from('digital_progress').select('day_number,quiz_score,speaking_done,completed,updated_at').eq('course_slug',course.slug).eq('user_id',userId)
  ])
  if(lessons.error||progress.error)throw new Error('No pudimos cargar el contenido o tu progreso.')
  const content=lessons.data?.map(r=>r.content)??[]
  if(content.length!==30||content.some((l,i)=>!validLesson(l)||l.day!==i+1||lessons.data[i].day_number!==i+1||l.module!==Math.ceil((i+1)/5))) throw new Error('La colección aún no está completa. Contacta a Vera Orbis.')
  return {lessons:content,progress:progress.data??[]}
}
export async function persistProgress(client,userId,day,previous,score,speaking) {
  if(!Number.isInteger(day)||day<1||day>30)throw new Error('Misión no válida.')
  const patch=calculateProgress(previous,score,speaking)
  const {data,error}=await client.from('digital_progress').upsert({user_id:userId,course_slug:course.slug,day_number:day,...patch,updated_at:new Date().toISOString()},{onConflict:'user_id,course_slug,day_number'}).select('day_number,quiz_score,speaking_done,completed,updated_at').single()
  if(error||!data||data.day_number!==day)throw new Error('No se confirmó el guardado. Tus respuestas siguen en pantalla; vuelve a intentar.')
  return data
}
