// The backdrop: deep-space gradient, twinkling stars, a perspective grid with a
// scanning band, rotating HUD rings with a radar sweep, a rounded-elbow console
// frame with indicator lights, and an equalizer.
// Built once at load and kept as a string.

function rand(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function stars(): string {
  const r = rand(42)
  let out = ''
  for (let i = 0; i < 70; i++) {
    const x = Math.round(r() * 1600)
    const y = Math.round(r() * 600)
    const size = (0.6 + r() * 1.4).toFixed(1)
    out += `<circle class="tw${i % 3}" cx="${x}" cy="${y}" r="${size}" fill="#cfefff" opacity="0.7"/>`
  }
  return out
}

function grid(): string {
  let out = ''
  for (let i = -16; i <= 16; i++) {
    out += `<path d="M${800 + i * 8} 640L${800 + i * 150} 1000"/>`
  }
  for (let k = 1; k <= 12; k++) {
    const y = Math.round(640 + 360 * (k / 12) * (k / 12))
    out += `<path d="M0 ${y}H1600"/>`
  }
  return out
}

function ticks(): string {
  let out = ''
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180
    const inner = i % 6 === 0 ? 168 : 176
    const x1 = (1350 + inner * Math.cos(a)).toFixed(1)
    const y1 = (230 + inner * Math.sin(a)).toFixed(1)
    const x2 = (1350 + 184 * Math.cos(a)).toFixed(1)
    const y2 = (230 + 184 * Math.sin(a)).toFixed(1)
    out += `<path d="M${x1} ${y1}L${x2} ${y2}"/>`
  }
  return out
}

