// A disclosure is a fact, not a checkbox. Two pieces of a post may reveal the same fact.
const Hushfold = (() => {
  const cases = [
    {
      name: 'Private send', step: 'a shielded transfer', status: 'Proving',
      question: 'Where can I check the next status?',
      detail: 'Payment line', facts: ['payee', 'amount'],
      photo: ['payee', 'amount', 'balance'],
      lesson: 'An internal transfer hides the parties and amount on-chain. A screenshot can still name both the recipient and the amount.',
      quiz: 'Who can see the amount of a shielded transfer on the public chain?',
      answers: ['Anyone who knows the sender’s wallet', 'It is not shown on-chain', 'Anyone who knows the pool total'], correct: 1,
      why: 'The transfer amount is encrypted. This is not absolute secrecy: the parties know about the transfer and processing services see some metadata.'
    },
    {
      name: 'Deposit', step: 'a deposit into the shielded pool', status: 'Submitted',
      question: 'Where can I check whether the deposit has completed?',
      detail: 'Deposit wallet', facts: ['source'], photo: ['source', 'balance'],
      lesson: 'A deposit address is visible on-chain. Associating that address with your forum profile tells readers something new.',
      quiz: 'A stranger knows the total in the shielded pool. What does that tell them?',
      answers: ['How much I own', 'Which deposit belongs to my social profile', 'The aggregate balance, not my share'], correct: 2,
      why: 'The pool total is public. Ownership inside the pool is private. Deposit addresses are visible, so sharing yours can tie it to your profile.'
    },
    {
      name: 'Withdrawal', step: 'a withdrawal from the shielded pool', status: 'Failed',
      question: 'Which troubleshooting guide should I use?',
      detail: 'Receiving wallet', facts: ['target'], photo: ['target', 'balance', 'payee'],
      lesson: 'The withdrawal address is public. Your post can tie it to your profile, and an unrelated payment in a screenshot can reveal someone else.',
      quiz: 'Does a shielded balance make my withdrawal address invisible?',
      answers: ['No. The address at the exit is visible', 'Yes. Everything stays inside the pool', 'Only if I delete the forum post'], correct: 0,
      why: 'Withdrawing moves funds back to an EVM wallet. The exit address is visible on-chain. Removing a post does not change the chain.'
    }
  ];
  const facts = {
    payee: { label: 'Recipient', value: 'Atlas Studio', note: 'A private payment partner becomes part of your public post.' },
    amount: { label: 'Amount', value: '86 demo units', note: 'An internal transfer amount is not public on-chain.' },
    balance: { label: 'My shielded balance', value: '412 demo units', note: 'Your personal holding is not the public pool total.' },
    source: { label: 'My deposit wallet', value: 'WALLET-PINE', note: 'A public address becomes linked to your posting identity.' },
    target: { label: 'My withdrawal wallet', value: 'WALLET-LAKE', note: 'Readers can associate the exit address with your profile.' }
  };
  const required = ['step', 'status'];
  const initial = [...required, 'line', 'photo'];

  function fields(c) {
    return [
      { id: 'step', title: 'Network & action', text: `BNB Smart Chain · ${c.name}` },
      { id: 'status', title: 'Status & question', text: `${c.status} · ${c.question}` },
      { id: 'line', title: c.detail, text: describe(c.facts), reveals: c.facts },
      { id: 'photo', title: 'Dashboard screenshot', text: 'Includes account and payment details', reveals: c.photo },
      { id: 'pool', title: 'Total in the pool', text: '58,000 demo units · public aggregate' }
    ];
  }

  const describe = keys => keys.map(k => facts[k].value).join(' · ');

  function inspect(c, selected) {
    const shown = fields(c).filter(f => selected.includes(f.id));
    const byFact = new Map();
    for (const field of shown) {
      for (const key of field.reveals || []) {
        if (!byFact.has(key)) byFact.set(key, []);
        byFact.get(key).push(field.id);
      }
    }
    const missing = required.filter(id => !selected.includes(id));
    const leaks = Array.from(byFact, ([key, from]) => ({ key, from, ...facts[key] }));
    const lines = [];
    if (selected.includes('step')) lines.push(`I’m using AnomaPay on BNB Smart Chain for ${c.step}.`);
    if (selected.includes('status')) lines.push(`The status says “${c.status}”. ${c.question}`);
    if (selected.includes('line')) lines.push(`${c.detail}: ${describe(c.facts)}.`);
    if (selected.includes('pool')) lines.push('The total in the pool is 58,000 demo units.');
    const ready = !missing.length && !leaks.length;
    // Generate a general question from the case, never by copying a user's draft.
    const template = ready ? `In AnomaPay on BNB Smart Chain, what does “${c.status}” mean for ${c.step}? ${c.question}` : '';
    return { missing, leaks, lines, attachment: selected.includes('photo') ? c.photo : [], ready, template };
  }

  // With independent toggles and a union of facts, every revealing field must go.
  // Restore missing context; don't change the optional public aggregate.
  function repair(c, selected) {
    return fields(c).filter(f => required.includes(f.id) ||
      (selected.includes(f.id) && !f.reveals?.length)).map(f => f.id);
  }
  return { cases, facts, fields, initial, inspect, repair };
})();

if (typeof module !== 'undefined') module.exports = Hushfold;
