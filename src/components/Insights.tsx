import { ListeningGuide } from './ListeningGuide'
import { Persona } from './Persona'
import { useMemo, useState } from 'react'
import type { Analysis } from '../types'
import { insights } from '../lib/insights'

export function Insights({data, demo, chinese, more, reset}: {
  data: Analysis; demo: boolean; chinese: boolean; more: () => void; reset: () => void
}) {
  const t = (en: string, zh: string) => chinese ? zh : en
  const years = useMemo(() => [...new Set([...data.years, ...Object.keys(data.metrics.monthlyListeningMs).map(m => m.slice(0,4))])].sort().reverse(), [data])
  const [year, setYear] = useState(years[0])
  const stats = useMemo(() => insights(data, year), [data, year])
  const peak = stats.months.indexOf(Math.max(...stats.months))
  const [month, setMonth] = useState(peak)
  const [songs, setSongs] = useState(false)
  const tracks = data.rankings[year] ?? []
  const entries = songs ? tracks.slice(0,5).map(r => [r.trackName + ' · ' + r.artistName, r.plays] as const) : stats.top
  const pct = (n: number | null) => n === null ? '—' : Math.round(n * 100) + '%'
  const name = (i: number) => chinese ? (i+1)+'月' : 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[i]
  return <main className="lens">
    <div className="lens-row">
      <div><small>{demo ? t('DEMO · SYNTHETIC DATA','演示模式 · 模拟数据') : t('SPOTIFY · LOCAL DATA','Spotify · 本地数据')}</small>
        <h1>{t('Listening insights','听歌洞察')}</h1></div>
      <select aria-label={t('Year','年份')} value={year} onChange={e => {
        setYear(e.target.value)
        const values = insights(data,e.target.value).months
        setMonth(values.indexOf(Math.max(...values)))
      }}>{years.map(y => <option key={y}>{y}</option>)}</select>
    </div>
    <div className="lens-stats">
      {[[t('Hours listened','听歌时长（小时）'),stats.hours.toFixed(1)], [t('Plays ≥ 30s','有效播放（≥30秒）'),stats.plays.toLocaleString()], [t('Artists','歌手数'),stats.artists], [t('New artist share','新歌手占比'),pct(stats.discovery)]].map(([label,value]) => <article key={label}>{label}<strong>{value}</strong></article>)}
    </div>
    <Persona stats={stats} chinese={chinese} year={year} />
    <div className="lens-panels">
      <article>
        <h2>{t('Monthly listening','每月听歌时长')}</h2>
        <p aria-live="polite">{name(month)} · {Math.round(stats.months[month]/60000)} {t('min','分钟')}</p>
        <div className="lens-bars">{stats.months.map((ms,i) => <button key={i} aria-pressed={month===i} onClick={()=>setMonth(i)} aria-label={name(i)+' · '+Math.round(ms/60000)+' min'}>
          <i style={{height: Math.max(2,ms/Math.max(1,stats.months[peak])*140)}}/>{i+1}
        </button>)}</div>
        <p>{t('Select a bar for minutes. All timed plays, grouped by UTC month.','点击柱子查看分钟数。按 UTC 月份统计所有有时长和时间戳的播放。')}</p>
      </article>
      <article>
        <div className="lens-row"><h2>{songs?t('Top tracks','歌曲排行'):t('Top artists','歌手排行')}</h2>
          <button onClick={()=>setSongs(!songs)}>{songs?t('Artists','看歌手'):t('Tracks','看歌曲')}</button></div>
        {entries.map(([label,count],i)=><div className="lens-rank" key={i}>
          <span>{i+1}</span><div>{label}<i style={{width: count/entries[0][1]*100+'%'}}/></div><b>{count}</b>
        </div>)}
        {!entries.length && <p>{t('No qualifying plays for this file year.','该文件年份没有符合条件的播放。')}</p>}
      </article>
    </div>
    <ListeningGuide key={year} data={data} year={year} chinese={chinese} demo={demo}/>
    {stats.top.length > 0 && <p>{stats.top[0][0]} {t('accounted for','占有效播放的')} {pct(stats.share)}{t(' of qualifying plays. Unique tracks','。不同歌曲数')} · {stats.songs}</p>}
    <p>{t('Rankings use file years and plays of at least 30 seconds. New artists are those absent from earlier imported years. A dash means insufficient history.','排行按文件年份统计，单次播放至少 30 秒。新歌手占比为当年歌手中未在更早导入年份出现的比例。缺少对比数据时显示 —。')}</p>
    <div className="lens-row"><button onClick={reset}>{t('Back to import','返回导入')}</button>
      {!demo && <button onClick={more}>{t('Detailed rankings & metrics →','详细排行与指标（英文） →')}</button>}</div>
  </main>
}
