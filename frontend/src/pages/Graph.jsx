import { useEffect, useState } from 'react'
import EChart from '../components/EChart'
import { api } from '../api'

export default function Graph() {
  const [graph, setGraph] = useState(null)

  useEffect(() => { api.getGraph().then(setGraph).catch(() => {}) }, [])

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      backgroundColor: 'rgba(10,18,32,0.92)', textStyle: { color: '#fff' },
      formatter: (p) => p.dataType === 'node' ? `${p.data.name}<br/>类型：${p.data.type === 0 ? '关键词' : '合规文档'}` : '关联关系',
    },
    legend: [{ data: ['关键词', '合规文档'], textStyle: { color: '#94a3b8' }, top: 0 }],
    series: [{
      type: 'graph', layout: 'force', roam: true, draggable: true,
      force: { repulsion: 220, edgeLength: [40, 100] },
      categories: graph?.categories || [{ name: '关键词' }, { name: '合规文档' }],
      data: graph?.nodes || [], links: graph?.links || [],
      label: { show: true, position: 'right', color: '#cbd5e1', fontSize: 10 },
      lineStyle: { color: 'source', curveness: 0.15, opacity: 0.4 },
      emphasis: { focus: 'adjacency', lineStyle: { width: 3 } },
    }],
  }

  return (
    <div className="container feature-page">
      <div className="bg-animate-layer"><video autoPlay muted loop playsInline src="/videos/bg-main.mp4" /><div className="mask" /></div>

      <div className="feature-header">
        <span className="sub-tag">合规知识图谱 | COMPLIANCE KNOWLEDGE GRAPH</span>
        <h1>关键词-文档关联知识图谱</h1>
        <p>创新点：后端根据数据库的文档关键词与热门关键词表，自动构建二部图关系网络。可拖拽、缩放、悬停高亮关联节点，直观发现跨境合规主题之间的隐藏联系。</p>
      </div>

      <div className="graph-card glass-card">
        <div className="graph-toolbar">
          <span>节点：{graph?.nodes?.length ?? 0}</span>
          <span>关联边：{graph?.links?.length ?? 0}</span>
          <span className="graph-hint">💡 鼠标拖拽节点 / 滚轮缩放 / 悬停查看关联</span>
        </div>
        <EChart option={option} height={620} />
      </div>
    </div>
  )
}
