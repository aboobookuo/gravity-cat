// 手機上的貓：用基因碼畫成向量圖。形狀照 tools/parts_art.py 坐著的樣子，細節比手錶少
import { BASE, DECO, FURRY, paint } from './dye.js'
import { eyeAt, look } from './gene.js'
import { PROPS, SCENES } from './cards.js'
import { CUB } from './icons.js'

const FUR = [['#f2a04a', '#c96f24'], ['#3a3a48', '#1e1e2a'], ['#8494ac', '#56647c'], ['#dcb98c', '#a8825a'], ['#fbf6ee', '#cfc2b2'], ['#7a4e38', '#4a2c1e'], ['#c8ccd6', '#8e94a4'], ['#f8c6a6', '#d8966e'], ['#5e463c', '#38261e']]
const INK = ['#5a2e14', '#2e2a36', '#e2782a', '#56678a', '#f2dcae', '#fffaf2']
const CALICO = [['#f0953a', '#3a3038'], ['#93a0b6', '#f4d8ac'], ['#6e4430', '#f0953a']]
const POINT = ['#5e463c', '#56647c', '#6e4632', '#d9792f']
const EYES = ['#4fae5c', '#ffd23a', '#4aa8f0', '#d8742a', '#3ac8b8', '#a078e8', '#f08ab0', '#a8b4c0']
const NOSES = ['#ff8a94', '#f08a4a', '#8a5238', '#2a2028', '#8a8a98', '#ff8a94']
const BODY = 'M46 135.5Q35.5 135 34.8 121Q34 92 62 76Q95 73 96 118Q97 135.5 84 135.5Z'
// 坐著的後腿：大腿從屁股鼓起來，膝蓋在前面，再收到腳踝
const THIGH = 'M37 121C36 104 44 95.5 55.5 96.5C67 97.5 74.6 106 73.4 116.5C72.6 123 68 127 62 128.6L46 134C40 133 37.4 128 37 121Z'
const KNEE = 'M45.5 100C58 92 75.4 102 73.6 116C72.8 122.4 69 126 64 127.8'
const HOCK = 'M43.4 131.4C42.8 127 46.4 125.4 51 125.4C56.4 125.4 59 123 65 122C71 121 77.4 121.8 81 125C84.2 127.8 85.4 131 84.6 134C83.8 136.8 81 137.6 78.6 136.4C77.2 138.4 73.4 138.6 72 136.8C70.4 138.6 66.8 138.6 65.4 137C62 138 56 138 51 137.8C46.4 137.6 43.8 135.6 43.4 131.4'
const HOCK_TOES = 'M78.3 136.5Q78.6 133 77 130.4Q79.2 132.8 79 136.3ZM71.7 136.9Q71.8 133.4 70.2 130.6Q72.5 133.2 72.4 136.8ZM65.1 137.1Q65 134 63.6 131.8Q65.9 134.2 65.8 137Z'
const HOCK_TOPS = 'M78.8 126.6Q81.4 127 82.6 129.6M71.8 125.4Q74.8 124.6 76.6 127M64.6 126.4Q67.6 125 69.8 127.2'
const HEAD = [81, 57, 31.9, 27.5]
const TAILS = ['M0 0C-24 2 -20 -38 -8 -44', 'M0 0C-12 0 -15 -8 -14 -15', 'M0 0C-24 4 -24 -34 -12 -44', 'M0 0L-15 -5L-9 -20L-21 -30L-15 -39', 'M0 0C-22 4 -30 -22 -20 -34C-8 -46 2 -30 -9 -24']
// 特別的毛色：身體、花紋、手腳各用哪一個，figure 一開始就設好
let dye = ['', '', '']
const furOf = (i) => FUR[i].map((c) => paint(dye[0], c, FURRY[i]))
const onLimb = (i, c) => paint(dye[2], c, /[ab]/.test(dye[2]) ? FURRY[i] : undefined) // 手錶是整張圖一起染，襪子和耳朵裡面也會染到，這裡要一樣
const limbOf = (i) => FUR[i].map((c) => onLimb(i, c))
const sockOf = (i) => onLimb(i, i === 4 ? '#4a4452' : '#fffaf2')
const innerOf = (i) => onLimb(i, [1, 5, 8].includes(i) ? '#a87888' : '#ffb8b0')
const deco = (c) => paint(dye[1], c)
export const r2 = (n) => Math.round(n * 100) / 100
export const oval = (x, y, rx, ry, f, more = '') => `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${f}" ${more}/>`
export const path = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
export const line = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>` // 圓頭設在 figure 最外層，圖才不會太大

function bodyMarks(g) {
  const ink = deco(INK[g.ink])
  if (g.pat === 1) return path([39, 50, 61, 72, 83].map((x) => `M${x} 70h10l-4 34z`).join(''), ink, 'opacity=".8"')
  // 花斑避開近的前腿，腿的上端才不會蓋成一團霧
  if (g.pat === 2) return path('M72 74C76 86 82 92 89.5 96C92.5 102 91.6 110 90.4 122H104V70Z', deco('#fffaf2'))
  if (g.pat === 7) return path('M60 74C66 90 78 95 88.5 97C92 102 91.4 110 90 126H104V70Z', deco('#fffaf2'))
  if (g.pat === 3) return oval(48, 100, 14, 12, ink) + oval(74, 82, 13, 9, ink) + oval(99, 108, 7.5, 13, ink) + oval(60, 122, 11, 8, ink)
  if (g.pat === 4) return oval(45, 96, 17, 14, deco(CALICO[g.ink][0])) + oval(80, 84, 15, 10.5, deco(CALICO[g.ink][1])) + oval(99, 110, 7.5, 13, deco(CALICO[g.ink][0])) + oval(54, 122, 12, 8, deco(CALICO[g.ink][1]))
  if (g.pat === 6) return [[46, 96], [58, 88], [70, 82], [82, 88], [44, 110], [56, 102], [68, 98], [52, 118], [66, 114]].map(([x, y]) => oval(x, y, 4.4, 3.6, ink, 'opacity=".85"')).join('')
  return ''
}
function headMarks(g) {
  const [x, y] = HEAD
  const ink = deco(INK[g.ink])
  if (g.pat === 1) return path([-8, 0, 8].map((d) => `M${x + 1 + d} ${y - 29}h5.4l-3 17z`).join('') + [-1, 1].map((s) => `M${x + s * 33} ${y + 1}v6l${-s * 12}-2zM${x + s * 33} ${y + 10}v6l${-s * 12}-2z`).join(''), ink, 'opacity=".8"')
  if (g.pat === 2) return path(`M${x + 3.5} ${y - 14}l19 43h-38z`, deco('#fffaf2'))
  if (g.pat === 7) return oval(x + 3.5, y + 17, 17, 12, deco('#fffaf2'))
  if (g.pat === 3) return oval(x - 18, y - 12, 17, 17, ink) + oval(x + 27, y + 13, 10, 12, ink)
  if (g.pat === 4) return oval(x - 20, y - 16, 21, 21, deco(CALICO[g.ink][0])) + oval(x + 25, y - 18, 18, 19, deco(CALICO[g.ink][1])) + oval(x + 3.5, y + 17, 16, 12, deco('#fffaf2'))
  if (g.pat === 5) return oval(x + 3.5, y + 6, 24, 22, deco(POINT[g.ink]), 'opacity=".4"') + oval(x + 3.5, y + 6, 18, 17, deco(POINT[g.ink]), 'opacity=".7"')
  if (g.pat === 6) return [[-14, -20], [-4, -24], [8, -23], [18, -18], [-24, -10], [-27, 6], [29, 8]].map(([a, b]) => oval(x + a, y + b, 3.4, 2.7, ink, 'opacity=".85"')).join('')
  return ''
}
function ear(g, s) {
  const [x, y] = [81 + s * 16.2, 39]
  if ((g.noEar || 0) & (s < 0 ? 1 : 2)) return ''
  const [fur, dark] = limbOf(g.limb)
  const q = [0.74, 1, 1.34][g.earSize] * 29
  const p = (a, b) => `${(x + s * a * q).toFixed(1)} ${(y + b * q).toFixed(1)}`
  const edge = `stroke="${dark}" stroke-width=".9"`
  if (g.ear === 1) return path(`M${p(-0.42, 0.2)}Q${p(-0.2, -0.86)} ${p(0.24, -0.84)}Q${p(0.62, -0.6)} ${p(0.42, 0.6)}Z`, fur, edge) + path(`M${p(-0.18, 0.1)}Q${p(-0.05, -0.55)} ${p(0.22, -0.56)}Q${p(0.4, -0.4)} ${p(0.28, 0.3)}Z`, innerOf(g.limb))
  if (g.ear === 2) return path(`M${p(-0.42, 0.2)}Q${p(0, -0.8)} ${p(0.42, 0.6)}Z`, fur, edge) + path(`M${p(-0.26, -0.24)}Q${p(0.2, -0.66)} ${p(0.46, -0.06)}L${p(0.24, 0.2)}Z`, dark)
  const tip = g.ear === 3 ? `Q${p(0.05, -1.1)} ${p(0.84, -0.7)}Q${p(0.44, -0.7)}` : `L${p(0.3, -0.9)}${g.ear === 4 && s > 0 ? `L${p(0.34, -0.5)}L${p(0.08, -0.36)}L${p(0.36, -0.2)}` : ''}L`
  return path(`M${p(-0.42, 0.2)}${tip} ${p(0.42, 0.6)}Z`, fur, edge) + (g.ear === 3 ? '' : path(`M${p(-0.14, 0.02)}L${p(0.24, -0.56)}L${p(0.26, 0.24)}Z`, innerOf(g.limb)))
}
function eye(g, s, shut) {
  const x = 81 + 3.5 + s * 13.3
  const y = 58
  const dark = g.tone === 'l' || g.pat === 5 ? '#fff2e0' : '#2a2028'
  if (shut || (g.noEye || 0) & (s < 0 ? 1 : 2)) return line(`M${x - 6} ${y}Q${x} ${y + 6} ${x + 6} ${y}`, dark, 2.6)
  const [ex, ey] = eyeAt(g, s)
  const r = [6.4, 8.2, 10.4, 15.5, 2.8, 13.8][s < 0 ? g.sizeL : g.sizeR]
  const c = EYES[s < 0 ? g.eyeL : g.eyeR]
  const [u, v] = [x + ex, y + ey]
  const rim = Math.min(1.3, r * 0.3)
  return oval(u, v, r * 0.92 + rim, r + rim, '#1a1420') + oval(u, v, r * 0.92, r, c) + oval(u, v, r * (r < 4 ? 0.38 : 0.55), r * (r < 4 ? 0.7 : 0.86), '#15101a') + oval(u - r * 0.24, v - r * 0.36, r * 0.26, r * 0.26, '#fff') + (r > 4 ? oval(u + r * 0.22, v + r * 0.36, r * 0.11, r * 0.11, '#fff', 'opacity=".78"') : '')
}
function mark(g) {
  const c = g.tone === 'l' ? '#fff2e0' : '#33242c'
  const x = 84.5
  if (g.mark === 1) return path(`M${x} 70Q${x + 8} 66 ${x + 17} 74Q${x + 8} 77 ${x} 73Q${x - 8} 77 ${x - 17} 74Q${x - 8} 66 ${x} 70`, c)
  if (g.mark === 2) return line(`M${x - 18} 40.5L${x - 8} 44M${x + 8} 44L${x + 18} 40.5`, c, 4.6)
  if (g.mark === 3) return oval(x + 14, 72, 2.6, 2.6, c)
  if (g.mark === 4) return path(`M${x} 46C${x - 11} 38 ${x - 4} 33 ${x} 37C${x + 4} 33 ${x + 11} 38 ${x} 46`, '#e8466a')
  if (g.mark === 5) return oval(x - 13.3, 58, 13.6, 14, c)
  if (g.mark === 6) return oval(x - 20, 68, 6.4, 4, '#ff6a7a', 'opacity=".6"') + oval(x + 20, 68, 6.4, 4, '#ff6a7a', 'opacity=".6"')
  return ''
}
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export function base64(text) {
  let out = ''
  for (let i = 0; i < text.length; i += 3) {
    const n = (text.charCodeAt(i) << 16) | ((text.charCodeAt(i + 1) || 0) << 8) | (text.charCodeAt(i + 2) || 0)
    out += ABC[n >> 18] + ABC[(n >> 12) & 63] + (i + 1 < text.length ? ABC[(n >> 6) & 63] : '=') + (i + 2 < text.length ? ABC[n & 63] : '=')
  }
  return out
}
// 十六進位顏色混一混，跟 tools/brush.py 的 mix 一樣
export const mix = (a, b, t) => `#${[1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16); return Math.round(p + (parseInt(b.slice(i, i + 2), 16) - p) * t).toString(16).padStart(2, '0') }).join('')}`
const edge = (i, far = 0) => paint(dye[far], [1, 5, 8].includes(i) ? mix(FUR[i][0], '#ffffff', 0.3) : i === 4 ? '#a8987f' : FUR[i][1], /[ab]/.test(dye[far]) ? FURRY[i] : undefined) // 深色的貓用亮的邊線
// 前腳：肩膀寬、腳踝細、腳掌圓。近的那隻上端慢慢融進胸口，沒有圓頭。遠的那隻只從身體下緣露出來，肩膀旁邊才不會凸一塊
// 腳掌：四根腳趾各自鼓起來，趾縫下寬上尖
const PAW = 'M-5.8 21C-8.8 22.8-10.4 26-10.2 29.6C-10 33.4-8 36-5 35.4C-3.8 37.2-0.2 37.5 1 35.7C2.4 37.5 6 37.2 7 35.2C10.4 35.8 13.4 33.4 13.3 29.4C13.2 25 9.8 22 6 21'
const FORE = `M-9.8-6C-10.6 5-6.4 13-5.8 21.6${PAW.slice(PAW.indexOf('C'))}C6 13 9.4 5 9.2-6`
const TOES = 'M-5.2 35.4Q-5.9 32.4-4.6 30.2Q-4.9 32.6-4.5 35.4ZM.7 35.7Q.3 32.4 1.3 29.8Q1.3 32.6 1.4 35.7ZM6.7 35.3Q7 32.4 6.3 30Q7.6 32.4 7.4 35.2Z'
const KNUCKLES = 'M-8.6 29.6Q-7.6 27.6-5.6 28.2M-3 28.6Q-1.4 26.8 .4 28M2.8 28Q4.6 26.8 6 28.4M8 28.4Q10 27.6 11.2 29.6'
// 腳掌的細節：上亮下暗、趾縫、趾背的月牙亮邊。沒有 id 就不畫明暗（遠的那隻大半被擋住）
function detail(shape, creases, tops, base, dark, id) {
  const pale = base === '#fffaf2'
  const stop = (at, c, o) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${o}"/>`
  return `${id ? `<linearGradient id="${id}" x2="0" y2="1">${stop(0, '#fff', 0)}${stop(0.24, '#fff', 0.2)}${stop(0.45, '#fff', 0)}${stop(0.55, dark, 0)}${stop(1, dark, pale ? 0.3 : 0.5)}</linearGradient>${path(shape, `url(#${id})`)}` : ''}${path(creases, mix(base, dark, pale ? 0.55 : 0.8))}${pale ? '' : line(tops, '#fff', 1.1, 'opacity=".3"')}`
}
function paw(x, g, sock, far) {
  const [fur, dark] = limbOf(g.limb)
  const c = far ? mix(fur, dark, 0.5) : mix(fur, '#ffffff', 0.07)
  const white = sockOf(g.limb)
  const wool = far ? mix(white, dark, 0.3) : white
  const e = edge(g.limb, 2)
  const toes = detail(PAW, TOES, KNUCKLES, sock ? wool : c, sock && g.limb === 4 ? onLimb(4, '#1e1a24') : [1, 5, 8].includes(g.limb) && !sock ? mix(dark, '#000000', 0.2) : dark, far ? '' : 'n')
  if (far) return `<g transform="translate(${x} 98)">${path('M-15 0Q-5 10 -5.8 21.6L6 21.6Q1 6 -3 0Z', c, `stroke="${e}" stroke-width="2.4"`)}${path(PAW, sock ? wool : c)}${toes}${line(PAW, e, 2.2)}</g>`
  const fade = (id, color, y0, y1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}"/></linearGradient>`
  const hem = [0, 24, 15, 5][sock]
  const cuff = `M-14 ${hem}l3.6 -2.6l3.4 2.8l3.6 -3l3.4 3l3.6 -3l3.4 2.8l7 -2.4V40H-14Z`
  return `<g transform="translate(${x} 101)">${fade('u', c, -6, 9)}${fade('v', e, 1, 13)}<clipPath id="w"><path d="${FORE}Z"/></clipPath>${path(`${FORE}Z`, 'url(#u)')}<g clip-path="url(#w)">${sock ? path(cuff, wool) : ''}${path('M-12 4Q-3.4 12 -3.6 22Q-6.6 27 -5 37H-14Z', dark, 'opacity=".13"')}${path('M-14 33.6Q2 37 16 32.6V40H-14Z', dark, 'opacity=".2"')}</g>${toes}${line(FORE, 'url(#v)', 2.2)}</g>`
}
// 鼻子：上寬下收的圓角鼻頭、亮點（不要鼻孔），下面一條人中接嘴巴，跟手錶一樣
const SNOUT = 'M79.9 65.3C79.9 63.4 82 63 85 63C88 63 90.1 63.4 90.1 65.3C90.1 67.4 87.5 69 86.1 70.3Q85 71.2 83.9 70.3C82.5 69 79.9 67.4 79.9 65.3Z'
function snout(g) {
  const c = NOSES[g.nose]
  const deep = mix(c, '#2a1018', 0.55)
  const lip = 'M85 70.6V72.6M85 72.6Q82.2 76.8 77.4 74M85 72.6Q87.8 76.8 92.6 74' // 深色的貓用淺色細線才看得到
  return `${g.tone === 'l' && ![2, 4, 7].includes(g.pat) ? line(lip, '#e8dcd4', 1.5, 'opacity=".8"') : line(lip, '#4a343c', 1.8)}${path(SNOUT, c, `stroke="${deep}" stroke-width=".9"`)}${g.nose === 5 ? path('M85 63C88 63 90.1 63.4 90.1 65.3C90.1 67.4 87.5 69 86.1 70.3Q85.6 70.7 85 70.7Z', '#2a2028') : ''}${oval(83, 64.6, 1.7, 0.75, '#fff', 'opacity=".6"')}`
}
// 近的後腿。花紋先畫在身體上，大腿只加深淺，所以花紋會連過去
function hind(g, sock) {
  const [fur, dark] = furOf(g.fur)
  const [limb, deep] = limbOf(g.limb)
  const e = edge(g.fur)
  const light = [1, 5, 8].includes(g.fur)
  const bars = g.pat === 1 ? path(THIGH, fur) + line('M42 103C47 107 48.6 112 47.6 118M52 96C58 101.5 60 107 59 114M63 98C68 103 69.4 108 68 113.6', deco(INK[g.ink]), 4, 'opacity=".8"') : ''
  const thigh = `<linearGradient id="t" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${light ? 0.09 : 0.2}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".45"/></linearGradient><g clip-path="url(#b)">${bars ? `<clipPath id="q"><path d="${THIGH}"/></clipPath><g clip-path="url(#q)">${bars}</g>` : ''}${path(THIGH, 'url(#t)')}</g>${line(KNEE, e, 1.9)}`
  if (g.noLeg === 4) return `${thigh}${path('M51 127.6Q51.4 136.4 61 136.4Q70.6 136.4 71.6 125.6Q62 131 51 127.6Z', limb)}${line('M50.6 128.4Q51.4 136.4 61 136.4Q70.6 136.4 71.8 124.6', edge(g.limb, 2), 2.4)}` // 膝蓋下面收圓的一小截
  const wool = sock ? sockOf(g.limb) : ''
  const hem = [0, 62, 54, 38][sock]
  const under = edge(g.limb, 2)
  const base = mix(limb, '#ffffff', 0.07)
  const shade = sock && g.limb === 4 ? onLimb(4, '#1e1a24') : [1, 5, 8].includes(g.limb) && !wool ? mix(deep, '#000000', 0.2) : deep
  const tip = wool || base // 腳趾那一段的顏色
  return `${thigh}${path(HOCK, base)}${wool ? `<clipPath id="f"><path d="${HOCK}Z"/></clipPath><g clip-path="url(#f)">${path(`M${hem} 119l2 3.6l-2.6 3l3 3.4l-3 3.4l2 7H90V119Z`, wool)}</g>` : ''}${detail(HOCK, HOCK_TOES, HOCK_TOPS, tip, shade, 'o')}${line('M47 129.4Q46 132.4 48.4 134.4', shade, 0.9, 'opacity=".3"')}${line(`${HOCK}Z`, under, 2.2)}`
}
// 剛出生：閉著眼睛、荷葉邊帽、奶嘴，耳朵從帽子的開口鑽出來。帽子和奶嘴用手錶那邊畫好的圖
const wear = (k) => { const [x, y, w, h, png] = CUB[k]; return `<image x="${81 + x}" y="${57 + y}" width="${w}" height="${h}" href="data:image/png;base64,${png}"/>` }
const newborn = (g) => {
  const [fur, dark] = limbOf(g.limb)
  const deep = [1, 5, 8].includes(g.limb)
  const one = (x, y, a, bit) => ((g.noEar || 0) & bit ? '' : `<g transform="translate(${81 + x} ${57 + y}) rotate(${a})">${path('M-8.4 4C-8.6-5-3.6-13.6 0-13.6C3.6-13.6 8.6-5 8.4 4Z', fur, `stroke="${edge(g.limb, 2)}" stroke-width="1.7"`)}${path('M-5.2 3.6C-5.3-2-2.2-7.3 0-7.3C2.2-7.3 5.3-2 5.2 3.6Z', onLimb(g.limb, deep ? '#9a6c80' : '#ffa2ac'))}${line('M-2 4L-1.4-2M1.2 4.4L1-3M3.4 3.6L2.6-1', mix(fur, '#ffffff', 0.75), 1.1)}${line('M-9.4 3Q0 7 9.4 3', '#d0a8a0', 4.2, 'stroke-dasharray="0 3.3"')}${line('M-9.4 3Q0 7 9.4 3', '#fffaf4', 2.9, 'stroke-dasharray="0 3.3"')}</g>`)
  return wear('pac') + wear('hat') + one(-19.5, -26.5, -27, 1) + one(22.5, -25.5, 29, 2)
}
// ───────── 會動的貓 ───────── 圖自己會動（SVG 動畫），不用程式。看不懂動畫的手機就是一張坐好的圖
const LOOP = 'dur="7s" repeatCount="indefinite"'
const turnBy = (kind, values, times, more = '') => `<animateTransform attributeName="transform" type="${kind}" values="${values}" keyTimes="${times}" ${LOOP} calcMode="spline" keySplines="${times.split(';').slice(1).map(() => '.4 0 .6 1').join(';')}" ${more}/>`
// 舉手、左右揮四下、放下，再休息一下
const UP = [0, 0.05, 0.11, 0.17, 0.23, 0.29, 0.35, 0.41, 0.47, 0.53, 1].join(';')
const swap = (a, b) => `<animate attributeName="opacity" values="${a};${b};${b}" keyTimes="0;.53;1" ${LOOP} calcMode="discrete"/>`
// 肉球：四顆小的在腳趾尖，大的靠手腕。深色的貓用暗一點的粉紅，跟手錶一樣
const beans = (i) => {
  const [pink, rose] = [1, 5, 8].includes(i) ? ['#8a5a68', '#5e3a46'] : ['#ff9aa6', '#e0707e']
  return path('M-3.6 28.2C-4.2 25 -1 22.6 1.4 22.6C4 22.6 7.2 25 6.6 28.2C6 30.4 3.6 29.2 1.5 29.4C-.6 29.2 -3 30.4 -3.6 28.2Z', pink, `stroke="${rose}" stroke-width=".7"`) + [[-7.2, 30.4], [-2, 32.9], [4, 32.9], [9.8, 30.2]].map(([x, y]) => oval(x, y, 1.9, 2.3, pink, `stroke="${rose}" stroke-width=".6"`)).join('')
}
const LONG = `M0-25C-7-24-10.4-16-9.8-6${FORE.slice(FORE.indexOf('C'))}C9.4-16 7-24 0-25`
const SHOULDER = [86, 95] // 肩膀在身體裡面，頭的正下方。舉起來要繞著肩膀轉，不是繞著手肘
function waving(g, stage) {
  const other = g.noLeg !== 1 // 舉外面那隻，近的這隻還是踩在地上。少了外面那隻才舉近的
  const x = other ? 90 : 84
  const arm = paw(x, g, other ? g.s0 : g.s1).replace(/id="(\w)"/g, 'id="$12"').replace(/url\(#(\w)\)/g, 'url(#$12)').replace(/y1="-6" x2="0" y2="9"|y1="1" x2="0" y2="13"/g, 'y1="-40" x2="0" y2="-36"').split(FORE).join(LONG) // 舉起來的時候上臂不能淡掉，還要伸進身體裡面，肩膀才不會斷掉
  const [hi, lo] = stage < 2 ? [-108, -88] : [-124, -100] // 小貓頭大，手要張開一點才不會被臉蓋住
  const go = `${SHOULDER[0] - x} ${SHOULDER[1] - 87}`
  return `<g opacity="0">${swap(1, 0)}<g>${turnBy('translate', ['0 0', ...Array(8).fill(go), '0 0', '0 0'].join(';'), UP)}<g>${turnBy('rotate', [0, hi, lo, hi, lo, hi, lo, hi, (hi + lo) / 2, 0, 0].map((a) => `${a} ${x} 87`).join(';'), UP)}${arm}<g transform="translate(${x} 101)" opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.05;.47;.53;1" ${LOOP}/>${beans(g.limb)}</g></g></g></g>`
}
// stage 0～5，小的時候整隻畫小一點、頭大一點。live：尾巴會搖、會眨眼、會揮手
function figure(genes, stage, live = false) {
  const g = look(genes)
  dye = [BASE[g.dye || 0], DECO[g.dye || 0], (g.pat === 5 ? DECO : BASE)[g.dye || 0]]
  const [fur, dark] = furOf(g.fur)
  const limb = limbOf(g.limb)
  const wag = live ? '<animateTransform attributeName="transform" type="rotate" values="6;-9;6" keyTimes="0;.5;1" dur="2.4s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"/>' : ''
  const tail = `<g transform="translate(44 126) rotate(-14)"><g>${wag}${line(TAILS[g.tail], limb[1], g.tail === 2 ? 19 : 11.6)}${line(TAILS[g.tail], limb[0], g.tail === 2 ? 17 : 10)}</g></g>`
  const hi = live && stage > 0
  const rest = (on, art) => (hi && on ? `<g>${swap(0, 1)}${art}</g>` : art) // 舉起來的時候，放在地上的那隻先收起來
  const body = `${g.noLeg === 1 ? '' : rest(true, paw(92, g, g.s0, true))}${tail}<clipPath id="b"><path d="${BODY}"/></clipPath>${path(BODY, fur, `stroke="${edge(g.fur)}" stroke-width="2.4"`)}<g clip-path="url(#b)">${bodyMarks(g)}</g>${g.noLeg === 2 ? `<linearGradient id="u" x2="0" y2="1"><stop offset=".3" stop-color="${limb[0]}" stop-opacity="0"/><stop offset=".8" stop-color="${limb[0]}"/></linearGradient>` + path('M76.6 96C76 104 77 113 84 113.4C91 113 92.4 104 91.6 96Z', 'url(#u)') + line('M76.4 99C76.4 107 78 113 84 113.4C90.4 113 92 107 91.8 99', edge(g.limb, 2), 2.2) : rest(g.noLeg === 1, paw(84, g, g.s1))}${hind(g, g.s3)}`
  const [x, y, rx, ry] = HEAD
  const face = `${stage ? ear(g, -1) + ear(g, 1) : ''}<clipPath id="h"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>${path(`M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}`, 'none', `stroke="${edge(g.fur)}" stroke-width="2.6"`)}${oval(x, y, rx, ry, fur)}<g clip-path="url(#h)">${headMarks(g)}${mark(g)}</g>${hi ? `<g transform="translate(0 58)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .08;1 1;1 1;1 .08;1 1;1 1" keyTimes="0;.44;.46;.48;.86;.88;.9;1" ${LOOP}/><g transform="translate(0 -58)">${eye(g, -1)}${eye(g, 1)}</g></g></g>` : eye(g, -1, !stage) + eye(g, 1, !stage)}${snout(g)}${line([-1, 1].map((s) => [-3, 3].map((d) => `M${85 + s * 16} ${67 + d * 0.5}L${85 + s * 32} ${67 + d * 1.5}`).join('')).join(''), '#fff', 1.1, 'opacity=".9"')}${stage === 5 ? line('M68 44Q74 38 80 44M90 44Q96 38 102 44', '#ffffff', 4) + [-1, 1].map((s) => `<circle cx="${84.5 + s * 13.4}" cy="58.4" r="11.4" fill="none" stroke="#7a4a9a" stroke-width="2.4"/>`).join('') : ''}${stage ? '' : newborn(g)}`
  const k = [0.62, 0.72, 0.88, 1, 1, 1][stage]
  return `<g stroke-linecap="round" stroke-linejoin="round" transform="translate(${75 - 72 * k} ${137 - 137 * k}) scale(${k})">${hi ? waving(g, stage) : ''}${body}<g transform="translate(81 80) scale(${stage < 2 ? 1.2 : 1}) translate(-81 -80)">${face}</g></g>` // 揮的手看得到肉球，所以放最下面，被身體和頭蓋住
}
// 成貓身上的一點，在小貓身上是哪裡、要放大幾倍才一樣大。head：在頭上（小貓的頭比較大）
export function spot(stage, x, y, head) {
  const k = [0.62, 0.72, 0.88, 1, 1, 1][stage]
  const s = head && stage < 2 ? 1.2 : 1
  return [75 - 72 * k + k * (81 + (x - 81) * s), 137 - 137 * k + k * (80 + (y - 80) * s), k * s]
}
export const svg = (w, h, zoom, inside) => `data:image/svg+xml;base64,${base64(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * zoom}" height="${h * zoom}">${inside}</svg>`)}`
// 黃金和星空的貓：毛有漸層，身上會一閃一閃（圖自己會動，不用程式）
const SHINY = { 10: ['#fff0a0', '#ffcf2e', '#f2b41c', '#b8760c'], 11: ['#8a5fd0', '#4a3fae', '#2f3490', '#151a50'] }
export function shiny(genes, stage, live) {
  const g = look(genes)
  const inside = figure(genes, stage, live)
  if (!SHINY[g.dye]) return inside
  const plain = furOf(g.fur)[0]
  const stops = SHINY[g.dye].map((c, i) => `<stop offset="${[0, 0.3, 0.62, 1][i]}" stop-color="${c}"/>`).join('')
  const k = [0.62, 0.72, 0.88, 1, 1, 1][stage]
  const spots = [[53, 92, 9], [100, 37, 10], [76, 120, 8], [61, 39, 8], [48, 116, 7], [83, 33, 6], [82, 100, 7]]
  const gold = g.dye === 10
  const stars = spots.map(([x, y, r], i) => `<g transform="translate(${x} ${y})" opacity="0"><path d="M0 ${-r}L${r * 0.16} ${-r * 0.16}L${r} 0L${r * 0.16} ${r * 0.16}L0 ${r}L${-r * 0.16} ${r * 0.16}L${-r} 0L${-r * 0.16} ${-r * 0.16}Z" fill="#fff"/><circle r="${r * 0.42}" fill="${gold ? '#fff6c0' : '#cfe0ff'}" opacity=".45"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.2;.45;1" dur="${gold ? 1.8 : 2.6}s" begin="-${(i * 0.67).toFixed(2)}s" repeatCount="indefinite"/></g>`).join('')
  const dots = gold ? '' : [[44, 104], [60, 84], [88, 112], [70, 106], [58, 50], [104, 48], [92, 31], [66, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#e8f0ff"/>`).join('')
  return `<linearGradient id="au" x1=".2" x2=".5" y2="1">${stops}</linearGradient>${inside.split(`fill="${plain}"`).join('fill="url(#au)"')}${stage ? `<g transform="translate(${75 - 72 * k} ${137 - 137 * k}) scale(${k})">${dots}${stars}</g>` : ''}`
}
export const cat = (genes, stage = 3, bg = '#b9d3cb', live = false) => svg(150, 150, 3, `${bg ? `<rect width="150" height="150" fill="${bg}"/>` : ''}${shiny(genes, stage, live)}`)

// 身高圖（手機）：小房間的牆、窗戶、木頭身高尺、椅子。1 公分 1.9 點，地板在 y=222。椅面 45 公分，椅背 85 公分
const FOOT = 222
const up = (v) => r2(FOOT - v * 1.9)
export const rect = (x, y, w, h, r, f, more = '') => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r}" fill="${f}" ${more}/>`
export const ramp = (id, a, b, flat) => `<linearGradient id="${id}" ${flat ? '' : 'x2="0" y2="1"'}><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
export const print = (x, y, s, f, more = '') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}" ${more}><ellipse cy="3" rx="4.6" ry="3.8"/><ellipse cx="-5" cy="-2" rx="1.7" ry="2.2"/><ellipse cx="-1.9" cy="-4.4" rx="1.7" ry="2.2"/><ellipse cx="1.9" cy="-4.4" rx="1.7" ry="2.2"/><ellipse cx="5" cy="-2" rx="1.7" ry="2.2"/></g>`
const DARK = '#9a6a3c'
const room = () => {
  const stripes = Array.from({ length: 7 }, (_, i) => rect(20 + i * 42, 0, 21, FOOT, 0, '#fff', 'opacity=".34"') + Array.from({ length: 5 }, (_, k) => print(51 + i * 42, 30 + k * 44 + (i % 2) * 22, 0.7, '#f3c9b0', 'opacity=".75"')).join('')).join('')
  // 窗戶：天空、雲、小山，兩邊窗簾
  const win = `${rect(103, 25, 84, 66, 5, '#fffaf0', `stroke="${DARK}" stroke-width="1.6"`)}<clipPath id="win"><rect x="109" y="31" width="72" height="54" rx="2"/></clipPath><g clip-path="url(#win)">${rect(109, 31, 72, 54, 0, 'url(#sky)')}<circle cx="166" cy="43" r="6.4" fill="#ffdf7a"/><circle cx="166" cy="43" r="10" fill="#ffdf7a" opacity=".3"/><g fill="#fff"><ellipse cx="130" cy="47" rx="10" ry="4"/><ellipse cx="127" cy="44" rx="5" ry="4"/><ellipse cx="134" cy="43.4" rx="6" ry="4.6"/></g><path d="M109 76Q124 60 142 73Q158 59 181 74V85H109Z" fill="#a9d69a"/><path d="M109 82Q132 70 154 79Q168 74 181 80V85H109Z" fill="#86c07c"/></g>${line('M145 31V85M109 58H181', '#fffaf0', 3)}${line('M145 31V85M109 58H181', DARK, 0.5, 'opacity=".5"')}${rect(99, 90, 92, 5, 2, 'url(#wood)', `stroke="${DARK}" stroke-width="1.2"`)}`
  const drape = (s) => `<g transform="translate(145 0) scale(${s} 1)"><path d="M46 24H22C24 44 32 58 43 66L46 92H53L52 24Z" fill="url(#silk)" stroke="#c4708a" stroke-width="1.2"/>${line('M43 26C41 44 42 56 45.6 66M34 26C35 42 39 54 44 65', '#d98aa0', 1)}${line('M41.4 66.6H50.6', '#f6d06a', 3)}</g>`
  const rod = `${line('M90 22.6H200', '#8a5a30', 3.4)}${line('M90 21.8H200', '#d8a868', 1.2)}<circle cx="89" cy="22.6" r="3.6" fill="#d8a868" stroke="#8a5a30"/><circle cx="201" cy="22.6" r="3.6" fill="#d8a868" stroke="#8a5a30"/>`
  const floor = `${rect(0, FOOT, 300, 28, 0, 'url(#deck)')}${line('M0 231.4H300M0 240.6H300', '#a86c3a', 0.8, 'opacity=".7"')}${line(Array.from({ length: 6 }, (_, i) => `M${22 + i * 54} 222L${18 + i * 54} 231.4M${50 + i * 54} 231.4L${45 + i * 54} 240.6M${16 + i * 54} 240.6L${10 + i * 54} 250`).join(''), '#a86c3a', 0.8, 'opacity=".7"')}`
  return `${rect(0, 0, 300, FOOT, 0, 'url(#wall)')}${stripes}${line(Array.from({ length: 11 }, (_, i) => `M46 ${up(i * 10)}H300`).join(''), '#d8ae88', 0.7, 'opacity=".5"')}${rect(0, 0, 300, 9, 0, '#fffaf0')}${line('M0 9H300', '#e0c4a0', 1.2)}${line('M0 5.4H300', '#efdcc2', 0.9)}${win}${drape(1)}${drape(-1)}${rod}<path d="M109 95L62 222H150L181 95Z" fill="#fff6c8" opacity=".24"/>${rect(0, 210, 300, 12, 0, '#fffaf0')}${line('M0 210H300', '#e0c4a0', 1.2)}${line('M0 213.6H300', '#efdcc2', 0.9)}${floor}`
}
const chair = () => {
  const leg = (x, top) => rect(x, up(top), 7, FOOT - up(top), 2.4, 'url(#log)', `stroke="${DARK}" stroke-width="1.2"`)
  return `<ellipse cx="256" cy="223" rx="38" ry="4" fill="#6a3c18" opacity=".28"/>${leg(224, 45)}${leg(280, 86)}${rect(230, up(20), 51, 5, 2, 'url(#wood)', `stroke="${DARK}" stroke-width="1"`)}<circle cx="283.5" cy="${up(87)}" r="4.4" fill="#ecc890" stroke="${DARK}" stroke-width="1.2"/>${rect(219, up(42), 70, 5, 2.4, 'url(#wood)', `stroke="${DARK}" stroke-width="1.2"`)}<path d="M221 ${up(42)}C218 ${up(47)} 223 ${up(47.6)} 254 ${up(47.6)}S290 ${up(47)} 287 ${up(42)}Z" fill="url(#silk)" stroke="#b85070" stroke-width="1.2"/>${line(`M228 ${up(46)}Q254 ${up(46.9)} 274 ${up(46)}`, '#fff', 1.2, 'opacity=".6"')}`
}
const stick = () => { // 木頭身高尺：每 1 公分一格
  const tick = (list, x, w, c) => line(list.map((i) => `M${x} ${up(i)}H44`).join(''), c, w, 'stroke-linecap="butt"')
  const all = Array.from({ length: 100 }, (_, i) => i + 1)
  return `<ellipse cx="29" cy="223" rx="24" ry="3.4" fill="#6a3c18" opacity=".3"/>${rect(12, 20, 36, 203, 5, '#7a4e28', 'opacity=".22"')}${rect(9, 18, 36, 204, 5, 'url(#ruler)', `stroke="${DARK}" stroke-width="1.5"`)}${line('M15 40C17 80 13 120 16 160S14 200 15 214M24 26C22 70 26 110 23 150S26 190 24 206M33 40C35 90 31 140 34 200', '#c98f50', 0.7, 'opacity=".55"')}${line('M11.4 24V216', '#fff', 1.1, 'opacity=".5"')}${tick(all.filter((i) => i % 5), 40, 0.45, '#7a4e28')}${tick(all.filter((i) => i % 10 === 5), 37, 0.9, '#7a4e28')}${tick(all.filter((i) => i % 10 === 0), 33, 1.4, '#5e3818')}<g font-family="'Arial Rounded MT Bold',sans-serif" font-weight="bold" font-size="9.4" fill="#5e3818" text-anchor="end">${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((i) => `<text x="31" y="${up(i) + 3.4}">${i}</text>`).join('')}</g>${print(26, 214, 0.75, '#a87848')}`
}
const tag = (x, y, w, color, text) => `${rect(x, y - 8, w, 16, 8, color, 'stroke="#fff" stroke-width="1.4"')}<text x="${x + w / 2}" y="${r2(y + 3.6)}" text-anchor="middle" font-family="'PingFang TC',sans-serif" font-weight="bold" font-size="10" fill="#fff">${text.replace(/[^ -~]/g, (c) => `&#${c.charCodeAt(0)};`)}</text>`
export const ruler = (...a) => svg(300, 250, 3, rulerArt(...a))
export function rulerArt(genes, stage, v, same) {
  const size = [80, 92, 111, 122, 121, 122][stage] // 耳朵尖端到腳底，剛出生的連帽子一起算
  const big = (v * 1.9) / size
  const stand = (x, high, inside) => { const k = (high * 1.9) / size; return `<g transform="translate(${(x - 75 * k).toFixed(1)} ${(FOOT + 3 - 137 * k).toFixed(1)}) scale(${k.toFixed(3)})">${inside}</g>` }
  const x = 160
  const y = up(v) + 3
  const end = x + (genes.ear === 3 ? 42 : 30) * big + 8
  const gray = '<filter id="k"><feColorMatrix values="0 0 0 0 .62 0 0 0 0 .5 0 0 0 0 .42 0 0 0 .34 0"/></filter>'
  const far = Math.abs(same - v) * 1.9 > 17 ? up(same) + 3 : y - 17 // 兩個牌子不要疊在一起
  return `<defs>${ramp('wall', '#fdf1d8', '#fbdfc6')}${ramp('sky', '#a8dcf4', '#e2f4fb')}${ramp('wood', '#ecc890', '#d09c5c')}${ramp('log', '#ecc890', '#c89050', true)}${ramp('silk', '#f8b4c4', '#ec8ca4')}${ramp('deck', '#d8a066', '#c08048')}${ramp('ruler', '#f2cc92', '#dfa868', true)}${ramp('board', '#fff', '#e8d8c0')}<clipPath id="room"><rect width="300" height="250" rx="14"/></clipPath></defs>${gray}<g clip-path="url(#room)">${room()}${chair()}${stick()}<ellipse cx="78" cy="225" rx="${r2(38 * (same / v) * big)}" ry="4" fill="#6a3c18" opacity=".16"/><g filter="url(#k)">${stand(84, same, figure(genes, stage))}</g><ellipse cx="${x}" cy="226" rx="${r2(50 * big)}" ry="${r2(3 + 2 * big)}" fill="#6a3c18" opacity=".3"/>${stand(x, v, figure(genes, stage, true))}${rect(44, y - 5, end - 44, 5, 2, 'url(#wood)', `stroke="${DARK}" stroke-width="1.2"`)}${line(`M48 ${r2(y - 3.8)}H${r2(end - 4)}`, '#fff', 0.9, 'opacity=".6"')}${tag(7, y - 2, 44, '#e05a78', `${Math.round(v)} 公分`)}${line(`M46 ${r2(up(same) + 3)}H112`, '#5a9ad0', 1.4, 'stroke-dasharray="4 3"')}${tag(far === y - 17 ? 67 : 94, far, 34, '#5a9ad0', '一般')}</g><rect x="1" y="1" width="298" height="248" rx="13" fill="none" stroke="#d8a028" stroke-width="2"/>`
}

