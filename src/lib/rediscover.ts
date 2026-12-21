import type {Track} from '../types'

export function rediscover(rows: Track[], mode: 'deeper' | 'variety', offset = 0) {
  const totals = new Map<string,number>()
  for (const r of rows) totals.set(r.artistName,(totals.get(r.artistName) ?? 0)+r.plays)
  const candidates = rows.slice(Math.min(5,Math.floor(rows.length/3)))
  const weight = (r: Track) => totals.get(r.artistName) ?? 0
  candidates.sort((a,b) => (mode === 'deeper' ? weight(b)-weight(a) : weight(a)-weight(b)) || a.plays-b.plays)
  const seen = new Set<string>()
  const unique = candidates.filter(r => {
    if (seen.has(r.artistName)) return false
    seen.add(r.artistName)
    return true
  })
  const first = new Set(unique)
  const pool = unique.concat(candidates.filter(r => !first.has(r)))
  return { poolSize:pool.length, excluded:rows.length-candidates.length,
    picks:pool.slice(offset,offset+5).map(row=>({row,total:weight(row)})) }
}
