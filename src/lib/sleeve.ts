import {cardFooter} from './cardFooter'
export const stories = [
 ['这首歌还在，那个下午就还在。','Play it again and that afternoon comes back.'],
 ['耳机里是鼓手，地铁里是个安静的人。','Quiet on the train. Drummer in the headphones.'],
 ['朋友一进门，唱针就落在了对的地方。','The needle drops just as your friends walk in.'],
 ['前奏才响两秒，整桌人都抬起了头。','Two seconds in, everyone at the table looks up.'],
 ['有些旧消息，我只在歌里重读。','Some old messages I only reread in songs.'],
 ['过了家门口，又绕了一圈。','I walked past my door and took another lap.'],
 ['唱到那一句，朋友就知道该接哪一段。','One line from me and you know the next one.'],
 ['话筒递向台下时，我刚好唱到最爱那句。','The mic turned our way right on my favourite line.'],
 ['我喜欢的那段雨声，藏在歌的最后八秒。','The rain I love is in the last eight seconds.'],
 ['为了找这段鼓点，我听完了整张专辑。','One drum break led me through the whole album.'],
 ['把海边捡到的旋律，寄给没来的人。','A tune from the coast for the ones who stayed home.'],
 ['小舞台没人排队，我们却跳到了散场。','No queue at the small stage. We danced till closing.'],
 ['凌晨两点，有人替我写完了那条消息。','At 2 am a songwriter finished my unsent text.'],
 ['车窗一降，陌生的城市也有了主题曲。','Windows down. A new city gets its theme song.'],
 ['第一次听就知道，这首该发给谁。','On the first listen I knew who needed this song.'],
 ['本来只想路过，最后拉着朋友站到了第一排。','We meant to walk past. We ended up front row.'],
]
export const after = [
 ['前奏里的杂音也舍不得剪掉。','Even the crackle belongs in the intro.'],
 ['鼓槌不用带，膝盖就是鼓面。','No sticks needed. My knees are the drum kit.'],
 ['今晚的第一首，留给最早到的朋友。','The first song goes to the first guest.'],
 ['大家都知道下一拍要做什么。','Everyone knows what to do on the next beat.'],
 ['那一句还停在以前的地址。','That line still lives at the old address.'],
 ['因为第二遍副歌，还差最后一句。','The second chorus still had one line left.'],
 ['一人一句，就唱完了那个夏天。','Line by line, we sang the whole summer.'],
 ['那一秒，台上台下分不清了。','For one second there was no stage.'],
 ['每次都要等它下完。','I always wait for the rain to stop.'],
 ['现在连贝斯怎么进都记得。','Now I know exactly where the bass comes in.'],
 ['点开的时候，把音量调到海风那么大。','Play it as loud as the sea breeze.'],
 ['第二天才想起来问乐队叫什么。','We asked the band’s name the next day.'],
 ['我按了收藏，没按发送。','I hit save instead of send.'],
 ['下一站，就用这句歌词命名。','Name the next stop after this line.'],
 ['分享框里，连一句解释都省了。','No caption needed.'],
 ['散场时，我们已经会唱了。','By the encore we knew the words.'],
]
const colours=['#c5d4ff','#aaf0ce','#f4becc','#ff986b','#e5c6ff','#ffab79','#f7cf75','#ff8c99','#8ce2ee','#cbff75','#93ccff','#faa1d1','#ada6ff','#ffd873','#a9e8c5','#ff966d']

export function sleeve(c:HTMLCanvasElement,id:number,title:string,tags:string,l:number,art:HTMLImageElement) {
  const g=c.getContext('2d')
  if(!g)return
  const accent=colours[id], ink='#17152b', cream='#fff3de'
  const number=String(id+1).padStart(2,'0')
  const w=art.naturalWidth/4,h=art.naturalHeight/4
  g.fillStyle=ink
  g.fillRect(0,0,1080,1350)
  const sw=w*(id%4),sh=h*Math.floor(id/4)
  g.drawImage(art,sw,sh,w,h,182,90,716,716)
  const fade=g.createRadialGradient(540,448,328,540,448,358)
  fade.addColorStop(0,'#17152b00')
  fade.addColorStop(1,ink)
  g.fillStyle=fade
  g.fillRect(182,90,716,716)
  function type(str:string,x:number,y:number,size:number,width:number,color=cream,weight=600){
    if(!g)return
    g.fillStyle=color
    g.font=weight+' '+size+'px "Helvetica Neue","PingFang SC",sans-serif'
    g.fillText(str,x,y,width)
  }
  g.strokeStyle=accent+'78'
  g.lineWidth=2
  g.beginPath();g.roundRect(30,30,1020,1290,40);g.stroke()
  g.textAlign='left'
  type('MusicLens',78,111,44,390)
  g.textAlign='right'
  type('Nº '+number+'   /   16',1002,110,32,330,accent)
  g.textAlign='center'
  for(const dir of [-1,1]){
    for(let j=0;j<5;j++){
      const x=540+dir*(365+Math.sin(j*.9)*58), y=226+j*108
      const r=j%2?21:9
      g.fillStyle=accent
      g.beginPath();g.moveTo(x,y-r*1.6)
      for(const [dx,dy] of [[.2,-.25],[1,0],[.2,.25],[0,1.6],[-.2,.25],[-1,0],[-.2,-.25]])g.lineTo(x+r*dx,y+r*dy)
      g.fill()
    }
  }
  type(l?'MY MUSIC ANIMAL':'我的音乐动物',540,786,32,850,accent)
  type(title,540,915,102,930,cream,800)
  type(tags,540,995,36,920,accent,500)
  g.fillStyle=accent+'70';g.fillRect(445,1052,190,2)
  type(stories[id][l],540,1144,46,935,cream,500)
  type(after[id][l],540,1218,42,935,cream,500)
  cardFooter(g,id+1,l)
}
