const app = document.querySelector('#app');
const status = document.querySelector('#status');
const selectionKey = 'workflow-hub-choices';
const openedKey = 'workflow-hub-opened';
const icons = {
  spark: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
  message: '<path d="M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8 8h8m-8 4h5"/>',
  inbox: '<path d="M4 13 6 5h12l2 8v6H4zm0 0h5l1 2h4l1-2h5"/>',
  checklist: '<path d="m3 6 1.5 1.5L7 5m-4 7 1.5 1.5L7 11m-4 7 1.5 1.5L7 17M10 6h11m-11 6h11m-11 6h11"/>',
  document: '<path d="M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

function loadIds(key) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key));
    return Array.isArray(stored) ? lessons.filter(lesson => stored.includes(lesson.id)).map(lesson => lesson.id) : [];
  } catch {
    return [];
  }
}

function saveIds(key, ids) {
  try {
    sessionStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // Navigation still retains the values in memory when storage is unavailable.
  }
}

const choices = new Set(loadIds(selectionKey));
const opened = new Set(loadIds(openedKey));

function saveChoices() {
  saveIds(selectionKey, choices);
}

// Test questions that cover at least one of the learner's chosen topics.
function chosenQuestions() {
  return testQuestions.filter(question => question.lessons.some(id => choices.has(id)));
}

function hasPractised() {
  return [...opened].some(id => choices.has(id));
}

function progress(current) {
  return '<ol class="progress" aria-label="Learning path">' +
    ['Choose topics', 'Your lessons', 'Practice', 'Test'].map((label, index) => {
      const step = index + 1;
      const done = step < current;
      return `<li ${step === current ? 'aria-current="step"' : ''} class="${done ? 'done' : ''}">
        <span class="step-dot" aria-hidden="true">${done ? icon('check') : step}</span>
        <span>${label}</span></li>`;
    }).join('') + '</ol>';
}

function heading(step, title, description) {
  return `${progress(step)}<div class="intro"><h1 tabindex="-1">${title}</h1>
    <p>${description}</p></div>`;
}

function picker() {
  return `${heading(1, 'What do you want to do?', 'Choose the tasks you’d like to try with AI. You can pick more than one.')}
    <div class="picker-layout">
      <form id="picker">
        <fieldset>
          <legend class="sr-only">Choose your topics</legend>
          <div class="topic-list">${lessons.map(lesson => `
            <label class="topic">
              <input type="checkbox" name="topic" value="${lesson.id}" ${choices.has(lesson.id) ? 'checked' : ''}>
              <span class="glyph">${icon(lesson.icon)}</span>
              <span class="topic-copy"><strong>${lesson.title}</strong><span>${lesson.description}</span></span>
              <span class="checkbox" aria-hidden="true">${icon('check')}</span>
            </label>`).join('')}</div>
        </fieldset>
        <div class="actions"><span id="count"></span><button class="button primary" type="submit">Show my lessons</button></div>
      </form>
      <div class="picker-sidebar">
        <img class="homepage-illustration" src="ai-at-work.jpg" width="960" height="640" alt="">
        <aside class="tip-card" aria-labelledby="tip-heading">
          <div class="tip-heading"><span class="glyph">${icon('spark')}</span><h2 id="tip-heading">Daily AI tip</h2></div>
          <div id="tip-content" aria-live="polite"></div>
          <div class="tip-actions">
            <button class="button secondary" type="button" data-tip-direction="-1">Previous tip</button>
            <button class="button secondary" type="button" data-tip-direction="1">Next tip</button>
          </div>
        </aside>
      </div>
    </div>`;
}

function selectedLessons() {
  const selected = lessons.filter(lesson => choices.has(lesson.id));
  return `${heading(2, 'Your lessons', selected.length === 1 ? 'Open your lesson to practise with a worked example.' : 'Pick a lesson to practise with a worked example.')}
    <section class="lesson-list" aria-label="Selected lessons">
      <img class="lessons-illustration" src="ai-at-work.jpg" width="960" height="640" alt="">
      ${selected.map(lesson => `<a class="lesson-card" href="#lesson/${lesson.id}">
        <span class="glyph">${icon(lesson.icon)}</span>
        <span><strong>${lesson.title}</strong><span class="lesson-example">${lesson.example}</span></span>
        <span class="open-label" aria-hidden="true">Open lesson</span>
      </a>`).join('')}
    </section>
    <a class="button secondary" href="#topics">Edit choices</a>`;
}

