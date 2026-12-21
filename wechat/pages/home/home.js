const {renderPoster}=require('../../poster')
const {questions,names,traits,scoreQuiz}=require('../../quiz')
const {portraits}=require('../../animalStories')
function animal(id){
 return {name:names[id][0],x:-100*(id%4),y:-100*Math.floor(id/4)}
}
const emptyPoster={poster:'',drawing:false,saving:false,saveHint:'',duo:false}
Page({
 data:{...emptyPoster,step:'home',friend:null,hero:animal(5),index:0},
 onLoad(opts){
  const friend=/^(?:[1-9]|1[0-6])$/.test(opts.friend)?Number(opts.friend)-1:null
  this.setData({friend,hero:animal(friend===null?5:friend)})
 },
 onUnload(){this.renderId=null},
 start(){this.closePoster();this.answers=[];this.ask();wx.pageScrollTo({scrollTop:0,duration:0})},
 ask(){
  const i=this.answers.length,q=questions[i]
  this.setData({step:'quiz',index:i,percent:Math.round((i+1)*100/12),question:q[0],choices:[q[2],q[4]]})
 },
 back(){
  if(this.answers.length){this.answers.pop();this.ask()}
  else this.home()
 },
 home(){this.closePoster();this.answers=[];this.setData({step:'home',index:0})},
 choose(e){
  if(this.data.step!=='quiz'||Number(e.currentTarget.dataset.index)!==this.answers.length)return
  this.answers.push(Number(e.currentTarget.dataset.answer))
  if(this.answers.length<12)return this.ask()
  const {id}=scoreQuiz(this.answers),p=portraits[id],f=this.data.friend
  let same=0
  const rows=traits.map((pair,i)=>{
   const a=(id>>(3-i))&1,b=f===null?null:(f>>(3-i))&1
   if(a===b)same++
   return {label:pair[a][0],note:pair[a][2],other:b===null?'':pair[b][0],equal:a===b}
  })
  this.setData({...emptyPoster,step:'result',id,me:animal(id),rows,match:same*25,secret:p.secret[0],love:p.love[0],genre:p.genre[0],spark:p.spark[0]})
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
