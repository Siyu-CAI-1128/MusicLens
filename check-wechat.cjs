const assert=require('node:assert/strict')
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
 assert.equal(p.onShareAppMessage().path,'/pages/home/home?friend='+(id+1))
 counts[id]++
 p.home()
 assert.equal(p.onShareAppMessage().path,'/pages/home/home')
 p.onLoad({friend:'99'})
 assert.equal(p.data.friend,null)
}
assert.deepEqual(counts,Array(16).fill(256))
console.log(counts)
