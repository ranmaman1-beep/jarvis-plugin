import { expect, test } from 'claude-code/testing'

const BOARD = {
  date: '2026-12-07', updatedAt: '2026-12-07T08:00:00.000Z',
  calendar: [{ time: '09:30', title: 'פגישת צוות' }], calendarNote: '',
  actions: [{ text: 'לסגור את ההצעה', why: 'מחכה מאתמול' }], done: [false],
  emails: null, emailNote: '',
  sessions: [{ key: 'k', at: 0, title: 'בניית ג׳ארוויס', actions: 4 }],
}

const PANE = (placement: string) => ({
  plugin: 'jarvis-look', component: 'Pane', requestId: 'jarvis',
  props: { title: 'J.A.R.V.I.S', isFocused: true, bodyColumns: 160, placement, scroll: { offset: 0, bodyRows: 60 }, view: {} },
}) as const

test('mission control draws the day, full and docked', async ($, on) => {
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', (_, e) => ({ value: e.key === 'board' ? { value: { shape: 'board-1', value: BOARD }, version: 1 } : { value: undefined, version: 0 } }))

  for (const placement of ['full', 'dock'] as const) {
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await $.ui.mount({ ...PANE(placement), surface })

      expect((await ui.find({ type: 'Text', text: /היומן של היום/ }))?.text).toBe('היומן של היום')
      expect((await ui.find({ type: 'Text', text: /פגישת צוות/ }))?.text).toBe('פגישת צוות')
      expect((await ui.find({ type: 'Text', text: /Gmail/ }))?.text).toBe('Gmail לא מחובר. מחברים אותו דרך /mcp.')
      expect((await ui.find({ type: 'Text', text: /בניית/ }))?.text).toBe('בניית ג׳ארוויס')
      await ui.unmount()
    }
  }
})

test('an empty board says what to do', async ($, on) => {
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', () => ({ value: { value: undefined, version: 0 } }))
  const ui = await $.ui.mount({ ...PANE('full'), surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /עוד לא נבדק/ }))?.text).toBe('עוד לא נבדק היום. לחצו על רענון.')
  expect((await ui.find({ type: 'Text', text: /עוד אין פעולות/ }))?.text).toBe('עוד אין פעולות להיום. לחצו על רענון.')
  await ui.unmount()
})
