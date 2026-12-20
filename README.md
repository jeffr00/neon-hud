# Neon HUD

A sci-fi look for Claude's desktop and mobile apps: a starship console crossed with falling green code.

- **Animated backdrop**: twinkling starfield, neon perspective grid with a scanning band, rotating radar rings, a rounded-elbow console frame with blinking indicator lights, and an equalizer.
- **Digital rain**: dot-glyph code streams falling behind the chat, dimmer down the middle so text stays readable.
- **Pointer-reactive**: a soft glow follows your cursor and each click sends out a ring.
- **Alert modes**: click the bare backdrop to cycle STANDBY (cyan/green), YELLOW ALERT (amber) and RED ALERT (red, with a slow edge pulse). The status line shows the current mode.
- **Restyled chat**: warm console panels for your messages, cyan-bracketed panels with green text for Claude's replies, green terminal-style tool calls.
- **Sound** (optional): a low ambient hum and short console beeps. Turn it on with the speaker in the session's title bar.

Dark mode only. Themes draw in the desktop and mobile apps; the terminal and editor extensions show no theme. Respects Reduce Motion.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install neon-hud --marketplace jeffr00/neon-hud
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install neon-hud --marketplace jeffr00/neon-hud
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `jeffr00/neon-hud`, then **Add plugin**.

## Files

- `hooks/register.tsx` - colors, message styles, sounds and the click-to-cycle alert modes
- `hooks/scene.ts` - the animated SVG backdrop
- `hooks/glow.ts` - the GPU shader for digital rain, pointer glow and alert pulse
- `hooks/make-colors.js` - palette builder used by the theme

## License

MIT
