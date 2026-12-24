import { useState } from 'react'
import animals from '../../wechat/animals.jpg'
import { names } from '../lib/quiz'
import {stories} from '../lib/sleeve'

export function QuizHome({chinese,start,friend}:{friend?:number;chinese:boolean;start:()=>void}){
  const [id,show]=useState(friend ?? 5)
  const [share,setShare]=useState<'ready'|'copied'|'manual'>('ready')
  const url='https://musiclens-animal-quiz.saltydrape64.chatgpt.site/'
  async function copyLink(){
    try {
      await navigator.clipboard.writeText(url)
      setShare('copied')
    } catch { setShare('manual') }
  }
  const l=chinese?0:1
  const t=(zh:string,en:string)=>chinese?zh:en
  const sprite=(i:number)=>({backgroundImage:'url('+animals+')',backgroundPosition:(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%'})
  return <main className="animal-home">
    <div className="animal-copy">
      <small>✦ MUSICLENS / 16 ANIMALS</small>
      <h1>{t('戴上耳机，','Headphones on.')}<br/>{t('你是哪只','Which ')}<em>{t('音乐动物','animal')}</em>{t('？',' are you?')}</h1>
      <p>{friend!==undefined?t('「'+names[friend][0]+'」邀你一起听歌。答完 12 题，看看你们有几项偏好相同。',names[friend][1]+' invited you! Answer 12 questions to compare your music tastes.'):t('听到喜欢的歌，你会发给某个人，还是绕远路多听一遍？','When a song hits, do you send it to someone or take the long way home to hear it again?')}</p>
    </div>
    <div className="animal-stage">
      <div className="animal-spot" aria-live="polite">
        <span className="animal-hero" style={sprite(id)} aria-hidden="true"/>
        <b>{names[id][l]}</b><p>{stories[id][l]}</p>
      </div>
      <button aria-label={t('上一只','Previous animal')} onClick={()=>show((id+15)%16)}>‹</button>
      <button aria-label={t('下一只','Next animal')} onClick={()=>show((id+1)%16)}>›</button>
    </div>
    <div className="animal-start">
      <button onClick={start}>{t('揭晓我的音乐动物','Meet my music animal')} →</button>
      <p>{t('12 道选择题 · 免费 · 无需登录','12 questions · Free · No sign-in')}</p>
      <div className="quiz-share">
        <button onClick={copyLink}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l2-2"/>
          </svg>
          {t('复制测试链接','Copy quiz link')}
        </button>
        <div role="status">{share==='copied' ? t('已复制首页链接，可粘贴给朋友','Quiz link copied. Paste it to share.') : share==='manual' ? t('请长按下方网址复制','Select and copy the link below') : ''}</div>
        {share==='manual' && <input readOnly aria-label={t('公开链接','Public link')} value={url} onFocus={e=>e.target.select()}/>}
      </div>
      <details><summary>{t('两个人怎么玩？','Playing together?')}</summary>
        <p>{t('答完后复制邀请链接发给朋友，或在同一部手机上轮流答题。','Send an invite link from your result card or take turns on one phone.')}</p>
      </details>
    </div>
    <details className="animal-index">
      <summary>{t('翻开 16 只音乐动物的图鉴','Meet the 16 music animals')}</summary>
      <div>{names.map((n,i)=><a key={i} href={'?quiz&cover='+(i+1)}><span style={sprite(i)}/>{n[l]}</a>)}</div>
    </details>
    <footer>{t('仅供娱乐 · 答案只保留在本页，刷新后清空。','Just for fun · Refreshing clears your answers.')}</footer>
  </main>
}
