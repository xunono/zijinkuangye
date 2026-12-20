import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BgVideo from '../components/BgVideo'
import { api } from '../api'

const statCards = [
  { key: 'totalDocs', label: '已整理合规文档总数', en: 'TOTAL MANAGED TEXTS', desc: '汇集全球自贸政策、企业公告、海外运营风险资料语料库' },
  { key: 'policyCount', label: '政策法规文献', en: 'POLICY DOCUMENTS', desc: '覆盖东南亚、欧盟、中东各国跨境监管新规' },
  { key: 'industryNews', label: '行业企业动态', en: 'INDUSTRY NEWS', desc: '全球企业跨境投资、贸易业务实时更新' },
  { key: 'companyAnnounce', label: '上市企业公告', en: 'CORPORATE ANNOUNCEMENTS', desc: '外资企业海外经营合规披露文件' },
  { key: 'coreKeywords', label: 'AI提取合规关键词', en: 'COMPLIANCE KEYWORDS', desc: '智能NLP抽取跨境风控核心业务词汇' },
  { key: 'riskAlert', label: '高合规风险预警', en: 'RISK ALERTS', desc: '需要重点关注的跨境经营高风险条款' },
]

const videos = [
  { src: '/videos/1tech.mp4', title: '政策文本智能采集', desc: '自动抓取全球各国公开合规政策文档' },
  { src: '/videos/2tech.mp4', title: 'NLP关键词提取引擎', desc: 'AI自动抽取风险、业务、合规核心词汇' },
  { src: '/videos/3tech.mp4', title: '多维度数据可视化', desc: '图表化展示风险分布、文档分类、热度趋势' },
]

