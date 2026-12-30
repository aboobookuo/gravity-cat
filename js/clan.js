// 族譜：每隻貓只記很少的東西，貓離開很久、紀念冊放不下了，族譜還在。手錶記，手機畫
// 一隻：c 基因碼、n 名字、b 生日、f 從哪來、p [爸媽兩隻的碼]、k 現在在哪、h 幾公分、l 陪了幾天、s 年紀
import { decode } from './gene.js'

export const LIMIT = 60 // 手錶最多記幾隻
const SEND = 40 // 一次傳給手機幾隻
const OUT = ['friend', 'stray', 'wild'] // 不是你養的：朋友的、流浪的、路過的
export const mine = (n) => !OUT.includes(n.k)
const good = (n) => n && typeof n === 'object' && Boolean(decode(n.c || ''))
export const mend = (list) => (Array.isArray(list) ? list : []).filter(good).slice(0, LIMIT).map((n) => ({ ...n, n: n.n || '', b: n.b > 0 ? n.b : 0, p: Array.isArray(n.p) ? n.p.filter((c) => decode(c || '')).slice(0, 2) : [] }))

// 爸媽、兄弟姊妹、孩子
export const kin = (list, c) => {
  const by = (x) => list.find((n) => n.c === x)
  const me = by(c)
  const old = (a, b) => a.b - b.b
  const up = me ? me.p.map(by).filter(Boolean) : []
  const sex = (n) => decode(n.c).sex
  return {
    me,
    dad: up.find((n) => sex(n) === 1),
    mom: up.find((n) => sex(n) === 0),
    sibs: me ? list.filter((n) => n !== me && n.p.some((x) => me.p.includes(x))).sort(old) : [],
    kids: list.filter((n) => n.c !== c && n.p.includes(c)).sort(old)
  }
}
// 跟這隻有血緣的全部找出來，越近的排越前面
export function family(list, c) {
  const got = new Set([c])
  let edge = [c]
  while (edge.length) {
    const next = []
    for (const n of list) for (const p of n.p) {
      if (edge.includes(n.c) && !got.has(p)) next.push(p)
      if (edge.includes(p) && !got.has(n.c)) next.push(n.c)
    }
    edge = [...new Set(next)]
    edge.forEach((x) => got.add(x))
  }
  return [...got].map((x) => list.find((n) => n.c === x)).filter(Boolean)
}
// 第幾代：紙箱、中途之家來的是第 1 代
export function gen(list, c, seen = []) {
  const me = list.find((n) => n.c === c)
  if (!me || seen.includes(c)) return 1
  const up = me.p.filter((x) => list.some((n) => n.c === x))
  return up.length ? 1 + Math.max(...up.map((x) => gen(list, x, [...seen, c]))) : 1
}

// 把現在看得到的貓併進族譜。cats：[{ c, n, b, f, p, k, h, l, s }]，第一隻是現在養的；kids：等新家的小貓
export function knit(old, cats, kids) {
  const all = new Map(old.map((n) => [n.c, n]))
  const put = (c, v) => { if (decode(c || '')) all.set(c, { n: '', b: 0, f: '', p: [], ...all.get(c), ...v, c }) }
  for (const k of kids) {
    if (!all.has(k.with)) put(k.with, { f: k.w || 'stray', k: k.w || 'stray' })
    put(k.code, { b: k.at, f: 'kid', p: [k.of, k.with], k: k.k || 'wait' }) // nest 還在媽媽身邊
  }
  for (const n of old) if ((n.k === 'wait' || n.k === 'nest') && !kids.some((k) => k.code === n.c)) put(n.c, { k: 'home' }) // 等太久，別人領養走了
  for (const { c, p, ...v } of [...cats].reverse()) {
    const was = all.get(c)
    put(c, { ...v, h: Math.max(v.h || 0, (was && was.h) || 0), p: p && p.length ? p : (was && was.p) || [] })
  }
  const list = [...all.values()]
  if (list.length <= LIMIT || !cats.length) return list.slice(0, LIMIT)
  const near = family(list, cats[0].c)
  return [...near, ...list.filter((n) => !near.includes(n)).sort((a, b) => b.b - a.b)].slice(0, LIMIT)
}
export const send = (list, c) => family(list, c).slice(0, SEND)

// ───────── 牠像誰 ─────────
const PARTS = [
  ['毛色', 'fur', (g) => [g.fur, g.dye || 0].join()],
  ['花紋', 'pat', (g) => g.pat],
  ['眼睛', 'eye', (g) => [g.eyeL, g.eyeR].join()],
  ['耳朵', 'ear', (g) => g.ear],
  ['尾巴', 'tail', (g) => g.tail],
  ['鼻子', 'nose', (g) => g.nose]
]
// 回傳 [[部位, 代號, 'mom' | 'dad' | 'both' | 'new']]；爸媽不知道是誰就是 ''
export function like(list, c) {
  const { me, dad, mom } = kin(list, c)
  if (!me) return []
  const g = decode(me.c)
  return PARTS.map(([name, id, of]) => {
    const [a, b] = [mom, dad].map((n) => n && of(decode(n.c)) === of(g))
    return [name, id, !mom && !dad ? '' : a && b ? 'both' : a ? 'mom' : b ? 'dad' : 'new']
  })
}
// 傳家特徵：從這隻往上找，同一個樣子連續傳了幾代，挑傳最久的
export function heirloom(list, c) {
  const climb = (n, of, seen) => {
    const v = of(decode(n.c))
    const { mom, dad } = kin(list, n.c)
    const ups = [mom, dad].filter((q) => q && !seen.includes(q.c) && of(decode(q.c)) === v).map((q) => climb(q, of, [...seen, q.c]))
    return ups.sort((a, b) => b.n - a.n).map((r) => ({ n: r.n + 1, from: r.from }))[0] || { n: 1, from: n }
  }
  const me = list.find((n) => n.c === c)
  if (!me) return null
  const best = PARTS.map(([name, id, of]) => ({ name, id, ...climb(me, of, [c]) })).sort((a, b) => b.n - a.n)[0]
  return best.n > 1 ? best : null
}
