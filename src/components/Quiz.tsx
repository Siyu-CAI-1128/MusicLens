import { QuizHome } from './QuizHome'
import { Duet } from './Duet'
import { AnimalProfile } from './AnimalProfile'
import { after, sleeve, stories } from '../lib/sleeve'
import animals from '../../wechat/animals.jpg'
import { useState } from 'react'
import { questions, names, scoreQuiz, traits } from '../lib/quiz'

export function Quiz({chinese}:{chinese:boolean}) {
  const [answers,set]=useState<number[]>([])
  const [art,setArt]=useState<HTMLImageElement>()
  const [failed,setFailed]=useState(false)
  const [matching,match]=useState(false)
  const invite=location.hash.match(/^#friend=([1-9]|1[0-6])$/)
  const friend=invite?Number(invite[1])-1:undefined
  const [copy,status]=useState<'idle'|'done'|'manual'>('idle')
  const i=answers.length
  const l=chinese?0:1
  const [preview,setPreview]=useState(()=>{
    const n=Number(new URLSearchParams(location.search).get('cover'))
    return Number.isInteger(n)&&n>=1&&n<=16 ? n-1 : null
  })
  const [started,start]=useState(false)
  if(!started && preview===null)return <QuizHome friend={friend} chinese={chinese} start={()=>start(true)}/>
  const q=preview===null?questions[i]:undefined
  const t=(zh:string,en:string)=>chinese?zh:en
  const intro=t('你的音乐动物是哪一只？','Which music animal are you?')
  if(q) return <main className="quiz">
    <div className="lens-row"><span>{intro}</span><a href="?quiz">{t('退出','Exit')}</a></div>
    <progress max={12} value={i+1}/>
    <small>{String(i+1).padStart(2,'0')} / 12</small>
    <h1 aria-live="polite">{q[l]}</h1>
    {[0,1].map(a=><button className="choice" key={a} onClick={()=>{set([...answers,a]);if(i===11 && friend!==undefined) match(true)}}><b>{a?'B':'A'}</b>{q[2+2*a+l]}</button>)}
    <button disabled={!i} onClick={()=>set(answers.slice(0,-1))}>← {t('上一题','Back')}</button>
    <p>{t('凭第一感觉选。答案只保留在本页，刷新即清空。仅供娱乐。','Go with your first instinct. Refreshing clears your answers. Just for fun.')}</p>
  </main>
  const result=preview===null?scoreQuiz(answers):null
  const id=result?.id ?? preview!
  if(matching) return <Duet friend={result?friend:undefined} first={id} answers={answers} l={l} close={()=>match(false)}/>
  const picks=traits.map((pair,k)=>pair[(id>>(3-k))&1])
  const title=names[id][l]
  const tag=picks.map(p=>p[l]).join('  ·  ')
  const url='https://musiclens-animal-quiz.saltydrape64.chatgpt.site/#friend='+(id+1)
  async function inviteFriend(){
    try{
      await navigator.clipboard.writeText(url)
      status('done')
    } catch {status('manual')}
  }
  function download(){
    const canvas=document.querySelector<HTMLCanvasElement>('.record-print')
    if(!canvas)return
    const link=document.createElement('a')
    link.href=canvas.toDataURL('image/png')
    link.download='MusicLens-'+(id+1)+'.png'
    link.click()
  }
  return <main className="quiz record">
    <div className="lens-row"><span>{result?intro:t('封面预览','Cover preview')}</span><a href="?quiz">{t('首页','Home')}</a></div>
    <h1 className="sr-only">{title}</h1>
    {!art && <p>{failed?t('插画加载失败，请稍后刷新','Illustration unavailable'):t('正在绘制动物卡…','Drawing your card…')}</p>}
    <img hidden alt="" src={animals} onError={()=>setFailed(true)} onLoad={e=>setArt(e.currentTarget)}/>
    <canvas hidden={!art} className="record-print" width={1080} height={1620}
      role="img" aria-label={[title,tag,stories[id][l],after[id][l]].join(' ')}
      ref={node=>{if(art && node && typeof CanvasRenderingContext2D!=='undefined') sleeve(node,id,title,tag,l,art)}}/>
    <div className="record-actions">
      <button disabled={!art} className="save-card" onClick={download}>{t('保存动物卡','Save cover')}</button>
      <button onClick={()=>{
        if(preview!==null) history.replaceState(null,'','/?quiz')
        status('idle');start(true);setPreview(null);set([])
      }}>{result?t('再测一次','Retake'):t('测测我的','Take quiz')}</button>
    </div>
    {result && <div className="invite">
      <button className="duet-start" onClick={inviteFriend}>{t('复制好友邀请链接','Copy invite link')}</button>
      <small role="status">{copy==='done'?t('已复制，发给朋友就能一起测啦！','Copied! Send the link to your friend.'):copy==='manual'?t('请长按链接手动复制','Select and copy the link below'):t('链接只分享你的动物。朋友答完即可对比四项偏好。','Only your animal is shared. Friends can compare four traits after the quiz.')}</small>
      {copy==='manual' && <input aria-label={t('邀请链接','Invite link')} readOnly value={url} onFocus={e=>e.target.select()}/>}
    </div>}
    {<button className="duet-start" onClick={()=>match(true)}>{t('测测双人音乐契合度 →','Compare with a friend →')}</button>}
    <AnimalProfile id={id} l={l}/>
    {result && <details>
      <summary>{t('为什么我是「'+title+'」？','Why '+title+'?')}</summary>
      {picks.map((p,k)=><p key={k}><strong>{p[l]} · {Math.max(result.votes[k],3-result.votes[k])}/3</strong><br/>{p[l+2]}</p>)}
      <p>{t('每个维度由三道题的多数选择决定。仅供娱乐。','Each trait reflects a majority of three answers. Just for fun.')}</p>
    </details>}
    <details className="zoo">
      <summary>{t('音乐动物图鉴 · 全部 16 种','Meet all 16 music animals')}</summary>
      <div>{names.map((name,k)=><a key={k} href={'/?quiz&cover='+(k+1)} target="_blank" rel="noopener noreferrer">
        <span style={{backgroundImage:'url('+animals+')',backgroundPosition:(k%4)*100/3+'% '+Math.floor(k/4)*100/3+'%'}}/>
        {name[l]}
      </a>)}</div>
    </details>
  </main>
}
