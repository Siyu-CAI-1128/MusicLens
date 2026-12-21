import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Quiz} from './components/Quiz'
import {AppHeader} from './components/AppHeader'
import './styles.css'

export function AnimalApp(){
  const [chinese,toggle]=useState(()=>{
    try {return localStorage.getItem('musiclens.language') !== 'en'} catch {return true}
  })
  useEffect(()=>{
    document.documentElement.lang=chinese?'zh-CN':'en'
    document.title=chinese?'你是哪只音乐动物？ | MusicLens':'Which music animal are you? | MusicLens'
    try {localStorage.setItem('musiclens.language',chinese?'zh':'en')} catch { /* optional storage */ }
  },[chinese])
  return <div className="app app-landing"><AppHeader chinese={chinese} onToggle={()=>toggle(!chinese)}/><Quiz chinese={chinese}/></div>
}
createRoot(document.getElementById('root')!).render(<AnimalApp/>)
