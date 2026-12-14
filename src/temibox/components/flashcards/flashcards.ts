// src/temibox/components/flashcards/flashcards.ts
//
// Flashcards (see flashcards.css for the markup and the options): one card
// at a time, turned over by a click, Space or Enter; previous / next (arrow
// keys), shuffle; "I know it" / "Review", progress kept in localStorage.
// Write mode (data-flashcards-mode="write"): the answer is written and
// checked (not case sensitive, accents ignored), then the card is turned over;
// a right answer puts the card aside (no "I know it" button).
import './flashcards.css';

const LANGS = ['en', 'fr', 'de', 'es', 'it'] as const;
type Lang = typeof LANGS[number];

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    front: 'Question', back: 'Answer', flip: 'Turn over', prev: 'Previous card', next: 'Next card', shuffle: 'Shuffle',
    known: 'I know it', review: 'Review', count: 'Card {n} of {total}', left: '{known} known out of {total}',
    end: 'All the cards are known!', restart: 'Start again', hint: 'Click the card or press Space to turn it over.',
    answer: 'Your answer', check: 'Check', right: 'Right answer.', wrong: 'Wrong answer.', empty: 'Write an answer.',
  },
  fr: {
    front: 'Question', back: 'Réponse', flip: 'Retourner', prev: 'Carte précédente', next: 'Carte suivante', shuffle: 'Mélanger',
    known: 'Je sais', review: 'À revoir', count: 'Carte {n} sur {total}', left: '{known} connues sur {total}',
    end: 'Toutes les cartes sont connues !', restart: 'Recommencer', hint: 'Cliquez sur la carte ou appuyez sur Espace pour la retourner.',
    answer: 'Votre réponse', check: 'Valider', right: 'Bonne réponse.', wrong: 'Mauvaise réponse.', empty: 'Écrivez une réponse.',
  },
  de: {
    front: 'Frage', back: 'Antwort', flip: 'Umdrehen', prev: 'Vorherige Karte', next: 'Nächste Karte', shuffle: 'Mischen',
    known: 'Gewusst', review: 'Wiederholen', count: 'Karte {n} von {total}', left: '{known} von {total} gewusst',
    end: 'Alle Karten gewusst!', restart: 'Neu beginnen', hint: 'Klicken Sie auf die Karte oder drücken Sie die Leertaste, um sie umzudrehen.',
    answer: 'Ihre Antwort', check: 'Prüfen', right: 'Richtige Antwort.', wrong: 'Falsche Antwort.', empty: 'Schreiben Sie eine Antwort.',
  },
  es: {
    front: 'Pregunta', back: 'Respuesta', flip: 'Dar la vuelta', prev: 'Tarjeta anterior', next: 'Tarjeta siguiente', shuffle: 'Mezclar',
    known: 'Lo sé', review: 'Repasar', count: 'Tarjeta {n} de {total}', left: '{known} sabidas de {total}',
    end: '¡Todas las tarjetas sabidas!', restart: 'Empezar de nuevo', hint: 'Haga clic en la tarjeta o pulse Espacio para darle la vuelta.',
    answer: 'Su respuesta', check: 'Comprobar', right: 'Respuesta correcta.', wrong: 'Respuesta incorrecta.', empty: 'Escriba una respuesta.',
  },
  it: {
    front: 'Domanda', back: 'Risposta', flip: 'Gira', prev: 'Carta precedente', next: 'Carta successiva', shuffle: 'Mescola',
    known: 'La so', review: 'Da rivedere', count: 'Carta {n} di {total}', left: '{known} sapute su {total}',
    end: 'Tutte le carte sono sapute!', restart: 'Ricomincia', hint: 'Clicca sulla carta o premi Spazio per girarla.',
    answer: 'La tua risposta', check: 'Verifica', right: 'Risposta corretta.', wrong: 'Risposta sbagliata.', empty: 'Scrivi una risposta.',
  },
};

