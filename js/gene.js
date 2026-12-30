// 一隻貓的長相全部存在一個整數裡，寫成 11 個字的基因碼。同一組碼永遠是同一隻貓。
export const FUR = ['橘', '黑', '灰藍', '奶茶', '白', '巧克力', '銀', '杏桃']
export const PATTERN = ['素色', '虎斑', '賓士', '乳牛', '三花', '重點色', '豹紋', '白肚']
export const EYE = ['綠', '金', '藍', '銅', '青', '紫', '粉', '灰']
export const SIZE = ['小', '中', '大']
export const EAR = ['尖耳', '圓耳', '摺耳', '捲耳', '缺角']
export const NOSE = ['粉', '橘', '棕', '黑', '灰', '半粉半黑']
export const TAIL = ['長', '短', '蓬', '麒麟', '捲']
export const MARK = ['沒有', '鬍子', '眉毛', '痣', '愛心', '眼圈', '腮紅']
export const SOCK = ['沒有', '短', '中', '長']
// 特別的毛色，用換色盤做的（lib/dye.js）。第 9 種只換花紋
export const DYE = ['原色', '淡色', '深色', '紅褐', '霧灰', '櫻花粉', '薄荷', '天空藍', '薰衣草', '花紋換色', '黃金', '星空']
export const FEET = ['左前', '右前', '左後', '右後']

// 花紋的顏色。每種花紋能用幾種：素色 1、虎斑 6、賓士 1、乳牛 6、三花 3、重點色 4、豹紋 6、白肚 1，共 28
export const INK = ['深棕', '黑', '橘', '灰藍', '奶油', '白']
export const CALICO = ['橘黑白', '淡三花', '巧克力三花']
export const POINT = ['深棕', '灰藍', '巧克力', '橘']
export const INKS = [1, 6, 1, 6, 3, 4, 6, 1]
const START = INKS.map((_, i) => INKS.slice(0, i).reduce((x, y) => x + y, 0))
export const COATS = INKS.reduce((x, y) => x + y, 0)
// 跟毛色太像、看不清楚的顏色，自動換下一個
const CLASH = [[2], [0, 1], [3], [4], [4, 5], [0, 1], [5], [4]]
const POINT_LIMB = [8, 2, 5, 0] // 重點色的耳朵、腳、尾巴借用哪個毛色的圖，8 是深棕

const WHITE = 4
const DARK = [1, 5] // 深色的毛，閉眼和記號要用淺色

// 欄位和各有幾種。先是長相，再來是個性、特別的貓、性別。hue 是毛色加花紋，最後一格留給聽不見的純白貓
const HUES = 8 * COATS
const FIELDS = [['hue', HUES + 1], ['eyeL', 8], ['sizeL', 3], ['eyeR', 8], ['sizeR', 3], ['ear', 5], ['earSize', 3], ['s0', 4], ['s1', 4], ['s2', 4], ['s3', 4], ['nose', 6], ['tail', 5], ['mark', 7], ['voice', 3], ['speed', 3], ['taste', 4], ['noLeg', 5], ['noEye', 4], ['noEar', 4], ['sex', 2], ['tall', 14]]
const LOOKS = 14
const LONG = 11 // 基因碼幾個字
const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
export const TOTAL = FIELDS.reduce((n, f) => n * f[1], 1)
// 真的看得出不同的長相有幾種，不算特別的貓
export function looks() {
  const seen = new Set()
  for (let fur = 0; fur < 8; fur++) for (let pat = 0; pat < 8; pat++) for (let ink = 0; ink < INKS[pat]; ink++) {
    const l = look({ fur, pat, ink })
    seen.add([fur, l.pat, l.ink].join())
  }
  return FIELDS.slice(1, LOOKS).reduce((n, f) => n * f[1], 1) * seen.size
}

export function encode(g) {
  let n = 0
  for (const [k, size] of FIELDS) n = n * size + (k !== 'hue' ? g[k] || 0 : g.deaf ? HUES : g.fur * COATS + START[g.pat] + g.ink)
  const d = []
  for (let i = 0; i < LONG; i++) {
    d.unshift(n % 32)
    n = Math.floor(n / 32)
  }
  // 每個字加上前面所有字，才不會每隻貓的最後一個字都一樣
  let sum = 0
  let s = ''
  d.forEach((v, i) => {
    s += LETTERS[(v + sum + i * 7) % 32]
    sum += v
  })
  if (g.dye) s += LETTERS[(g.dye + sum + LONG * 7) % 32] // 特別的毛色多一個字，原色的貓還是 11 個字
  return `${s.slice(0, 5)}-${s.slice(5)}`
}

