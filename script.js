const chatMessages = document.querySelector('.chat-messages');
const composer = document.querySelector('.composer');
const input = composer.querySelector('input');
const quickReplyButtons = document.querySelectorAll('.quick-replies button');
const creditsAmount = document.querySelector('.credits__amount');

let credits = Number.parseInt(creditsAmount.textContent, 10) || 0;

function formatTime(date = new Date()) {
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function updateCredits(value) {
  credits = Math.max(0, value);
  creditsAmount.textContent = String(credits);
}

function appendMessage(text, type) {
  const message = document.createElement('div');
  message.className = `message ${type === 'sent' ? 'message--sent' : 'message--received'}`;

  const body = document.createElement('p');
  body.textContent = text;

  const time = document.createElement('time');
  time.textContent = formatTime();

  message.append(body, time);
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function parseNumbers(content) {
  const matches = content.match(/-?\d+(?:[.,]\d+)?/g);
  if (!matches || matches.length < 2) return null;

  return matches.slice(0, 2).map((item) => Number.parseFloat(item.replace(',', '.')));
}

function operationReply(keyword, rawText) {
  const values = parseNumbers(rawText);

  if (!values) {
    if (keyword === 'suma') return 'Para sumar escribe algo como: suma 8 4';
    if (keyword === 'resta') return 'Para restar escribe algo como: resta 9 2';
    if (keyword === 'multiplica') return 'Para multiplicar escribe algo como: multiplica 6 7';
    return 'Para dividir escribe algo como: divide 20 5';
  }

  const [a, b] = values;

  if (keyword === 'suma') return `Resultado: ${a} + ${b} = ${a + b}`;
  if (keyword === 'resta') return `Resultado: ${a} - ${b} = ${a - b}`;
  if (keyword === 'multiplica') return `Resultado: ${a} x ${b} = ${a * b}`;
  if (b === 0) return 'No se puede dividir entre 0.';
  return `Resultado: ${a} / ${b} = ${(a / b).toFixed(2)}`;
}

function getBotReply(message) {
  const normalized = message.trim().toLowerCase();

  if (normalized === 'saldo') {
    return `Tu saldo disponible es de ${credits} creditos.`;
  }

  if (normalized === 'ayuda') {
    return 'Comandos: Saldo, Ayuda, Quien eres, Saludo, Hora/Fecha, Suma 2 2, Resta 5 1, Multiplica 3 4, Divide 8 2.';
  }

  if (normalized === 'quien eres') {
    return 'Soy tu asistente virtual del chat demo, listo para responder comandos.';
  }

  if (normalized === 'saludo') {
    return 'Hola, que bueno verte por aqui. Que necesitas hoy?';
  }

  if (normalized === 'hora/fecha' || normalized === 'hora' || normalized === 'fecha') {
    const now = new Date();
    const datePart = now.toLocaleDateString('es-ES');
    const timePart = formatTime(now);
    return `Hoy es ${datePart} y son las ${timePart}.`;
  }

  if (normalized.startsWith('suma')) return operationReply('suma', normalized);
  if (normalized.startsWith('resta')) return operationReply('resta', normalized);
  if (normalized.startsWith('multiplica')) return operationReply('multiplica', normalized);
  if (normalized.startsWith('divide')) return operationReply('divide', normalized);

  return 'Mensaje recibido. Si quieres, usa uno de los botones predefinidos para respuestas rapidas.';
}

function handleUserMessage(messageText) {
  if (!messageText) return;

  if (credits <= 0) {
    appendMessage('No tienes creditos disponibles para enviar mensajes.', 'received');
    return;
  }

  appendMessage(messageText, 'sent');
  updateCredits(credits - 10);

  const botReply = getBotReply(messageText);
  window.setTimeout(() => appendMessage(botReply, 'received'), 450);
}

composer.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  handleUserMessage(text);
  input.value = '';
  input.focus();
});

quickReplyButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const quickText = button.textContent.trim();
    handleUserMessage(quickText);
    input.focus();
  });
});
