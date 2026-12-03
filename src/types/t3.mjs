/**
 * T3: adjacent-position connection (SPEC 4.3). Same slots as T2.
 */
import { t2Pairs } from '../core/sequences.mjs';
import { t3 } from '../core/t3.mjs';

export const label = '相邻把位连接';

/** T3 首版只做 i2-i6；i7/i8 的 W3 变体后续补充（SPEC §10）。 */
export const intervals = [2, 3, 4, 5, 6];

export const slots = (chain) => t2Pairs(chain).map(([a, b]) => ({ id: `${a}_${b}`, from: [a, b] }));

export const name = (key, mode, interval, slotId) => `${key}-${mode}-i${interval}-${slotId}-T3`;

export const notes = (byPos, slot, interval) =>
  t3(byPos.get(slot.from[0]), byPos.get(slot.from[1]), interval);