import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../components/AuthContext'

const categories = ['全部文献', '政策法规', '行业动态', '企业公告', '跨境投资布局', 'ESG与绿色贸易']
const risks = ['全部风险', '高风险', '中风险', '低风险']
const PAGE_SIZE = 6

function DocCard({ item, onOpen, onFav, favIds }) {
  const riskClass = item.risk_level === '低风险' ? 'low' : item.risk_level === '高风险' ? 'high' : 'mid'
  const faved = favIds.includes(item.id)
  return (
    <div className="doc-card glass-card">
      <div className="card-header">
        <div className="type-tag">{item.type}</div>
        <div className="meta-line">
          <span className="date">{item.publish_date}</span>
          <span className={'risk-tag ' + riskClass}>{item.risk_level}</span>
          <span className="risk-score-tag">风险分 {item.risk_score}</span>
        </div>
      </div>
      <h2 className="doc-title">{item.title}</h2>
      <div className="tag-group">{item.tags.map((t, i) => <span className="tag" key={i}>#{t}</span>)}</div>
      <p className="doc-desc">{item.content.slice(0, 120)}...</p>
      <div className="card-footer">
        <div className="kw-text">
          <span>核心高频词：</span>{item.keywordsList.join('，')}
          <div className="doc-meta">来源：{item.source} · 浏览 {item.view_count} 次</div>
        </div>
        <div className="card-actions">
          <button className={'fav-btn' + (faved ? ' faved' : '')} onClick={() => onFav(item.id)} title="收藏">{faved ? '★' : '☆'}</button>
          <button className="detail-btn btn-primary" onClick={() => onOpen(item)}>查看详情</button>
        </div>
      </div>
    </div>
  )
}

export default function Library() {
  const { user, setShowLogin } = useAuth()
  const [docs, setDocs] = useState([])
  const [total, setTotal] = useState(0)
  const [type, setType] = useState('全部文献')
  const [risk, setRisk] = useState('全部风险')
  const [sort, setSort] = useState('date')
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [detail, setDetail] = useState(null)
  const [favIds, setFavIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')

  const loadFavs = () => {
    if (user) api.getFavorites().then((f) => setFavIds(f.map((x) => x.id))).catch(() => setFavIds([]))
    else setFavIds([])
  }

  useEffect(() => {
    setLoading(true)
    api.getDocs({ type, risk, sort, page, pageSize: PAGE_SIZE, keyword })
      .then((d) => { setDocs(d.list); setTotal(d.total) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [type, risk, sort, page, keyword])

  useEffect(() => { loadFavs() }, [user])

  const totalPage = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const openDetail = async (item) => {
    const full = await api.getDoc(item.id).catch(() => item)
    setDetail(full)
    setComment('')
  }

  const toggleFav = async (id) => {
    if (!user) { setShowLogin(true); return }
    await api.toggleFavorite(id).catch(() => {})
    loadFavs()
  }

  const submitComment = async () => {
    if (!user) { setShowLogin(true); return }
    if (!comment.trim()) return
    await api.addComment(detail.id, comment).catch(() => {})
    const full = await api.getDoc(detail.id).catch(() => detail)
    setDetail(full)
    setComment('')
  }

  const reset = () => { setType('全部文献'); setRisk('全部风险'); setPage(1); setKeyword('') }

  return (
    <div className="container lib-page">
      <div className="bg-animate-layer"><video autoPlay muted loop playsInline src="/videos/bg-main.mp4" /><div className="mask" /></div>

      <div className="toolbar-wrap">
        <div className="title-area">
          <h1>合规文献资料库</h1>
          <p>显示 {total} 条合规文献 · 数据来自 Node.js 后端 / SQLite 数据库（支持分类、风险、排序、全文检索）</p>
        </div>
        <div className="btn-group">
          <input className="lib-search" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="搜索标题 / 内容 / 关键词" />
          <button className="tool-btn" onClick={reset}>重置筛选</button>
        </div>
      </div>

      <div className="lib-content">
        <div className="sidebar-wrap glass-card">
          <h3 className="sidebar-title">文献分类</h3>
          <div className="category-list">
            {categories.map((c) => (
              <div key={c} className={'category-item' + (type === c ? ' active' : '')} onClick={() => { setType(c); setPage(1) }}>
                <span className="label">{c}</span>
              </div>
            ))}
          </div>
          <h3 className="sidebar-title" style={{ marginTop: 10 }}>风险等级</h3>
          <div className="category-list">
            {risks.map((r) => (
              <div key={r} className={'category-item' + (risk === r ? ' active' : '')} onClick={() => { setRisk(r); setPage(1) }}>
                <span className="label">{r}</span>
              </div>
            ))}
          </div>
          <h3 className="sidebar-title" style={{ marginTop: 10 }}>排序方式</h3>
          <div className="category-list">
            {[['date', '按发布时间'], ['risk', '按风险分'], ['hot', '按热度']].map(([v, label]) => (
              <div key={v} className={'category-item' + (sort === v ? ' active' : '')} onClick={() => { setSort(v); setPage(1) }}>
                <span className="label">{label}</span>
              </div>
            ))}
          </div>
          <div className="stat-panel glass-card">
            <h4>合规动态看板</h4>
            <p>共 126 份公开文本，覆盖 7 大类资料来源；高风险样本 12 条</p>
            <a href="/api/db/tables" target="_blank" rel="noreferrer" className="more-btn">查看数据库表 →</a>
          </div>
        </div>

        <div className="doc-list-wrap">
          {loading ? <div className="loading-tip">正在从后端数据库加载…</div>
            : docs.length === 0 ? <div className="loading-tip">没有匹配的文档</div>
            : docs.map((item) => <DocCard key={item.id} item={item} onOpen={openDetail} onFav={toggleFav} favIds={favIds} />)}
          <div className="page-wrap">
            <button className="page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>上一页</button>
            <span className="page-num">第 {page} / {totalPage} 页</span>
            <button className="page-btn" disabled={page >= totalPage} onClick={() => setPage((p) => p + 1)}>下一页</button>
          </div>
        </div>
      </div>

      <div className="lib-footer">© 2026 ZIJINZIJIN 全球跨境风控平台 · 文本资料库模块</div>

      {detail && (
        <div className="modal-mask" onClick={() => setDetail(null)}>
          <div className="modal-box glass-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setDetail(null)}>✕</button>
            <div className="type-tag">{detail.type} · {detail.risk_level} · 风险分 {detail.risk_score} · {detail.publish_date}</div>
            <h2 className="doc-title">{detail.title}</h2>
            <p className="doc-desc">{detail.content}</p>
            <div className="tag-group">{detail.tags.map((t, i) => <span className="tag" key={i}>#{t}</span>)}</div>
            <p className="kw-text">核心高频词：{detail.keywordsList.join('，')}</p>
            <p className="kw-text">来源：{detail.source} · 浏览次数：{detail.view_count}（每次查看写入数据库）</p>
            <button className={'fav-detail-btn ' + (favIds.includes(detail.id) ? 'faved' : '')} onClick={() => toggleFav(detail.id)}>
              {favIds.includes(detail.id) ? '★ 已收藏（点击取消）' : '☆ 收藏此文档'}
            </button>

            {detail.related?.length > 0 && (
              <div className="related-box">
                <h4>相关文档推荐（基于关键词重合度，后端计算）</h4>
                {detail.related.map((r) => <div className="related-item" key={r.id}>· {r.title} <span>重合 {r.overlap} 个关键词</span></div>)}
              </div>
            )}

            <div className="comment-box">
              <h4>评论（{detail.comments?.length || 0}）</h4>
              {(detail.comments || []).map((c) => (
                <div className="comment-item" key={c.id}>
                  <b>{c.username}</b><span>{c.created_at}</span>
                  <p>{c.content}</p>
                </div>
              ))}
              <div className="comment-form">
                <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={user ? '写下你的评论…' : '登录后即可发表评论'} />
                <button className="btn-primary" onClick={submitComment}>发表评论</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