function bars(): string {
  let out = ''
  const r = rand(7)
  for (let i = 0; i < 14; i++) {
    const h = Math.round(20 + r() * 70)
    out += `<rect class="eq eq${i % 4}" x="${160 + i * 14}" y="${918 - h}" width="8" height="${h}" fill="#22d3ee" opacity="0.45"/>`
  }
  return out
}

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.tw0{animation:tw 7s ease-in-out infinite}
.tw1{animation:tw 9s ease-in-out infinite 2s}
.tw2{animation:tw 11s ease-in-out infinite 4s}
@keyframes tw{0%,100%{opacity:.7}50%{opacity:.2}}
.scan{animation:scan 10s linear infinite}
@keyframes scan{0%{transform:translateY(0)}100%{transform:translateY(380px)}}
.sweep{transform-origin:1350px 230px;animation:spin 8s linear infinite}
.spinA{transform-origin:1350px 230px;animation:spin 60s linear infinite}
.spinB{transform-origin:1350px 230px;animation:spin 90s linear infinite reverse}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.breathe{animation:br 6s ease-in-out infinite}
@keyframes br{0%,100%{opacity:.25}50%{opacity:.6}}
.eq{transform-box:fill-box;transform-origin:50% 100%}
.eq0{animation:eq 3.2s ease-in-out infinite alternate}
.eq1{animation:eq 4.1s ease-in-out infinite alternate}
.eq2{animation:eq 5.3s ease-in-out infinite alternate}
.eq3{animation:eq 3.7s ease-in-out infinite alternate}
@keyframes eq{from{transform:scaleY(1)}to{transform:scaleY(.35)}}
.drift{animation:drift 40s ease-in-out infinite alternate}
.blink0{animation:bl 4s ease-in-out infinite}
.blink1{animation:bl 5.5s ease-in-out infinite 1s}
.blink2{animation:bl 7s ease-in-out infinite 2.5s}
.blink3{animation:bl 6s ease-in-out infinite 3.5s}
@keyframes bl{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(-60px)}}
</style>
<defs>
<radialGradient id="sky" cx="50%" cy="62%" r="75%">
<stop offset="0" stop-color="#0b2236"/>
<stop offset="0.5" stop-color="#06111f"/>
<stop offset="1" stop-color="#02050b"/>
</radialGradient>
<linearGradient id="horizon" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#22d3ee" stop-opacity="0"/>
<stop offset="0.5" stop-color="#22d3ee" stop-opacity="0.35"/>
<stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
</linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#22d3ee" stop-opacity="0.05"/>
<stop offset="1" stop-color="#22d3ee" stop-opacity="0.5"/>
</linearGradient>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#7fe9ff" stop-opacity="0"/>
<stop offset="1" stop-color="#7fe9ff" stop-opacity="0.18"/>
</linearGradient>
<radialGradient id="cone" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1350 230) scale(160)">
<stop offset="0" stop-color="#22d3ee" stop-opacity="0.35"/>
<stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
</radialGradient>
<pattern id="hex" width="28" height="48.5" patternUnits="userSpaceOnUse">
<path d="M14 0L28 8.08V24.25L14 32.33L0 24.25V8.08Z M14 32.33V48.5" fill="none" stroke="#22d3ee" stroke-width="0.6"/>
</pattern>
<clipPath id="floorClip"><rect x="0" y="640" width="1600" height="360"/></clipPath>
</defs>
<!-- sky -->
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="640" fill="url(#hex)" opacity="0.05"/>
<g class="drift">${stars()}</g>
<!-- planet arc -->
<circle cx="260" cy="1260" r="760" fill="none" stroke="#22d3ee" stroke-width="1.5" opacity="0.18"/>
<circle class="breathe" cx="260" cy="1260" r="780" fill="none" stroke="#7fe9ff" stroke-width="0.8" opacity="0.25"/>
<!-- floor grid -->
<rect x="0" y="640" width="1600" height="360" fill="#020a14" opacity="0.6"/>
<g fill="none" stroke="url(#floor)" stroke-width="1">${grid()}</g>
<g clip-path="url(#floorClip)"><rect class="scan" x="0" y="580" width="1600" height="60" fill="url(#band)"/></g>
<rect x="0" y="632" width="1600" height="16" fill="url(#horizon)"/>
<!-- hud rings -->
<g fill="none" stroke="#22d3ee">
<circle cx="1350" cy="230" r="190" stroke-width="1" opacity="0.35"/>
<g class="spinA" stroke-width="1" opacity="0.5">${ticks()}</g>
<circle class="spinB" cx="1350" cy="230" r="150" stroke-width="2" stroke-dasharray="40 14 6 14" opacity="0.45"/>
<circle class="spinA" cx="1350" cy="230" r="118" stroke-width="1" stroke-dasharray="2 6" opacity="0.6"/>
<circle cx="1350" cy="230" r="80" stroke-width="1" opacity="0.3"/>
<circle class="breathe" cx="1350" cy="230" r="40" stroke-width="1.5" opacity="0.4"/>
<path d="M1150 230H1550M1350 30V430" stroke-width="0.6" opacity="0.25"/>
</g>
<path class="sweep" d="M1350 230L1510 230A160 160 0 0 0 1463.1 116.9Z" fill="url(#cone)"/>
<circle cx="1350" cy="230" r="3" fill="#7fe9ff"/>
<!-- console frame -->
<g opacity="0.62">
<path d="M24 300V100A60 60 0 0 1 84 40H700V72H128A24 24 0 0 0 104 96V300Z" fill="#ff9e5e"/>
<rect x="708" y="40" width="180" height="32" fill="#c39bff"/>
<rect x="896" y="40" width="60" height="32" fill="#ffcc99"/>
<path d="M964 40H1000A16 16 0 0 1 1000 72H964Z" fill="#ff9e5e"/>
<rect x="24" y="308" width="80" height="110" fill="#ffcc99"/>
<rect x="24" y="426" width="80" height="54" fill="#c39bff"/>
<rect class="blink0" x="24" y="488" width="80" height="22" fill="#ff6f61"/>
<rect x="24" y="518" width="80" height="34" fill="#9fb4ff"/>
<path d="M24 560V900A60 60 0 0 0 84 960H700V928H128A24 24 0 0 1 104 904V560Z" fill="#ff9e5e"/>
<rect x="708" y="928" width="120" height="32" fill="#9fb4ff"/>
<rect x="836" y="928" width="240" height="32" fill="#c39bff"/>
<path d="M1084 928H1120A16 16 0 0 1 1120 960H1084Z" fill="#ffcc99"/>
</g>
<!-- indicator lights -->
<g opacity="0.75">
<rect class="blink1" x="160" y="86" width="36" height="12" rx="6" fill="#ffcc99"/>
<rect class="blink2" x="204" y="86" width="64" height="12" rx="6" fill="#c39bff"/>
<rect class="blink0" x="276" y="86" width="24" height="12" rx="6" fill="#ff9e5e"/>
<rect class="blink3" x="308" y="86" width="48" height="12" rx="6" fill="#9fb4ff"/>
<rect class="blink2" x="160" y="106" width="20" height="12" rx="6" fill="#ff9e5e"/>
<rect class="blink3" x="188" y="106" width="56" height="12" rx="6" fill="#ffcc99"/>
<rect class="blink1" x="252" y="106" width="30" height="12" rx="6" fill="#c39bff"/>
</g>
<!-- corner brackets -->
<g fill="none" stroke="#22d3ee" stroke-width="2" opacity="0.5">
<path d="M1570 970V930M1570 970H1530"/>
</g>
<!-- equalizer -->
<g>${bars()}</g>
<path d="M156 920H356" stroke="#22d3ee" stroke-width="1" opacity="0.5"/>
</svg>`