export function decode(code) {
  const s = String(code).toUpperCase().replace(/[^0-9A-Z]/g, '')
  if (s.length !== LONG && s.length !== LONG + 1) return null
  let n = 0
  let sum = 0
  for (let k = 0; k < LONG; k++) {
    const i = LETTERS.indexOf(s[k])
    if (i < 0) return null
    const v = (((i - sum - k * 7) % 32) + 32) % 32
    sum += v
    n = n * 32 + v
  }
  if (n >= TOTAL) return null
  const g = { dye: 0 }
  if (s.length > LONG) {
    const i = LETTERS.indexOf(s[LONG])
    g.dye = i < 0 ? 0 : (((i - sum - LONG * 7) % 32) + 32) % 32
    if (!g.dye || g.dye >= DYE.length) return null
  }
  for (let i = FIELDS.length - 1; i >= 0; i--) {
    const [k, size] = FIELDS[i]
    const v = n % size
    if (k === 'hue') {
      const coat = v === HUES ? 0 : v % COATS
      g.fur = v === HUES ? WHITE : Math.floor(v / COATS)
      g.pat = START.filter((x) => x <= coat).length - 1
      g.ink = coat - START[g.pat]
      g.deaf = v === HUES ? 1 : 0
    } else g[k] = v
    n = Math.floor(n / size)
  }
  return g
}

const pick = (rand, weights) => {
  let t = rand() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < weights.length; i++) {
    t -= weights[i]
    if (t < 0) return i
  }
  return weights.length - 1
}
const any = (rand, n) => Math.min(n - 1, Math.floor(rand() * n))

// 品種貓：長得像真的品種，就叫那個名字。[名字, 多常見, 一定要的樣子]
const SOLID = 0
export const BREEDS = [
  ['美國短毛貓', 14, { fur: [6], pat: [1], ink: [1], ear: [0, 1], tail: [0] }],
  ['英國短毛貓', 12, { fur: [2], pat: [SOLID], ear: [1] }],
  ['蘇格蘭摺耳貓', 12, { fur: [2, 3, 4, 6], pat: [SOLID, 1], ear: [2], sizeL: [2], sizeR: [2] }],
  ['孟加拉豹貓', 10, { fur: [0, 3, 6, 7], pat: [6], ear: [0], eyeL: [0, 1], eyeR: [0, 1], tail: [0] }],
  ['日本短尾貓', 10, { fur: [4], pat: [4], ear: [0], eyeL: [0, 1], eyeR: [0, 1], tail: [1] }],
  ['暹羅貓', 9, { fur: [3, 4], pat: [5], ink: [0], ear: [0], eyeL: [2], eyeR: [2], tail: [0] }],
  ['美國捲耳貓', 8, { fur: [0, 3, 4, 5], pat: [SOLID, 1], ear: [3], tail: [2] }],
  ['布偶貓', 7, { fur: [4], pat: [5], ink: [0, 1, 2], eyeL: [2], eyeR: [2], tail: [2] }],
  ['孟買貓', 6, { fur: [1], pat: [SOLID], ear: [0, 1], eyeL: [1, 3], eyeR: [1, 3] }],
  ['俄羅斯藍貓', 5, { fur: [2], pat: [SOLID], ear: [0], eyeL: [0], eyeR: [0] }],
  ['哈瓦那棕貓', 4, { fur: [5], pat: [SOLID], ear: [0], eyeL: [0], eyeR: [0] }],
  ['土耳其安哥拉貓', 3, { fur: [4], pat: [SOLID], ear: [0], tail: [2] }]
]
// 是第幾個品種，不是就 -1。染過色的不算
export const kindOf = (g) => (g.dye ? -1 : BREEDS.findIndex((b) => Object.keys(b[2]).every((k) => b[2][k].includes(g[k]))))
// 稀有的東西機率低，才會稀奇
export const ODDS = {
  pat: [2.5, 28, 16, 16, 13, 3.5, 5, 16], // 純色、重點色、豹紋比較少
  dye: [72, 6.9, 6.2, 6.2, 6.2, 0.5, 0.5, 0.5, 0.5, 0.6, 0.02, 0.02],
  breed: 0.04
}
// 兩眼不是普通的一樣大：[累積機率, 左, 右]。超級大小眼 1.25%、一般大小眼 3%、兩眼超大和兩眼超小各 0.5%
const ODD = [[0.00625, 2, 0], [0.0125, 0, 2], [0.0275, 1, 2], [0.0425, 2, 1], [0.0475, 1, 0], [0.0525, 0, 1]]
export function random(rand = Math.random) {
  const eyeL = pick(rand, [24, 22, 16, 14, 10, 4, 3, 7])
  const sizeL = pick(rand, [22, 50, 28])
  const odd = rand()
  const eyes = ODD.find((o) => odd < o[0]) // 大部分兩眼一樣大
  const feet = pick(rand, [40, 25, 35]) // 都沒有、四隻一樣、各穿各的
  const same = 1 + any(rand, 3)
  const sock = () => (feet === 0 ? 0 : feet === 1 ? same : any(rand, 4))
  const pat = pick(rand, ODDS.pat)
  const g = {
    fur: any(rand, 8),
    pat,
    ink: pat === 4 ? pick(rand, [60, 32, 8]) : any(rand, INKS[pat]),
    eyeL,
    sizeL: eyes ? eyes[1] : sizeL,
    eyeR: rand() < 0.01 ? (eyeL + 1 + any(rand, 7)) % 8 : eyeL,
    sizeR: eyes ? eyes[2] : sizeL,
    ear: pick(rand, [48, 20, 14, 11, 7]),
    earSize: pick(rand, [22, 54, 24]),
    s0: sock(), s1: sock(), s2: sock(), s3: sock(),
    nose: pick(rand, [36, 16, 17, 15, 13, 3]),
    tail: pick(rand, [46, 16, 18, 7, 13]),
    mark: pick(rand, [52, 8, 8, 10, 5, 8, 9]),
    voice: any(rand, 3), speed: any(rand, 3), taste: any(rand, 4), noLeg: 0, noEye: 0, noEar: 0, deaf: 0,
    dye: pick(rand, ODDS.dye)
  }
  if ((!pat && g.dye === 9) || (g.fur === WHITE && g.dye === 1)) g.dye = 0 // 沒有花紋可以換、白貓不能再淡
  if (rand() < ODDS.breed) {
    const want = BREEDS[pick(rand, BREEDS.map((b) => b[1]))][2]
    g.dye = 0
    for (const k in want) if (!want[k].includes(g[k])) g[k] = k === 'eyeR' ? g.eyeL : want[k][any(rand, want[k].length)]
  }
  return born(g, rand)
}

