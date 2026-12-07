export type Hud = {
  state: 'idle' | 'thinking' | 'tool'
  tool: string
  tools: number
  turns: number
  lastSeconds: number
  time: string
  log: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'jarvis-look': { hud: Shaped<Hud> }
  }
}
