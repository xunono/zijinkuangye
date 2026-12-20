import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../components/AuthContext'

const INITIAL_LOG = [
  { text: '等待启动采集任务…', time: '' },
]

export default function Collect() {
  const { user, setShowLogin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [name, setName] = useState('海外矿业政策定时采集')
  const [source, setSource] = useState('全球公开合规政策库')
  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useState(INITIAL_LOG)

  const load = () => api.getCollectionTasks().then(setTasks).catch(() => {})
  useEffect(() => { load() }, [])

  const start = async () => {
    if (!user) { setShowLogin(true); return }
    setRunning(true)
    setLogs([{ text: '▶ 正在连接后端智能采集引擎…', time: new Date().toLocaleTimeString() }])
    try {
      const res = await api.runCollection(name, source)
      const detail = await api.getCollectionTasks()
      const task = detail.find((t) => t.id === res.taskId)
      setLogs((task?.logs || []).map((l) => ({ text: l.message, time: l.created_at })))
      setTasks(detail)
    } catch (e) {
      setLogs([{ text: '✕ 采集失败：' + e.message, time: new Date().toLocaleTimeString() }])
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="container feature-page">
      <div className="bg-animate-layer"><video autoPlay muted loop playsInline src="/videos/bg-main.mp4" /><div className="mask" /></div>

      <div className="feature-header">
        <span className="sub-tag">智能采集流水线 | SMART COLLECTION PIPELINE</span>
        <h1>合规文本智能采集控制台</h1>
        <p>一键启动采集任务，后端自动完成"文本抓取 → 清洗去重 → NLP 关键词提取 → 风险规则评分 → 入库"全流程，每次操作写入审计日志。</p>
      </div>

      <div className="collect-grid">
        <div className="collect-control glass-card">
          <h3>新建采集任务</h3>
          <label>任务名称</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="输入任务名称" />
          <label>数据源</label>
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            <option>全球公开合规政策库</option>
            <option>东南亚矿业监管公报</option>
            <option>欧盟官方公报</option>
            <option>OFAC 制裁清单库</option>
          </select>
          <button className="btn-primary collect-start" onClick={start} disabled={running}>
            {running ? '采集中…' : '▶ 启动智能采集'}
          </button>
          <p className="collect-tip">演示说明：采集引擎会从内置样本池抓取文本，经风险规则引擎评分后真实写入 SQLite 数据库。</p>
        </div>

        <div className="collect-console glass-card">
          <h3>采集执行日志</h3>
          <div className="console-box">
            {logs.map((l, i) => <div className="console-line" key={i}><span className="console-prompt">$</span> {l.text}{l.time && <span className="console-time">{l.time}</span>}</div>)}
          </div>
        </div>
      </div>

      <div className="history-card glass-card">
        <h3>历史采集任务（来自数据库）</h3>
        <table className="data-table">
          <thead><tr><th>ID</th><th>任务名称</th><th>数据源</th><th>状态</th><th>采集数</th><th>操作人</th><th>时间</th></tr></thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td><td>{t.name}</td><td>{t.source}</td>
                <td><span className={'status-badge ' + (t.status === '已完成' ? 'done' : 'running')}>{t.status}</span></td>
                <td>{t.collected}</td><td>{t.operator}</td><td>{t.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
