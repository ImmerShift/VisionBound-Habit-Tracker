// Run: node data/cards.check.ts
import assert from 'node:assert/strict';
import { UNIVERSAL_CARDS, nextCardId } from './cards.ts';

assert.equal(nextCardId(UNIVERSAL_CARDS), '34', 'the deck ends at 33');
const without05 = UNIVERSAL_CARDS.filter(c => c.id !== '05');
assert.ok(!without05.some(c => c.id === nextCardId(without05)), 'after deleting a card, the next id must not repeat an existing one');
assert.equal(nextCardId([]), '1', 'an empty deck starts at 1');
console.log('card id checks passed');
