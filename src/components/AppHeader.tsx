import logo from '../musiclens.svg'

type HeaderProps = {
  chinese: boolean
  onToggle?: () => void
}

export function AppHeader({ chinese, onToggle }: HeaderProps) {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label={chinese ? 'MusicLens 首页' : 'MusicLens home'}>
        <img src={logo} width="38" height="38" alt="" />
        MusicLens
      </a>
      {onToggle && (
        <button className="language" onClick={onToggle} lang={chinese ? 'en' : 'zh-CN'}>
          {chinese ? 'English' : '中文'}
        </button>
      )}
    </header>
  )
}