// 性別符號：公的藍色箭頭，母的粉紅十字。自己畫的，不用字型裡的符號
export const gender = (sex) => svg(40, 40, 2, sex ? `<g fill="none" stroke="#5a9ad0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="24" r="10"/><path d="M23.6 16.4L34 6M25 5.6H34.4V15"/></g>` : `<g fill="none" stroke="#e05a78" stroke-width="5" stroke-linecap="round"><circle cx="20" cy="14" r="10"/><path d="M20 24V37M13 31H27"/></g>`)
// 一排星星：n 顆亮的，共 all 顆
export const stars = (n, all = 3) => svg(all * 34, 34, 2, Array.from({ length: all }, (_, i) => `<path transform="translate(${17 + i * 34} 18)" d="M0-13.5L4-5.2L13-4.2L6.4 2L8.2 11L0 6.4L-8.2 11L-6.4 2L-13-4.2L-4-5.2Z" fill="${i < n ? '#ffc83c' : '#efe4d4'}" stroke="${i < n ? '#c8861a' : '#d8c8b0'}" stroke-width="2.4" stroke-linejoin="round"/>`).join(''))

// ───────── 明信片 ───────── 風景和小道具跟手錶用同一份資料
function shapes(list) {
  return list.map(([kind, p, fill, edge, w, a]) => {
    const look = `fill="${fill || 'none'}"${edge ? ` stroke="${edge}" stroke-width="${w}"` : ''}${a < 1 ? ` opacity="${a}"` : ''}`
    if (kind === 'o') return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[3]}" ${look}/>`
    if (kind === 'r') return `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" rx="${p[4]}" ${look}/>`
    return `<${kind === 'p' ? 'polygon' : 'polyline'} points="${p.join(' ')}" ${look}/>`
  }).join('')
}
export function cardArt(genes, stage, where, i) {
  const high = where === 'park' && i === 4 ? 38 : 94 // 風箏在天上
  return `<clipPath id="c"><rect width="328" height="212" rx="10"/></clipPath><g clip-path="url(#c)">${shapes(SCENES[where])}<g transform="translate(25 57)">${figure(genes, stage)}</g><g transform="translate(186 ${high})">${shapes(PROPS[`${where}${i}`])}</g></g>`
}

// ───────── 狀態曲線 ───────── 一項一張小圖。list 是 [日期, 0～100]，舊的在前面