export const SEX = ['女生', '男生']
// 身高：14 級，長大以後幾公分、多常見。最高那一級養得好剛好 1 公尺，大約兩千隻才有一隻
export const TALLS = [28, 32, 36, 40, 43, 45, 47, 49, 52, 56, 62, 71, 83, 97]
export const TALL_ODDS = [1, 3, 7, 12, 16, 18.71, 18, 11, 6.5, 3.5, 2, 0.7, 0.25, 0.34] // 1 公尺的三百隻一隻
export const BOY = (g) => (g.pat === 4 ? 1 / 3000 : g.fur === 0 || g.fur === 7 ? 0.8 : 0.5)
// 天生的特別狀況，機率比照現實（依據寫在重力貓的計劃裡）
function born(g, rand) {
  g.noLeg = rand() < 0.00069 ? 1 + any(rand, 4) : 0
  g.noEye = rand() < 0.00036 ? 1 + any(rand, 2) : 0
  g.noEar = rand() < 0.00021 ? 1 + any(rand, 2) : 0
  const blue = (g.eyeL === 2) + (g.eyeR === 2)
  g.deaf = g.fur === WHITE && g.pat === 0 && rand() < [0.222, 0.444, 0.5][blue] ? 1 : 0
  // 性別也照現實：三花幾乎都是女生，橘貓大多是男生
  g.sex = rand() < BOY(g) ? 1 : 0
  if (g.tall === undefined) g.tall = pick(rand, TALL_ODDS)
  return g
}

// 中途之家的貓：約 10 隻有 1 隻受過傷、已經康復。這是遊戲設定，不是統計
export function shelter(rand = Math.random) {
  const g = random(rand)
  if (rand() >= 0.1) return g
  const kind = pick(rand, [5, 3, 2])
  if (kind === 0) g.noLeg = 1 + any(rand, 4)
  else if (kind === 1) g.noEye = 1 + any(rand, 2)
  else g.noEar = 1 + any(rand, 2)
  return g
}

