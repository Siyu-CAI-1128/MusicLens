const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
for(const route of require('./wechat/app.json').pages){
 const base=path.join(__dirname,'wechat',route)
 for(const ext of ['.json','.js','.wxml'])assert.ok(fs.existsSync(base+ext),'Missing '+route+ext)
 JSON.parse(fs.readFileSync(base+'.json','utf8'))
}
let spec
global.Page=p=>{spec=p}
global.wx={pageScrollTo(){}}
require('./wechat/pages/home/home')
const {scoreQuiz}=require('./wechat/quiz')
const counts=Array(16).fill(0)
for(let i=0;i<4096;i++){
 const p={...spec,data:{...spec.data},setData(d){Object.assign(this.data,d)}}
 const answers=Array.from({length:12},(_,j)=>(i>>j)&1)
 const id=scoreQuiz(answers).id
 p.onLoad({friend:String(id+1)})
 p.start()
 const pick=(answer,index)=>p.choose({currentTarget:{dataset:{answer,index}}})
 pick(1,0);p.back()
 answers.forEach(pick)
 assert.equal(p.data.step,'result')
 assert.equal(p.data.id,id)
 assert.equal(p.data.match,100)
 const {votes}=scoreQuiz(answers)
 assert.deepEqual(p.data.rows.map(r=>r.votes),votes.map(v=>Math.max(v,3-v)))
 assert.equal(p.onShareAppMessage().path,'/pages/home/home?friend='+(id+1))
 counts[id]++
 p.home()
 assert.equal(p.onShareAppMessage().path,'/pages/home/home')
 p.onLoad({friend:'99'})
 assert.equal(p.data.friend,null)
}
assert.deepEqual(counts,Array(16).fill(256))
console.log('4096 answer patterns and preference scores passed')
function checkDrafts(){
 const stored=new Map()
 wx.getStorageSync=k=>stored.get(k)
 wx.setStorageSync=(k,v)=>stored.set(k,v)
 wx.removeStorageSync=k=>stored.delete(k)
 function open(opts={}){
  const p={...spec,data:{...spec.data},setData(d){Object.assign(this.data,d)}}
  p.onLoad(opts)
  return p
 }
 const tap=(p,answer)=>p.choose({currentTarget:{dataset:{answer,index:p.data.index}}})
 const first=open()
 first.start()
 tap(first,0);tap(first,1);first.pause()
 assert.equal(first.data.step,'home')
 first.resume()
 assert.equal(first.data.index,2)
 first.back()
 const second=open()
 assert.equal(second.data.resumeAt,1)
 second.resume()
 assert.deepEqual(second.answers,[0])
 const duo=open({friend:'1'})
 assert.equal(duo.data.resumeAt,0)
 duo.start();tap(duo,1)
 assert.equal(open({friend:'2'}).data.resumeAt,0)
 for(let i=1;i<12;i++)tap(second,1)
 assert.equal(second.data.step,'result')
 assert.equal(open().data.resumeAt,0)
 const again=open({friend:'1'})
 assert.equal(again.data.resumeAt,1)
 again.start()
 assert.equal(open({friend:'1'}).data.resumeAt,0)
 stored.set(first.draftKey,'0x1')
 assert.equal(open().data.resumeAt,0)
 wx.setStorageSync=()=>{throw Error('Storage unavailable')}
 const offline=open()
 offline.start()
 for(let i=0;i<12;i++)tap(offline,0)
 assert.equal(offline.data.step,'result')
 delete wx.getStorageSync
 delete wx.setStorageSync
 delete wx.removeStorageSync
 console.log('Resume, edit, separate invitations, reset and unavailable storage passed')
}
checkDrafts()

