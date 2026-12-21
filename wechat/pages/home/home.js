const {questions,names,traits,scoreQuiz}=require('../../quiz')
const {portraits}=require('../../animalStories')
function animal(id){
 return {name:names[id][0],x:-100*(id%4),y:-100*Math.floor(id/4)}
}
Page({
 data:{step:'home',friend:null,hero:animal(5),index:0},
 onLoad(opts){
  const friend=/^(?:[1-9]|1[0-6])$/.test(opts.friend)?Number(opts.friend)-1:null
  this.setData({friend,hero:animal(friend===null?5:friend)})
 },
 start(){this.answers=[];this.ask()},
 ask(){
  const i=this.answers.length,q=questions[i]
  this.setData({step:'quiz',index:i,percent:Math.round((i+1)*100/12),question:q[0],choices:[q[2],q[4]]})
 },
 back(){
  if(this.answers.length){this.answers.pop();this.ask()}
  else this.home()
 },
 home(){this.answers=[];this.setData({step:'home',index:0})},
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
  this.setData({step:'result',id,me:animal(id),rows,match:same*25,secret:p.secret[0],love:p.love[0],genre:p.genre[0],spark:p.spark[0]})
  wx.pageScrollTo({scrollTop:0,duration:0})
 },
 onShareAppMessage(){
  const done=this.data.step==='result'
  return {title:done?'我是「'+this.data.me.name+'」，一起测测听歌默契？':'戴上耳机，你是哪只音乐动物？',path:'/pages/home/home'+(done?'?friend='+(this.data.id+1):'')}
 }
})
