import {
  PI, clamp, exp, floor, fract, int, length, mix, mod, picture, pointers, shader, sin, size, smoothstep,
  step, still, time, unsigned, values, vec3, vec4,
} from 'claude-code/shader'

// mode 0 = standby (cyan glow, green rain), 1 = yellow alert (amber), 2 = red alert (red)
const v = values({ mode: [0, 2] })

const CW = 14 // rain cell width, points
const CH = 18 // rain cell height, points

const hash = (n: number): number => {
  let x = int(n)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  return unsigned(x) / 4294967296
}

const hud = picture(p => {
  const cyan = vec3(0.13, 0.83, 0.93)
  const amber = vec3(1.0, 0.66, 0.15)
  const red = vec3(1.0, 0.22, 0.2)
  const green = vec3(0.25, 1.0, 0.5)
  const m = v.mode
  const tint = vec3(mix(mix(cyan, amber, clamp(m, 0, 1)), red, clamp(m - 1, 0, 1)))
  const rainTint = vec3(mix(green, tint, clamp(m, 0, 1)))

  // ---- digital rain ----
  const col = floor(p.point.x / CW)
  const row = floor(p.point.y / CH)
  const lx = fract(p.point.x / CW)
  const ly = fract(p.point.y / CH)
  const h1 = hash(col * 7 + 11)
  const h2 = hash(col * 13 + 5)
  const active = step(0.4, h1)
  const rows = size.y / CH
  const loop = rows + 24
  const speed = 3 + 5 * h2
  const fallen = mod(time * (1 - still) * speed + h1 * 97, loop)
  const t = row - (rows - fallen) // rows above the head; y points up
  const inTrail = step(0, t) * (1 - step(22, t))
  const trail = inTrail * exp(-t * 0.16)
  const head = inTrail * (1 - step(1, t))

  // a 3x5 dot glyph that changes every few seconds
  const gx = clamp(floor(((lx - 0.15) / 0.7) * 3), 0, 2)
  const gy = clamp(floor(((ly - 0.1) / 0.8) * 5), 0, 4)
  const inside = step(0.15, lx) * (1 - step(0.85, lx)) * step(0.1, ly) * (1 - step(0.9, ly))
  const epoch = floor(time * (1 - still) * 0.4 + h2 * 13)
  const bits = int(hash(col * 7919 + row * 104729 + epoch * 31) * 32768)
  const on = unsigned((bits >>> int(gy * 3 + gx)) & 1)

  // quieter down the middle, where the words sit
  const edge = length(vec3(p.uv.x - 0.5, 0, 0)) * 2
  const side = 0.3 + 0.7 * smoothstep(0.25, 0.85, edge)
  const rainA = active * inside * on * side * (0.2 * trail + 0.25 * head)
  const rainC = mix(rainTint, vec3(0.85, 1, 0.9), head * (1 - clamp(m, 0, 1)))

  // ---- pointer glow and click rings ----
  let glow = 0
  for (const q of pointers) {
    const d = length(p.point - q.at)
    const fade = 1 - smoothstep(0, 1, q.gone)
    glow = glow + 0.28 * exp(-(d * d) / (2 * 120 * 120)) * fade * (1 - 0.7 * q.over)
    if (q.down > 0.5 && q.age < 1) {
      const r = q.age * 480
      const ring = exp(-((d - r) * (d - r)) / (2 * 5 * 5)) * (1 - q.age) * (1 - still)
      glow = glow + 0.7 * ring * (1 - 0.5 * q.over)
    }
  }

  // red alert: a slow edge pulse, once every two seconds
  const vig = smoothstep(0.55, 1.0, length(vec3((p.uv.x - 0.5) * 2, (p.uv.y - 0.5) * 2, 0)) * 0.75)
  const alert = clamp(m - 1, 0, 1) * vig * (0.12 + 0.08 * sin(time * PI * (1 - still)))

  const ga = clamp(glow, 0, 0.8)
  const a = clamp(rainA + ga + alert, 0, 0.85)
  const c = rainC * rainA + tint * ga + red * alert
  return vec4(vec3(c), a)
})

export default shader({ fps: 60, passes: [hud] })