export default function Home() {
  const [stats, setStats] = useState({})
  useEffect(() => { api.getStats().then(setStats).catch(() => {}) }, [])

  return (
    <BgVideo>
      <div className="container home-wrap">
        <section className="hero-center">
          <p className="sub-title">紫金矿业跨境贸易合规智能风控 · 海外矿业业务数据分析平台</p>
          <h1 className="main-title">紫金矿业跨境业务合规文本采集<br />前端展示平台</h1>
          <p className="desc">
            面向紫金矿业海外矿产投资、跨境矿产贸易、境外矿山财税合规场景，自动采集全球矿产行业政策法规、各国矿业监管公告、海外矿山经营风险案例，通过 NLP 智能提取矿业合规关键词、跨境经营风险等级、海外矿区业务关联信息，为紫金矿业全球矿山运营提供全维度合规数据决策支撑。
          </p>
          <div className="btn-group">
            <Link to="/library" className="btn-primary">开始探索资料库</Link>
            <Link to="/analysis" className="btn-outline">查看数据看板</Link>
          </div>
        </section>

        <section>
          <h2 className="module-title">平台能力演示视频</h2>
          <div className="video-grid">
            {videos.map((v) => (
              <div className="video-card glass-card" key={v.title}>
                <video muted loop playsInline autoPlay className="card-video">
                  <source src={v.src} type="video/mp4" />
                </video>
                <div className="video-info">
                  <h4>{v.title}</h4>
                  <p>{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="stats-wrap">
          <div className="section-head">
            <h2>数据智能全景概览</h2>
            <p>基于已采集的全球公开文本，提取合规主题、风险等级、关键词，形成企业跨境经营数据底座</p>
          </div>
          <div className="stats-grid">
            {statCards.map((item) => (
              <div className="stat-card glass-card" key={item.key}>
                <div className="card-top">
                  <span className="card-label">{item.label}</span>
                  <span className="card-en">{item.en}</span>
                </div>
                <div className="card-num">{stats[item.key] ?? '—'}</div>
                <div className="card-desc">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="visual-wrap">
          <div className="visual-left">
            <span className="tag">合规可视化引擎 | VISUALIZATION ENGINE</span>
            <h2>把合规文本转换成可读的业务风险判断</h2>
            <p className="desc">平台不只是静态展示资料，还会围绕地区、业务环节、风险等级和关键词做多维度关联，帮助企业运营人员快速读懂跨境合规文本之间的业务联系与潜在经营风险。</p>
            <ul className="feature-list">
              <li><span className="check">✓</span><div><h4>智能关联索引</h4><p>按国家、地区、业务环节建立全球合规文本深度索引</p></div></li>
              <li><span className="check">✓</span><div><h4>核心实体抽取</h4><p>精准提取高频风险关键词，自动形成智能化分类与合规要点</p></div></li>
              <li><span className="check">✓</span><div><h4>多维直观洞察</h4><p>图表化看板展示风险等级、资料类型、关键词热度分布</p></div></li>
            </ul>
            <Link to="/analysis" className="btn-outline">探索可视化引擎 →</Link>
          </div>
          <div className="visual-right glass-card">
            <img src="/images/dashboard-demo.png" alt="可视化看板演示" />
            <div className="live-tip">全球合规文献流式实时处理中... LIVE</div>
          </div>
        </section>

        <section className="innovation-section">
          <div className="section-head">
            <h2>平台创新功能</h2>
            <p>在原有文本展示基础上，新增四大创新模块，全部由 Node.js 后端与 SQLite 数据库驱动</p>
          </div>
          <div className="innovation-grid">
            <Link to="/collect" className="innovation-card glass-card">
              <div className="innovation-icon">🚀</div>
              <h3>智能采集流水线</h3>
              <p>一键启动采集任务，后端自动完成抓取、清洗、NLP 提取、风险评分、入库全流程</p>
            </Link>
            <Link to="/risk" className="innovation-card glass-card">
              <div className="innovation-icon">⚙️</div>
              <h3>可配置风险引擎</h3>
              <p>基于数据库规则表对文档加权评分，规则权重可在线调整、实时生效、全程可解释</p>
            </Link>
            <Link to="/graph" className="innovation-card glass-card">
              <div className="innovation-icon">🕸️</div>
              <h3>合规知识图谱</h3>
              <p>自动构建关键词与文档的关联网络，拖拽缩放探索跨境合规主题隐藏联系</p>
            </Link>
            <Link to="/audit" className="innovation-card glass-card">
              <div className="innovation-icon">🔍</div>
              <h3>全链路操作审计</h3>
              <p>登录、采集、收藏、评论等关键操作全部落库留痕，数据流向可追溯可核对</p>
            </Link>
          </div>
        </section>

        <section className="cta-wrap glass-card">
          <div className="cta-text">
            <h2>立即开启跨境合规数据智能分析</h2>
            <p>收录全球120+份合规文档，覆盖贸易、投资、税务、ESG四大业务场景</p>
          </div>
          <div className="cta-btns">
            <Link to="/library" className="btn-primary">浏览全部合规文档</Link>
            <Link to="/collect" className="btn-outline">体验智能采集</Link>
          </div>
        </section>

        <footer className="home-footer">
          <div className="footer-inner">
            <div className="footer-left">
              <h3>全球跨境数字风控平台</h3>
              <p>一站式跨境合规文本采集、NLP智能解析、数据可视化分析系统</p>
              <div className="contact"><p>平台服务：跨境企业合规数据支撑</p><p>技术支持：ZIJINZIJIN 研发团队</p></div>
            </div>
            <div className="footer-center">
              <h4>快速导航</h4>
              <ul>
                <li><Link to="/">首页</Link></li>
                <li><Link to="/library">文本资料库</Link></li>
                <li><Link to="/keywords">关键词分析</Link></li>
                <li><Link to="/analysis">数据可视化</Link></li>
                <li><Link to="/about">项目介绍</Link></li>
              </ul>
            </div>
            <div className="footer-right">
              <p className="copyright">© 2026 ZIJINZIJIN All Rights Reserved</p>
              <p className="tip">本平台仅用于跨境合规数据研究演示</p>
            </div>
          </div>
        </footer>
      </div>
    </BgVideo>
  )
}
