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

test('the board tool saves what it is sent, and /jarvis draws it inline', async ($, on) => {
  let board: unknown
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', (_, e) => ({ value: e.key === 'board' && board ? { value: board, version: 2 } : { value: undefined, version: 0 } }))
  on('state.set', (_, e) => { if (e.key === 'board') board = e.value; return { value: { isSet: true, version: 2 } } })
  on('store.set', () => ({ value: undefined }))

  const ran = await $.tool.run({ tool: 'mcp__jarvis-look__board', tool_use_id: 't1', date: '2026-12-07', calendar: [{ time: '16:00', title: 'רופא שיניים' }] })
  expect(typeof (ran as { result?: unknown }).result).toBe('string')

  const ui = await $.ui.mount({
    plugin: 'jarvis-look', component: 'CommandOutput', requestId: 'm1', surface: 'desktop',
    props: { command: 'jarvis', args: '', text: 'מרכז השליטה פתוח.', isErrored: false },
  })
  expect((await ui.find({ type: 'Text', text: /רופא/ }))?.text).toBe('רופא שיניים')
  await ui.unmount()
})

test('Jarvis is on the page: a floating orb and a big orb above the message box', async ($, on) => {
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', () => ({ value: { value: undefined, version: 0 } }))

  const orb = await $.ui.mount({ ...PANE('widget'), requestId: 'jarvis-orb', surface: 'desktop' })
  expect(await orb.find({ type: 'Svg' })).toBeTruthy()
  await orb.unmount()

  const band = await $.ui.mount({
    plugin: 'jarvis-look', component: 'AbovePrompt', requestId: 'b1', surface: 'desktop',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 120, scroll: { offset: 0, bodyRows: 12 }, view: {} },
  })
  expect(await band.find({ type: 'Svg' })).toBeTruthy()
  expect((await band.find({ type: 'Text', text: /J\.A\.R\.V\.I\.S/ }))?.text).toBe('◉ J.A.R.V.I.S')
  await band.unmount()
})
