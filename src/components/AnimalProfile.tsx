import {duets, portraits} from '../lib/animalStories'
import {names} from '../lib/quiz'
import animals from '../../wechat/animals.jpg'

export function AnimalProfile({id,l}:{id:number;l:0|1}){
  const profile=portraits[id]
  const [a,b,zh,en]=duets.find(([x,y])=>x===id||y===id)!
  const partner=a===id?b:a
  return <article className="animal-profile">
    <h2>{l?'Your hidden side':'隐藏性格'}</h2>
    <p>{profile.secret[l]}</p>
    <h2>{l?'When you fall for someone':'恋爱中的样子'}</h2>
    <p>{profile.love[l]}</p>
    <h2>{l?'The moment you melt':'最容易心动的瞬间'}</h2>
    <p>{profile.spark[l]}</p>
    <h2>{l?'Your signature sound':'专属音乐风格'}</h2>
    <p>{profile.genre[l]}</p>
    <a className="animal-duet" href={'/?quiz&cover='+(partner+1)} target="_blank" rel="noopener noreferrer">
      <span aria-hidden="true" style={{backgroundImage:'url('+animals+')',backgroundPosition:(partner%4)*100/3+'% '+Math.floor(partner/4)*100/3+'%'}}/>
      <div><small>{l?'Your musical match':'最合拍的音乐动物'}</small>
        <h3>{names[partner][l]} ↗</h3></div>
      <p>{l?en:zh}</p>
    </a>
    <small>{l?'A playful pairing, just for fun.':'配对是趣味创作，仅供娱乐。'}</small>
  </article>
}
