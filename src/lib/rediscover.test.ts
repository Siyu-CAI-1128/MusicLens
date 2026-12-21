import { expect, it } from 'vitest'
import { rediscover } from './rediscover'

it('rotates through distinct tracks and changes artist priority',()=>{
  const rows = Array.from({length:12},(_,i)=>({uri:String(i),trackName:String(i),plays:12-i,artistName:i%2?'B':'A'}))
  const a=rediscover(rows,'deeper')
  const b=rediscover(rows,'deeper',5)
  expect(a.picks[0].row.artistName).toBe('A')
  expect(rediscover(rows,'variety').picks[0].row.artistName).toBe('B')
  expect(new Set([...a.picks,...b.picks].map(p=>p.row.uri)).size).toBe(8)
  expect(a.picks.every(p=>Number(p.row.uri)>=4)).toBe(true)
  expect(rediscover([], 'deeper').picks).toEqual([])
})
