import { useState } from 'react'
import { useAuth } from './AuthContext'

export default function AuthModal() {
  const { showLogin, setShowLogin, login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!showLogin) return null

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      if (mode === 'login') await login(username, password)
      else {
        await register(username, password)
        setShowLogin(false)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const quick = (u, p) => { setUsername(u); setPassword(p); setError('') }

  return (
    <div className="modal-mask" onClick={() => setShowLogin(false)}>
      <div className="auth-box glass-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setShowLogin(false)}>✕</button>
        <div className="auth-logo">ZIJIN · 合规平台</div>
        <h2>{mode === 'login' ? '登录平台' : '注册账号'}</h2>
        <p className="auth-sub">登录后可收藏文档、发表评论、执行智能采集</p>
        <form onSubmit={submit}>
          <label>用户名</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="请输入用户名" required />
          <label>密码</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" required />
          {error && <div className="auth-error">{error}</div>}
          <button className="btn-primary auth-submit" disabled={busy}>{busy ? '处理中…' : mode === 'login' ? '登 录' : '注 册'}</button>
        </form>
        <div className="auth-switch">
          {mode === 'login' ? '没有账号？' : '已有账号？'}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? '立即注册' : '返回登录'}
          </button>
        </div>
        {mode === 'login' && (
          <div className="auth-demo">
            <div>演示账号（点击填入）：</div>
            <button onClick={() => quick('admin', 'admin123')}>管理员 admin / admin123</button>
            <button onClick={() => quick('researcher', '123456')}>研究员 researcher / 123456</button>
          </div>
        )}
      </div>
    </div>
  )
}
