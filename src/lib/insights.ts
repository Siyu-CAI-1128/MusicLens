import type { Analysis } from '../types'

export function insights(data: Analysis, year: string) {
  const rows = data.rankings[year] ?? []
  const artists = new Map<string, number>()
  let plays = 0
  for (const row of rows) {
    plays += row.plays
    artists.set(row.artistName, (artists.get(row.artistName) ?? 0) + row.plays)
  }
  const top = [...artists].sort((a,b) => b[1]-a[1]).slice(0, 5)
  const months = Array.from({length: 12}, () => 0)
  for (const [month, ms] of Object.entries(data.metrics.monthlyListeningMs)) {
    if (month.startsWith(year + '-')) months[Number(month.slice(5)) - 1] += ms
  }
  const earlier = new Set(data.years.filter(y => y < year).flatMap(y => data.rankings[y].map(t => t.artistName)))
  const fresh = [...artists.keys()].filter(name => !earlier.has(name)).length
  const hours = data.localHours?.[year] ?? []
  const dated = hours.reduce((sum, count) => sum + count, 0)
  const night = hours.reduce((sum, count, h) => sum + (h >= 22 || h < 5 ? count : 0), 0)
  const diversity = plays ? Math.max(0, 1 - [...artists.values()].reduce((sum, n) => sum + (n / plays) ** 2, 0)) : null
  return { dated, night: dated ? night / dated : null, diversity,
    favourite: plays ? rows[0].plays / plays : null, plays, songs: rows.length, artists: artists.size, top, months,
    hours: months.reduce((a,b) => a+b, 0) / 3600000,
    discovery: earlier.size && artists.size ? fresh / artists.size : null,
    share: plays ? (top[0]?.[1] ?? 0) / plays : null }
}
