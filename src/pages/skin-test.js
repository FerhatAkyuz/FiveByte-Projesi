import { bootstrap } from '../app/shell.js';
import { productCard } from '../app/product-card.js';
import { PRODUCTS, SKIN_TYPE_LABELS, CONCERN_LABELS } from '../data/products.js';
import { QUESTIONS, evaluate, buildRoutine, TYPE_DESCRIPTIONS } from '../domain/skin-test.js';
import { recommend } from '../domain/catalog.js';
import { storage } from '../lib/storage.js';
import { $, el } from '../lib/dom.js';

const RESULT_KEY = 'skin-test-result';

/** Tüm soruları tek formda, gerçek radio/checkbox elemanlarıyla çizer (klavye ve ekran okuyucu dostu). */
function renderQuestions(container) {
  container.replaceChildren(
    ...QUESTIONS.map((q, qi) =>
      el('fieldset', { class: 'question card' }, [
        el('legend', { class: 'question__title' }, [
          el('span', { class: 'question__step', text: `${qi + 1}/${QUESTIONS.length}` }),
          q.text,
        ]),
        q.hint ? el('p', { class: 'question__hint', id: `${q.id}-hint`, text: q.hint }) : null,
        ...q.options.map((option, oi) => {
          const id = `${q.id}-${oi}`;
          return el('label', { class: 'choice', for: id }, [
            el('input', {
              type: q.multiple ? 'checkbox' : 'radio',
              name: q.id,
              id,
              value: String(oi),
              required: !q.multiple,
              'aria-describedby': q.hint ? `${q.id}-hint` : undefined,
            }),
            el('span', { text: option.label }),
          ]);
        }),
      ]),
    ),
  );
}

/** @param {FormData} data */
function collectAnswers(data) {
  return Object.fromEntries(
    QUESTIONS.map((q) => {
      const values = data.getAll(q.id).map(Number);
      return [q.id, q.multiple ? values : values[0]];
    }),
  );
}

function renderResult(container, result) {
  const typeLabel = SKIN_TYPE_LABELS[result.skinType];
  const routine = buildRoutine(result);
  const picks = recommend(PRODUCTS, result);
  const list = (items) =>
    el(
      'ol',
      { class: 'routine__steps' },
      items.map((t) => el('li', { text: t })),
    );

  // replaceChildren null'ı "null" metnine çevirir; koşullu bölümler önce ayıklanır.
  const sections = [
    el('h2', {
      id: 'result-title',
      tabindex: '-1',
      text: `Cilt tipiniz: ${typeLabel}${result.sensitive ? ' ve hassas' : ''}`,
    }),
    el('p', { text: TYPE_DESCRIPTIONS[result.skinType] }),
    result.sensitive ? el('p', { text: TYPE_DESCRIPTIONS.hassas }) : null,
    result.concerns.length
      ? el('p', {
          text: `Odaklanılacak konular: ${result.concerns.map((c) => CONCERN_LABELS[c]).join(', ')}.`,
        })
      : null,
    el('div', { class: 'routine' }, [
      el('section', { class: 'card' }, [el('h3', { text: 'Sabah rutini' }), list(routine.morning)]),
      el('section', { class: 'card' }, [el('h3', { text: 'Akşam rutini' }), list(routine.evening)]),
    ]),
    el('h3', { text: 'Rutininize uygun ürünler' }),
    el('div', { class: 'grid grid--products' }, picks.map(productCard)),
    el('p', {
      class: 'disclaimer',
      text: 'Bu sonuç bir ön değerlendirmedir ve tıbbi teşhis değildir. Kalıcı ya da şiddetli şikâyetlerde bir dermatoloğa danışın.',
    }),
    el('div', { class: 'actions' }, [
      el('button', {
        type: 'button',
        class: 'btn btn--primary',
        onclick: () => window.print(),
        text: 'Rutinimi yazdır / PDF kaydet',
      }),
      el('button', {
        type: 'button',
        class: 'btn btn--ghost',
        'data-restart': true,
        text: 'Testi yeniden çöz',
      }),
    ]),
  ];
  container.replaceChildren(...sections.filter(Boolean));
  container.hidden = false;
  /** @type {HTMLElement} */ ($('#result-title', container)).focus();
}

bootstrap(() => {
  const form = /** @type {HTMLFormElement} */ ($('#skin-test'));
  const questions = $('#questions');
  const result = $('#result');
  const error = $('#form-error');

  renderQuestions(questions);

  const saved = storage().get(RESULT_KEY, null);
  if (saved?.skinType) {
    form.hidden = true;
    renderResult(result, saved);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const outcome = evaluate(collectAnswers(new FormData(form)));
      storage().set(RESULT_KEY, outcome);
      error.hidden = true;
      form.hidden = true;
      renderResult(result, outcome);
    } catch {
      error.textContent = 'Lütfen tüm soruları yanıtlayın.';
      error.hidden = false;
      error.focus();
    }
  });

  result.addEventListener('click', (event) => {
    if (!(event.target instanceof HTMLElement) || !event.target.closest('[data-restart]')) return;
    storage().remove(RESULT_KEY);
    form.reset();
    result.hidden = true;
    form.hidden = false;
    /** @type {HTMLElement | null} */ (form.querySelector('input'))?.focus();
  });
});
