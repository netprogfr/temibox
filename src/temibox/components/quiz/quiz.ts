// src/temibox/components/quiz/quiz.ts
//
// Quiz (see quiz.css for the markup and the options): a "Check" button per
// question, the right answers and the explanation, the score, "Try again".
// At the end: event "tmb-quiz:done" (detail: id, score, total, answers).
import './quiz.css';

const LANGS = ['en', 'fr', 'de', 'es', 'it'] as const;
type Lang = typeof LANGS[number];

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    check: 'Check', next: 'Next question', finish: 'See the score', retry: 'Try again', right: 'Right answer.',
    wrong: 'Wrong answer.', partial: 'Not quite: all the right answers were expected.', choose: 'Choose an answer.',
    question: 'Question {n} of {total}', score: 'Your score', perfect: 'Perfect!', good: 'Well done.', more: 'Keep practicing.',
  },
  fr: {
    check: 'Valider', next: 'Question suivante', finish: 'Voir le score', retry: 'Recommencer', right: 'Bonne réponse.',
    wrong: 'Mauvaise réponse.', partial: 'Pas tout à fait : toutes les bonnes réponses étaient attendues.', choose: 'Choisissez une réponse.',
    question: 'Question {n} sur {total}', score: 'Votre score', perfect: 'Parfait !', good: 'Bien joué.', more: 'Continuez à vous entraîner.',
  },
  de: {
    check: 'Prüfen', next: 'Nächste Frage', finish: 'Ergebnis anzeigen', retry: 'Noch einmal', right: 'Richtige Antwort.',
    wrong: 'Falsche Antwort.', partial: 'Nicht ganz: Alle richtigen Antworten waren gefragt.', choose: 'Wählen Sie eine Antwort.',
    question: 'Frage {n} von {total}', score: 'Ihr Ergebnis', perfect: 'Perfekt!', good: 'Gut gemacht.', more: 'Weiter üben.',
  },
  es: {
    check: 'Comprobar', next: 'Siguiente pregunta', finish: 'Ver la puntuación', retry: 'Volver a intentar', right: 'Respuesta correcta.',
    wrong: 'Respuesta incorrecta.', partial: 'Casi: se esperaban todas las respuestas correctas.', choose: 'Elija una respuesta.',
    question: 'Pregunta {n} de {total}', score: 'Su puntuación', perfect: '¡Perfecto!', good: 'Bien hecho.', more: 'Siga practicando.',
  },
  it: {
    check: 'Verifica', next: 'Domanda successiva', finish: 'Vedi il punteggio', retry: 'Riprova', right: 'Risposta corretta.',
    wrong: 'Risposta sbagliata.', partial: 'Quasi: erano attese tutte le risposte corrette.', choose: 'Scegli una risposta.',
    question: 'Domanda {n} di {total}', score: 'Il tuo punteggio', perfect: 'Perfetto!', good: 'Ben fatto.', more: 'Continua ad allenarti.',
  },
};

function language(root: HTMLElement): Lang {
  const value = (root.dataset.quizLang
    || root.closest<HTMLElement>('[lang]')?.lang
    || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(value) ? value as Lang : 'en';
}

function button(text: string, secondary = false): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = secondary ? 'tmb-quiz--button tmb-quiz--secondary' : 'tmb-quiz--button';
  element.textContent = text;
  return element;
}

