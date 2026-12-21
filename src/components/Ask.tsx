import { useEffect, useRef, useState } from 'react'
import type { insights } from '../lib/insights'

export function Ask({stats, year, chinese, demo, answers}:{
  stats: ReturnType<typeof insights>; year:string; chinese:boolean; demo:boolean; answers:string[]
}) {
  const t=(en:string,zh:string)=>chinese?zh:en
  const [ready,setReady]=useState(false)
  const [cloud,setCloud]=useState(false)
  const [question,setQuestion]=useState('')
  const [response,setResponse]=useState('')
  const [busy,setBusy]=useState(false)
  const control=useRef<AbortController>()
  useEffect(()=>{
    const check=new AbortController()
    fetch('/api/musiclens',{signal:check.signal}).then(r=>r.json()).then(v=>setReady(v.ready===true)).catch(()=>setReady(false))
    return ()=>{ check.abort(); control.current?.abort() }
  },[])
  const summary=JSON.stringify({
    year, demo, hours:+stats.hours.toFixed(1), playsOverOrEqual30s:stats.plays,
    artists:stats.artists, songs:stats.songs, topArtistsByPlays:stats.top,
    newArtistFraction:stats.discovery, localNightFraction22to05:stats.night,
    monthlyMinutesUTC:stats.months.map(ms=>Math.round(ms/60000))
  },null,2)
  function local(q:string) {
    const index=[/最常|最爱|最多|top artist|most played/i,/去年|变化|同比|last year|change/i,/夜|晚上|night/i,/新歌手|探索|new artist/i].findIndex(re=>re.test(q))
    if(index>=0) return answers[index]
    if(/月份|几月|month/i.test(q) && stats.hours>0) {
      const peak=Math.max(...stats.months)
      return t('Peak month','听歌最多的月份')+' · '+year+'-'+String(stats.months.indexOf(peak)+1).padStart(2,'0')+' · '+Math.round(peak/60000)+t(' min',' 分钟')
    }
    if(/时长|多久|多少|hours|how long|plays/i.test(q)) return stats.hours.toFixed(1)+t(' hours',' 小时')+' · '+stats.plays+t(' qualifying plays',' 次有效播放')
    return t('Try “How long did I listen?” or “What changed since last year?”','本地模式支持时长、歌手、夜间和年度比较。试试“我听了多久？”')
  }
  async function ask(){
    if(!question.trim() || busy) return
    if(!cloud) { setResponse(local(question)); return }
    setBusy(true); setResponse('')
    const controller=new AbortController()
    control.current=controller
    try {
      const r=await fetch('/api/musiclens',{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'application/json','X-MusicLens':'ask'},
        body:JSON.stringify({question,summary,lang:chinese?'zh':'en'})})
      if(!r.ok) throw new Error()
      const result=await r.json()
      if(!result.answer) throw new Error()
      setResponse(result.answer)
    } catch { setResponse(t('No AI reply. Check the server key, model and quota or switch to local mode.','未收到 AI 回复。请检查服务端密钥、模型和额度，或切回本地模式。')) }
    finally {setBusy(false)}
  }
  return <form className="ask" onSubmit={e=>{e.preventDefault();void ask()}}>
    <label htmlFor="ask-music">{cloud?t('Ask OpenAI','向 OpenAI 提问'):t('Ask locally · keyword matching','本地提问 · 关键词匹配')}</label>
    <textarea id="ask-music" rows={2} maxLength={500} disabled={busy} placeholder={t('Which month was my busiest?','我几月听歌最久？')} value={question} onChange={e=>{setQuestion(e.target.value);setResponse('')}}/>
    {ready ? <label><input type="checkbox" disabled={busy} checked={cloud} onChange={e=>{setCloud(e.target.checked);setResponse('')}}/> {t('Share question and summary with OpenAI · API charges may apply','将问题和摘要发送给 OpenAI · 可能产生 API 费用')}</label> : <p>{t('Cloud AI unavailable. Local questions stay on device.','云端 AI 未启用，本地提问不会外发。')}</p>}
    {cloud && <details><summary>{t('Preview the shared summary','预览将发送的摘要')}</summary><pre>{summary}</pre></details>}
    <button disabled={busy||!question.trim()}>{busy?t('Waiting…','回答中…'):cloud?t('Send to OpenAI','发送给 OpenAI'):t('Check locally','本地查询')}</button>
    <div role="status">{response}</div>
  </form>
}