function step(number, title, body) {
  return `<details ${number === 1 ? 'open' : ''}>
    <summary><span class="step-dot" aria-hidden="true">${number}</span>${title}<span class="disclosure" aria-hidden="true"></span></summary>
    <div class="step-body">${body}</div>
  </details>`;
}

function review(lesson) {
  if (!lesson.draft) {
    return `<div class="sample"><h3>Sample output</h3><p class="preserve">${lesson.output}</p></div>
      <div class="review"><h3>Before you use it</h3><p>${lesson.check}</p></div>`;
  }
  return `<div class="sample"><h3>Sample AI draft</h3><p>${lesson.draft.join(' ')}</p></div>
    <form id="review" class="review">
    <fieldset><legend>${lesson.check}</legend>
      <p class="muted">Select a sentence from the sample draft.</p>
      ${lesson.draft.map((sentence, index) => `<label class="answer">
        <input type="radio" name="sentence" value="${index}"><span>${sentence}</span>
      </label>`).join('')}
    </fieldset>
    <button class="button primary" type="submit" disabled>Check answer</button>
    <div id="review-feedback" role="status"></div>
  </form>`;
}

function lessonPage(lesson) {
  const example = `${lesson.illustration ? `<img class="lesson-illustration" src="${lesson.illustration}" width="640" height="300" alt="">` : ''}
    <p>${lesson.scenario}</p>
    ${lesson.guestMessage ? `<div class="guest-message"><span class="glyph">${icon('message')}</span>
      <div><h3>Message from Alex</h3><p>${lesson.guestMessage}</p></div></div>` : ''}
    <h3>Facts you can rely on</h3><ul>${lesson.facts.map(fact => `<li>${fact}</li>`).join('')}</ul>`;
  const weak = lesson.weakPrompt ? `<div class="weak-prompt"><h3>Instead of</h3><p>“${lesson.weakPrompt}”</p></div>` : '';
  const prompt = `${weak}<div class="sample"><div class="sample-header"><h3>Example prompt</h3>
    <button id="copy" class="button secondary" type="button">${icon('copy')} <span>Copy prompt</span></button></div>
    <p id="prompt-text">${lesson.prompt}</p></div><h3>Make it yours</h3><p>${lesson.adapt}</p>`;
  return `${progress(3)}<div class="reading">
    <a class="back" href="#lessons">Back to your lessons</a>
    <div class="intro"><h1 tabindex="-1">${lesson.lesson}</h1><p>${lesson.description}</p></div>
    <div class="steps">
      ${step(1, 'See the task', example)}
      ${step(2, 'Build a prompt', prompt)}
      ${step(3, 'Check the result', review(lesson))}
    </div>
    <div class="lesson-actions"><a class="button primary" href="#test">Take the test</a></div>
    </div>`;
}

function setupTips() {
  const today = new Date();
  // Use the local calendar date so daylight saving changes don't skip a tip.
  const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000;
  let index = day % dailyTips.length;
  const content = document.querySelector('#tip-content');
  function showTip() {
    const tip = dailyTips[index];
    content.innerHTML = `<h3>${tip.title}</h3><p>${tip.text}</p>`;
  }

  showTip();
  for (const button of document.querySelectorAll('[data-tip-direction]')) {
    button.addEventListener('click', () => {
      index = (index + Number(button.dataset.tipDirection) + dailyTips.length) % dailyTips.length;
      showTip();
    });
  }
}

function testPage(questions) {
  const count = questions.length === 1 ? 'one quick question' : `${questions.length} quick questions`;
  return `${heading(4, 'Test your skills', `Use what you practised to answer ${count} on the topics you chose.`)}
    <div class="reading">
      <form id="skills-test">
        <div class="test-questions">${questions.map((question, index) => `
          <div class="test-card">
            <fieldset>
              <legend>${index + 1}. ${question.prompt}</legend>
              ${question.options.map((option, optionIndex) => `<label class="answer">
                <input type="radio" name="question-${index}" value="${optionIndex}" required><span>${option}</span>
              </label>`).join('')}
            </fieldset>
            <div id="question-feedback-${index}" class="question-feedback" hidden></div>
          </div>`).join('')}</div>
        <div id="test-result" class="feedback" role="status" tabindex="-1" hidden></div>
        <div class="actions test-actions">
          <a class="button secondary" href="#lessons">Back to your lessons</a>
          <button class="button primary" type="submit">Check answers</button>
          <button class="button primary" type="reset" hidden>Try again</button>
        </div>
      </form>
    </div>`;
}

