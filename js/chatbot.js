(function () {
  const API = 'https://ai-chat.oliveargana.workers.dev';
  const tr = (en) => (window.ArganaI18n ? window.ArganaI18n.t(en) : en);
  const curLang = () => (window.ArganaI18n ? window.ArganaI18n.lang : 'en');

  const fab = document.getElementById('cfab');
  const chat = document.getElementById('chat');
  const input = document.getElementById('ci');
  const messages = document.getElementById('cm');
  const form = document.getElementById('cf');
  if (!fab || !chat || !form) return;

  let hist = [];

  function say(text, type) {
    const div = document.createElement('div');
    div.className = 'm ' + type;
    div.dir = 'auto';
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function greet() {
    if (!messages.children.length) {
      say(tr('Welcome to Argana Olive 👋 How can I help you?'), 'b');
    }
  }

  // open / close the chat
  fab.addEventListener('click', function () {
    chat.classList.toggle('open');
    const isOpen = chat.classList.contains('open');
    this.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      greet();
      input.focus();
    }
  });

  // send messages to the server
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const message = input.value.trim();
    if (!message) return;

    input.value = '';
    say(message, 'u');
    hist.push({ role: 'user', content: message });

    const waiting = say(tr('Thinking...'), 'b');

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: hist, lang: curLang() })
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);

      const data = await response.json();
      const reply = data.reply || data.error || tr('Something went wrong');
      waiting.textContent = reply;

      if (data.reply) {
        hist.push({ role: 'assistant', content: reply });
      }
    } catch (error) {
      waiting.textContent = tr('Could not reach the server. Please try again.');
      console.error(error);
    }
    messages.scrollTop = messages.scrollHeight;
  });
})();
