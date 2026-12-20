import type { Register, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const SCENE_NAME = 'hud-grid'
const MODES = ['STANDBY', 'YELLOW ALERT', 'RED ALERT'] as const

// Dark-only: a starship console.
const { theme, problems } = makeColors({
  label: 'Neon HUD',
  only: 'dark',
  roles: { accent: '#22d3ee', danger: '#ff4d6d', success: '#3ef0a0', warning: '#ff9e5e', pro: '#c39bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#050b14',
        'surface-1': '#0a1422',
        'surface-2': '#0d1a2a',
        'surface-3': '#112033',
        'text-primary': '#e6f7ff',
        'text-secondary': '#a9c7d8',
        'text-muted': '#86a6b9',
      },
    },
  },
})

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['mono'], color: '#ffb27a', fontWeight: 'semibold', letterSpacing: 1.5 },
  // The person's message: a console panel with a rounded warm end cap.
  UserMessage: {
    color: '#ffeedd',
    backgroundColor: '#140d08',
    paddingLeft: 36,
    paddingRight: 16,
    paddingY: 12,
    shadow: { blur: 16, color: '#ff9e5e44' },
    fill: {
      vector: {
        viewBox: 64,
        slice: [16, 16, 16, 28],
        paths: [
          { d: 'M24 0H64V64H24Z', color: '#140d08' },
          { d: 'M16 0H20V64H16A16 16 0 0 1 0 48V16A16 16 0 0 1 16 0Z', color: '#ff9e5e' },
          { d: 'M24 0.5H63.5V63.5H24', strokeWidth: 1, color: '#5a3a22' },
          { d: 'M48 4H60', strokeWidth: 3, color: '#c39bff' },
        ],
      },
    },
  },
  AssistantMessage: {
    color: '#6dff9e', // matrix green
    backgroundColor: '#07111d',
    paddingX: 18,
    paddingY: 14,
    // A console panel with glowing corner brackets.
    fill: {
      vector: {
        viewBox: 64,
        slice: 16,
        paths: [
          { d: 'M0 0H64V64H0Z', color: '#07111d' },
          { d: 'M0.5 0.5H63.5V63.5H0.5Z', strokeWidth: 0.75, color: '#1e4a66' },
          { d: 'M1 12V1H12', strokeWidth: 2, color: '#22d3ee' },
          { d: 'M52 1H63V12', strokeWidth: 2, color: '#22d3ee' },
          { d: 'M63 52V63H52', strokeWidth: 2, color: '#22d3ee' },
          { d: 'M12 63H1V52', strokeWidth: 2, color: '#22d3ee' },
        ],
      },
    },
  },
  // Tool calls read like green terminal code.
  ToolUse: {
    color: '#5dff9a',
    fontFamily: ['code'],
    backgroundColor: '#03140a',
    borderColor: '#0f4d2a',
    radius: 3,
    paddingX: 10,
  },
}

const SOUND: ThemeSound = {
  ambience: {
    reverb: 0.4,
    layers: [
      { wave: 'brown', drone: true, gain: 0.14, filter: { type: 'lowpass', hz: 260 } },
      { wave: 'sine', drone: true, notes: ['A1', 'E2'], gain: 0.1, tremolo: { hz: 0.1, depth: 0.3 } },
      { wave: 'bell', notes: ['E6', 'B5', 'A6'], scatter: 0.06, gain: 0.04, release: 0.6 },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['C6', 'G6', 'E6'], step: 0.045, release: 0.1, gain: 0.28 }] },
    tool: { layers: [{ wave: 'square', notes: ['C6'], release: 0.04, gain: 0.06, filter: { type: 'lowpass', hz: 2000 } }] },
    done: { reverb: 0.3, layers: [{ wave: 'triangle', notes: ['E5', 'A5', 'E6'], step: 0.07, release: 0.3, gain: 0.3 }] },
    ask: { layers: [{ wave: 'sine', notes: ['A5', 'A5'], step: 0.18, release: 0.12, gain: 0.3 }] },
    error: { layers: [{ wave: 'saw', notes: ['A3', 'F3'], step: 0.15, release: 0.25, gain: 0.25, filter: { type: 'lowpass', hz: 900 } }] },
    compact: { layers: [{ wave: 'pink', attack: 0.2, release: 0.6, gain: 0.2, filter: { type: 'bandpass', hz: 800, to: 3000 } }] },
    click: { layers: [{ wave: 'sine', notes: ['E5', 'G5', 'B5', 'D6', 'F#6'], release: 0.12, gain: 0.25, glide: 2 }] },
  },
}

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 18, tint: '#061220', opacity: 0.55 } },
  overrideColorScheme: 'dark',
}

export const register: Register = on => {
  let mode = 0

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set({ ...BASE, style: STYLE, sound: SOUND })
    } catch (error) {
      $.ui.log(`neon-hud: falling back without style/sound: ${String(error)}`)
      set = await $.theme.set(BASE)
    }
    $.ui.status(set.isDrawn ? `◈ HUD // ${MODES[mode]}` : set.reason)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    return (
      <Shader module="./glow.ts" values={{ mode }}>
        <Svg source={SCENE} alt="A starship console: falling code, a neon grid floor, stars, rotating radar rings and a rounded console frame" isInteractive />
      </Shader>
    )
  })

  // Click the bare backdrop to cycle standby, yellow alert and red alert.
  on('ui.pointer', ($, e, next) => {
    if (e.scene === SCENE_NAME) {
      mode = (mode + 1) % MODES.length
      $.ui.status(`◈ HUD // ${MODES[mode]}`)
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })
}
