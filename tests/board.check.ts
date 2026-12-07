// Self-check for board.ts: node tests/board.check.ts
import assert from 'node:assert/strict'
import { EMPTY_BOARD, mergeBoard, toggleDone, noteSession, addActions } from '../hooks/board.ts'

const a = mergeBoard(EMPTY_BOARD, {
  date: '2026-12-07',
  calendar: [{ time: '09:00', title: 'פגישה' }, { time: '10:00' }, 'junk'],
  actions: [{ text: 'א' }, { text: 'ב' }, { text: 'ג' }, { text: 'ד' }],
  emailNote: 'Gmail לא מחובר',
  evil: 'x',
}, 'T1')
assert.deepEqual(a.calendar, [{ time: '09:00', title: 'פגישה' }])
assert.equal(a.actions.length, 3)
assert.deepEqual(a.done, [false, false, false])
assert.equal(a.emails, null)
assert.equal(a.emailNote, 'Gmail לא מחובר')
assert.equal((a as Record<string, unknown>).evil, undefined)

const b = toggleDone(a, 1)
assert.deepEqual(b.done, [false, true, false])
// Same day, same actions: done kept. New actions: reset.
assert.deepEqual(mergeBoard(b, { actions: a.actions }, 'T2').done, [false, true, false])
assert.deepEqual(mergeBoard(b, { actions: [{ text: 'חדש' }] }, 'T2').done, [false])
// A new day drops yesterday's lists unless given.
const c = mergeBoard(b, { date: '2026-12-08' }, 'T3')
assert.equal(c.calendar, null)
assert.deepEqual(c.actions, [])
assert.equal(mergeBoard(b, { date: 'nonsense' }, 'T3').date, '2026-12-07')
assert.equal(mergeBoard(EMPTY_BOARD, { calendar: [{ title: 'x'.repeat(500) }] }, 'T').calendar![0].title.length, 160)

let s = noteSession([], 'k1', 1, '  hello\n world ')
s = noteSession(s, 'k1', 2, 'again')
assert.deepEqual(s, [{ key: 'k1', at: 1, title: 'hello world', actions: 0 }])
assert.equal(addActions(s, 'k1', 3)[0].actions, 3)
console.log('board ok')

// Everything stays on the session page: the mod opens no pane, widget or window.
import { readFileSync } from 'node:fs'
const src = readFileSync(new URL('../hooks/register.tsx', import.meta.url), 'utf8')
assert.ok(!src.includes('ui.open('), 'register.tsx must not open a pane')
console.log('no pane ok')