// Exercise the actual rendering commands and model WeChat's callbacks without album writes.
const {drawPoster}=require('./wechat/poster')
const {names}=require('./wechat/quiz')
function recorder(){
 const labels=[],images=[]
 const nothing=()=>{}
 return {labels,images,fillRect:nothing,save:nothing,restore:nothing,beginPath:nothing,
  arc:nothing,stroke:nothing,clip:nothing,measureText:text=>({width:text.length*40}),
  fillText:(text,x,y)=>{assert.ok(x>=0&&x<1080&&y>=0&&y<1350);labels.push(text)},
  drawImage:(...args)=>images.push(args)}
}
function play(id,friend){
 const page={...spec,data:{...spec.data},setData(d){Object.assign(this.data,d)}}
 page.onLoad(friend===null?{}:{friend:String(friend+1)})
 page.start()
 for(let i=0;i<12;i++){
  const bit=(id>>(3-i%4))&1
  const answer=i>=4&&i<8?bit:1-bit
  page.choose({currentTarget:{dataset:{answer,index:i}}})
 }
 assert.equal(page.data.id,id)
 return page
}
const sheet={width:1254,height:1254}
for(let id=0;id<16;id++){
 for(let f=-1;f<16;f++){
  const g=recorder(),p=play(id,f===-1?null:f)
  if(f>=0){
   assert.equal(p.data.same,4-(id^f).toString(2).replace(/0/g,'').length)
   assert.ok(p.data.challenge.length>0)
  }
  drawPoster(g,sheet,p.data,f!==-1)
  assert.equal(g.images.length,f===-1?1:2)
  for(const [i,args] of g.images.entries()){
   const target=i===0?id:f
   assert.equal(args[1],(target%4)*sheet.width/4)
   assert.equal(args[2],Math.floor(target/4)*sheet.height/4)
   assert.ok(g.labels.includes(names[target][0]))
  }
  if(f!==-1){
   const different=(id^f).toString(2).split('1').length-1
   assert.ok(g.labels.includes((100-25*different)+'%'))
  }
 }
}
console.log('16 solo and 256 duo drawing scenarios passed')
async function checkAlbum(){
 const p=play(5,6)
 let saves=0,exports=0,preview='',save,delayed
 function canvas(){
  const image={...sheet}
  Object.defineProperty(image,'src',{set(path){
   assert.equal(path,'/animals.jpg')
   image.onload()
  }})
  return {createImage:()=>image,getContext:()=>recorder()}
 }
 wx.createSelectorQuery=()=>({
  in(){return this},select(){return this},fields(){return this},exec(cb){cb([{node:canvas()}])}
 })
 wx.canvasToTempFilePath=opts=>{
  assert.equal(opts.canvas.width,1080)
  assert.equal(opts.destHeight,1350)
  assert.equal(opts.fileType,'png')
  opts.success({tempFilePath:'test-'+(++exports)+'.png'})
 }
 wx.previewImage=opts=>{preview=opts.current}
 wx.saveImageToPhotosAlbum=opts=>{saves++;save=opts}
 const make=kind=>p.makePoster({currentTarget:{dataset:{kind}}})
 await Promise.all([make('solo'),make('solo')])
 assert.equal(exports,1)
 p.zoomPoster()
 assert.equal(preview,'test-1.png')
 assert.equal(saves,0)
 p.savePoster();p.savePoster()
 assert.equal(saves,1)
 assert.equal(save.filePath,preview)
 save.fail({errMsg:'auth denied'})
 assert.match(p.data.saveHint,/权限/)
 assert.equal(p.data.saving,false)
 p.savePoster();save.fail({errMsg:'cancel'})
 assert.match(p.data.saveHint,/取消/)
 p.savePoster();save.success()
 assert.match(p.data.saveHint,/已保存/)
 p.closePoster()
 await make('duo')
 assert.equal(p.data.duo,true)
 assert.equal(p.data.poster,'test-2.png')
 p.closePoster()
 wx.canvasToTempFilePath=opts=>opts.fail()
 await make('solo')
 assert.match(p.data.saveHint,/失败/)
 assert.equal(p.data.step,'result')
 wx.createSelectorQuery=()=>({in(){return this},select(){return this},fields(){return this},
  exec(cb){cb([{node:{createImage:()=>({set src(path){assert.ok(path);this.onerror()}})}}])}})
 await make('solo')
 assert.equal(p.data.drawing,false)
 assert.match(p.data.saveHint,/失败/)
 wx.createSelectorQuery=()=>({in(){return this},select(){return this},fields(){return this},exec(cb){cb([{node:canvas()}])}})
 wx.canvasToTempFilePath=opts=>{delayed=opts}
 const pending=make('solo')
 p.start()
 delayed.success({tempFilePath:'late.png'})
 await pending
 assert.equal(p.data.step,'quiz')
 assert.equal(p.data.poster,'')
 console.log('Preview, duplicate taps, permissions, cancellation, save, rendering errors and stale renders passed')
}
checkAlbum().catch(err=>{console.error(err);process.exitCode=1})
