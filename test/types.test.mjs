import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, TYPE_NAMES } from '../src/types/index.mjs';
import { buildChain } from '../src/core/positions.mjs';
import { MODES } from '../src/core/modes.mjs';

const { chain } = buildChain(0, MODES.Ionian);
const byPos = new Map(chain.map((p) => [p.id, p.notes]));

test('registry exposes T1, T2 and T3', () => {
  assert.deepEqual(TYPE_NAMES.sort(), ['T1', 'T2', 'T3']);
});

test('T1 slots are one per position, named <key>-<mode>-i<n>-<pos>-T1', () => {
  const spec = TYPES.T1;
  const slots = spec.slots(chain);
  assert.equal(slots.length, chain.length);
  assert.equal(spec.name('C', 'Ionian', 3, 'P1'), 'C-Ionian-i3-P1-T1');
  assert.equal(spec.notes(byPos, slots[0], 3).length, 64); // i3, step 1, top=15 -> 16 pairs
});

test('T2 slots are adjacent pairs, named with A_B', () => {
  const spec = TYPES.T2;
  const slots = spec.slots(chain);
  assert.ok(slots.every((s) => s.from.length === 2));
  assert.match(spec.name('C', 'Ionian', 3, slots[0].id), /^C-Ionian-i3-P\d+_P\d+-T2$/);
});

test('every slot produces a non-empty note sequence', () => {
  for (const t of TYPE_NAMES) {
    for (const slot of TYPES[t].slots(chain)) {
      const seq = TYPES[t].notes(byPos, slot, 3);
      assert.ok(seq.length > 0, `${t} ${slot.id}`);
      assert.ok(seq.every((n) => typeof n.fret === 'number' && typeof n.string === 'number'));
    }
  }
});

test('adding a stub needs only a registry entry', () => {
  const stub = {
    label: '测试类型',
    slots: (c) => [{ id: 'X', from: [c[0].id] }],
    name: (k, m, i, s) => `${k}-${m}-i${i}-${s}-TX`,
    notes: (pos, slot, i) => TYPES.T1.notes(pos, slot, i),
  };
  TYPES.TX = stub;
  assert.equal(TYPES.TX.name('C', 'Ionian', 3, 'X'), 'C-Ionian-i3-X-TX');
  delete TYPES.TX;
});

test('T3 slots are the 6 non-break adjacent pairs', () => {
  const slots = TYPES.T3.slots(chain);
  assert.equal(slots.length, 6);
  assert.deepEqual(slots.map((s) => s.id), ['P1_P2', 'P2_P3', 'P3_P4H', 'P4L_P5', 'P5_P6', 'P6_P7']);
  assert.equal(TYPES.T3.name('C', 'Ionian', 6, 'P1_P2'), 'C-Ionian-i6-P1_P2-T3');
});

test('T3 i6 P1_P2 matches the SPEC C.7 example', () => {
  const slot = { id: 'P1_P2', from: ['P1', 'P2'] };
  const seq = TYPES.T3.notes(byPos, slot, 6);
  assert.equal(seq.length, 146);
  assert.deepEqual([seq[0].fret, seq[0].string, seq.at(-1).fret, seq.at(-1).string], [8, 6, 8, 6]);
  assert.equal(
    seq.slice(0, 8).map((n) => `${n.fret}.${n.string}`).join(' '),
    '8.6 12.5 10.6 9.4 12.6 10.4 8.5 12.4',
  );
  assert.equal(seq.slice(-2).map((n) => `${n.fret}.${n.string}`).join(' '), '12.5 8.6');
});

test('T3 i2-i6 note counts and the i7/i8 guard', () => {
  const slot = { id: 'P1_P2', from: ['P1', 'P2'] };
  const counts = { 2: 145, 3: 210, 4: 170, 5: 130, 6: 146 };
  for (const [i, count] of Object.entries(counts)) {
    assert.equal(TYPES.T3.notes(byPos, slot, Number(i)).length, count, `i${i}`);
  }
  assert.throws(() => TYPES.T3.notes(byPos, slot, 7), /i7\/i8/);
});