import { useEffect, useState } from 'react'
import EChart from '../components/EChart'
import { api } from '../api'
import { useAuth } from '../components/AuthContext'

export default function Risk() {
  const { user, setShowLogin } = useAuth()
  const [data, setData] = useState(null)
  const [rules, setRules] = useState([])
  const [msg, setMsg] = useState('')

  const load = () => {
    api.getRiskAnalysis().then(setData).catch(() => {})
    api.getRiskRules().then(setRules).catch(() => {})
  }
  useEffect(() => { load() }, [])

  const updateRule = async (rule, weight) => {
    if (!user) { setShowLogin(true); return }
    await api.updateRiskRule(rule.id, Number(weight), rule.enabled)
    setMsg(`规则「${rule.keyword}」权重已更新为 ${weight}`)
    load()
  }

  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge', min: 0, max: 100, progress: { show: true, width: 14 },
      axisLine: { lineStyle: { width: 14, color: [[0.3, '#34d399'], [0.6, '#fbbf24'], [1, '#f87171']] } },
      axisTick: { show: false }, splitLine: { length: 15, lineStyle: { width: 2, color: '#94a3b8' } },
      axisLabel: { distance: 25, fontSize: 12, color: '#94a3b8' },
      anchor: { show: true, size: 20 }, title: { show: false },
      detail: { fontSize: 36, offsetCenter: [0, '70%'], color: '#fff', formatter: '{value} 分' },
      data: [{ value: data?.avg ?? 0, name: '综合风险分' }],
    }],
  }

  const barOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(10,18,32,0.9)', textStyle: { color: '#fff' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', axisLine: { lineStyle: { color: '#223348' } }, splitLine: { lineStyle: { color: '#1a2738' } } },
    yAxis: { type: 'category', data: (data?.top || []).map((d) => d.title.slice(0, 10) + '…').reverse(), axisLine: { lineStyle: { color: '#223348' } }, axisLabel: { color: '#94a3b8', fontSize: 10 } },
    series: [{
      type: 'bar', data: (data?.top || []).map((d) => d.risk_score).reverse(),
      itemStyle: { color: { type: 'linear', x: 1, y: 0, x2: 0, y2: 0, colorStops: [{ offset: 0, color: '#f87171' }, { offset: 1, color: '#fbbf24' }] } },
      label: { show: true, position: 'right', color: '#f8fafc' },
    }],
  }

  return (
    <div className="container feature-page">
      <div className="bg-animate-layer"><video autoPlay muted loop playsInline src="/videos/bg-main.mp4" /><div className="mask" /></div>

      <div className="feature-header">
        <span className="sub-tag">风险评分引擎 | RISK SCORING ENGINE</span>
        <h1>可配置风险评分引擎</h1>
        <p>创新点：后端根据 risk_rules 表中的关键词权重，对每篇文档内容实时计算风险分。调整规则权重即可改变评分结果，全程数据库驱动、可解释、可追溯。</p>
      </div>

      <div className="risk-top">
        <div className="risk-gauge glass-card">
          <h3>平台综合风险指数</h3>
          <EChart option={gaugeOption} height={300} />
        </div>
        <div className="risk-desc glass-card">
          <h3>引擎工作原理</h3>
          <ol className="engine-steps">
            <li><b>规则定义</b>：risk_rules 表存储关键词及权重（如"制裁"=30、"罚款"=25）</li>
            <li><b>文本匹配</b>：后端扫描文档标题、标签、关键词、正文</li>
            <li><b>加权求和</b>：命中规则的权重累加，上限 100 分</li>
            <li><b>动态生效</b>：修改规则后，新增文档立即按新权重评分</li>
          </ol>
          <div className="risk-stat-row">
            <span>高风险文档 <b>{data?.dist?.find((d) => d.name === '高风险')?.value ?? 0}</b></span>
            <span>规则总数 <b>{rules.length}</b></span>
            <span>已启用 <b>{rules.filter((r) => r.enabled).length}</b></span>
          </div>
        </div>
      </div>

      <div className="risk-bar glass-card"><h3>文档风险分 TOP 排行</h3><EChart option={barOption} height={360} /></div>

      <div className="rules-card glass-card">
        <h3>风险规则配置表（数据库驱动，可在线调整）</h3>
        {msg && <div className="rule-msg">{msg}</div>}
        <table className="data-table">
          <thead><tr><th>ID</th><th>关键词</th><th>类别</th><th>权重</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td><td>{r.keyword}</td><td>{r.category}</td>
                <td><input className="weight-input" type="number" min="0" max="100" defaultValue={r.weight} id={`w-${r.id}`} /></td>
                <td><span className={'status-badge ' + (r.enabled ? 'done' : 'running')}>{r.enabled ? '启用' : '停用'}</span></td>
                <td><button className="tool-btn" onClick={() => updateRule(r, document.getElementById(`w-${r.id}`).value)}>保存权重</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