// 小貓：每個部件像爸爸或媽媽，偶爾突變。眼睛左右一起遺傳，不然兩眼不同色會太多
// 身高：六成像比較高的那一個，再加減一級。grow 是爸媽養得好不好（0～1），養得越好越容易比爸媽高
function heir(a, b, grow, rand) {
  const [low, high] = [Math.min(a.tall, b.tall), Math.max(a.tall, b.tall)]
  const from = rand() < 0.6 ? high : low
  const luck = rand()
  return Math.max(0, Math.min(TALLS.length - 1, from + (luck < 0.25 + 0.3 * grow ? 1 : luck > 0.85 ? -1 : 0)))
}
export function breed(a, b, rand = Math.random, grow = 0, strange = 0.04) {
  const odd = random(rand)
  const kid = {}
  for (const group of [['fur'], ['pat', 'ink'], ['eyeL', 'eyeR'], ['sizeL', 'sizeR'], ['ear'], ['earSize'], ['s0', 's1'], ['s2', 's3'], ['nose'], ['tail'], ['mark'], ['voice'], ['speed'], ['taste'], ['dye']]) {
    const from = rand() < strange ? odd : rand() < 0.5 ? a : b
    for (const k of group) kid[k] = from[k] || 0
  }
  if ((!kid.pat && kid.dye === 9) || (kid.fur === WHITE && kid.dye === 1)) kid.dye = 0
  kid.tall = heir(a, b, grow, rand)
  return born(kid, rand) // 少腳、少眼、少耳不會遺傳
}

// 眼睛大小：0 小、1 中、2 大，還有 3 超大、4 超小、5 兩眼一起超大（小一點點，才不會疊在一起）。基因碼已經塞滿了，借用幾種看不太出來的組合：
// 小配大 → 超級大小眼；左中右小 → 兩眼超大；左小右中 → 兩眼超小。只有中配大是一般的大小眼
const EYES = { 20: [3, 4], '02': [4, 3], 10: [5, 5], '01': [4, 4] }
export const eyesOf = (g) => ({ 20: 'super', '02': 'super', 10: 'huge', '01': 'tiny' }[`${g.sizeL}${g.sizeR}`] || (g.sizeL === g.sizeR ? '' : 'odd'))
export const EYES_NAME = { odd: '大小眼', super: '超級大小眼', huge: '超大眼睛', tiny: '超小眼睛' }
// 超大的眼睛往外、往上移一點，才不會擠到鼻子。兩眼超大要離鼻子一樣遠，中間留一條縫。side -1 左 1 右，g 是 look 之後的
export const eyeAt = (g, side) => { const size = side < 0 ? g.sizeL : g.sizeR; return size === 5 ? [side, -1] : size === 3 ? [side < 0 ? -3 : -2, -2] : [0, 0] }
// 基因 → 要用哪些圖
export function look(g) {
  const pat = g.fur === WHITE && (g.pat === 2 || g.pat === 7) ? 3 : g.pat
  let ink = (g.ink || 0) % INKS[pat]
  if (INKS[pat] === 6) while (CLASH[g.fur].includes(ink)) ink = (ink + 1) % 6
  if (pat === 5 && POINT_LIMB[ink] === g.fur) ink = (ink + 1) % 4
  const [sizeL, sizeR] = EYES[`${g.sizeL}${g.sizeR}`] || [g.sizeL, g.sizeR]
  return { ...g, sizeL, sizeR, pat, ink, tone: (g.dye > 9 ? g.dye === 11 : DARK.includes(g.fur)) ? 'l' : 'd', limb: pat === 5 ? POINT_LIMB[ink] : g.fur }
}
export const rare = (g) => [kindOf(g) >= 0 && BREEDS[kindOf(g)][0], g.dye > 4 && DYE[g.dye], g.eyeL !== g.eyeR && '兩眼不同色', EYES_NAME[eyesOf(g)], g.nose === 5 && '半粉半黑鼻', g.tail === 3 && '麒麟尾', g.ear === 4 && '缺角耳', g.mark === 4 && '愛心斑', g.pat === 4 && g.ink === 2 && '巧克力三花', g.pat === 4 && g.sex > 0 && '男生三花', g.noLeg > 0 && '三隻腳', g.noEye > 0 && '獨眼', g.noEar > 0 && '少耳朵', g.deaf > 0 && '聽不見'].filter(Boolean)

// 測試用的貓：15 個部件全部用到
export const MODEL = { fur: 4, pat: 4, ink: 0, eyeL: 2, sizeL: 2, eyeR: 1, sizeR: 2, ear: 0, earSize: 1, s0: 1, s1: 2, s2: 0, s3: 3, nose: 0, tail: 2, mark: 6, voice: 0, speed: 0, taste: 0, sex: 0, tall: 6 }
