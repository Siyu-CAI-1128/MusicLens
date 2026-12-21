import { Ask } from './Ask'
import { useMemo, useState } from 'react'
import type { Analysis } from '../types'
import { rediscover } from '../lib/rediscover'
import { insights } from '../lib/insights'

export function ListeningGuide({data,year,chinese,demo}:{
  data:Analysis; year:string; chinese:boolean; demo:boolean
}) {
  const t = (en:string,zh:string) => chinese ? zh : en
  const [mode,setMode] = useState<'deeper'|'variety'>('deeper')
  const [offset,setOffset] = useState(0)
  const [topic,setTopic] = useState(0)
  const {picks,poolSize,excluded} = useMemo(()=>rediscover(data.rankings[year] ?? [],mode,offset),[data,year,mode,offset])
  const current = useMemo(()=>insights(data,year),[data,year])
  const prior = String(Number(year)-1)
  const previous = useMemo(()=>data.years.includes(prior)?insights(data,prior):null,[data,prior])
  const top = current.top[0]
  const pct = (x:number) => Math.round(x*100)+'%'
  const change = previous ? current.plays-previous.plays : 0
  const questions = [
    t('Who did I play most?','我最常听谁？'),
    t('What changed since last year?','和去年相比呢？'),
    t('Do I listen late at night?','我常在夜里听歌吗？'),
    t('How many artists were new?','我听了多少新歌手？')
  ]
  const answers = [
    top ? t(`${top[0]} led with ${top[1]} plays, ${pct(current.share!)} of your qualifying plays.`,`${top[0]} 排在第一，共播放 ${top[1]} 次，占有效播放的 ${pct(current.share!)}。`) : t('No qualifying plays.','没有有效播放。'),
    previous ? t(`Qualifying plays went from ${previous.plays} in ${prior} to ${current.plays} in ${year} (${change>0?'+':''}${change}). Artist count went from ${previous.artists} to ${current.artists}.`,`从 ${prior} 到 ${year} 年，有效播放从 ${previous.plays} 次变为 ${current.plays} 次（${change>0?'+':''}${change}），歌手数从 ${previous.artists} 位变为 ${current.artists} 位。`) : t('Import the previous year to compare.','还需要导入上一年的记录才能比较。'),
    current.night === null ? t('No dated qualifying plays.','缺少带时间的有效播放。') : t(`${pct(current.night)} of ${current.dated} dated plays fell between 10 pm and 5 am local time.`,`在 ${current.dated} 次带时间的有效播放中，${pct(current.night)} 发生在本地时间晚上十点到次日清晨五点之间。`),
    current.discovery === null ? t('Earlier history and current plays are needed.','需要更早的历史记录和当年的有效播放。') : t(`${Math.round(current.discovery*current.artists)} of ${current.artists} artists were absent from earlier imported years.`,`今年听过的 ${current.artists} 位歌手中，有 ${Math.round(current.discovery*current.artists)} 位没有出现在更早导入的年份里。`)
  ]
  return <div className="lens-panels guide">
    <article>
      <small>{year} · {t('FROM YOUR HISTORY','来自你的听歌记录')}</small>
      <h2>{t('Worth another listen','值得再听一遍')}</h2>
      <div className="guide-options">
        {(['deeper','variety'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);setOffset(0)}}>{m==='deeper'?t('Familiar artists','熟悉的歌手'):t('Less played artists','换换口味')}</button>)}
      </div>
      <p>{excluded>0 && t(`Excludes your top ${excluded} tracks. `,`已跳过播放量前 ${excluded} 首。`)}{mode==='deeper'?t('Less played tracks by your most played artists.','优先挑常听歌手里播放较少的歌。'):t('Start with artists you played least.','优先挑平时听得少的歌手。')}</p>
      {picks.map(({row,total})=><div className="guide-track" key={row.uri}>
        <div>{!demo && /^spotify:track:[a-zA-Z0-9]{22}$/.test(row.uri)?<a target="_blank" rel="noopener noreferrer" href={'https://open.spotify.com/track/'+row.uri.slice(14)}>{row.trackName} ↗</a>:row.trackName}
          <div>{row.artistName} · {t(`${total} artist plays`,`歌手共 ${total} 次`)}</div>
        </div><span>{row.plays} {t('plays','次')}</span>
      </div>)}
      {!picks.length && <p>{t('No qualifying tracks yet.','暂无有效歌曲。')}</p>}
      {poolSize>5 && <button onClick={()=>setOffset(offset+5>=poolSize?0:offset+5)}>{offset+5>=poolSize?t('First set','回到第一组'):t('Next set →','换一组 →')}</button>}
    </article>
    <article>
      <small>{t('LOCAL · RULE-BASED','本地计算 · 预设问题')}</small>
      <h2>{t('Ask about your year','听歌问答')}</h2>
      <div className="guide-options">{questions.map((q,i)=><button key={i} aria-pressed={topic===i} onClick={()=>setTopic(i)}>{q}</button>)}</div>
      <p className="guide-answer" aria-live="polite">{answers[topic]}</p>
      <Ask key={String(chinese)} stats={current} year={year} chinese={chinese} demo={demo} answers={answers}/>
    </article>
  </div>
}