const format = (text: string, values: Record<string, number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

interface Question {
  fieldset: HTMLFieldSetElement;
  inputs: HTMLInputElement[];
  feedback: HTMLParagraphElement;
  check: HTMLButtonElement;
  next: HTMLButtonElement | null;
  done: boolean;
  right: boolean;
}

function setup(root: HTMLElement): void {
  if (root.dataset.quizReady) return;
  const fieldsets = [...root.querySelectorAll<HTMLFieldSetElement>('.tmb-quiz--question')];
  if (!fieldsets.length) return;
  root.dataset.quizReady = 'true';

  const labels = LABELS[language(root)];
  const step = root.classList.contains('tmb-quiz--step');
  const total = fieldsets.length;
  if (root instanceof HTMLFormElement) root.addEventListener('submit', (event) => event.preventDefault());

  // Progress (step mode).
  let progress: HTMLProgressElement | null = null;
  let progressText: HTMLSpanElement | null = null;
  if (step) {
    const wrapper = document.createElement('div');
    wrapper.className = 'tmb-quiz--progress';
    progressText = document.createElement('span');
    progressText.setAttribute('aria-live', 'polite');
    progress = document.createElement('progress');
    progress.max = total;
    progress.setAttribute('aria-hidden', 'true');
    wrapper.append(progressText, progress);
    root.prepend(wrapper);
  }

  // Result.
  const result = document.createElement('div');
  result.className = 'tmb-quiz--result';
  result.hidden = true;
  result.tabIndex = -1;
  const resultTitle = document.createElement('p');
  const score = document.createElement('strong');
  const message = document.createElement('p');
  const retry = button(labels.retry, true);
  result.append(resultTitle, score, message, retry);
  root.append(result);

  const questions: Question[] = fieldsets.map((fieldset, index) => {
    const inputs = [...fieldset.querySelectorAll<HTMLInputElement>('input[type="radio"], input[type="checkbox"]')];
    const feedback = document.createElement('p');
    feedback.className = 'tmb-quiz--feedback';
    feedback.setAttribute('role', 'status');
    const actions = document.createElement('div');
    actions.className = 'tmb-quiz--actions';
    const check = button(labels.check);
    actions.append(check);
    let next: HTMLButtonElement | null = null;
    if (step) {
      next = button(index === total - 1 ? labels.finish : labels.next);
      next.hidden = true;
      actions.append(next);
    }
    // Feedback and buttons before the explanation.
    const explanation = fieldset.querySelector('.tmb-quiz--explanation');
    if (explanation) {
      explanation.before(feedback, actions);
    } else {
      fieldset.append(feedback, actions);
    }
    return { fieldset, inputs, feedback, check, next, done: false, right: false };
  });

  let current = 0;

  function show(index: number, focus: boolean): void {
    current = index;
    questions.forEach((q, i) => q.fieldset.classList.toggle('tmb-quiz--current', i === index));
    if (progress && progressText) {
      progress.value = index;
      progressText.textContent = format(labels.question, { n: index + 1, total });
    }
    if (focus) questions[index].inputs[0]?.focus();
  }

  function finish(): void {
    const right = questions.filter((q) => q.right).length;
    score.textContent = `${right} / ${total}`;
    resultTitle.textContent = labels.score;
    message.textContent = right === total ? labels.perfect : right >= total / 2 ? labels.good : labels.more;
    result.hidden = false;
    if (step) {
      questions.forEach((q) => q.fieldset.classList.remove('tmb-quiz--current'));
      if (progress) progress.value = total;
    }
    result.focus();
    root.dispatchEvent(new CustomEvent('tmb-quiz:done', {
      bubbles: true,
      detail: {
        id: root.dataset.quiz ?? root.id ?? '',
        score: right,
        total,
        answers: questions.map((q) => q.right),
      },
    }));
  }

  function check(q: Question): void {
    if (!q.inputs.some((input) => input.checked)) {
      q.feedback.className = 'tmb-quiz--feedback';
      q.feedback.textContent = labels.choose;
      q.inputs[0]?.focus();
      return;
    }
    const isRight = q.inputs.every((input) => input.checked === input.hasAttribute('data-correct'));
    const multiple = q.inputs.some((input) => input.type === 'checkbox');
    const someRight = q.inputs.some((input) => input.checked && input.hasAttribute('data-correct'));
    q.done = true;
    q.right = isRight;
    q.fieldset.classList.add('tmb-quiz--checked');
    q.inputs.forEach((input) => {
      const label = input.closest('label');
      if (input.hasAttribute('data-correct')) label?.classList.add('tmb-quiz--right');
      else if (input.checked) label?.classList.add('tmb-quiz--wrong');
      input.disabled = true;
    });
    q.feedback.className = `tmb-quiz--feedback ${isRight ? 'tmb-quiz--right' : 'tmb-quiz--wrong'}`;
    q.feedback.textContent = isRight ? labels.right : multiple && someRight ? labels.partial : labels.wrong;
    q.check.hidden = true;
    if (q.next) {
      q.next.hidden = false;
      q.next.focus();
    } else if (questions.every((item) => item.done)) {
      finish();
    }
  }

  function reset(): void {
    questions.forEach((q) => {
      q.done = false;
      q.right = false;
      q.fieldset.classList.remove('tmb-quiz--checked');
      q.inputs.forEach((input) => {
        input.checked = false;
        input.disabled = false;
        input.closest('label')?.classList.remove('tmb-quiz--right', 'tmb-quiz--wrong');
      });
      q.feedback.className = 'tmb-quiz--feedback';
      q.feedback.textContent = '';
      q.check.hidden = false;
      if (q.next) q.next.hidden = true;
    });
    result.hidden = true;
    if (step) show(0, true);
    else questions[0].inputs[0]?.focus();
  }

  questions.forEach((q, index) => {
    q.check.addEventListener('click', () => check(q));
    q.next?.addEventListener('click', () => {
      if (index === total - 1) finish();
      else show(index + 1, true);
    });
    // A choice clears the "Choose an answer" message.
    q.inputs.forEach((input) => input.addEventListener('change', () => {
      if (!q.done) q.feedback.textContent = '';
    }));
  });
  retry.addEventListener('click', reset);

  if (step) show(current, false);
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-quiz').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
