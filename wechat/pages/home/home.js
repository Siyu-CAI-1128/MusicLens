const {renderPoster}=require('../../poster')
const {questions,names,traits,scoreQuiz}=require('../../quiz')
const {portraits}=require('../../animalStories')
function animal(id){
 return {name:names[id][0],x:-100*(id%4),y:-100*Math.floor(id/4)}
}
const invitations=[
 '一个人选一首循环过很多次的老歌，另一个人找一首同风格的新歌。交换着听，哪首会留下来？',
 '一起听一遍同一首歌。一个人挑一句歌词，另一个人找一个乐器声，互相标出它们出现的那一秒。',
 '各自戴耳机听完一首歌，再把最想重播的十秒发给对方。',
 '一个人选出门路上的歌，另一个人选回家路上的歌，拼成一张两首歌的歌单。'
]
const emptyPoster={poster:'',drawing:false,saving:false,saveHint:'',duo:false}
Page({
 data:Object.assign({},emptyPoster,{step:'home',friend:null,hero:animal(5),index:0,resumeAt:0}),
 onLoad(opts){
  const friend=/^(?:[1-9]|1[0-6])$/.test(opts.friend)?Number(opts.friend)-1:null
  this.draftKey='musiclens.quiz.v1.'+(friend===null?'solo':friend)
  this.answers=[]
  try {
   const saved=wx.getStorageSync(this.draftKey)
   if(typeof saved==='string' && /^[01]{1,11}$/.test(saved))this.answers=saved.split('').map(Number)
  } catch { /* Storage is optional. */ }
  this.setData({friend,hero:animal(friend===null?5:friend),resumeAt:this.answers.length})
 },
 checkpoint(){
  const n=this.answers.length
  let resumeAt=0
  try {
   if(n>0 && n<questions.length){
    wx.setStorageSync(this.draftKey,this.answers.join(''))
    resumeAt=n
   } else wx.removeStorageSync(this.draftKey)
  } catch { /* The quiz can still finish in memory. */ }
  this.setData({resumeAt})
 },
 resume(){
  if(this.data.step==='home' && this.answers.length)this.ask()
 },
 pause(){
  if(this.data.step!=='quiz')return
  this.setData({step:'home',index:0})
  wx.pageScrollTo({scrollTop:0,duration:0})
 },
 onUnload(){this.renderId=null},
 start(){this.closePoster();this.answers=[];this.checkpoint();this.ask();wx.pageScrollTo({scrollTop:0,duration:0})},
 ask(){
  const i=this.answers.length,q=questions[i]
  this.setData({step:'quiz',index:i,percent:Math.round((i+1)*100/12),question:q[0],choices:[q[2],q[4]]})
 },
 back(){
  if(this.answers.length){this.answers.pop();this.checkpoint();this.ask()}
  else this.home()
 },
 home(){this.closePoster();this.answers=[];this.setData({step:'home',index:0})},
 choose(e){
  if(this.data.step!=='quiz'||Number(e.currentTarget.dataset.index)!==this.answers.length)return
  const answer=Number(e.currentTarget.dataset.answer)
  if(answer!==0 && answer!==1)return
  this.answers.push(answer)
  this.checkpoint()
  if(this.answers.length<12)return this.ask()
  const {id,votes}=scoreQuiz(this.answers),p=portraits[id],f=this.data.friend
  let same=0
  const rows=traits.map((pair,i)=>{
   const a=(id>>(3-i))&1,b=f===null?null:(f>>(3-i))&1
   if(a===b)same++
   return {votes:a?votes[i]:3-votes[i],label:pair[a][0],note:pair[a][2],other:b===null?'':pair[b][0],equal:a===b}
  })
  const different=rows.findIndex(row=>!row.equal)
  const challenge=different<0?'各自偷偷选一首最能代表今晚的歌，倒数三秒一起公布。你们会选到同一首吗？':invitations[different]
  this.setData(Object.assign({},emptyPoster,{step:'result',id,challenge,same,me:animal(id),rows,match:same*25,secret:p.secret[0],love:p.love[0],genre:p.genre[0],spark:p.spark[0]}))
  wx.pageScrollTo({scrollTop:0,duration:0})
 },
 async makePoster(e){
  if(this.data.step!=='result'||this.data.drawing||this.data.saving)return
  const duo=e.currentTarget.dataset.kind==='duo' && this.data.friend!==null
  const ticket={}
  this.renderId=ticket
  this.setData({drawing:true,saveHint:'',duo})
  try {
   const poster=await renderPoster(this,this.data,duo)
   if(this.renderId===ticket){
    this.setData({poster,drawing:false})
    wx.pageScrollTo({scrollTop:0,duration:0})
   }
  } catch {
   if(this.renderId===ticket)this.setData({drawing:false,saveHint:'海报生成失败，请重试。你的答题结果已保留。'})
  }
 },
 zoomPoster(){
  const url=this.data.poster
  if(url)wx.previewImage({current:url,urls:[url],fail:()=>this.setData({saveHint:'暂时无法放大，请返回后重试。'})})
 },
 closePoster(){
  if(this.data.saving)return
  this.renderId=null
  this.setData(emptyPoster)
 },
 savePoster(){
  if(!this.data.poster||this.data.saving)return
  const ticket=this.renderId
  this.setData({saving:true,saveHint:''})
  const done=saveHint=>{
   if(this.renderId===ticket)this.setData({saving:false,saveHint})
  }
  try {
   wx.saveImageToPhotosAlbum({
    filePath:this.data.poster,
    success:()=>done('已保存到相册'),
    fail:err=>{
     const reason=err.errMsg||''
     if(/cancel/i.test(reason))done('已取消保存，海报仍可预览。')
     else if(/auth|denied|permission|privacy/i.test(reason))done('没有相册写入权限。可在微信设置中允许后重试，或只预览海报。')
     else done('未能保存，请稍后再试。')
    }
   })
  } catch { done('当前环境无法保存，请点图片预览。') }
 },
 onShareAppMessage(){
  const done=this.data.step==='result'
  return {title:done?'我是「'+this.data.me.name+'」，一起测测听歌默契？':'戴上耳机，你是哪只音乐动物？',path:'/pages/home/home'+(done?'?friend='+(this.data.id+1):'')}
 }
})
