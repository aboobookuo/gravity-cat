// 寶寶手冊上的數字：體重、身長、稀有度、健康文字。純計算，手錶、手機和預覽圖共用
import { BREEDS, EYES_NAME, eyesOf, DYE, FUR, encode, kindOf, EAR, EYE, MARK, NOSE, PATTERN, SEX, SIZE, TAIL, TALLS, TALL_ODDS } from './gene.js'

// ── 長大 ── 天數換成「活 30 天」的比例，長壽的貓長得慢一點
const KG = [[0, 0.1], [1, 0.3], [3, 0.9], [8, 2.8], [12, 4.1], [20, 4.4], [26, 4.6], [30, 4.1]]
const CM = [[0, 11], [1, 15], [3, 23], [8, 38], [12, 45], [20, 46], [30, 46]]
export const HEFT = ['皮包骨', '太瘦', '標準', '有點肉', '太胖', '超級胖', '變成球']
const FAT = [0.6, 0.8, 1, 1.15, 1.45, 1.9, 2.8]
const at = (line, x) => {
  if (x >= line[line.length - 1][0]) return line[line.length - 1][1]
  const i = line.findIndex((p) => p[0] > x)
  const [a, b] = [line[i - 1], line[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}
// 每隻天生大小不同，正負 12%，由基因碼決定，一輩子不變
export function build(g) {
  let h = 7
  for (const c of encode(g)) h = (h * 31 + c.charCodeAt(0)) % 9973
  return 0.88 + (0.24 * h) / 9972
}
// ── 身高 ── 天生的級數、男生女生、小時候吃得好不好，三個一起決定。最高 1 公尺，剛好是半個手錶螢幕
export const NORMAL = 46
export const TOP = 100
// 是一般貓的幾倍高。grow：小時候養得好不好，0.85～1.12
export const ratio = (g, grow = 1) => Math.min(TOP, TALLS[g.tall === undefined ? 6 : g.tall] * (g.sex ? 1.02 : 0.98) * grow) / NORMAL
export const cm = (g, day, life = 30, grow = 1) => at(CM, (day * 30) / life) * ratio(g, grow)
export const kg = (g, day, life = 30, heft = 2, grow = 1) => at(KG, (day * 30) / life) * build(g) * (g.sex ? 1.1 : 0.9) * FAT[heft] * ratio(g, grow) ** 2.1
export const SITS = [40, 77, 97, 108, 107, 108] // 每個年紀坐著的圖，頭頂到腳底幾點
// 幾公分在螢幕上是幾點高（頭頂到腳底）。最小單位 1 公分，每一公分都不一樣高。
// 40 公分以上一公分 2.4 點，1 公尺剛好 240 點，半個螢幕；更小的照這樣畫會看不到臉，所以 11 公分從 66 點開始，一公分 1 點多
export const screen = (v) => (v >= 40 ? v * 2.4 : 66 + ((Math.max(11, v) - 11) * 30) / 29)
// 要放大幾倍：stage 是圖的年紀。45 公分的成貓剛好是原圖
export const scale = (v, stage = 3) => (stage ? screen(Math.round(v)) / SITS[stage] : 1)
export const TIPS = [55, 92, 111, 122, 121, 122] // 同上，但是從耳朵尖端算。手冊的身高尺用這個，貓才會剛好對到刻度
export const STATURE = [[95, '一公尺傳說'], [70, '巨貓'], [59, '大貓'], [50.5, '高個子'], [41, '標準身高'], [33.5, '小個子'], [0, '迷你貓']]
const kind = (v) => STATURE.findIndex((s) => v >= s[0])
export const stature = (r) => STATURE[kind(r * NORMAL + 0.01)][1]
// 牠算哪一種個頭：看天生的；養得好、長得更高，就用高的那個。手錶和手機每一頁都用這一個
export const tallName = (g, grow = 1) => STATURE[Math.min(kind(TALLS[g.tall === undefined ? 6 : g.tall]), kind(Math.round(ratio(g, grow) * NORMAL)))][1]
const odds = TALL_ODDS.reduce((a, b) => a + b, 0)
const often = (i) => TALLS.reduce((n, v, j) => n + (kind(v) === i ? TALL_ODDS[j] : 0), 0) / odds
export const weight = (v) => (v < 1 ? `${Math.round(v * 100) * 10} 公克` : `${v.toFixed(1)} 公斤`)

// ── 稀有度 ── 每個特徵出現的機率，用 gene.js 的抽籤抽六十萬次數出來的（%）。改了抽籤要重數，tests/rarity.test.mjs 會檢查
export const P = {
  pat: [3.9, 27.9, 15.5, 15.5, 12.9, 4, 5.2, 15.5], eye: [24.4, 22, 16.4, 13.8, 9.8, 3.9, 2.9, 6.8], size: [22, 50, 28], eyes: { super: 1.25, odd: 3, huge: 0.5, tiny: 0.5 }, ear: [48, 20, 14, 11, 7],
  earSize: [22, 54, 24], nose: [36, 16, 17, 15, 13, 3], tail: [46, 16, 18, 7, 13], mark: [52, 8, 8, 10, 5, 8, 9], calico: [60, 32, 8],
  solid: [0.29, 0.24, 0.21, 0.28, 0.27, 0.27, 0.3, 0.3], dye: [74, 5.9, 5.9, 5.9, 5.9, 0.48, 0.48, 0.48, 0.48, 0.56, 0.019, 0.019],
  breed: [0.71, 0.51, 0.93, 0.58, 0.45, 0.38, 0.53, 0.29, 0.3, 0.23, 0.18, 0.14]
}
const OWN = { pat: 0, ink: 0, fur: 0, ear: 1, tail: 2, eyeL: 3, sizeL: 4 } // 品種名字已經說了的特徵，不要重複算
export function traits(g) {
  const socks = [g.s0, g.s1, g.s2, g.s3]
  const same = socks.every((s) => s === g.s0)
  const solid = g.fur === 4 ? '純白' : `純${FUR[g.fur]}色`
  const own = [
    g.pat === 4 ? [`${['橘黑白', '淡', '巧克力'][g.ink]}三花`, (P.pat[4] * P.calico[g.ink]) / 1e4] : g.pat ? [PATTERN[g.pat], P.pat[g.pat] / 100] : g.deaf ? ['聽不見的白貓', 0.0012] : [solid, P.solid[g.fur] / 100],
    [EAR[g.ear], P.ear[g.ear] / 100],
    [`${TAIL[g.tail]}尾巴`, P.tail[g.tail] / 100],
    [`${EYE[g.eyeL]}色眼睛`, P.eye[g.eyeL] / 100],
    eyesOf(g) ? [EYES_NAME[eyesOf(g)], P.eyes[eyesOf(g)] / 100] : [`${SIZE[g.sizeL]}眼睛`, (P.size[g.sizeL] * 0.9475) / 100]
  ]
  const breed = kindOf(g)
  if (breed >= 0) for (const k in BREEDS[breed][2]) if (OWN[k] !== undefined) own[OWN[k]][2] = !g.deaf || OWN[k] > 0
  const list = [
    ...own,
    g.eyeL === g.eyeR ? ['兩眼同色', 0.99] : ['兩眼不同色', 0.01],
    [`${SIZE[g.earSize]}耳朵`, P.earSize[g.earSize] / 100],
    same && g.s0 === 0 ? ['沒穿襪子', 0.4014] : same ? ['四隻同款襪子', 0.2541] : ['襪子各穿各的', 0.3445],
    [`${NOSE[g.nose]}鼻子`, P.nose[g.nose] / 100],
    g.mark ? [MARK[g.mark], P.mark[g.mark] / 100] : ['沒有記號', 0.52]
  ]
  if (breed >= 0) list.push([BREEDS[breed][0], P.breed[breed] / 100])
  if (g.dye) list.push([g.dye === 9 ? '花紋換色' : `${DYE[g.dye]}毛色`, P.dye[g.dye] / 100])
  const size = kind(TALLS[g.tall === undefined ? 6 : g.tall])
  list.push([STATURE[size][1], often(size)])
  if (g.pat === 4) list.push([`三花${SEX[g.sex]}`, g.sex ? 1 / 3000 : 2999 / 3000])
  if (g.noLeg) list.push(['三隻腳', 0.00069])
  if (g.noEye) list.push([g.noEye === 3 ? '兩眼看不見' : '獨眼', 0.00036])
  if (g.noEar) list.push([g.noEar === 3 ? '沒有耳朵' : '少一隻耳朵', 0.00021])
  return list.sort((a, b) => a[1] - b[1])
}
// 每幾隻才有 1 隻：把稀有特徵（機率 5.5% 以下）的機率乘起來。一樣都沒有，就用最少見的那一項
export const RARE = 0.055
export const special = (g) => {
  const list = traits(g)
  const few = list.filter((t) => t[1] <= RARE + 1e-9 && !t[2])
  return few.length ? few : list.slice(0, 1)
}
export function oneIn(g) {
  const n = 1 / special(g).reduce((p, t) => p * t[1], 1)
  const unit = n < 10 ? 1 : 10 ** (Math.floor(Math.log10(n)) - 1) // 留兩位數，其餘捨去
  return Math.floor(n / unit + 1e-9) * unit
}
export const RANK = [[5000, '傳說'], [600, '超稀有'], [100, '稀有'], [20, '少見'], [0, '常見']] // 純色貓、品種貓、特別毛色至少是稀有
export const rank = (n) => RANK.find((r) => n >= r[0])[1]
export const percent = (p) => (p >= 0.01 ? `${Math.round(p * 100)}%` : `${Number((p * 100).toPrecision(2))}%`)

// ── 健康 ── 只給文字，不給分數。生病永遠排在最前面
export const HEALTH = [[85, '活蹦亂跳'], [65, '很健康'], [45, '有點沒精神'], [25, '不太舒服'], [0, '很虛弱']]
export const health = (v, ill = '') => (ill ? `生病了：${ill}` : HEALTH.find((h) => v >= h[0])[1])
const FEEL = { food: ['餓壞了', '有點餓', '剛剛好', '飽飽的'], mood: ['很難過', '有點悶', '還不錯', '很開心'], power: ['累壞了', '想睡覺', '有精神', '精力旺盛'], clean: ['臭臭的', '有點髒', '乾淨', '香香的'] }
export const feel = (k, v) => FEEL[k][v < 20 ? 0 : v < 50 ? 1 : v < 80 ? 2 : 3]
