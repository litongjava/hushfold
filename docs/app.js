'use strict';
(() => {
  const { cases, initial, fields, facts, inspect, repair } = Hushfold;
  const el = id => document.getElementById(id);
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  let active = 0;
  const drafts = cases.map(() => [...initial]);
  const completed = new Set();
  const firstTry = new Map();
  const tabs = cases.map((c, i) => {
    const tab = make('button', c.name);
    tab.onclick = () => { active = i; showCase(); };
    el('cases').append(tab);
    return tab;
  });

  function showCase() {
    const c = cases[active];
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === active)));
    el('lesson').textContent = c.lesson;
    el('options').replaceChildren();
    for (const f of fields(c)) {
      const label = document.createElement('label');
      const text = document.createElement('span');
      const sub = make('span', f.text);
      sub.className = 'sub';
      text.append(make('strong', f.title), sub);
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = f.id;
      input.setAttribute('aria-label', f.title);
      input.onchange = () => {
        drafts[active] = Array.from(el('options').querySelectorAll(':checked'), i => i.value);
        render();
      };
      label.append(text, input);
      el('options').append(label);
    }
    render();
  }

  function render() {
    const c = cases[active];
    const selected = drafts[active];
    const { leaks, missing, lines, attachment, ready, template } = inspect(c, selected);
    for (const box of el('options').querySelectorAll('input')) box.checked = selected.includes(box.value);
    el('message').textContent = lines.join(' ') || (attachment.length ? 'Attachment only' : 'Empty draft');
    el('photo').hidden = !attachment.length;
    const list = el('photo').querySelector('dl');
    list.replaceChildren();
    for (const key of attachment) list.append(make('dt', facts[key].label), make('dd', facts[key].value));
    const count = leaks.length;
    el('summary').textContent = count ? `${count} extra disclosure${count === 1 ? '' : 's'}` :
      ready ? 'No extra disclosures in this exercise' : 'The issue is missing context';
    el('summary').classList.toggle('ok', ready);
    const repeated = leaks.some(x => x.from.length > 1);
    el('hint').textContent = repeated ? 'The same detail appears twice. Removing the text alone won’t remove it from the screenshot.' :
      attachment.length ? 'The attachment still exposes personal details. Try removing the screenshot.' :
      count ? `Remove the ${c.detail.toLowerCase()}. A reader can still see it in the text.` :
      missing.length ? 'Include the network, action and status so a reader can help.' :
      'You kept the issue without publishing personal details. Try the question below.';
    el('instruction').textContent = repeated ? `Try removing the ${c.detail.toLowerCase()} first.` :
      count ? 'Check the preview. Which details can a reader still see?' :
      ready ? 'Ready for the knowledge check.' : 'Put the useful context back.';
    el('context').textContent = `${2 - missing.length}/2 context · ${count} extra`;
    el('export').hidden = !ready;
    el('template').textContent = template;
    el('notice').textContent = '';
    el('quiz').disabled = !ready;
    el('repair').disabled = ready;
    el('reasons').replaceChildren();
    for (const leak of leaks) {
      const item = document.createElement('li');
      const source = leak.from.map(id => id === 'photo' ? 'Screenshot' : 'Text');
      item.append(make('strong', leak.label), make('span', source.join(' + ')), leak.note);
      el('reasons').append(item);
    }
  }

  function review() {
    const c = cases[active];
    el('quiz-name').textContent = `Knowledge check / ${c.name}`;
    el('question').textContent = c.quiz;
    el('feedback').textContent = '';
    el('next').hidden = true;
    el('answers').replaceChildren();
    c.answers.forEach((answer, i) => {
      const choice = make('button', answer);
      choice.onclick = () => {
        const right = i === c.correct;
        if (!firstTry.has(active)) firstTry.set(active, right);
        choice.className = right ? 'correct' : 'wrong';
        if (!right) {
          el('feedback').textContent = `Try again. ${c.lesson}`;
          return;
        }
        completed.add(active);
        el('feedback').textContent = `Correct. ${c.why}`;
        for (const b of el('answers').children) b.disabled = true;
        el('marks').children[active].className = 'done';
        el('score').textContent = `${completed.size} / ${cases.length} complete`;
        const done = completed.size === cases.length;
        if (done) {
          const score = [...firstTry.values()].filter(Boolean).length;
          el('feedback').append(make('strong', ` All three complete. First try: ${score}/${cases.length}.`));
        }
        el('next').textContent = done ? 'Finish practice' : 'Next case →';
        el('next').hidden = false;
        el('next').focus();
      };
      el('answers').append(choice);
    });
    el('check').showModal();
  }

  el('copy').onclick = async () => {
    const { template } = inspect(cases[active], drafts[active]);
    if (!template) return;
    try {
      await navigator.clipboard.writeText(template);
      if (el('template').textContent === template) el('notice').textContent = 'Copied. Nothing was posted.';
    } catch {
      if (el('template').textContent !== template) return;
      window.getSelection().selectAllChildren(el('template'));
      el('notice').textContent = 'Use your device’s Copy command on the selected text.';
    }
  };
  el('repair').onclick = () => {
    drafts[active] = repair(cases[active], drafts[active]);
    render();
    el('quiz').focus();
  };
  el('reset').onclick = () => { drafts[active] = [...initial]; render(); };
  el('guide').onclick = el('explain').onclick = () => el('reference').showModal();
  el('quiz').onclick = review;
  el('next').onclick = () => {
    el('check').close();
    const pending = cases.findIndex((_, i) => !completed.has(i));
    if (pending !== -1) {
      active = pending;
      showCase();
      tabs[active].focus();
    }
  };
  showCase();
})();
