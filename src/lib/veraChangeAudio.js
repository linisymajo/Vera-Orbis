// Use real MP3 playback everywhere, including browsers without speech synthesis.
// Paid audio is fetched one clip at a time under the same entitlement RLS as lessons.
export async function audioSource(client,slug,day,key){
 if(!/^(?:phrase-[1-8]|dialogue|reading|role-[1-3])$/.test(key))throw Error('Audio desconocido')
 if(day===0)return {url:'/audio/vera-change/demo/'+key+'.mp3?v=natural-2027-01',revoke:()=>{}}
 const {data,error}=await client.from('digital_audio_natural').select('mp3_base64').eq('course_slug',slug).eq('day_number',day).eq('clip_key',key).maybeSingle()
 if(error||!data?.mp3_base64)throw Error('No se pudo cargar el audio')
 const binary=atob(data.mp3_base64)
 const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0))
 const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 return {url,revoke:()=>URL.revokeObjectURL(url)}
}

export function createCoursePlayer(client,slug){
 let current=null
 function stop(){
  const old=current;current=null
  if(!old)return
  old.audio.pause();old.audio.removeAttribute('src');old.audio.load();old.audio.remove();old.source?.revoke()
 }
 async function play(day,key,rate,status){
  stop()
  if(!status?.isConnected)return
  const audio=document.createElement('audio')
  audio.controls=true;audio.preload='auto';audio.className='vc-lesson-audio';audio.setAttribute('aria-label','Reproductor de audio de inglés')
  status.after(audio)
  const job={audio,source:null};current=job
  const update=text=>{if(current===job&&status.isConnected)status.textContent=text}
  update('Cargando audio…')
  audio.addEventListener('playing',()=>update('Reproduciendo…'))
  audio.addEventListener('ended',()=>update('Audio terminado. Puedes volver a escucharlo.'))
  audio.addEventListener('pause',()=>{if(audio.currentTime>0&&!audio.ended)update('Audio en pausa.')})
  audio.addEventListener('error',()=>update('No se pudo reproducir. Vuelve a pulsar el botón para reintentar.'))
  try{
   // The public source is synchronous so the first play stays inside the click gesture.
   const source=day===0?{url:'/audio/vera-change/demo/'+key+'.mp3?v=natural-2027-01',revoke:()=>{}}:await audioSource(client,slug,day,key)
   if(current!==job||!status.isConnected){source.revoke();return}
   job.source=source;audio.src=source.url;audio.playbackRate=rate;audio.defaultPlaybackRate=rate;audio.preservesPitch=true
   update('Audio listo. Si no comienza, pulsa ▶ en el reproductor.')
   try{await audio.play()}catch{update('Audio listo. Pulsa ▶ en el reproductor para escucharlo.')}
  }catch{update('No se pudo cargar el audio. Comprueba tu conexión y vuelve a intentarlo.');audio.remove()}
 }
 return {play,stop}
}
