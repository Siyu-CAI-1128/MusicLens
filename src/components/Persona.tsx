import type { insights } from '../lib/insights'

type Stats = ReturnType<typeof insights>
const thresholds = [.45, .2, .35, .4, .8]
const point = (i: number, scale: number) => {
  const angle = i * Math.PI * 2 / 5
  return { x: 160 + 87 * scale * Math.sin(angle), y: 130 - 87 * scale * Math.cos(angle) }
}

export function Persona({stats: s, chinese, year}: {stats: Stats; chinese: boolean; year: string}) {
  const t = (en: string, zh: string) => chinese ? zh : en
  const labels = chinese ? ['夜间','单曲','探索','偏爱','多元'] : ['Night','Track','New','Artist','Variety']
  const titles = chinese ? ['深夜听众','单曲偏爱型','音乐探索者','忠实歌迷','多元听众','均衡听众'] :
    ['Night owl','On repeat','Music explorer','Loyal fan','Eclectic listener','Balanced listener']
  const values = [s.night, s.favourite, s.discovery, s.share, s.diversity]
  const pct = (n: number | null) => n === null ? '—' : Math.round(n * 100) + '%'
  const hit = values.findIndex((v,i) => v !== null && v >= thresholds[i] && (i !== 0 || s.dated >= 20))
  const persona = hit < 0 ? 5 : hit
  const notes = chinese ? [
    '有时间记录的有效播放中，' + pct(s.night) + ' 落在当地时间晚上十点到次日清晨五点之间。',
    '播放最多的一首歌占了全年有效播放的 ' + pct(s.favourite) + '。这个比例反映单曲偏好，无法判断是否连续循环。',
    '今年听过的歌手里，' + pct(s.discovery) + ' 是第一次出现在你导入的记录里。',
    '你最常听的是 ' + s.top[0]?.[0] + '，占全年有效播放的 ' + pct(s.share) + '。',
    '从全年有效播放中随机抽两次，来自不同歌手的概率是 ' + pct(s.diversity) + '。',
    '你听过 ' + s.artists + ' 位歌手，最常听的一首歌占有效播放的 ' + pct(s.favourite) + '。'
  ] : [
    pct(s.night) + ' of your dated plays fell between 10 pm and 5 am local time.',
    'One track made up ' + pct(s.favourite) + ' of your plays. This measures preference, not consecutive loops.',
    pct(s.discovery) + ' of your artists appeared for the first time in your imported history.',
    s.top[0]?.[0] + ' accounted for ' + pct(s.share) + ' of your plays.',
    'Two independent draws from your plays have a ' + pct(s.diversity) + ' chance of featuring different artists.',
    'You heard ' + s.artists + ' artists. Your top track accounted for ' + pct(s.favourite) + ' of plays.'
  ]
  const polygon = (r: number[]) => r.map((n,i) => {
    const {x,y} = point(i,n)
    return x + ',' + y
  }).join(' ')
  return <article className="persona">
    <div>
      <small>{year} · {t('MUSIC PERSONA','音乐画像')}</small>
      <h2>{s.plays < 20 ? t('More history needed','记录不足') : titles[persona]}</h2>
      <p>{s.plays < 20 ? t('At least 20 qualifying plays are needed.','至少需要 20 次有效播放才能生成画像。') : notes[persona]}</p>
      <details><summary>{t('How this works','画像怎么算？')}</summary>
        <p>{t('Rule-based, using plays ≥30s by file year. First match wins. Night (22:00–05:00 local, ≥20 dated plays), top track share, new artist share, top artist share and artist variety (1 − sum of squared artist shares). Otherwise balanced. Missing data is skipped.',
        '按文件年份统计至少 30 秒的播放。依次判断本地 22:00 至次日 05:00 的播放占比（至少 20 次有时间记录）、第一名单曲占比、新歌手占比、第一名歌手占比和歌手多元度（1 减去各歌手播放占比的平方和）。取首个达标的标签，缺数据则跳过，均未达标则为均衡听众。')}</p>
        <p>{labels.map((l,i) => l+' ≥ '+pct(thresholds[i])).join(' · ')}</p>
      </details>
    </div>
    <svg viewBox="0 0 320 245" role="img" aria-label={labels.map((l,i)=>l+' '+pct(values[i])).join(', ')}>
      {[.25,.5,.75,1].map(r=><polygon key={r} points={polygon(values.map(()=>r))} stroke="#50446e" fill="none"/>)}
      {values.map((_,i)=><line key={i} x1="160" y1="130" x2={point(i,1).x} y2={point(i,1).y} stroke="#50446e"/>)}
      {values.every(v=>v!==null) && <polygon points={polygon(values)} fill="#ac86ff42" stroke="#bc9bff" strokeWidth="2"/>}
      {values.map((v,i)=>{
        const pos=point(i,1.37)
        return <g key={i}>
          {v!==null && <circle cx={point(i,v).x} cy={point(i,v).y} r="4" fill="#58e4bc"/>}
          <text x={pos.x} y={pos.y+4} textAnchor="middle" fill="#eee6ff" fontSize="12">{labels[i]} {pct(v)}</text>
        </g>
      })}
    </svg>
  </article>
}
