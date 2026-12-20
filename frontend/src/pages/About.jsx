const modules = [
  { title: '合规文本资料库', desc: '分类存储全球政策、企业公告、行业动态、ESG文件，支持筛选、分页、详情查看' },
  { title: '关键词智能提取分析', desc: 'AI自动抽取文档核心词汇，生成热度词云、关联文档、热度排行' },
  { title: '多维数据可视化看板', desc: '饼图、雷达、柱状、仪表盘多图表展示文档分布、风险指数、月度增量' },
  { title: '跨境合规风险预警', desc: '自动标记高、中、低风险文档，提炼经营风险点，辅助企业决策' },
]

const tech = [
  { name: 'React 18', desc: '前端组件化开发，Hooks 管理状态与交互' },
  { name: 'React Router 6', desc: '9 个页面路由，无刷新单页导航' },
  { name: 'Node.js + Express', desc: '后端服务，30+ RESTful API 接口' },
  { name: 'SQLite 数据库', desc: '13 张数据表，持久化存储全部业务数据' },
  { name: 'JWT 认证', desc: '登录注册、Token 鉴权、角色权限控制' },
  { name: 'ECharts', desc: '饼图/雷达/柱状/仪表盘/力导向知识图谱' },
]

const steps = [
  { title: '多源文本采集', desc: '自动抓取各国政府官网、企业公告、行业媒体公开合规文档' },
  { title: '文本清洗分类', desc: '去除无效冗余内容，按政策/企业/ESG/投资四大类自动归档' },
  { title: 'NLP语义解析', desc: '抽取关键词、风险等级、地区、业务场景标签' },
  { title: '数据入库存储', desc: '结构化数据存入 SQLite 数据库，后端 API 提供检索筛选' },
  { title: '可视化渲染展示', desc: '统计数据转化图表，词云、看板、文档列表前端呈现' },
]

export default function About() {
  return (
    <div className="container about-page">
      <div className="bg-animate-layer">
        <video autoPlay muted loop playsInline src="/videos/bg-main.mp4" />
        <div className="mask" />
      </div>

      <div className="about-hero">
        <h1>全球跨境数字风控平台</h1>
        <p className="sub-desc">一站式跨境合规文本采集、NLP解析、多维度可视化分析系统</p>
        <div className="intro-text">本平台面向出海企业、跨境贸易从业者、海外投资机构打造，自动抓取全球各国政策法规、企业公告、行业动态、ESG合规文件，通过自然语言处理抽取风险关键词、划分风险等级，配套完整图表可视化看板，降低企业跨境经营合规调研成本。</div>
      </div>

      <div className="dim-wrap">
        <h2 className="module-title">四大核心业务模块</h2>
        <div className="dim-grid">
          {modules.map((m) => <div className="dim-card glass-card" key={m.title}><h3>{m.title}</h3><p>{m.desc}</p></div>)}
        </div>
      </div>

      <div className="stack-wrap glass-card">
        <h2>平台技术架构栈（React + Node.js + SQLite）</h2>
        <div className="stack-list">
          {tech.map((t) => <div className="stack-item" key={t.name}><h4>{t.name}</h4><p>{t.desc}</p></div>)}
        </div>
      </div>

      <div className="std-wrap glass-card">
        <h2>合规数据处理标准流程</h2>
        <div className="step-list">
          {steps.map((s, i) => (
            <div className="step-item" key={s.title}>
              <div className="step-num">{i + 1}</div>
              <div className="step-text"><h4>{s.title}</h4><p>{s.desc}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="adv-card glass-card">
        <h2>平台核心优势</h2>
        <div className="adv-flex">
          <div className="adv-item"><h4>真正前后端分离</h4><p>React 前端通过 REST API 调用 Node.js 后端，数据实时来自数据库</p></div>
          <div className="adv-item"><h4>数据持久化</h4><p>SQLite 数据库持久化存储，支持新增、查询、浏览计数等真实写入</p></div>
          <div className="adv-item"><h4>可视化程度高</h4><p>搭载雷达、饼图、柱状、仪表盘多维度风控可视化图表</p></div>
          <div className="adv-item"><h4>可上线部署</h4><p>前端构建产物由后端同源托管，一个公网 URL 即可访问全部功能</p></div>
        </div>
      </div>
    </div>
  )
}
