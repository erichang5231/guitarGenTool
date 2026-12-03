/**
 * T3: adjacent-position connection with iN pairs (SPEC 4.3).
 *
 * Two window tables, chosen by iN:
 * - W2 (i2-i5): the 10-window U1..U5 / D1..D5 table. A window's string range is
 *   the full pair range; only pairs fully inside it are played. Pn pairs are
 *   root->top, Pn+1 pairs are top->root, both with step s(iN).
 * - W3 (i6): the 5-window table. The table gives P1 index ranges for the roots
 *   (Pn) and for the tops (Pn+1). Pn pairs are (P1[d], P1[d+iN-1]); Pn+1 pairs
 *   are (P1[t], P2[t-iN]) — the top keeps its P1 fingering, the root uses P2.
 *
 * Every sequence ends with the coda (Pn[iN-1], Pn[0]); adjacent duplicates are
 * removed once at the end (this is what turns i2 into a plain 3NPS run).
 */
import { stepFor } from './sequences.mjs';

const W2 = [
  ['U1', [6, 5], [5, 6]],
  ['U2', [6, 5, 4], [4, 5]],
  ['U3', [5, 4, 3], [3, 4]],
  ['U4', [4, 3, 2], [2, 3]],
  ['U5', [3, 2, 1], [1, 2]],
  ['D1', [2, 1], [1, 2, 3]],
  ['D2', [3, 2], [2, 3, 4]],
  ['D3', [4, 3], [3, 4, 5]],
  ['D4', [5, 4], [4, 5, 6]],
  ['D5', [6, 5], [5, 6]],
];

const W3 = [
  { pn: [0, 5], pn1: [6, 11] },
  { pn: [0, 8], pn1: [9, 14] },
  { pn: [3, 11], pn1: [12, 17] },
  { pn: [6, 11], pn1: [9, 17] },
  { pn: [3, 8], pn1: [6, 14] },
];

const byStrings = (notes, strings) => notes.filter((n) => strings.includes(n.string));

function dedupe(notes) {
  const out = [];
  for (const n of notes) {
    const prev = out[out.length - 1];
    if (!prev || prev.fret !== n.fret || prev.string !== n.string) out.push(n);
  }
  return out;
}

function t3W2(aNotes, bNotes, interval) {
  const step = stepFor(interval);
  const out = [];
  for (const [, aStrings, bStrings] of W2) {
    const pn = byStrings(aNotes, aStrings);
    const pn1 = byStrings(bNotes, bStrings);

    const lastA = Math.floor((pn.length - interval) / step) * step;
    for (let k = 0; k <= lastA; k += step) out.push(pn[k], pn[k + interval - 1]);
    // i2 (step 2) leaves the tail of an odd-length window; it is part of the run.
    if (step > 1) for (let k = lastA + interval; k < pn.length; k++) out.push(pn[k]);

    const lastB = Math.floor((pn1.length - interval) / step) * step;
    if (step > 1) for (let k = pn1.length - 1; k > lastB + interval - 1; k--) out.push(pn1[k]);
    for (let k = lastB; k >= 0; k -= step) out.push(pn1[k + interval - 1], pn1[k]);
  }
  out.push(aNotes[interval - 1], aNotes[0]);
  return dedupe(out);
}

function t3W3(aNotes, bNotes, interval) {
  if (interval !== 6) throw new Error('T3 的 W3 只实现了 i6（i7/i8 见 SPEC §10）');
  const out = [];
  for (const { pn, pn1 } of W3) {
    for (let k = pn[0]; k <= pn[1]; k++) {
      if (k + interval - 1 < aNotes.length) out.push(aNotes[k], aNotes[k + interval - 1]);
    }
    for (let t = pn1[1]; t >= pn1[0]; t--) {
      if (t - interval >= 0) out.push(aNotes[t], bNotes[t - interval]);
    }
  }
  out.push(aNotes[interval - 1], aNotes[0]);
  return dedupe(out);
}

/** T3 note sequence for an adjacent pair (aNotes = Pn, bNotes = Pn+1). */
export function t3(aNotes, bNotes, interval) {
  if (interval >= 7) throw new Error('T3 暂不支持 i7/i8（见 SPEC §10）');
  return interval <= 5 ? t3W2(aNotes, bNotes, interval) : t3W3(aNotes, bNotes, interval);
}