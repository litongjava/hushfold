const { test } = require('node:test');
const assert = require('node:assert/strict');
const { cases, facts, fields, inspect, repair, initial } = require('../docs/model.js');

const ids = ['step', 'status', 'line', 'photo', 'pool'];
const all = Array.from({ length: 32 }, (_, n) => ids.filter((_, i) => n & (1 << i)));
const distance = (a, b) => ids.filter(id => a.includes(id) !== b.includes(id)).length;
const expected = [
  [['payee', 'amount'], ['payee', 'amount', 'balance']],
  [['source'], ['source', 'balance']],
  [['target'], ['target', 'balance', 'payee']]
];

for (const [index, c] of cases.entries()) {
  test(`${c.name}: all 32 drafts, sources, exports and minimum fixes`, () => {
    assert.deepEqual(fields(c).map(f => f.id), ids);
    const [line, photo] = expected[index];
    const acceptable = all.filter(a => a.includes('step') && a.includes('status') &&
      !a.includes('line') && !a.includes('photo'));
    for (const selected of all) {
      const result = inspect(c, selected);
      assert.deepEqual(result.attachment, selected.includes('photo') ? photo : []);
      assert.equal(result.ready, acceptable.includes(selected));
      assert.equal(Boolean(result.template), result.ready);
      assert.equal(result.lines.join(' ').includes('58,000'), selected.includes('pool'));
      for (const [key, fact] of Object.entries(facts)) {
        const sources = [];
        if (selected.includes('line') && line.includes(key)) sources.push('line');
        if (selected.includes('photo') && photo.includes(key)) sources.push('photo');
        assert.deepEqual(result.leaks.filter(x => x.key === key).map(x => x.from), sources.length ? [sources] : []);
        assert.equal(result.lines.join(' ').includes(fact.value), sources.includes('line'));
        assert.ok(!result.template.includes(fact.value));
      }
      const fixed = repair(c, selected);
      assert.ok(inspect(c, fixed).ready);
      assert.equal(distance(selected, fixed), Math.min(...acceptable.map(a => distance(selected, a))));
      assert.deepEqual(repair(c, fixed), fixed);
      assert.equal(inspect(c, fixed).template, inspect(c, ['step', 'status']).template);
    }
  });
}

test('deleting the payment line leaves all three facts in the screenshot', () => {
  const c = cases[0];
  const counts = [initial, ['step', 'status', 'photo'], ['step', 'status']]
    .map(keys => inspect(c, keys).leaks.length);
  assert.deepEqual(counts, [3, 3, 0]);
});
