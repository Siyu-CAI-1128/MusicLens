import {cardFooter} from '../lib/cardFooter'
import {useState} from 'react'
import animals from '../../wechat/animals.jpg'
import {names, questions, scoreQuiz, traits} from '../lib/quiz'
import {duets} from '../lib/animalStories'

const prompts=[
 ['各挑一首老歌和一首新发现，猜猜对方会收藏哪首。','Pair one old favourite with a new find. Guess which one the other will save.'],
 ['一起听一首歌，一个人选最喜欢的歌词，一个人找最妙的鼓点。','Play one track. One of you picks a lyric, the other a drum fill.'],
 ['各自戴耳机听完同一首歌，再交换第一反应。','Listen separately, then swap your first reactions.'],
 ['来一张双面歌单，去程放快歌，回程放慢歌。','Make a two-sided playlist. Upbeat on the way out, mellow on the way home.']
]
const shared=[
 ['翻出一首很久没听的歌，讲讲第一次听它的地方。','Play an old favourite and share where you first heard it.'],
 ['各找一支没听过的乐队，互相选一首入门曲。','Find two unfamiliar bands and trade starter tracks.'],
 ['各选一段前奏，只放三秒，看谁先猜中歌名。','Trade three-second intros and guess the song.'],
 ['给对方发一句歌词，让对方用另一首歌回应。','Send a lyric and reply with a different song.'],
 ['约一场安静的试听会，各带一张想从头听到尾的专辑。','Have a quiet listening date. Bring one album each.'],
 ['一起做一张十首歌的歌单，一人一首轮流加。','Build a ten-track playlist, taking turns adding songs.'],
 ['散步时放一首慢歌，约好最后一个音落下再说话。','Take a walk with a slow song and wait for the final note to speak.'],
 ['各选一首返场曲，把客厅变成双人音乐节。','Pick an encore each and turn the living room into a festival.']
]
export function Duet({first,answers,l,close,friend}:{friend?:number;first:number;answers:number[];l:0|1;close:()=>void}){
  const [date,setDate]=useState(false)
  const [second,select]=useState<number|null>(friend ?? null)
  const [other,setOther]=useState<number[]|null>(null)
  const t=(zh:string,en:string)=>l?en:zh
  const heading=t('双人音乐契合度','Music match')
  const top=<div className="lens-row"><span>{heading}</span><button onClick={close}>{t('返回单人卡','Back to card')}</button></div>
  if(other && other.length<12){
    const index=other.length,q=questions[index]
    return <main className="quiz">{top}
      <progress max={12} value={index+1}/>
      <small>{t('第二位听众','Listener 2')} · {index+1} / 12</small>
      <h1 aria-live="polite">{q[l]}</h1>
      {[0,1].map(a=><button key={a} className="choice" onClick={()=>setOther([...other,a])}><b>{a?'B':'A'}</b>{q[2+2*a+l]}</button>)}
      <button onClick={()=>setOther(index?other.slice(0,-1):null)}>← {t('返回','Back')}</button>
      <p>{t('两人的答案只留在本页，刷新后清空。','Both sets of answers disappear on refresh.')}</p>
    </main>
  }
  const b=other?scoreQuiz(other).id:second
  const icon=(k:number)=><span className="duet-icon" style={{backgroundImage:'url('+animals+')',backgroundPosition:(k%4)*100/3+'% '+Math.floor(k/4)*100/3+'%'}}/>
  if(b===null)return <main className="quiz record">{top}
    <h1>{names[first][l]} × ?</h1>
    {answers.length===12 && <><p>{t('把手机递给朋友，独立答题后看你们有几次选中了同一个答案。','Pass the phone and see how often you choose the same answer.')}</p>
    <button className="save-card" onClick={()=>setOther([])}>{t('朋友开始答题','Start second quiz')}</button></>}
    <p>{t('已有结果？直接选对方的动物，只比较四项偏好。','Already know their animal? Compare four traits below.')}</p>
    <div className="duet-grid">{names.map((n,k)=><button key={k} onClick={()=>select(k)}>{icon(k)}{n[l]}</button>)}</div>
  </main>
  const ids=[first,b]
  const bits=[0,1,2,3].map(k=>[(first>>(3-k))&1,(b>>(3-k))&1])
  const diff=bits.findIndex(([x,y])=>x!==y)
  const count=other?other.filter((a,k)=>a===answers[k]).length:bits.filter(([x,y])=>x===y).length
  const total=other?12:4
  const pair=duets.find(([x,y])=>(x===first&&y===b)||(y===first&&x===b))
  const idea=(diff<0?shared[first%8]:prompts[diff])[l]
  const percentage=Math.round(count*100/total)+'%'
  const label=other?t('题目同选率','Answer match'):t('偏好相同率','Trait match')
  const dates=[
    t('各选一首想牵手时听的歌。一起散步到副歌，再揭晓彼此选的是哪首。','Pick a song for holding hands. Take a walk and reveal your picks at the chorus.'),
    t('交换一首第一次见面时想放的歌，猜猜对方记住了那天的哪个细节。','Swap songs for your first meeting. Guess one detail the other remembers.'),
    t('约一趟落日公交，各选一首窗边听的歌，坐到两首都放完再下车。','Take a sunset bus ride. Pick a track each and hop off after both songs.'),
    t('给下次见面挑一首开场曲，一首散场曲。先别说哪首是舍不得走。','Pick an opener and a closing song for your next date. Guess which says “stay”.')
  ]
  const plan=date?dates[(first+b)%4]:idea
  function save(){
    const img=new Image()
    img.onload=()=>{
      const c=document.createElement('canvas')
      c.width=1080;c.height=1620
      const g=c.getContext('2d')!
      g.fillStyle='#17152b';g.fillRect(0,0,1080,1350)
      g.textAlign='center'
      const line=(text:string,y:number,size:number,width=940,color='#fff3de',x=540)=>{
        g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.fillText(text,x,y,width)
      }
      line('MusicLens   /   '+heading,130,50)
      ids.forEach((k,i)=>{
        const w=img.width/4,h=img.height/4
        g.drawImage(img,k%4*w,Math.floor(k/4)*h,w,h,45+i*520,180,470,470)
        line(names[k][l],710,48,455,'#fff3de',280+i*520)
      })
      line('×',440,56)
      line(percentage,960,178,850,'#80e5c7')
      line(label+'   '+count+' / '+total,1050,46)
      line(bits.map(([x,y],k)=>x===y?traits[k][x][l]:traits[k][x][l]+' / '+traits[k][y][l]).join('  ·  '),1170,39)
      line(date?t('约会歌单 · 一人一首','Date playlist · One song each'):t('一起听歌 · 一人一首','Shared playlist · One song each'),1280,36,930,'#bcaaff')
      cardFooter(g,0,l)
      const link=document.createElement('a')
      link.download='MusicLens-duet.png';link.href=c.toDataURL();link.click()
    }
    img.src=animals
  }
  return <main className="quiz record">{top}
    <section className="duet-result">
      <div className="duet-pair"><div>{icon(first)}{names[first][l]}</div>×<div>{icon(b)}{names[b][l]}</div></div>
      <h1>{percentage}</h1>
      {label} · {count}/{total}
      {bits.map(([x,y],k)=><div className="duet-line" key={k}><span>{traits[k][x][l]}</span><b>{x===y?'=':'↔'}</b><span>{traits[k][y][l]}</span></div>)}
    </section>
    <p>{t('只反映音乐选择的相似程度，不预测关系。','This compares music preferences only, not relationships.')}</p>
    {pair && <p>{pair[l+2]}</p>}
    <strong>{t('给你们的听歌约定','Your listening date')}</strong><div className="record-actions">
      <button className={!date?'save-card':''} aria-pressed={!date} onClick={()=>setDate(false)}>{t('朋友局','Friends')}</button>
      <button className={date?'save-card':''} aria-pressed={date} onClick={()=>setDate(true)}>{t('约会局','Date')}</button>
    </div><p aria-live="polite">{plan}</p>
    <button className="save-card" onClick={save}>{t('保存双人卡','Save duo card')}</button>
    <button onClick={()=>{setDate(false);select(null);setOther(null)}}>{t('换个搭档','New partner')}</button>
  </main>
}