function language(root: HTMLElement): Lang {
  const value = (root.dataset.flashcardsLang
    || root.closest<HTMLElement>('[lang]')?.lang
    || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(value) ? value as Lang : 'en';
}

const format = (text: string, values: Record<string, number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

function button(className: string, text: string, icon = false): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = `tmb-flashcards--button ${className}${icon ? ' tmb-flashcards--icon' : ''}`;
  if (icon) {
    element.setAttribute('aria-label', text);
    element.title = text;
  } else {
    element.textContent = text;
  }
  return element;
}

// localStorage: may be missing or throw (private mode, blocked storage).
function load(key: string): number[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value.filter((n) => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

function save(key: string, known: Set<number>): void {
  try {
    if (known.size) localStorage.setItem(key, JSON.stringify([...known]));
    else localStorage.removeItem(key);
  } catch {
    // Not kept.
  }
}

// Written answer: not case sensitive, without the accents (élève = eleve),
// spaces trimmed and collapsed, the typographic apostrophe as the straight
// one (s’il = s'il).
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[\u2018\u2019\u02bc]/g, "'").replace(/\s+/g, ' ').trim();

function setup(root: HTMLElement): void {
  if (root.dataset.flashcardsReady) return;
  const cards = [...root.querySelectorAll<HTMLElement>('.tmb-flashcards--card')].map((card) => {
    const back = card.querySelector<HTMLElement>('.tmb-flashcards--back');
    // Accepted answers: data-answer ("|" between several answers), else the
    // text of the back of the card.
    const accepted = (card.dataset.answer ?? back?.textContent ?? '').split('|').map(normalize).filter(Boolean);
    return {
      front: card.querySelector('.tmb-flashcards--front')?.innerHTML ?? '',
      back: back?.innerHTML ?? '',
      accepted,
    };
  });
  if (!cards.length) return;
  root.dataset.flashcardsReady = 'true';

  const labels = LABELS[language(root)];
  const total = cards.length;
  const key = root.dataset.flashcards ? `tmb-flashcards:${root.dataset.flashcards}` : '';
  const known = new Set(key ? load(key).filter((n) => n < total) : []);
  // Order of the cards to review (indexes in cards).
  let deck = cards.map((_, i) => i).filter((i) => !known.has(i));
  let position = 0;
  let flipped = false;
  const write = root.dataset.flashcardsMode === 'write';
  // Write mode: the card turns over once the answer is checked.
  let checked = false;
  // Write mode: whether the last checked answer was right.
  let right = false;

  // Stage: the card (both faces).
  const stage = document.createElement('div');
  stage.className = 'tmb-flashcards--stage';
  stage.tabIndex = 0;
  stage.setAttribute('role', 'button');
  const inner = document.createElement('div');
  inner.className = 'tmb-flashcards--inner';
  const front = document.createElement('div');
  front.className = 'tmb-flashcards--face tmb-flashcards--question';
  const back = document.createElement('div');
  back.className = 'tmb-flashcards--face tmb-flashcards--answer';
  inner.append(front, back);
  stage.append(inner);
  const hint = document.createElement('p');
  hint.className = 'sr-only';
  hint.id = `tmb-flashcards-${Math.random().toString(36).slice(2, 9)}`;
  hint.textContent = labels.hint;
  stage.setAttribute('aria-describedby', hint.id);

  // Bars: navigation, then answer.
  const nav = document.createElement('div');
  nav.className = 'tmb-flashcards--bar';
  const navGroup = document.createElement('div');
  navGroup.className = 'tmb-flashcards--group';
  const prev = button('tmb-flashcards--prev', labels.prev, true);
  const count = document.createElement('span');
  count.className = 'tmb-flashcards--count';
  count.setAttribute('aria-live', 'polite');
  const next = button('tmb-flashcards--next', labels.next, true);
  navGroup.append(prev, count, next);
  const toolGroup = document.createElement('div');
  toolGroup.className = 'tmb-flashcards--group';
  const flip = button('', labels.flip);
  const shuffle = button('tmb-flashcards--shuffle', labels.shuffle, true);
  toolGroup.append(flip, shuffle);
  nav.append(navGroup, toolGroup);

  const answer = document.createElement('div');
  answer.className = 'tmb-flashcards--bar';
  const answerGroup = document.createElement('div');
  answerGroup.className = 'tmb-flashcards--group';
  const review = button('tmb-flashcards--review', labels.review);
  const knownButton = button('tmb-flashcards--known', labels.known);
  answerGroup.append(review, knownButton);
  const score = document.createElement('span');
  score.className = 'tmb-flashcards--count';
  answer.append(answerGroup, score);

  // All known.
  const end = document.createElement('div');
  end.className = 'tmb-flashcards--end';
  end.hidden = true;
  end.tabIndex = -1;
  const endText = document.createElement('p');
  endText.textContent = labels.end;
  const restart = button('tmb-flashcards--restart', labels.restart);
  end.append(endText, restart);

  // Write mode: the field of the answer, "Check" and the result.
  const form = document.createElement('form');
  form.className = 'tmb-flashcards--write';
  form.noValidate = true;
  const fieldId = `${hint.id}-answer`;
  const fieldLabel = document.createElement('label');
  fieldLabel.htmlFor = fieldId;
  fieldLabel.textContent = labels.answer;
  const field = document.createElement('input');
  field.type = 'text';
  field.id = fieldId;
  field.autocomplete = 'off';
  field.spellcheck = false;
  const check = document.createElement('button');
  check.type = 'submit';
  check.className = 'tmb-flashcards--button tmb-flashcards--check';
  check.textContent = labels.check;
  const row = document.createElement('div');
  row.className = 'tmb-flashcards--field';
  row.append(field, check);
  const feedback = document.createElement('p');
  feedback.className = 'tmb-flashcards--feedback';
  feedback.setAttribute('aria-live', 'polite');
  form.append(fieldLabel, row, feedback);
  form.hidden = !write;
  if (write) {
    root.classList.add('tmb-flashcards--write-mode');
    // Turned over by "Check" only.
    flip.remove();
    // The check tells whether the card is known: a single "Next card"
    // button (a right answer puts the card aside, a wrong one keeps it).
    knownButton.remove();
    review.textContent = labels.next;
    review.classList.replace('tmb-flashcards--review', 'tmb-flashcards--continue');
  }

  root.append(stage, hint, form, nav, answer, end);
  root.lang ||= language(root);

  function face(element: HTMLElement, side: string, content: string): void {
    element.innerHTML = '';
    const label = document.createElement('span');
    label.className = 'tmb-flashcards--side';
    label.textContent = side;
    const body = document.createElement('div');
    body.innerHTML = content;
    element.append(label, body);
  }

  function setFlipped(value: boolean): void {
    flipped = value;
    root.classList.toggle('tmb-flashcards--flipped', flipped);
    stage.setAttribute('aria-pressed', String(flipped));
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
    // The answer is announced when the card is turned over.
    back.setAttribute('aria-live', flipped ? 'polite' : 'off');
    review.disabled = !flipped;
    knownButton.disabled = !flipped;
  }

  function checkAnswer(): void {
    if (checked) return;
    const value = normalize(field.value);
    if (!value) {
      feedback.textContent = labels.empty;
      feedback.dataset.result = 'empty';
      field.focus();
      return;
    }
    const card = cards[deck[position]];
    right = card.accepted.includes(value);
    checked = true;
    field.readOnly = true;
    check.disabled = true;
    feedback.textContent = right ? labels.right : labels.wrong;
    feedback.dataset.result = right ? 'right' : 'wrong';
    field.setAttribute('aria-invalid', String(!right));
    setFlipped(true);
    root.dispatchEvent(new CustomEvent('tmb-flashcards:check', {
      bubbles: true,
      detail: { id: root.dataset.flashcards ?? '', card: deck[position], right, answer: field.value },
    }));
  }

  function render(): void {
    const done = deck.length === 0;
    end.hidden = !done;
    stage.hidden = done;
    nav.hidden = done;
    answer.hidden = done;
    form.hidden = done || !write;
    score.textContent = format(labels.left, { known: known.size, total });
    if (done) return;
    position = Math.min(position, deck.length - 1);
    const card = cards[deck[position]];
    // Without the animation: the new card shows its question at once.
    inner.style.transition = 'none';
    setFlipped(false);
    face(front, labels.front, card.front);
    face(back, labels.back, card.back);
    checked = false;
    right = false;
    field.value = '';
    field.readOnly = false;
    field.removeAttribute('aria-invalid');
    check.disabled = false;
    feedback.textContent = '';
    delete feedback.dataset.result;
    void inner.offsetWidth;
    inner.style.transition = '';
    count.textContent = format(labels.count, { n: position + 1, total: deck.length });
    prev.disabled = deck.length < 2;
    next.disabled = deck.length < 2;
    shuffle.disabled = deck.length < 2;
  }

  function move(step: number): void {
    if (deck.length < 2) return;
    position = (position + step + deck.length) % deck.length;
    render();
  }

  function toggle(): void {
    // Write mode: turned over by "Check" only (then back and forth).
    if (write && !checked) {
      field.focus();
      return;
    }
    setFlipped(!flipped);
  }

  // Enter: checks the answer, then (once checked) goes to the next card.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (checked) review.click();
    else checkAnswer();
  });

  stage.addEventListener('click', toggle);
  stage.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      toggle();
    }
  });
  root.addEventListener('keydown', (event) => {
    if ((event.target as HTMLElement).closest('input, select, textarea')) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  flip.addEventListener('click', toggle);
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  shuffle.addEventListener('click', () => {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    position = 0;
    render();
  });
  review.addEventListener('click', () => {
    if (write && right) {
      putAside();
      return;
    }
    move(1);
    if (deck.length < 2) render();
    (write ? field : stage).focus();
  });
  knownButton.addEventListener('click', putAside);

  // The card is known: put aside until "Start again".
  function putAside(): void {
    right = false;
    known.add(deck[position]);
    deck.splice(position, 1);
    if (key) save(key, known);
    if (position >= deck.length) position = 0;
    render();
    if (deck.length) {
      (write ? field : stage).focus();
    } else {
      end.focus();
      root.dispatchEvent(new CustomEvent('tmb-flashcards:done', {
        bubbles: true,
        detail: { id: root.dataset.flashcards ?? '', total },
      }));
    }
  }
  restart.addEventListener('click', () => {
    known.clear();
    if (key) save(key, known);
    deck = cards.map((_, i) => i);
    position = 0;
    render();
    stage.focus();
  });

  render();
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-flashcards').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
