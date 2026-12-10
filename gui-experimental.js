// Новогоднее оформление OpenCode Desktop:
//  1) тема "Пихта · Новый год" в Settings → Appearance;
//  2) снегопад с глубиной, гирлянда и тёплое свечение по верхней кромке окна;
//  3) объёмный сугроб с фигурками вокруг поля ввода.
// Один CommonJS-файл без сборки: JSX не используется, только DOM + CSS + SVG.
const { Plugin, Style, Theme, Command } = require("@opencode/plugin/gui")

const BANK_HEIGHT = 58

const CSS = `
/* ---------- снег и гирлянда ---------- */
/* Ни одного filter/blur на повторяющихся элементах: они пересчитываются каждый
   кадр и роняют FPS. Глубина делается размером и прозрачностью. */
.ny-snow{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:20}
.ny-flake{position:absolute;top:-12%;display:block;border-radius:50%;background:#fff;
  animation-name:ny-fall;animation-timing-function:linear;animation-iteration-count:infinite}
.ny-flake--six{background:none;border-radius:0;animation-name:ny-fall-spin}
.ny-flake--six svg{display:block;width:100%;height:100%}
html[data-color-scheme="light"] .ny-flake{background:#8fc9ff}
html[data-color-scheme="light"] .ny-flake--six{background:none}
/* Круглым хлопьям вращение не видно — только лишняя работа, поэтому его нет. */
@keyframes ny-fall{
  0%{transform:translate3d(0,-14vh,0)}
  100%{transform:translate3d(var(--ny-drift,30px),114vh,0)}}
@keyframes ny-fall-spin{
  0%{transform:translate3d(0,-14vh,0) rotate(0deg)}
  100%{transform:translate3d(var(--ny-drift,30px),114vh,0) rotate(300deg)}}
.ny-garland{position:fixed;top:0;left:0;right:0;height:6px;pointer-events:none;z-index:25;
  background-image:
    radial-gradient(circle at 4px 3px,#ff4d6d 0 2px,transparent 2.5px),
    radial-gradient(circle at 16px 3px,#ffd166 0 2px,transparent 2.5px),
    radial-gradient(circle at 28px 3px,#7fd88f 0 2px,transparent 2.5px),
    radial-gradient(circle at 40px 3px,#7fd1ff 0 2px,transparent 2.5px);
  background-size:48px 6px;background-repeat:repeat-x}
/* Тёплое свечение по краю окна: гирлянда «подсвечивает» верх экрана. */
.ny-glow{position:fixed;top:0;left:0;right:0;height:120px;pointer-events:none;z-index:24;
  background:
    radial-gradient(90% 70px at 50% 0,rgba(255,209,102,.13),transparent 72%),
    radial-gradient(45% 90px at 0 0,rgba(255,77,109,.07),transparent 72%),
    radial-gradient(45% 90px at 100% 0,rgba(127,209,255,.08),transparent 72%)}
@media (prefers-reduced-motion: reduce){
  .ny-flake{display:none}}

/* ---------- снежная рама вокруг поля ввода ---------- */
.ny-frame{position:fixed;pointer-events:none;z-index:32;--ny-snow-back:#b8c8d9;--ny-snow-soft:#ffffff;
  --ny-bank-left:0px;--ny-bank-right:0px}
html[data-color-scheme="light"] .ny-frame{--ny-snow-back:#aecbe4;--ny-snow-soft:#f2f9ff}
.ny-frame > *{position:absolute;pointer-events:none}
.ny-frame .ny-band-clip,.ny-frame .ny-shade{left:var(--ny-bank-left);right:var(--ny-bank-right)}
.ny-frame .ny-band-clip{height:${BANK_HEIGHT}px;overflow:hidden;
  z-index:2;border-bottom-left-radius:var(--ny-radius,16px);border-bottom-right-radius:var(--ny-radius,16px)}
.ny-frame .ny-band{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible}
/* Объём: дальний гребень, тело с градиентом и блик по кромке.
   Всё на заливках — без фильтров. */
.ny-frame .ny-band-back path{fill:var(--ny-snow-back)}
.ny-frame .ny-band-face path{fill:url(#ny-snow-face)}
html[data-color-scheme="light"] .ny-frame .ny-band-face path{fill:url(#ny-snow-face-light)}
.ny-frame .ny-band-glint path{fill:none;stroke:var(--ny-snow-soft);stroke-width:2;stroke-linecap:round;
  stroke-linejoin:round;opacity:.9;vector-effect:non-scaling-stroke}
/* Тень от сугроба на капсуле: статичный градиент, ничего не пересчитывает. */
.ny-frame .ny-shade{top:0;height:8px;
  mask-image:linear-gradient(to right,transparent,#000 14%,#000 76%,transparent);
  background:linear-gradient(to bottom,rgba(4,12,9,.32),rgba(4,12,9,0))}
html[data-color-scheme="light"] .ny-frame .ny-shade{
  background:linear-gradient(to bottom,rgba(30,62,92,.22),rgba(30,62,92,0))}
.ny-frame .ny-band-clip-top{top:-${BANK_HEIGHT}px}
.ny-frame .ny-orn{width:28px;height:28px;display:block;z-index:1;transform:translateX(-50%)}
.ny-frame .ny-orn svg{width:100%;height:100%;display:block;overflow:visible}
.ny-frame .ny-orn-big{width:38px;height:38px}
.ny-frame .ny-orn-sm{width:18px;height:18px;opacity:.92}
.ny-frame .ny-orn-top{bottom:100%}
/* Страховка: нижних фигурок больше нет, но старый бандл их не покажет. */
.ny-frame .ny-orn-bottom{display:none}
`

