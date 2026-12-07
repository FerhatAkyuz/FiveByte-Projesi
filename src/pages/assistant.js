import { bootstrap } from '../app/shell.js';
import { respond, DISCLAIMER } from '../domain/assistant.js';
import { config } from '../lib/config.js';
import { storage } from '../lib/storage.js';
import { $, el } from '../lib/dom.js';

const HISTORY_KEY = 'assistant-history';
const { replyDelayMs, maxInputLength, historyLimit } = config.assistant;

/** @typedef {{ from: 'user'|'bot', text: string, urgent?: boolean }} Message */

bootstrap(() => {
  const log = $('#chat-log');
  const form = /** @type {HTMLFormElement} */ ($('#chat-form'));
  const input = /** @type {HTMLTextAreaElement} */ ($('#chat-input'));
  const suggestions = $('#chat-suggestions');
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  input.maxLength = maxInputLength;
  $('#chat-disclaimer').textContent = DISCLAIMER;

  /** @type {Message[]} */
  let history = storage().get(HISTORY_KEY, []);
  if (!Array.isArray(history)) history = [];

  /** @param {Message} message */
  const bubble = (message) =>
    el('li', { class: `msg msg--${message.from}${message.urgent ? ' msg--urgent' : ''}` }, [
      el('span', {
        class: 'visually-hidden',
        text: message.from === 'user' ? 'Siz: ' : 'Asistan: ',
      }),
      message.text,
    ]);

  const append = (message) => {
    history = [...history, message].slice(-historyLimit);
    storage().set(HISTORY_KEY, history);
    log.append(bubble(message));
    log.scrollTop = log.scrollHeight;
  };

  const showSuggestions = (items) => {
    suggestions.replaceChildren(
      ...items.map((text) =>
        el('button', { type: 'button', class: 'chip', text, onclick: () => send(text) }),
      ),
    );
  };

  const send = (raw) => {
    const text = raw.trim().slice(0, maxInputLength);
    if (!text) return;
    append({ from: 'user', text });
    input.value = '';
    form.setAttribute('aria-busy', 'true');

    const reply = respond(text);
    setTimeout(
      () => {
        append({ from: 'bot', text: reply.text, urgent: reply.urgent });
        showSuggestions(reply.suggestions);
        form.removeAttribute('aria-busy');
      },
      reduceMotion ? 0 : replyDelayMs,
    );
  };

  if (history.length) log.append(...history.map(bubble));
  else append({ from: 'bot', text: respond('merhaba').text });
  showSuggestions(respond('merhaba').suggestions);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    send(input.value);
  });
  // Enter gönderir, Shift+Enter yeni satır.
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  $('#chat-clear').addEventListener('click', () => {
    history = [];
    storage().remove(HISTORY_KEY);
    log.replaceChildren();
    append({ from: 'bot', text: 'Sohbet temizlendi. Size nasıl yardımcı olabilirim?' });
  });
});
