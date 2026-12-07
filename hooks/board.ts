import type { Board, BoardAction, BoardEvent, BoardMail, BoardSession } from '../types'

export const EMPTY_BOARD: Board = {
  date: '', updatedAt: '', calendar: null, calendarNote: '', actions: [], done: [], emails: null, emailNote: '', sessions: [],
}

type Obj = Record<string, unknown>
const text = (v: unknown, max = 160) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
const items = <T>(v: unknown, max: number, pick: (o: Obj) => T | null): T[] | undefined =>
  Array.isArray(v)
    ? v.slice(0, max).map(o => (o && typeof o === 'object' ? pick(o as Obj) : null)).filter((x): x is T => x !== null)
    : undefined

// The board tool's input comes from the model: keep only known fields, short strings, bounded lists.
export function mergeBoard(prev: Board, input: unknown, now: string): Board {
  const i = (input && typeof input === 'object' ? input : {}) as Obj
  const calendar = items<BoardEvent>(i.calendar, 12, o => (text(o.title) ? { time: text(o.time, 20), title: text(o.title) } : null))
  const actions = items<BoardAction>(i.actions, 3, o => (text(o.text) ? { text: text(o.text, 200), why: text(o.why, 200) } : null))
  const emails = items<BoardMail>(i.emails, 10, o => (text(o.subject) || text(o.from) ? { from: text(o.from, 80), subject: text(o.subject), note: text(o.note) } : null))
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(i.date, 10)) ? text(i.date, 10) : prev.date
  const sameActions = actions !== undefined && date === prev.date && actions.every((a, n) => prev.actions[n]?.text === a.text)

  return {
    ...prev,
    date,
    updatedAt: now,
    calendar: calendar ?? (date === prev.date ? prev.calendar : null),
    calendarNote: typeof i.calendarNote === 'string' ? text(i.calendarNote, 200) : prev.calendarNote,
    actions: actions ?? (date === prev.date ? prev.actions : []),
    done: actions === undefined ? (date === prev.date ? prev.done : []) : sameActions ? prev.done.slice(0, actions.length) : actions.map(() => false),
    emails: emails ?? (date === prev.date ? prev.emails : null),
    emailNote: typeof i.emailNote === 'string' ? text(i.emailNote, 200) : prev.emailNote,
  }
}

export function toggleDone(b: Board, n: number): Board {
  const done = b.actions.map((_, k) => Boolean(b.done[k]))
  done[n] = !done[n]

  return { ...b, done }
}

// One row per session, newest first, eight kept.
export function noteSession(list: BoardSession[], key: string, at: number, title: string): BoardSession[] {
  if (list.some(s => s.key === key)) return list

  return [{ key, at, title: text(title, 80) || 'סשן', actions: 0 }, ...list].slice(0, 8)
}

export const addActions = (list: BoardSession[], key: string, n: number): BoardSession[] =>
  n ? list.map(s => (s.key === key ? { ...s, actions: s.actions + n } : s)) : list
