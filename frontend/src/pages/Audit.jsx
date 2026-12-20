import { useEffect, useState } from 'react'
import { api } from '../api'

const ACTION_ICON = {
  '登录系统': '🔐', '注册账号': '👤', '新增文档': '📄', '收藏文档': '⭐',
  '取消收藏': '☆', '发表评论': '💬', '执行智能采集': '🚀', '调整风险规则': '⚙️',
}

export default function Audit() {
  const [logs, setLogs] = useState([])
  const [tables, setTables] = useState(null)
  const [system, setSystem] = useState(null)
  const [filter, setFilter] = useState('全部')

  useEffect(() => {
    api.getLogs().then(setLogs).catch(() => {})
    api.getDbTables().then(setTables).catch(() => {})
    api.system().then(setSystem).catch(() => {})
  }, [])

  const actions = ['全部', ...new Set(logs.map((l) => l.action))]
  const shown = filter === '全部' ? logs : logs.filter((l) => l.action === filter)

  return (
    <div className="container feature-page">
      <div className="bg-animate-layer"><video autoPlay muted loop playsInline src="/videos/bg-main.mp4" /><div className="mask" /></div>

      <div className="feature-header">
        <span className="sub-tag">系统审计与数据库管理 | AUDIT & DATABASE</span>
        <h1>系统审计日志 & 数据库管理</h1>
        <p>创新点：所有关键操作（登录、采集、新增、收藏、评论、规则调整）均由后端写入 operation_logs 表，全程可追溯。下方实时展示数据库表结构与行数，可直接用 DB Browser 打开 zijin.sqlite 核对。</p>
      </div>

      <div className="system-cards">
        <div className="sys-card glass-card">
          <span className="sys-label">数据库文件</span>
          <span className="sys-value">{tables?.file || '—'}</span>
          <span className="sys-sub">{tables?.tables?.length || 0} 张数据表</span>
        </div>
        <div className="sys-card glass-card">
          <span className="sys-label">后端技术栈</span>
          <span className="sys-value small">{system?.backend || '—'}</span>
          <span className="sys-sub">Node.js 内置 SQLite 驱动</span>
        </div>
        <div className="sys-card glass-card">
          <span className="sys-label">前端技术栈</span>
          <span className="sys-value small">{system?.frontend || '—'}</span>
          <span className="sys-sub">完全前后端分离</span>
        </div>
      </div>

      <div className="audit-grid">
        <div className="audit-logs glass-card">
          <div className="audit-title-row">
            <h3>操作审计日志</h3>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="audit-filter">
              {actions.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div className="timeline">
            {shown.map((l) => (
              <div className="timeline-item" key={l.id}>
                <div className="timeline-icon">{ACTION_ICON[l.action] || '📌'}</div>
                <div className="timeline-body">
                  <div className="timeline-head"><b>{l.username}</b> <span>{l.action}</span> <span className="timeline-target">{l.target}</span></div>
                  <div className="timeline-detail">{l.detail}</div>
                  <div className="timeline-time">{l.created_at}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="db-tables glass-card">
          <h3>数据库表清单（实时）</h3>
          <table className="data-table compact">
            <thead><tr><th>表名</th><th>行数</th></tr></thead>
            <tbody>
              {tables?.tables?.map((t) => (
                <tr key={t.name}><td>{t.name}</td><td>{t.rows}</td></tr>
              ))}
            </tbody>
          </table>
          <a className="btn-outline db-open-btn" href="/api/db/tables" target="_blank" rel="noreferrer">查看原始 JSON 接口</a>
          <a className="btn-primary db-open-btn" href={api.exportUrl()}>导出 CSV 数据</a>
        </div>
      </div>
    </div>
  )
}
