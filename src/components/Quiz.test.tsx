import { expect,it } from 'vitest'
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {Quiz} from './Quiz'
import {scoreQuiz,names} from '../lib/quiz'
it('maps every possible answer sequence to one of sixteen reachable types',()=>{
 const counts=names.map(()=>0)
 for(let bits=0;bits<4096;bits++) counts[scoreQuiz(Array.from({length:12},(_,k)=>(bits>>k)&1)).id]++
 expect(counts).toEqual(Array(16).fill(256))
})
it('keeps progress on language change and supports back and retake',()=>{
 const page=render(<Quiz chinese/>)
 fireEvent.click(screen.getByRole('button',{name:'下一只'}))
 expect(screen.getByText('默契的小狐狸',{selector:'b'})).toBeInTheDocument()
 fireEvent.click(screen.getByText(/揭晓我的音乐动物/))
 const choose=()=>fireEvent.click(screen.getByRole('button',{name:/^A /}))
 choose()
 page.rerender(<Quiz chinese={false}/>)
 expect(screen.getByText('02 / 12')).toBeInTheDocument()
 fireEvent.click(screen.getByText(/Back/))
 for(let k=0;k<12;k++) choose()
 expect(screen.getByRole('heading',{name:'Curious Red Panda'})).toBeInTheDocument()
 fireEvent.click(screen.getByText('Retake'))
 expect(screen.getByText('01 / 12')).toBeInTheDocument()
 cleanup()
})

import {AnimalProfile} from './AnimalProfile'
import {duets,portraits} from '../lib/animalStories'
it('pairs every animal exactly once and opens the partner in both languages',()=>{
 expect(duets.flatMap(([a,b])=>[a,b]).sort((a,b)=>a-b)).toEqual(names.map((_,i)=>i))
 expect(portraits).toHaveLength(16)
 const page=render(<AnimalProfile id={5} l={0}/>)
 for(const [a,b,zh,en] of duets){
   expect(a).not.toBe(b)
   for(const [id,other] of [[a,b],[b,a]]){
     for(const l of [0,1] as const){
       page.rerender(<AnimalProfile id={id} l={l}/>)
       const link=screen.getByRole('link')
       expect(link).toHaveAttribute('href','/?quiz&cover='+(other+1))
       expect(link).toHaveTextContent(names[other][l])
       expect(link).toHaveTextContent(l?en:zh)
       for(const pair of Object.values(portraits[id])) expect(screen.getByText(pair[l])).toBeInTheDocument()
     }
   }
 }
 cleanup()
})
it('opens a four-trait match from an invitation and keeps the personal result',()=>{
 history.replaceState(null,'','/#friend=1')
 try {
  render(<Quiz chinese/>)
  expect(screen.getByText(/邀你一起听歌/)).toBeInTheDocument()
  fireEvent.click(screen.getByText(/揭晓我的音乐动物/))
  for(let i=0;i<12;i++)fireEvent.click(screen.getByRole('button',{name:/^A /}))
  expect(screen.getByRole('heading',{name:'0%'})).toBeInTheDocument()
  fireEvent.click(screen.getByText('返回单人卡'))
  expect(screen.getByText('复制好友邀请链接')).toBeInTheDocument()
 } finally {cleanup(); history.replaceState(null,'','/')}
})
it('offers the public URL without the friend id when copying is unavailable',async()=>{
 history.replaceState(null,'','/#friend=3')
 try {
  render(<Quiz chinese/>)
  fireEvent.click(screen.getByText('复制测试链接'))
  expect(await screen.findByLabelText('公开链接')).toHaveValue('https://musiclens-animal-quiz.saltydrape64.chatgpt.site/')
 } finally {cleanup(); history.replaceState(null,'','/')}
})
