import {createClient} from 'npm:@supabase/supabase-js@2.117.3'
import {GoogleGenAI} from 'npm:@google/genai@3.0.0'
import {createVoiceHandler} from './handler.js'

Deno.serve(createVoiceHandler({env:(name:string)=>Deno.env.get(name),createClient,generate:async ({key,model,system,scenario,previous,message})=>{
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000)
 try{
  const ai=new GoogleGenAI({apiKey:key,vertexai:false,httpOptions:{apiVersion:'v1beta',baseUrl:'https://generativelanguage.googleapis.com',timeout:15000,retryOptions:{attempts:1}}})
  const response=await ai.models.generateContent({model,contents:JSON.stringify({scenario,previous_turn:previous,learner_response:message}),config:{systemInstruction:system,responseMimeType:'application/json',responseJsonSchema:{type:'object',properties:{reply:{type:'string'},feedback:{type:'string'}},required:['reply','feedback'],additionalProperties:false},candidateCount:1,maxOutputTokens:256,abortSignal:controller.signal}})
  const candidate=response.candidates?.[0]
  if(candidate?.finishReason!=='STOP')throw Error('incomplete')
  const text=candidate.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')
  return JSON.parse(text||'')
 }finally{clearTimeout(timer)}
}}))
