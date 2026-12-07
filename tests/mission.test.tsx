import { expect, test } from 'claude-code/testing'

const BOARD = {
  date: '2026-12-07', updatedAt: '2026-12-07T08:00:00.000Z',
  calendar: [{ time: '09:30', title: 'פגישת צוות' }], calendarNote: '',
  actions: [{ text: 'לסגור את ההצעה', why: 'מחכה מאתמול' }], done: [false],
  emails: null, emailNote: '',
  sessions: [{ key: 'k', at: 0, title: 'בניית ג׳ארוויס', actions: 4 }],
}

test('the board tool saves what it is sent, and the HUD shows it', async ($, on) => {
  let board: unknown
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', (_, e) => ({ value: e.key === 'board' && board ? { value: board, version: 2 } : { value: undefined, version: 0 } }))
  on('state.set', (_, e) => { if (e.key === 'board') board = e.value; return { value: { isSet: true, version: 2 } } })
  on('store.set', () => ({ value: undefined }))

  const ran = await $.tool.run({ tool: 'mcp__jarvis-look__board', tool_use_id: 't1', date: '2026-12-07', calendar: [{ time: '16:00', title: 'רופא שיניים' }] })
  expect(typeof (ran as { result?: unknown }).result).toBe('string')

  const bg = await $.ui.mount({ plugin: 'jarvis-look', component: 'Backdrop', requestId: 'bg', surface: 'desktop', props: { scene: 'reactor' } })
  const svg = await bg.find({ type: 'Svg' }) as { props?: { source?: string } } | undefined
  expect(svg?.props?.source ?? '').toContain('רופא שיניים')
  await bg.unmount()
})

test('there is no /jarvis board any more', async ($, on) => {
  const ran = await $.command.run({ command: 'jarvis', args: '' }).catch(() => undefined)
  expect((ran as { text?: string } | undefined)?.text ?? '').not.toContain('מרכז השליטה')
})

test('the band above the message box is one row: his name, no box', async ($, on) => {
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', (_, e) => ({ value: e.key === 'board' ? { value: { shape: 'board-1', value: BOARD }, version: 1 } : { value: undefined, version: 0 } }))

  for (const surface of ['desktop', 'mobile', 'terminal'] as const) {
    const band = await $.ui.mount({
      plugin: 'jarvis-look', component: 'AbovePrompt', requestId: 'b1', surface,
      props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 120, scroll: { offset: 0, bodyRows: 12 }, view: {} },
    })
    expect((await band.find({ type: 'Text', text: /J\.A\.R\.V\.I\.S/ }))?.text).toBe('◉ J.A.R.V.I.S')
    expect(await band.find({ type: 'Text', text: /^היום/ })).toBeFalsy()
    expect(await band.find({ type: 'Button' })).toBeFalsy()
    await band.unmount()
  }
})

test('every reply opens with his name', async ($, on) => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const msg = await $.ui.mount({
      plugin: 'jarvis-look', component: 'AssistantMessage', requestId: 'a1', surface,
      props: { text: 'שלום', isFirstOfReply: true },
    })
    expect((await msg.find({ type: 'Text', text: /J\.A\.R\.V\.I\.S/ }))?.text).toBe('◉ J.A.R.V.I.S')
    await msg.unmount()
  }
})

test('the whole page is the JARVIS HUD, with today on it', async ($, on) => {
  on('clock.now', () => ({ value: Date.parse('2026-12-07T10:00:00Z') }))
  on('state.get', (_, e) => ({ value: e.key === 'board' ? { value: { shape: 'board-1', value: BOARD }, version: 1 } : { value: undefined, version: 0 } }))

  for (const surface of ['desktop', 'mobile'] as const) {
    const bg = await $.ui.mount({ plugin: 'jarvis-look', component: 'Backdrop', requestId: 'bg', surface, props: { scene: 'reactor' } })
    const svg = await bg.find({ type: 'Svg' }) as { props?: { source?: string } } | undefined
    const source = svg?.props?.source ?? ''
    expect(source).toContain('J.A.R.V.I.S.')
    if (surface === 'desktop') {
      expect(source).toContain('TELEMETRY')
      expect(source).toContain('לסגור את ההצעה')
    }
    expect(source.length < 55000).toBe(true)
    await bg.unmount()
  }
})
