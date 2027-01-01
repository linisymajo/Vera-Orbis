export const products = [
  { id: 'everyday', name: 'Everyday English', level: 'A1–A2', image: '/images/hero-cafe.jpg', alt: 'Conversación en una cafetería', color: 'violet', description: 'Expresa lo que necesitas en conversaciones cotidianas: pedir, responder y mantener el diálogo.', lessons: [
    { prompt: 'Estás en una cafetería. Quieres pedir un té con cortesía.', options: ['I want a tea now.', "Could I have a tea, please?", 'Tea I am, please.'], correct: 1, feedback: 'Could I have…? es una estructura cortés y natural para pedir algo.' },
    { prompt: 'Alguien te pregunta: “How was your weekend?”', options: ['It was great, thanks!', 'I am weekend.', 'Yes, I do.'], correct: 0, feedback: 'Usa It was + adjetivo para describir una experiencia pasada.' },
    { prompt: 'Quieres confirmar si mañana siguen en pie sus planes.', options: ['Where are my plans?', 'Yesterday is fine.', 'Are we still on for tomorrow?'], correct: 2, feedback: 'Are we still on for…? significa “¿Seguimos en pie para…?”' }
  ] },
  { id: 'grammar', name: 'Grammar Made Simple', level: 'A1–A2', image: '/images/method-learn.jpg', alt: 'Material para estudiar idiomas', color: 'mint', description: 'Comprende la gramática que realmente utilizas, con ejemplos claros y práctica guiada.', lessons: [
    { prompt: 'Completa: “She ___ English every morning.”', options: ['study', 'studies', 'studying'], correct: 1, feedback: 'En presente simple, con she/he/it, el verbo normalmente termina en -s o -es.' },
    { prompt: 'Completa: “Right now, I ___ a book.”', options: ['readed', 'reads', 'am reading'], correct: 2, feedback: 'Usa am/is/are + verbo en -ing para una acción en progreso.' },
    { prompt: 'Escoge la pregunta correcta en pasado.', options: ['Did you visit Paris?', 'Did you visited Paris?', 'Do you visited Paris?'], correct: 0, feedback: 'Después de did, el verbo principal vuelve a su forma base: visit.' }
  ] },
  { id: 'travel', name: 'English for Travelers', level: 'A1–A2', image: '/images/hero-conversation.jpg', alt: 'Personas conversando', color: 'orange', description: 'Practica situaciones reales de aeropuertos, alojamiento y transporte con más confianza.', lessons: [
    { prompt: 'Necesitas saber dónde está la puerta de embarque.', options: ['Where is gate B12?', 'How old is gate B12?', 'What is my hotel?'], correct: 0, feedback: 'Where is…? ayuda a preguntar por la ubicación de un lugar.' },
    { prompt: 'Llegas al hotel y tienes una reserva.', options: ['I was a hotel.', 'I have a reservation under García.', 'My room has a reservation.'], correct: 1, feedback: 'I have a reservation under + apellido es una forma natural de registrarte.' },
    { prompt: 'No entendiste la indicación que te dieron.', options: ['I am late.', 'I don’t need it.', 'Could you say that again, please?'], correct: 2, feedback: 'Esta pregunta te permite pedir que repitan una información con cortesía.' }
  ] }
]