const THEME = {
  $schema: "https://opencode.ai/desktop-theme.json",
  name: "Пихта · Новый год",
  id: "fir-newyear",
  light: {
    palette: {
      neutral: "#f7fbf8",
      ink: "#0f2419",
      primary: "#0f7a4a",
      success: "#1f9d55",
      warning: "#c47f00",
      error: "#d92e3c",
      info: "#2b7fd4",
      accent: "#c2185b",
      interactive: "#0f7a4a",
    },
  },
  dark: {
    palette: {
      neutral: "#0b1712",
      ink: "#e8f6ec",
      primary: "#ffd166",
      success: "#7fd88f",
      warning: "#ffab4a",
      error: "#ff6b6b",
      info: "#8fd3ff",
      accent: "#ff4d6d",
      interactive: "#ffd166",
    },
  },
}

// Детерминированный генератор: рисунок одинаков при каждом запуске.
function seed(value) {
  let state = value >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// ---------- фигурки ----------

const SNOWFLAKE = `<svg viewBox="0 0 24 24" aria-hidden="true">
<g stroke="#eef4fb" stroke-width="1.7" stroke-linecap="round" fill="none">
<path d="M12 2.5v19"/><path d="M3.8 7.2 20.2 16.8"/><path d="M20.2 7.2 3.8 16.8"/>
<path d="M12 6.2l2.1-1.9M12 6.2 9.9 4.3M12 17.8l2.1 1.9M12 17.8l-2.1 1.9"/>
</g></svg>`

const SNOWMAN = `<svg viewBox="0 0 26 26" aria-hidden="true">
<ellipse cx="13" cy="24.2" rx="8" ry="1.6" fill="#000" opacity=".18"/>
<circle cx="13" cy="18" r="6" fill="#f3f7fc"/>
<circle cx="13" cy="9.4" r="4.1" fill="#fbfdff"/>
<circle cx="13" cy="18.6" r=".7" fill="#2b3138"/><circle cx="13" cy="20.8" r=".7" fill="#2b3138"/>
<circle cx="11.5" cy="8.7" r=".65" fill="#2b3138"/><circle cx="14.5" cy="8.7" r=".65" fill="#2b3138"/>
<path d="M13 9.6l2.6 1.1-2.6 1.1z" fill="#f2893c"/>
<path d="M9.4 11.9c2.4 1.5 4.8 1.5 7.2 0l.4 1.8c-2.6 1.6-5.4 1.6-8 0z" fill="#e0433f"/>
<path d="M16.6 12.6l2.2 3.4-1.2.7-2-3z" fill="#e0433f"/>
<rect x="8.4" y="5.1" width="9.2" height="1.5" rx=".75" fill="#2b3138"/>
<rect x="10" y="2.4" width="6" height="3" rx="1" fill="#2b3138"/>
<rect x="10" y="4.4" width="6" height=".9" fill="#e0433f"/>
<path d="M8.2 15.8l-2.6-1.4M17.8 15.8l2.6-1.4" stroke="#6b5544" stroke-width=".9" stroke-linecap="round"/>
</svg>`

const GIFT = `<svg viewBox="0 0 26 26" aria-hidden="true">
<ellipse cx="13" cy="24.4" rx="8" ry="1.5" fill="#000" opacity=".18"/>
<rect x="4.5" y="11" width="17" height="13" rx="1.6" fill="#d9413f"/>
<rect x="4.5" y="11" width="17" height="3.2" fill="#b8322f"/>
<rect x="11.4" y="11" width="3.2" height="13" fill="#f4c95f"/>
<rect x="3.5" y="7.6" width="19" height="4" rx="1.4" fill="#efd47a"/>
<rect x="11.6" y="7.6" width="2.8" height="4" fill="#d9413f"/>
<path d="M13 7.4c-2.6 0-4-1.4-4-2.8 0-1.1.9-1.7 1.8-1.4 1.4.4 2.2 2 2.2 4.2z" fill="#efd47a"/>
<path d="M13 7.4c2.6 0 4-1.4 4-2.8 0-1.1-.9-1.7-1.8-1.4-1.4.4-2.2 2-2.2 4.2z" fill="#efd47a"/>
</svg>`

const TREE = `<svg viewBox="0 0 30 30" aria-hidden="true">
<ellipse cx="15" cy="28.2" rx="9" ry="1.5" fill="#000" opacity=".18"/>
<rect x="13.4" y="23" width="3.2" height="4.4" rx=".8" fill="#5a4634"/>
<path d="M15 2.5l6.2 8.7h-12.4z" fill="#1f4a41"/>
<path d="M15 8.6l7.8 10.6H7.2z" fill="#26584c"/>
<path d="M15 15l9 11.4H6z" fill="#2d675a"/>
<path d="M8.4 12.1h13.2M6 19.4h18" stroke="#e7eff8" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>
<path d="M15 2.9l.9 2.1 2.2.3-1.6 1.6.4 2.2-1.9-1.1-1.9 1.1.4-2.2L11.9 5.3l2.2-.3z" fill="#f4c95f"/>
<circle cx="11.6" cy="12" r=".9" fill="#ff4d6d"/><circle cx="18.6" cy="15.4" r=".9" fill="#ffd166"/>
<circle cx="14.4" cy="21.6" r=".9" fill="#7fd1ff"/>
</svg>`

const BELL = `<svg viewBox="0 0 26 26" aria-hidden="true">
<ellipse cx="13" cy="24.4" rx="6.5" ry="1.4" fill="#000" opacity=".18"/>
<path d="M13 4.6c3.1 0 5.2 2.3 5.2 5.6 0 4.2 1.2 5.6 2.3 6.7H5.5c1.1-1.1 2.3-2.5 2.3-6.7 0-3.3 2.1-5.6 5.2-5.6z" fill="#f2c14e"/>
<path d="M13 4.6c3.1 0 5.2 2.3 5.2 5.6 0 4.2 1.2 5.6 2.3 6.7h-7.5z" fill="#d9a132"/>
<rect x="11.4" y="2.6" width="3.2" height="3" rx="1.5" fill="#b9862a"/>
<rect x="9.6" y="17.8" width="6.8" height="1.8" rx=".9" fill="#b9862a"/>
<circle cx="13" cy="21.4" r="1.9" fill="#8f6519"/>
<path d="M10.4 7.6c.7-1 1.6-1.6 2.6-1.8" stroke="#fff3c4" stroke-width=".9" stroke-linecap="round" opacity=".85"/>
</svg>`

// Круглая карамель с обёрткой: читается даже в 18 px.
const CANDY = `<svg viewBox="0 0 26 26" aria-hidden="true">
<ellipse cx="13" cy="24.2" rx="7" ry="1.4" fill="#000" opacity=".18"/>
<path d="M7.4 15.6 2.6 12.4l1 6.4z" fill="#f4c95f"/>
<path d="M18.6 15.6 23.4 12.4l-1 6.4z" fill="#f4c95f"/>
<circle cx="13" cy="13.6" r="7.6" fill="#f3f7fc"/>
<path d="M13 6a7.6 7.6 0 0 1 0 15.2z" fill="#dfe7f1"/>
<path d="M13 6.6c2.4 2 3.4 4.6 3.4 7s-1 5-3.4 7" stroke="#d92e3c" stroke-width="1.5" fill="none"/>
<path d="M9.6 7.6C7.6 9.4 6.8 11.5 6.8 13.6s.8 4.2 2.8 6" stroke="#d92e3c" stroke-width="1.5" fill="none"/>
</svg>`

const STAR = `<svg viewBox="0 0 26 26" aria-hidden="true">
<ellipse cx="13" cy="24.4" rx="6.5" ry="1.4" fill="#000" opacity=".18"/>
<path d="M13 3.2l2.7 5.9 6.3.7-4.7 4.3 1.3 6.2L13 17.2l-5.6 3.1 1.3-6.2-4.7-4.3 6.3-.7z" fill="#f4c95f"/>
<path d="M13 3.2l2.7 5.9 6.3.7-4.7 4.3.6 3.1z" fill="#ffdd8a"/>
<circle cx="13" cy="12.4" r="1.6" fill="#fff6d8"/>
</svg>`

// Хлопья-снежинки для снегопада.
const SNOWFLAKE_SMALL = `<svg viewBox="0 0 24 24" aria-hidden="true">
<g stroke="#e8f2ff" stroke-width="1.9" stroke-linecap="round" fill="none">
<path d="M12 3v18M4.2 7.5 19.8 16.5M19.8 7.5 4.2 16.5"/></g></svg>`

// Сугроб над полем ввода: гребень гуляет волной, низ лежит на капсуле.
// Точки гребня в координатах viewBox. Гребень — сумма двух синусоид, а не случайные
// точки: так сугроб остаётся плавным холмом без провалов и рваных краёв.
// Точки нужны наружу, чтобы фигурки садились ровно на снег, а не висели над ним.
function smoothstep(t) {
  return t * t * (3 - 2 * t)
}

function crestPoints(width, height, random, rise = 0) {
  const steps = 100
  const base = height * 0.52
  const leftShoulder = 0.14
  const waveTransition = 0.1
  const rightShoulder = 0.64
  const taperStart = 0.76
  const waves = [
    { amp: height * 0.16, freq: 0.9 + random() * 1.1, phase: random() * Math.PI * 2 },
    { amp: height * 0.06, freq: 2.4 + random() * 1.6, phase: random() * Math.PI * 2 },
  ]
  const points = []
  for (let index = 0; index <= steps; index++) {
    const u = index / steps
    // Волна плавно начинается после левого склона и затихает перед правым пиком.
    const enter = Math.min(1, Math.max(0, (u - leftShoulder) / waveTransition))
    const settle = Math.min(1, Math.max(0, 1 + (u - rightShoulder) / waveTransition))
    const waveAt = Math.min(rightShoulder, Math.max(leftShoulder, u))
      + waveTransition / 2 * ((1 - enter) ** 2 - settle ** 2)
    let y = base
    for (const wave of waves) y += Math.sin(waveAt * Math.PI * 2 * wave.freq + wave.phase) * wave.amp
    y = Math.min(height * 0.8, Math.max(height * 0.28, y))
    const middle = smoothstep(Math.max(0, 1 - Math.abs(u - 0.44) / 0.26))
    y += middle * (14 + (base - y) * 0.3)
    const left = smoothstep(Math.min(1, u / leftShoulder))
    const leftDip = 12 * smoothstep(Math.max(0, 1 - Math.abs(u - leftShoulder) / waveTransition))
    const rightDip = 10 * smoothstep(settle)
    const peak = smoothstep(Math.min(1, Math.max(0, (u - rightShoulder) / (taperStart - rightShoulder)))) * 2
    const right = smoothstep(Math.min(1, (1 - u) / (1 - taperStart)))
    // Поднимаем весь слой, включая склоны, и сводим прибавку к нулю у краёв.
    const lift = 8 * smoothstep(Math.min(1, Math.min(u, 1 - u) / 0.08))
    const profile = height - y + peak - leftDip - rightDip
    const level = height * 0.4
    const smoothed = level + (profile - level) * 0.45
    const distanceFromSlope = Math.min(u - leftShoulder, taperStart - u)
    const lowering = 6 * smoothstep(Math.min(1, Math.max(0, distanceFromSlope / 0.06)))
    const heightReduction = 8 * smoothstep(Math.min(1, Math.min(u, 1 - u) / 0.08))
    points.push({ x: width * u, y: height - (smoothed + rise) * left * right - lift + lowering + heightReduction })
  }
  return points
}

// Тело сугроба: гребень сверху, низ лежит на кромке поля ввода. Нижние углы
// скругляет обрезающий контейнер тем же радиусом, что у капсулы поля, поэтому
// снег не свисает с её закруглённых углов.
function bankPath(width, height, points) {
  if (points.length === 0) return `M0,0H${width}V${height}H0Z`
  return `M0,${height}L${crestPath(points)}L${width},${height}Z`
}

// Гребень — ломаная по густо набранным точкам: она выходит гладкой и не даёт
// петель, которые появляются у квадратичных кривых на крутых перепадах.
function crestPath(points) {
  let path = `${points[0].x},${points[0].y}`
  for (let index = 1; index < points.length; index++) path += `L${points[index].x},${points[index].y}`
  return path
}

// Высота снега под конкретной точкой капсулы (в пикселях от верха полосы).
function crestAt(points, x) {
  if (points.length === 0) return 0
  if (x <= points[0].x) return points[0].y
  for (let index = 1; index < points.length; index++) {
    const right = points[index]
    if (x <= right.x) {
      const left = points[index - 1]
      const t = (x - left.x) / Math.max(1, right.x - left.x)
      return left.y + (right.y - left.y) * t
    }
  }
  return points[points.length - 1].y
}

// ---------- рама вокруг поля ввода ----------

const TOP_ORNAMENTS = [
  { kind: "snowman", at: 0.03, big: true },
  { kind: "gift", at: 0.105 },
  { kind: "bell", at: 0.17, small: true },
  { kind: "tree", at: 0.235 },
  { kind: "flake", at: 0.305, small: true },
  { kind: "candy", at: 0.375 },
  { kind: "star", at: 0.44, small: true },
  { kind: "flake", at: 0.5 },
  { kind: "tree", at: 0.565 },
  { kind: "bell", at: 0.625, small: true },
  { kind: "star", at: 0.685 },
  { kind: "gift", at: 0.75, small: true },
  { kind: "tree", at: 0.81 },
  { kind: "flake", at: 0.87, small: true },
  { kind: "star", at: 0.925 },
  { kind: "snowman", at: 0.975, small: true },
]

function ornamentNode(item, side) {
  const shapes = {
    snowman: SNOWMAN,
    gift: GIFT,
    tree: TREE,
    flake: SNOWFLAKE,
    bell: BELL,
    candy: CANDY,
    star: STAR,
  }
  const node = document.createElement("div")
  node.className =
    "ny-orn " +
    (side === "top" ? "ny-orn-top" : "ny-orn-bottom") +
    (item.big ? " ny-orn-big" : item.small ? " ny-orn-sm" : "")
  node.style.left = `calc(var(--ny-bank-left) + (100% - var(--ny-bank-left) - var(--ny-bank-right)) * ${item.at})`
  node.innerHTML = shapes[item.kind] || SNOWFLAKE
  return node
}

// Ищем поле ввода: самый большой видимый редактор в нижней половине окна,
// затем поднимаемся к скруглённой «капсуле», в которой он лежит.
function findEditor() {
  const nodes = Array.from(
    document.querySelectorAll('[contenteditable="true"], [contenteditable=""], textarea, [role="textbox"]'),
  )
  let best = null
  let bestScore = -1
  for (const node of nodes) {
    const box = node.getBoundingClientRect()
    if (box.width < 80 || box.height < 10) continue
    if (!node.checkVisibility()) continue
    if (box.bottom < 0 || box.top > window.innerHeight) continue
    if (box.right < 0 || box.left > window.innerWidth) continue
    const center = (box.top + box.bottom) / 2
    const score = box.width * (center > window.innerHeight * 0.4 ? 2 : 1)
    if (score > bestScore) {
      bestScore = score
      best = node
    }
  }
  return best
}

function findComposer() {
  const editor = findEditor()
  if (!editor) return null

  const chain = []
  let node = editor.parentElement
  for (let depth = 0; depth < 14 && node && node !== document.body; depth++) {
    const style = getComputedStyle(node)
    const radius = parseFloat(style.borderTopLeftRadius) || 0
    const box = node.getBoundingClientRect()
    const wide = box.width >= Math.max(280, window.innerWidth * 0.3)
    const tall = box.height < Math.min(window.innerHeight * 0.9, 620)
    if (radius >= 8 && wide && tall && box.width > box.height * 1.4) chain.push({ node, radius, box })
    node = node.parentElement
  }
  if (chain.length === 0) return null

  // Самая внутренняя широкая «капсула» — она и есть поле ввода вместе с кнопками.
  const wide = chain.filter((item) => item.box.width >= Math.max(320, window.innerWidth * 0.42))
  const chosen = (wide.length > 0 ? wide : chain)[0]
  return chosen.node
}

// Контейнер приложения, внутри которого живут меню и попапы. Он образует свой
// контекст наложения (isolation:isolate), поэтому декор надо монтировать сюда же:
// снаружи его z-index с z-index меню не сравнивается, и сугроб оказывается поверх
// открытого меню. isolation не создаёт containing block, так что position:fixed
// остаётся привязанным к окну.
function findShell(composer) {
  for (const node of document.body.children) {
    if (node instanceof HTMLElement && getComputedStyle(node).isolation === "isolate") return node
  }
  let node = composer && composer.parentElement
  while (node && node.parentElement && node.parentElement !== document.body) node = node.parentElement
  return node && node !== document.body ? node : document.body
}

function buildFrame() {
  const frame = document.createElement("div")
  frame.className = "ny-frame"
  frame.setAttribute("aria-hidden", "true")

  const SVG = "http://www.w3.org/2000/svg"

  // Слой снега лежит в обрезающем контейнере с тем же нижним радиусом, что у
  // капсулы поля, поэтому снег не свисает с её закруглённых углов.
  const clip = document.createElement("div")
  clip.className = "ny-band-clip ny-band-clip-top"

  // Три слоя одного контура: дальний гребень, тело и блик по кромке.
  const layer = (className) => {
    const svg = document.createElementNS(SVG, "svg")
    svg.setAttribute("class", "ny-band " + className)
    svg.setAttribute("preserveAspectRatio", "none")
    svg.setAttribute("viewBox", `0 0 400 ${BANK_HEIGHT}`)
    const path = document.createElementNS(SVG, "path")
    svg.append(path)
    clip.append(svg)
    return path
  }

  const back = layer("ny-band-back")
  const face = layer("ny-band-face")
  const glint = layer("ny-band-glint")

  // Градиент объёма задан в координатах полосы, а не полосы целиком:
  // верх — чистый снег, низ — голубая тень.
  const defs = document.createElementNS(SVG, "defs")
  defs.innerHTML = `
    <linearGradient id="ny-snow-face" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#eaf1f9"/>
      <stop offset="1" stop-color="#b6c7db"/></linearGradient>
    <linearGradient id="ny-snow-face-light" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbfdff"/><stop offset="0.5" stop-color="#d9e8f7"/>
      <stop offset="1" stop-color="#a6c0da"/></linearGradient>`
  glint.parentNode.prepend(defs)

  frame.append(clip)
  const shade = document.createElement("div")
  shade.className = "ny-shade"
  frame.append(shade)
  const ornaments = TOP_ORNAMENTS.map((item) => {
    const node = ornamentNode(item, "top")
    frame.appendChild(node)
    return { node, at: item.at }
  })

  const draw = (width) => {
    const variant = Math.max(1, Math.round(width) || 7)
    const points = crestPoints(400, BANK_HEIGHT, seed(variant))
    face.setAttribute("d", bankPath(400, BANK_HEIGHT, points))
    glint.setAttribute("d", `M${crestPath(points)}`)
    // Дальний гребень закрываем вниз: передний закроет его там, где выше, и
    // останется видна только выступающая часть второго плана.
    const farPoints = crestPoints(400, BANK_HEIGHT, seed(variant + 13), 9)
    back.setAttribute("d", bankPath(400, BANK_HEIGHT, farPoints))

    // Фигурки ставим на гребень: низ фигурки = уровень снега под ней.
    for (const ornament of ornaments) {
      const x = ornament.at * 400
      const crest = Math.min(crestAt(points, x), crestAt(farPoints, x))
      ornament.node.style.bottom = `calc(100% + ${(BANK_HEIGHT - crest - 4).toFixed(1)}px)`
    }
  }

  return { frame, draw }
}

// ---------- плагин ----------

const KEY = "newyear.snow"

module.exports = Plugin.define({
  setup(ctx) {
    ctx.add(Style, CSS)
    ctx.add(Theme, THEME)

    const random = seed(20260101)

    // Плагин мог подняться дважды (старый бандл + новый) — сносим прежний декор,
    // иначе снег и сугроб рисуются в два слоя и всё вдвое дороже.
    document.querySelectorAll(".ny-snow, .ny-garland, .ny-glow, .ny-frame").forEach((node) => node.remove())

    const snow = document.createElement("div")
    snow.className = "ny-snow"
    snow.setAttribute("aria-hidden", "true")

    const fragment = document.createDocumentFragment()
    for (let index = 0; index < 28; index++) {
      const depth = random()
      const size = 2 + depth * depth * 6
      const flake = document.createElement("i")
      if (index % 9 === 0) {
        flake.className = "ny-flake ny-flake--six"
        flake.innerHTML = SNOWFLAKE_SMALL
        flake.style.width = flake.style.height = (8 + random() * 4).toFixed(1) + "px"
      } else {
        flake.className = "ny-flake"
        flake.style.width = flake.style.height = size.toFixed(1) + "px"
      }
      flake.style.left = (random() * 100).toFixed(2) + "%"
      // Ближние хлопья падают быстрее — так появляется глубина.
      flake.style.animationDuration = (7 + random() * 16 - depth * 4).toFixed(2) + "s"
      flake.style.animationDelay = (-random() * 24).toFixed(2) + "s"
      flake.style.setProperty("--ny-drift", ((random() - 0.5) * 160).toFixed(0) + "px")
      flake.style.opacity = (0.25 + depth * 0.7).toFixed(2)
      fragment.appendChild(flake)
    }
    snow.appendChild(fragment)

    const garland = document.createElement("div")
    garland.className = "ny-garland"
    garland.setAttribute("aria-hidden", "true")

    const glow = document.createElement("div")
    glow.className = "ny-glow"
    glow.setAttribute("aria-hidden", "true")

    // снежная рама вокруг поля ввода
    const built = buildFrame()
    const frame = built.frame
    let composer = null
    let visible = false

    // Всё декоративное монтируем в оболочку приложения и перевешиваем, если она
    // пересоздана (переход между экранами).
    let shell = null
    const mount = () => {
      if (shell && shell.isConnected) return
      const target = findShell(composer)
      if (target === shell) return
      shell = target
      shell.append(snow, glow, garland, frame)
    }

    // Горячий путь: сравниваем положение капсулы с прошлым и при совпадении
    // выходим, не трогая DOM. Радиус читаем из стилей не чаще раза в секунду.
    let lastKey = ""
    let radius = 0
    let radiusAt = 0

    const place = () => {
      if (!composer || !composer.isConnected) {
        composer = findComposer()
        shell = null
      }
      mount()
      if (!composer) {
        if (visible) {
          frame.style.display = "none"
          visible = false
        }
        return
      }
      const box = composer.getBoundingClientRect()
      if (!(box.width > 100 && box.height > 40 && box.bottom > 0 && box.top < window.innerHeight)) {
        if (visible) {
          frame.style.display = "none"
          visible = false
        }
        return
      }
      const key = [box.left, box.top, box.width, box.height].map(Math.round).join(",")
      if (key === lastKey && visible) return
      lastKey = key

      if (!visible) {
        frame.style.display = ""
        visible = true
      }
      frame.style.left = box.left + "px"
      frame.style.top = box.top + "px"
      frame.style.width = box.width + "px"
      frame.style.height = box.height + "px"

      // Нижние углы снега скругляются радиусом самой капсулы, поэтому снег не
      // свисает с её закруглённых углов.
      const now = performance.now()
      if (now - radiusAt > 1000) {
        radiusAt = now
        radius = parseFloat(getComputedStyle(composer).borderTopLeftRadius) || 0
        frame.style.setProperty("--ny-radius", Math.min(radius, 24) + "px")
      }

      const width = String(Math.round(box.width))
      if (frame.dataset.drawn !== width) {
        built.draw(box.width)
        frame.dataset.drawn = width
      }
    }

    let pending = false
    const schedule = () => {
      if (pending) return
      pending = true
      requestAnimationFrame(() => {
        pending = false
        place()
      })
    }

    window.addEventListener("resize", schedule)
    window.addEventListener("scroll", schedule, { capture: true, passive: true })
    // Панели приложения двигаются анимацией — ловим конец перехода. Событие дешёвое:
    // schedule схлопывает всё в один rAF, а place выходит, если геометрия та же.
    document.addEventListener("transitionend", schedule, true)
    // Редкий страховочный тик на случай, если переход не прислал событие.
    const ticker = setInterval(schedule, 1500)
    place()

    // общий переключатель снега/гирлянды/рамы
    let enabled = true
    try {
      enabled = localStorage.getItem(KEY) !== "off"
    } catch {}

    const apply = (value) => {
      const display = value ? "" : "none"
      snow.style.display = display
      garland.style.display = display
      glow.style.display = display
      if (!value) frame.style.display = "none"
      else schedule()
    }
    apply(enabled)

    ctx.add(Command, {
      id: "toggle",
      title: "Новогоднее оформление: вкл/выкл",
      keywords: "снег гирлянда новый год ёлка рамка",
      run: () => {
        enabled = !enabled
        try {
          localStorage.setItem(KEY, enabled ? "on" : "off")
        } catch {}
        apply(enabled)
      },
    })

    return () => {
      clearInterval(ticker)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("scroll", schedule, { capture: true })
      document.removeEventListener("transitionend", schedule, true)
      snow.remove()
      garland.remove()
      glow.remove()
      frame.remove()
    }
  },
})
