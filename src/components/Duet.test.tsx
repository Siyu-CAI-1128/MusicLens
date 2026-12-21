import {cleanup,fireEvent,render,screen} from '@testing-library/react'
import {afterEach,expect,it,vi} from 'vitest'
import {Duet} from './Duet'
afterEach(cleanup)
it('compares four traits from a preview and accepts a different partner',()=>{
 render(<Duet first={5} answers={[]} l={0} close={vi.fn()}/>)
 expect(screen.queryByText('朋友开始答题')).toBeNull()
 fireEvent.click(screen.getByText('默契的小狐狸'))
 expect(screen.getByText('50%')).toBeInTheDocument()
 fireEvent.click(screen.getByText('约会局'))
 expect(screen.getByText('约会局')).toHaveAttribute('aria-pressed','true')
 fireEvent.click(screen.getByText('换个搭档'))
 fireEvent.click(screen.getByText('慢热的刺猬'))
 expect(screen.getByText('100%')).toBeInTheDocument()
})
it('scores twelve choices independently of type',()=>{
 const close=vi.fn()
 render(<Duet first={15} answers={Array(12).fill(0)} l={1} close={close}/>)
 fireEvent.click(screen.getByText('Start second quiz'))
 for(let k=0;k<12;k++)fireEvent.click(screen.getByRole('button',{name:k===0?/^B /:/^A /}))
 expect(screen.getByText('92%')).toBeInTheDocument()
 expect(screen.getByText(/Answer match/)).toHaveTextContent('11/12')
 fireEvent.click(screen.getByText('Back to card'))
 expect(close).toHaveBeenCalledOnce()
})
