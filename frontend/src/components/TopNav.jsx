import { NavLink } from 'react-router-dom'
import { useAuth } from './AuthContext'

const menuList = [
  { path: '/', name: '首页' },
  { path: '/library', name: '文本资料库' },
  { path: '/keywords', name: '关键词智能分析' },
  { path: '/analysis', name: '数据可视化看板' },
  { path: '/collect', name: '智能采集' },
  { path: '/risk', name: '风险引擎' },
  { path: '/graph', name: '知识图谱' },
  { path: '/audit', name: '系统审计' },
  { path: '/about', name: '项目介绍' },
]

export default function TopNav() {
  const { user, setShowLogin, logout } = useAuth()
  return (
    <header className="global-nav glass-card">
      <div className="container nav-inner">
        <div className="nav-logo">
          <h2>紫金矿业跨境合规文本采集可视化平台</h2>
        </div>
        <nav className="nav-menu">
          {menuList.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => 'menu-item' + (isActive ? ' active' : '')}
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
        <div className="nav-action">
          {user ? (
            <div className="user-box">
              <span>{user.username}（{user.role}）</span>
              <button className="logout-btn" onClick={logout}>退出</button>
            </div>
          ) : (
            <button className="login-btn" onClick={() => setShowLogin(true)}>登录 / 注册</button>
          )}
        </div>
      </div>
    </header>
  )
}
