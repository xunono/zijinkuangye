import { useEffect, useState } from 'react'
import EChart from '../components/EChart'
import { api } from '../api'

export default function Analysis() {
  const [data, setData] = useState(null)
  const [stats, setStats] = useState({})

  useEffect(() => {
    api.getAnalysis().then(setData).catch(() => {})
    api.getStats().then(setStats).catch(() => {})
  }, [])

  const pieOption = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'item', backgroundColor: 'rgba(10,18,32,0.9)', textStyle: { color: '#fff' }, formatter: '{b}<br/>数量：{c}' },
    series: [{
      type: 'pie', radius: ['40%', '70%'],
      data: (data?.category || []).map((x) => ({ name: x.name, value: x.value })),
      itemStyle: { color: (p) => ['#36c3ff', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb7185'][p.dataIndex % 6] },
    }],
  }

  const barOption = {
    backgroundColor: 'transparent',
    tooltip: { backgroundColor: 'rgba(10,18,32,0.9)', textStyle: { color: '#fff' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: (data?.monthly || []).map((x) => x.month), axisLine: { lineStyle: { color: '#223348' } } },
    yAxis: { type: 'value', axisLine: { lineStyle: { color: '#223348' } } },
    series: [{
      name: '新增文档数', type: 'bar', data: (data?.monthly || []).map((x) => x.value),
      itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#36c3ff' }, { offset: 1, color: '#0ea5e9' }] } },
    }],
  }

  const radarOption = {
    backgroundColor: 'transparent',
    tooltip: { backgroundColor: 'rgba(10,18,32,0.9)', textStyle: { color: '#fff' } },
    radar: {
      indicator: [
        { name: '外汇资金风险', max: 100 }, { name: '贸易制裁风险', max: 100 },
        { name: 'ESG披露风险', max: 100 }, { name: '海外税务风险', max: 100 },
        { name: '数据合规风险', max: 100 }, { name: '外资审查风险', max: 100 },
      ],
      radius: '70%', axisLine: { lineStyle: { color: '#223348' } },
    },
    series: [{ type: 'radar', data: [{ value: [72, 88, 65, 58, 79, 62], name: '当前风险指数' }], areaStyle: { opacity: 0.2, color: '#36c3ff' } }],
  }

  const gaugeOption = {
    backgroundColor: 'transparent',
    series: [{
      type: 'gauge', progress: { show: true, width: 12 },
      axisLine: { lineStyle: { width: 12, color: [[0.6, '#fbbf24'], [1, '#f87171']] } },
      axisTick: { show: false }, splitLine: { length: 15, lineStyle: { width: 2, color: '#94a3b8' } },
      axisLabel: { distance: 25, fontSize: 12, color: '#94a3b8' },
      anchor: { show: true, size: 20, itemStyle: { borderWidth: 2 } },
      title: { show: false }, detail: { fontSize: 24, offsetCenter: [0, '70%'], color: '#fff' },
      data: [{ value: 62, name: '综合风险分' }],
    }],
  }

  return (
    <div className="container ana-page">
      <div className="bg-animate-layer">
        <video autoPlay muted loop playsInline src="/videos/bg-main.mp4" />
        <div className="mask" />
      </div>

      <div className="ana-header">
        <span className="sub-tag">数据智能全景 | PANORAMIC DATA INTELLIGENCE</span>
        <h1>数据智能概览</h1>
        <p>基于已采集的全球公开文本资料，提取来源类型、合规主题、关键词与风险等级，形成跨境业务数据决策底座</p>
        <div className="num-card-group">
          <div className="num-card glass-card"><p className="num-title">文档总数量</p><p className="num-val">{stats.total ?? '—'}</p></div>
          <div className="num-card glass-card"><p className="num-title">提取关键词总数</p><p className="num-val">{stats.coreKeywords ?? '—'}</p></div>
          <div className="num-card glass-card"><p className="num-title">高风险文档</p><p className="num-val">{stats.high ?? '—'}</p></div>
          <div className="num-card glass-card"><p className="num-title">本月新增文件</p><p className="num-val">30</p></div>
        </div>
      </div>

      <div className="chart-grid-1">
        <div className="pie-card glass-card"><h3>文档分类占比</h3><EChart option={pieOption} /></div>
        <div className="bar-card glass-card"><h3>月度合规文档新增趋势</h3><EChart option={barOption} /></div>
      </div>
      <div className="chart-grid-2">
        <div className="radar-card glass-card"><h3>跨境合规多维度风险雷达</h3><EChart option={radarOption} /></div>
        <div className="gauge-card glass-card"><h3>整体跨境合规风险指数</h3><EChart option={gaugeOption} /></div>
      </div>
    </div>
  )
}
