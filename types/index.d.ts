export type Hud = {
  state: 'idle' | 'thinking' | 'tool'
  tool: string
  tools: number
  turns: number
  lastSeconds: number
  time: string
  log: string[]
}

export type BoardEvent = { time: string; title: string }
export type BoardAction = { text: string; why: string }
export type BoardMail = { from: string; subject: string; note: string }
export type BoardSession = { key: string; at: number; title: string; actions: number }

// Mission control. null = not checked or no source connected; [] = checked, nothing there.
export type Board = {
  date: string
  updatedAt: string
  calendar: BoardEvent[] | null
  calendarNote: string
  actions: BoardAction[]
  done: boolean[]
  emails: BoardMail[] | null
  emailNote: string
  sessions: BoardSession[]
}

declare module 'claude-code' {
  interface PluginState {
    'jarvis-look': { hud: Shaped<Hud>; board: Shaped<Board> }
  }
}
