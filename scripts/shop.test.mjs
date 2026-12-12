import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const { HANDOFF_URL, importanceOf, goalSourceNote, unmatchedNote, goalsPayload, goalStyle, shopCopy, DEFAULT_SHOP_NOTE } = await import('../lib/shop.js');

describe('shop', () => {
  it('words a 1-10 rating as one of three steps', () => {
    assert.equal(importanceOf(10).key, 'top');
    assert.equal(importanceOf(8).key, 'top');
    assert.equal(importanceOf(7).key, 'important');
    assert.equal(importanceOf(5).key, 'important');
    assert.equal(importanceOf(4).key, 'nice');
    assert.equal(importanceOf(undefined).key, 'important');
  });

  it('says where the goals came from, and nothing for goals the patient picked', () => {
    assert.match(goalSourceNote('quiz'), /health quiz/);
    assert.match(goalSourceNote('none'), /Pick what/);
    assert.equal(goalSourceNote('portal'), null);
  });

  it('tells a goal that is not suitable from one with nothing set up', () => {
    assert.match(unmatchedNote({ name: 'Hormones', outcome: 'restricted' }), /Nothing we offer for Hormones is suitable for you/);
    assert.match(unmatchedNote({ name: 'Skin', outcome: 'unmapped' }), /don't have suggestions for Skin yet/);
  });

  it('sends only slug and rating, in order, capped', () => {
    const picked = [
      { slug: 'sleep', name: 'Sleep', rating: 9 },
      { slug: 'energy', name: 'Energy', rating: 3 },
      { slug: 'focus', name: 'Focus', rating: 6 },
    ];

    assert.deepEqual(goalsPayload(picked, 2), { goals: [{ slug: 'sleep', rating: 9 }, { slug: 'energy', rating: 3 }] });
    assert.deepEqual(goalsPayload([], 6), { goals: [] });
  });

  it('accepts only the storefront checkout with a handoff token', () => {
    assert.ok(HANDOFF_URL.test(`https://shop.example.test/checkout#handoff=${'a'.repeat(43)}`));
    assert.ok(!HANDOFF_URL.test(`https://shop.example.test/elsewhere#handoff=${'a'.repeat(43)}`));
    assert.ok(!HANDOFF_URL.test('javascript:alert(1)//checkout#handoff=x'));
  });

  it('tints a goal only with a plain colour', () => {
    assert.deepEqual(goalStyle('#1a7f5a'), { '--prx-goal': '#1a7f5a' });
    assert.deepEqual(goalStyle('teal'), { '--prx-goal': 'teal' });
    assert.equal(goalStyle('red; background: url(x)'), undefined);
    assert.equal(goalStyle(null), undefined);
  });

  it("uses the operator's wording and falls back when an older admin sends none", () => {
    assert.deepEqual(shopCopy({ copy: { intro: ' Pick your goals. ', note: 'Our note.' } }), { intro: 'Pick your goals.', note: 'Our note.' });
    assert.deepEqual(shopCopy({}), { intro: null, note: DEFAULT_SHOP_NOTE });
    assert.deepEqual(shopCopy({ copy: { intro: '', note: '   ' } }), { intro: null, note: DEFAULT_SHOP_NOTE });
    assert.deepEqual(shopCopy(null), { intro: null, note: DEFAULT_SHOP_NOTE });
  });
});
