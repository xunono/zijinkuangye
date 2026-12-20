import { useEffect, useState } from 'react'
import EChart from '../components/EChart'
import { api } from '../api'

export default function Keywords() {
  const [keywords, setKeywords] = useState([])
  const [docs, setDocs] = useState([])

  useEffect(() => {
    api.getKeywords().then(setKeywords).catch(() => {})
    api.getDocs({ pageSize: 50 }).then((d) => {
      setDocs(d.list.filter((x) => ['高风险', '中风险'].includes(x.risk_level)).slice(0, 6))
    }).catch(() => {})
  }, [])

  const option = {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(10,18,32,0.92)', textStyle: { color: '#fff' }, formatter: '{b}<br/>热度值：{c}' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', axisLine: { lineStyle: { color: '#223348' } }, splitLine: { lineStyle: { color: '#1a2738' } } },
    yAxis: { type: 'category', data: keywords.map((k) => k.name).reverse(), axisLine: { lineStyle: { color: '#223348' } } },
    series: [{
      name: '热度值', type: 'bar', data: keywords.map((k) => k.heat).reverse(),
      itemStyle: { color: { type: 'linear', x: 1, y: 0, x2: 0, y2: 0, colorStops: [{ offset: 0, color: '#0ea5e9' }, { offset: 1, color: '#36c3ff' }] } },
    }],
  }

  return (
    <div className="container kw-page">
      <div className="bg-animate-layer">
        <video autoPlay muted loop playsInline src="/videos/bg-main.mp4" />
        <div className="mask" />
      </div>

      <div className="kw-header">
        <span className="sub-tag">关键词智能分析 | KEYWORD ANALYSIS</span>
        <h1>合规关键词热度全景分析</h1>
        <p>基于NLP文本抽取算法，自动提取海外矿业合规文档核心词汇，统计热度、关联文档、风险标签，直观展示跨境业务风控重点方向</p>
        <div className="total-kw">累计提取核心关键词：{keywords.length} 个（来自数据库）</div>
      </div>

      <div className="kw-grid">
        <div className="cloud-wrap glass-card">
          <h3>关键词热度词云</h3>
          <EChart option={option} height={420} />
        </div>
        <div className="rank-wrap glass-card">
          <h3>关键词热度TOP排行</h3>
          <div className="rank-list">
            {keywords.map((k, i) => (
              <div className="rank-item" key={k.name}>
                <span className="rank-num">{i + 1}</span>
                <span className="rank-name">{k.name}</span>
                <span className="rank-value">热度值：{k.heat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relate-wrap glass-card">
        <h3>高热度关键词关联合规文档</h3>
        {docs.map((doc) => (
          <div className="relate-item" key={doc.id}>
            <h4>{doc.title}</h4>
            <div className="kw-tag">关联关键词：{(doc.keywordsList || []).slice(0, 4).join('、')}</div>
            <p className="desc">{doc.content.slice(0, 90)}...</p>
          </div>
        ))}
      </div>

      <div className="explain-card glass-card">
        <h3>跨境风控核心名词释义</h3>
        <div className="explain-list">
          <div className="explain-item"><h4>跨境贸易制裁</h4><p>指主权国家针对境外企业出台进出口限制、资金冻结、业务封禁类监管政策，属于高风险业务标签。</p></div>
          <div className="explain-item"><h4>ESG合规</h4><p>环境、社会、治理三维企业合规标准，海外上市、海外投资必备审核资质。</p></div>
          <div className="explain-item"><h4>跨境资金风控</h4><p>外汇结算、跨境回款、境外账户资金流转监管核验，规避洗钱、非法外流风险。</p></div>
        </div>
      </div>
    </div>
  )
}