function setupTest(questions) {
  const form = document.querySelector('#skills-test');
  const result = form.querySelector('#test-result');
  const submit = form.querySelector('[type="submit"]');
  const retry = form.querySelector('[type="reset"]');
  const groups = [...form.querySelectorAll('fieldset')];
  const feedback = [...form.querySelectorAll('.question-feedback')];

  form.addEventListener('submit', event => {
    event.preventDefault();
    const answers = new FormData(form);
    let score = 0;
    questions.forEach((question, index) => {
      const correct = Number(answers.get(`question-${index}`)) === question.correct;
      if (correct) score += 1;
      feedback[index].textContent = `${correct ? 'Correct.' : 'Review this one.'} ${question.explanation}`;
      feedback[index].classList.toggle('correct', correct);
      feedback[index].hidden = false;
      groups[index].disabled = true;
    });
    result.textContent = `You got ${score} out of ${questions.length} correct.`;
    result.classList.toggle('correct', score === questions.length);
    result.hidden = false;
    submit.hidden = true;
    retry.hidden = false;
    result.focus();
  });

  form.addEventListener('reset', () => {
    for (const group of groups) group.disabled = false;
    for (const item of feedback) item.hidden = true;
    result.hidden = true;
    submit.hidden = false;
    retry.hidden = true;
    groups[0].querySelector('input').focus();
  });
}

function syncPicker(form) {
  const count = choices.size;
  const label = count === 1 ? '1 topic selected' : `${count} topics selected`;
  form.querySelector('#count').textContent = label;
  form.querySelector('button').disabled = count === 0;
  return label;
}

function setupPicker(form) {
  syncPicker(form);
  form.addEventListener('change', event => {
    const input = event.target;
    if (input.checked) choices.add(input.value);
    else choices.delete(input.value);
    saveChoices();
    status.textContent = syncPicker(form);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!choices.size) return;
    // Setting the hash it already has fires no hashchange, e.g. after a fresh load on #lessons.
    if (location.hash === '#lessons') render(true);
    else location.hash = 'lessons';
  });
}

let copyReset;

async function copyPrompt(lesson, button) {
  const label = button.querySelector('span');
  clearTimeout(copyReset);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(lesson.prompt);
    } else {
      const field = document.createElement('textarea');
      field.value = lesson.prompt;
      field.className = 'sr-only';
      document.body.append(field);
      field.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
      } finally {
        field.remove();
        button.focus();
      }
    }
    label.textContent = 'Copied';
    status.textContent = 'Prompt copied to clipboard.';
    copyReset = setTimeout(() => { label.textContent = 'Copy prompt'; }, 2000);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#prompt-text'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    label.textContent = 'Copy prompt';
    status.textContent = 'Copy unavailable. The prompt is selected for manual copying.';
  }
}

function setupLesson(lesson) {
  opened.add(lesson.id);
  saveIds(openedKey, opened);
  const copy = document.querySelector('#copy');
  copy.addEventListener('click', () => copyPrompt(lesson, copy));
  const form = document.querySelector('#review');
  if (!form) return;

  const feedback = form.querySelector('#review-feedback');
  form.addEventListener('change', () => {
    form.querySelector('button').disabled = false;
    feedback.innerHTML = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const answer = new FormData(form).get('sentence');
    if (answer === null) return;
    const correct = Number(answer) === lesson.unsupported;
    feedback.innerHTML = correct
      ? `<div class="feedback correct"><h3>That’s the sentence to revise</h3><p>${lesson.correctFeedback}</p>
          <h3>Revised reply</h3><p>${lesson.revised}</p></div>`
      : `<div class="feedback"><h3>Try again</h3><p>${lesson.retryHint}</p></div>`;
  });
}

function render(focus = false) {
  let hash = location.hash.slice(1);
  // The test covers what the learner practised, so send them to a lesson first.
  if (hash === 'test' && choices.size && !hasPractised()) {
    history.replaceState(null, '', '#lessons');
    hash = 'lessons';
  }
  const lesson = lessons.find(item => hash === 'lesson/' + item.id && choices.has(item.id));
  status.textContent = '';
  if (lesson) {
    app.innerHTML = lessonPage(lesson);
    setupLesson(lesson);
  } else if (hash === 'lessons' && choices.size) {
    app.innerHTML = selectedLessons();
  } else if (hash === 'test' && choices.size) {
    const questions = chosenQuestions();
    app.innerHTML = testPage(questions);
    setupTest(questions);
  } else {
    app.innerHTML = picker();
    setupPicker(document.querySelector('#picker'));
    setupTips();
  }

  const title = app.querySelector('h1');
  document.title = title.textContent + ' · Workflow Hub';
  if (focus) {
    window.scrollTo(0, 0);
    title.focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => render(true));
render();
