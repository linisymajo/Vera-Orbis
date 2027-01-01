export const course = {
  slug: 'vera-change-en-a1-a2',
  title: 'Vera Change',
  subtitle: 'English for Real Life',
  level: 'A1–A2',
  modules: [
    {number:1,title:'Find your voice',tag:'Primer contacto',goal:'Presentaciones, rutinas y confianza.',accent:'violet'},
    {number:2,title:'Live the everyday',tag:'La vida cotidiana',goal:'Cafeterías, compras, servicios y horarios.',accent:'orange'},
    {number:3,title:'Move through the world',tag:'Tu mundo en movimiento',goal:'Direcciones, transporte, alojamiento y viajes.',accent:'mint'},
    {number:4,title:'Connect with people',tag:'Conexiones reales',goal:'Conversación social, invitaciones y opiniones.',accent:'yellow'},
    {number:5,title:'Make things happen',tag:'Inglés para actuar',goal:'Trabajo, llamadas, planes y resolución de problemas.',accent:'violet'},
    {number:6,title:'Own your English',tag:'Tu inglés, tu voz',goal:'Relatos, comunicación clara y situaciones integradas.',accent:'mint'}
  ]
}
export const demoLesson = {
  day:0,module:1,title:'Your first connection',goal:'Presentarte y reaccionar de forma natural a un saludo.',
  phrases:[
    {en:'Hi! How are you doing?',es:'¡Hola! ¿Cómo estás?'},
    {en:'I’m doing well, thanks.',es:'Estoy bien, gracias.'},
    {en:'Pleased to meet you.',es:'Encantado de conocerte.'},
    {en:'What brings you here?',es:'¿Qué te trae por aquí?'}
  ],
  dialogue:[{speaker:'Emma',line:'Hi! How are you doing?'},{speaker:'Jay',line:'I’m doing well, thanks. I’m Jay.'},{speaker:'Emma',line:'Pleased to meet you. What brings you here?'},{speaker:'Jay',line:'I’m here to practice English.'}],
  note:'How are you doing? es una pregunta de saludo y no exige una respuesta detallada. Puedes contestar I’m doing well, thanks. What brings you here? pregunta por el motivo de la visita.',
  questions:[
    {type:'listening',prompt:'Why is Jay here?',options:['To practice English','To buy a ticket','To work at the café'],correct:0,feedback:'To practice English'},
    {type:'grammar',prompt:'I ___ doing well.',options:['are','am','is'],correct:1,feedback:'am'},
    {type:'situation',prompt:'Alguien se presenta. ¿Cómo respondes?',options:['Where is coffee?','I am meeting yesterday.','Pleased to meet you.'],correct:2,feedback:'Pleased to meet you.'},
    {type:'vocabulary',prompt:'¿Qué te trae por aquí?',options:['How old are you?','What brings you here?','Where is the train?'],correct:1,feedback:'What brings you here?'},
    {type:'vocabulary',prompt:'Estoy bien, gracias.',options:['I’m doing well, thanks.','I work on Monday.','I’m not from here.'],correct:0,feedback:'I’m doing well, thanks.'}
  ],
  mission:'Preséntate, responde al saludo y pregunta a la otra persona qué la trae aquí. Practica durante 30 segundos.'
}

Object.assign(demoLesson,{
 reading:'Emma joins a small conversation group after work. Jay is new to the group. He wants to practice English before a trip. They meet again next Thursday.',
 examples:['I’m here to practice English.','What brings you here today?'],
 writing:{prompt:'Escribe un saludo, tu nombre, por qué estudias inglés y una pregunta.',model:'Hi! I’m Alex. I’m here to practice English. What brings you here?'},
 roleplay:[
  {prompt:'Hi! How are you doing?',options:['I’m doing well, thanks.','The bus is late.','Two kilos, please.'],correct:0,feedback:'I’m doing well, thanks.'},
  {prompt:'I’m Alex. Pleased to meet you.',options:['I need a ticket.','Pleased to meet you, too.','At eleven.'],correct:1,feedback:'Pleased to meet you, too.'},
  {prompt:'What brings you here?',options:['On the third floor.','It costs ten dollars.','I’m here to practice English.'],correct:2,feedback:'I’m here to practice English.'}
 ]
})
demoLesson.phrases.push(
 {en:'How’s your day going?',es:'¿Cómo va tu día?'},
 {en:'I’m here to practice English.',es:'Estoy aquí para practicar inglés.'},
 {en:'See you next time.',es:'Hasta la próxima.'},
 {en:'Could you repeat that, please?',es:'¿Podrías repetir eso, por favor?'}
)
demoLesson.questions.push(
 {type:'reading',prompt:'Why does Jay want to practice English?',options:['Before a trip','To buy a jacket','For a cooking competition'],correct:0,feedback:'Before a trip'},
 {type:'reading',prompt:'When will they meet again?',options:['Next Monday','Next Thursday','Tonight'],correct:1,feedback:'Next Thursday'},
 {type:'grammar',prompt:'I ___ here to practice English.',options:['are','is','am'],correct:2,feedback:'am'},
 {type:'vocabulary',prompt:'Hasta la próxima.',options:['See you next time.','How’s your day going?','Could you repeat that, please?'],correct:0,feedback:'See you next time.'},
 {type:'vocabulary',prompt:'¿Podrías repetir eso, por favor?',options:['See you next time.','Could you repeat that, please?','I’m here to practice English.'],correct:1,feedback:'Could you repeat that, please?'}
)
