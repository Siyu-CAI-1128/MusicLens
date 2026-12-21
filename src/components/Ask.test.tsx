import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, it, expect, vi } from 'vitest'
import { Ask } from './Ask'

afterEach(()=>{cleanup();vi.unstubAllGlobals()})
it('keeps free text local until explicit opt-in',async()=>{
  const send=vi.fn().mockResolvedValueOnce({json:async()=>({ready:true})}).mockResolvedValueOnce({ok:true,json:async()=>({answer:'mock reply'})})
  vi.stubGlobal('fetch',send)
  render(<Ask year="2025" chinese demo answers={[]} stats={{hours:1,months:[0,3600000],artists:1,songs:1,plays:20,night:null,top:[],discovery:null,dated:0,share:null,diversity:null,favourite:null}}/>)
  const opt=await screen.findByRole('checkbox')
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'我几月听歌最久？'}})
  fireEvent.click(screen.getByText('本地查询'))
  expect(screen.getByRole('status').textContent).toContain('2025-02')
  expect(send).toHaveBeenCalledTimes(1)
  fireEvent.click(opt)
  fireEvent.click(screen.getByText('发送给 OpenAI'))
  expect(await screen.findByText('mock reply')).toBeInTheDocument()
  expect(send).toHaveBeenCalledTimes(2)
})
