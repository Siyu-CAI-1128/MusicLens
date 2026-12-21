import codes from './codes.json'

// Index zero opens the quiz. The other codes carry only a one-based animal ID.
export function cardFooter(g:CanvasRenderingContext2D, key:number, l:number) {
  const rows=codes[key]
  const scale=Math.floor(246/(rows.length+8))
  const offset=Math.floor((246-scale*rows.length)/2)
  g.fillStyle='#17152b'
  g.fillRect(0,1350,1080,270)
  g.fillStyle='#fff'
  g.fillRect(764,1352,246,246)
  g.fillStyle='#080711'
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++)if(row[x]==='1')
      g.fillRect(764+offset+x*scale,1352+offset+y*scale,scale,scale)
  })
  g.textAlign='left'
  g.fillStyle='#bcaaff'
  g.font='bold 29px sans-serif'
  g.fillText('MUSICLENS   /   '+(key?'DUET':'QUIZ'),78,1420)
  g.fillStyle='#fff3de'
  g.font='bold 48px sans-serif'
  g.fillText(key?(l?'Scan to compare tastes':'扫码，看看我们有多合拍'):(l?'Find your music animal':'扫码，遇见你的音乐动物'),78,1500,636)
  g.font='32px sans-serif'
  g.fillText(l?'12 questions · Just for fun':'12 道题 · 仅供娱乐',78,1568)
}
