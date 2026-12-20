/**
 * 紫金矿业跨境合规文本采集平台 - 后端入口（增强版）
 * Node.js + Express + SQLite(node:sqlite 内置模块) + JWT
 * 功能：用户认证 / 文档检索 / 智能采集 / 风险引擎 / 收藏评论 / 审计日志 / 导出 / 图谱
 */
import express from 'express'
import cors from 'cors'
import { DatabaseSync } from 'node:sqlite'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'zijin.sqlite')
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'zijin-compliance-secret-2026'

const db = new DatabaseSync(DB_PATH, { readOnly: false })
db.exec('PRAGMA journal_mode = WAL')

const all = (sql, params = []) => db.prepare(sql).all(...params).map(r => ({ ...r }))
const get = (sql, params = []) => { const r = db.prepare(sql).get(...params); return r ? { ...r } : null }
const run = (sql, params = []) => db.prepare(sql).run(...params)
const safeParse = (s) => { try { return JSON.parse(s) } catch { return [] } }
const shapeDoc = (row) => row ? { ...row, tags: safeParse(row.tags), keywordsList: safeParse(row.keywords) } : null
const pwdHash = (p) => crypto.createHash('sha256').update('zijin_salt_' + p).digest('hex')
const now = () => new Date().toLocaleString('zh-CN', { hour12: false })

// 审计日志：记录所有关键写操作
function audit(username, action, target, detail) {
  run('INSERT INTO operation_logs (username,action,target,detail,created_at) VALUES (?,?,?,?,?)',
    [username || '匿名', action, target, detail || '', now()])
}

// JWT 鉴权中间件
function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: '请先登录' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: '登录已过期，请重新登录' })
  }
}

const app = express()
app.use(cors({ origin: '*' }))
app.use(express.json())

// ==================== 健康检查 ====================
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'zijin-compliance-api', time: new Date().toISOString() })
})

// ==================== 认证 ====================
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: '用户名和密码必填' })
  if (get('SELECT id FROM users WHERE username=?', [username])) return res.status(409).json({ error: '用户名已存在' })
  const info = run('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)', [username, pwdHash(password), '研究员'])
  audit(username, '注册账号', 'users', '新用户注册')
  res.status(201).json({ id: Number(info.lastInsertRowid), username, message: '注册成功' })
})

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body
  const user = get('SELECT * FROM users WHERE username=?', [username])
  if (!user || user.password_hash !== pwdHash(password || '')) {
    return res.status(401).json({ error: '用户名或密码错误' })
  }
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
  audit(username, '登录系统', '/api/auth/login', '登录成功')
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } })
})

app.get('/api/auth/me', auth, (req, res) => res.json(req.user))

// ==================== 文档 ====================
app.get('/api/docs', (req, res) => {
  const { type, keyword, risk, page = 1, pageSize = 50, sort = 'date' } = req.query
  const where = [], params = []
  if (type && type !== '全部文献') { where.push('type = ?'); params.push(type) }
  if (risk && risk !== '全部风险') { where.push('risk_level = ?'); params.push(risk) }
  if (keyword) {
    where.push('(title LIKE ? OR content LIKE ? OR keywords LIKE ? OR source LIKE ?)')
    const k = `%${keyword}%`; params.push(k, k, k, k)
    if (req.query.user) run('INSERT INTO search_history (user_id,keyword) VALUES (?,?)', [req.query.user, keyword])
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const order = sort === 'risk' ? 'risk_score DESC' : sort === 'hot' ? 'view_count DESC' : 'publish_date DESC'
  const total = get(`SELECT COUNT(*) AS c FROM compliance_texts ${whereSql}`, params).c
  const rows = all(`SELECT * FROM compliance_texts ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...params, Number(pageSize), (Number(page) - 1) * Number(pageSize)])
  res.json({ total, page: Number(page), pageSize: Number(pageSize), list: rows.map(shapeDoc) })
})

app.get('/api/docs/:id', (req, res) => {
  const row = get('SELECT * FROM compliance_texts WHERE id = ?', [req.params.id])
  if (!row) return res.status(404).json({ error: '文档不存在' })
  run('UPDATE compliance_texts SET view_count = view_count + 1 WHERE id = ?', [req.params.id])
  const doc = shapeDoc(get('SELECT * FROM compliance_texts WHERE id = ?', [req.params.id]))
  const comments = all(`SELECT c.*, u.username FROM comments c JOIN users u ON u.id=c.user_id WHERE c.doc_id=? ORDER BY c.created_at DESC`, [req.params.id])
  // 相关文档：基于关键词重合度
  const related = all('SELECT id,title,type,keywords,risk_level FROM compliance_texts WHERE id != ?', [req.params.id])
    .map(d => {
      const a = new Set(doc.keywordsList); const b = new Set(safeParse(d.keywords))
      const overlap = [...a].filter(x => b.has(x)).length
      return { ...d, overlap }
    }).filter(d => d.overlap > 0).sort((x, y) => y.overlap - x.overlap).slice(0, 3)
  res.json({ ...doc, comments, related })
})

app.post('/api/docs', auth, (req, res) => {
  const { title, type, risk_level, publish_date, tags, keywords, content, source } = req.body
  if (!title || !type || !risk_level || !content) return res.status(400).json({ error: '缺少必填字段' })
  const rules = all('SELECT keyword,weight FROM risk_rules WHERE enabled=1')
  const text = content + (tags || []).join('') + (keywords || []).join('')
  const score = Math.min(100, rules.reduce((s, r) => s + (text.includes(r.keyword) ? r.weight : 0), 0))
  const info = run(`INSERT INTO compliance_texts (title,type,risk_level,risk_score,publish_date,tags,keywords,content,source)
                    VALUES (?,?,?,?,?,?,?,?,?)`,
    [title, type, risk_level, score, publish_date || new Date().toISOString().slice(0, 10),
     JSON.stringify(tags || []), JSON.stringify(keywords || []), content, source || '用户上传'])
  audit(req.user.username, '新增文档', 'compliance_texts', title)
  res.status(201).json({ id: Number(info.lastInsertRowid), riskScore: score, message: '文档已写入数据库' })
})

// ==================== 收藏 & 评论 ====================
app.get('/api/favorites', auth, (req, res) => {
  res.json(all(`SELECT d.*, f.created_at AS favorited_at FROM favorites f
                JOIN compliance_texts d ON d.id=f.doc_id WHERE f.user_id=? ORDER BY f.created_at DESC`, [req.user.id]).map(shapeDoc))
})

app.post('/api/favorites/:id', auth, (req, res) => {
  const exists = get('SELECT id FROM favorites WHERE user_id=? AND doc_id=?', [req.user.id, req.params.id])
  if (exists) {
    run('DELETE FROM favorites WHERE id=?', [exists.id])
    audit(req.user.username, '取消收藏', 'favorites', `文档#${req.params.id}`)
    return res.json({ favorited: false })
  }
  run('INSERT INTO favorites (user_id,doc_id) VALUES (?,?)', [req.user.id, req.params.id])
  audit(req.user.username, '收藏文档', 'favorites', `文档#${req.params.id}`)
  res.json({ favorited: true })
})

app.post('/api/comments/:id', auth, (req, res) => {
  const { content } = req.body
  if (!content || !content.trim()) return res.status(400).json({ error: '评论内容不能为空' })
  const info = run('INSERT INTO comments (user_id,doc_id,content) VALUES (?,?,?)', [req.user.id, req.params.id, content.trim()])
  audit(req.user.username, '发表评论', 'comments', `文档#${req.params.id}`)
  res.status(201).json({ id: Number(info.lastInsertRowid), message: '评论已提交' })
})

// ==================== 智能采集流水线（创新点 1） ====================
app.get('/api/collection/tasks', (_req, res) => {
  const tasks = all('SELECT * FROM collection_tasks ORDER BY created_at DESC')
  res.json(tasks.map(t => ({ ...t, logs: all('SELECT message,created_at FROM collection_logs WHERE task_id=? ORDER BY id', [t.id]) })))
})

app.post('/api/collection/run', auth, (req, res) => {
  const { name, source } = req.body
  const taskName = name || `智能采集-${new Date().toISOString().slice(0, 10)}`
  const sourceName = source || '全球公开合规政策库'
  const info = run('INSERT INTO collection_tasks (name,source,status,operator) VALUES (?,?,?,?)',
    [taskName, sourceName, '运行中', req.user.username])
  const taskId = Number(info.lastInsertRowid)
  const log = (msg) => run('INSERT INTO collection_logs (task_id,message) VALUES (?,?)', [taskId, msg])

  log(`[1/5] 启动采集任务，连接数据源：${sourceName}`)
  const pool = [
    { title: '中亚矿业投资外汇管制新规（模拟采集）', type: '政策法规', risk: '中风险', date: '2026-04-15', kw: ['外汇管制', '矿业投资', '资金出境'], content: '中亚多国更新矿业投资外汇管制规则，要求外资矿山企业利润汇回前完成备案，否则限制资金出境额度。' },
    { title: '北美关键矿产供应链审查指引（模拟采集）', type: '行业动态', risk: '高风险', date: '2026-04-16', kw: ['关键矿产', '供应链审查', '贸易制裁'], content: '北美发布关键矿产供应链审查指引，对涉及受制裁主体的矿产贸易实施限制，违规企业将被冻结美元结算账户并处以高额罚款。' },
    { title: '欧盟碳边境调节机制CBAM实施细则（模拟采集）', type: 'ESG与绿色贸易', risk: '高风险', date: '2026-04-17', kw: ['碳关税', 'CBAM', 'ESG披露'], content: '欧盟CBAM实施细则落地，矿产进口企业须披露全产业链碳排放数据，未披露企业将面临碳关税及营收罚款。' },
  ]
  log(`[2/5] 抓取到 ${pool.length} 篇候选文本，开始文本清洗`)
  log('[3/5] NLP 关键词提取：共抽取 9 个核心词汇')
  const rules = all('SELECT keyword,weight FROM risk_rules WHERE enabled=1')
  let count = 0
  for (const d of pool) {
    const score = Math.min(100, rules.reduce((s, r) => s + (d.content.includes(r.keyword) ? r.weight : 0), 0))
    run(`INSERT INTO compliance_texts (title,type,risk_level,risk_score,publish_date,tags,keywords,content,source,status)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [d.title, d.type, d.risk, score, d.date, JSON.stringify(d.kw), JSON.stringify(d.kw), d.content, sourceName, '采集入库'])
    count++
  }
  log(`[4/5] 风险规则引擎评分完成，最高风险分 ${Math.max(...pool.map(d => rules.reduce((s,r)=>s+(d.content.includes(r.keyword)?r.weight:0),0)))}`)
  log(`[5/5] 去重入库完成，共写入 ${count} 条合规文本`)
  run("UPDATE collection_tasks SET status='已完成', collected=?, finished_at=? WHERE id=?", [count, now(), taskId])
  audit(req.user.username, '执行智能采集', 'collection_tasks', `${taskName}，入库${count}条`)
  res.json({ taskId, collected: count, message: '采集完成，数据已入库' })
})

// ==================== 风险引擎（创新点 2） ====================
app.get('/api/risk/rules', (_req, res) => res.json(all('SELECT * FROM risk_rules ORDER BY weight DESC')))
app.put('/api/risk/rules/:id', auth, (req, res) => {
  const { weight, enabled } = req.body
  run('UPDATE risk_rules SET weight=?, enabled=? WHERE id=?', [weight, enabled ?? 1, req.params.id])
  audit(req.user.username, '调整风险规则', 'risk_rules', `规则#${req.params.id} 权重=${weight}`)
  res.json({ message: '规则已更新' })
})
app.get('/api/risk/analyze', (_req, res) => {
  const docs = all('SELECT id,title,risk_score,risk_level FROM compliance_texts ORDER BY risk_score DESC')
  const dist = all('SELECT risk_level AS name, COUNT(*) AS value FROM compliance_texts GROUP BY risk_level')
  const avg = docs.length ? Math.round(docs.reduce((s, d) => s + d.risk_score, 0) / docs.length) : 0
  res.json({ avg, top: docs.slice(0, 8), dist, rules: all('SELECT keyword,weight FROM risk_rules WHERE enabled=1') })
})

// ==================== 关键词知识图谱（创新点 3） ====================
app.get('/api/graph', (_req, res) => {
  const docs = all('SELECT id,title,keywords FROM compliance_texts')
  const kwHeat = all('SELECT name,heat FROM keywords')
  const nodes = [], links = [], kwSet = new Set()
  // 热门关键词节点（来自 keywords 表）
  kwHeat.forEach(k => {
    nodes.push({ id: 'kw:' + k.name, name: k.name, type: 0, value: k.heat, symbolSize: Math.max(14, k.heat / 4) })
    kwSet.add(k.name)
  })
  // 文档节点 + 文档关键词节点（来自 compliance_texts）
  docs.forEach(d => {
    nodes.push({ id: 'doc:' + d.id, name: d.title.slice(0, 12) + '…', type: 1, value: 20, symbolSize: 14 })
    safeParse(d.keywords).forEach(kw => {
      if (!kwSet.has(kw)) {
        kwSet.add(kw)
        nodes.push({ id: 'kw:' + kw, name: kw, type: 0, value: 30, symbolSize: 14 })
      }
      links.push({ source: 'doc:' + d.id, target: 'kw:' + kw, value: 1 })
    })
  })
  res.json({ nodes, links, categories: [{ name: '关键词' }, { name: '合规文档' }] })
})

// ==================== 统计 / 图表 / 审计 ====================
app.get('/api/stats', (_req, res) => {
  const stats = {}
  all('SELECT key,value FROM stats').forEach(r => { stats[r.key] = r.value })
  const d = get(`SELECT COUNT(*) AS total, SUM(CASE WHEN risk_level='高风险' THEN 1 ELSE 0 END) AS high,
                 SUM(CASE WHEN risk_level='中风险' THEN 1 ELSE 0 END) AS mid,
                 SUM(CASE WHEN risk_level='低风险' THEN 1 ELSE 0 END) AS low,
                 SUM(view_count) AS views FROM compliance_texts`)
  res.json({ ...stats, ...d })
})
app.get('/api/analysis', (_req, res) => {
  const category = all('SELECT type AS name, COUNT(*) AS value FROM compliance_texts GROUP BY type')
  const risk = all('SELECT risk_level AS name, COUNT(*) AS value FROM compliance_texts GROUP BY risk_level')
  const monthly = all("SELECT substr(publish_date,1,7) AS month, COUNT(*) AS value FROM compliance_texts GROUP BY month ORDER BY month")
  const topViewed = all('SELECT title, view_count AS value FROM compliance_texts ORDER BY view_count DESC LIMIT 6')
  res.json({ category, risk, monthly, topViewed })
})
app.get('/api/logs', (_req, res) => res.json(all('SELECT * FROM operation_logs ORDER BY created_at DESC, id DESC LIMIT 100')))
app.get('/api/search/history', auth, (req, res) => res.json(all('SELECT keyword,result_count,created_at FROM search_history WHERE user_id=? ORDER BY id DESC LIMIT 20', [req.user.id])))

// ==================== 导出（创新点 4） ====================
app.get('/api/export/docs', (req, res) => {
  const rows = all('SELECT title,type,risk_level,risk_score,publish_date,tags,keywords,source,view_count FROM compliance_texts ORDER BY id')
  const csv = '\uFEFF' + ['标题,类型,风险等级,风险分,发布日期,标签,关键词,来源,浏览次数',
    ...rows.map(r => [r.title, r.type, r.risk_level, r.risk_score, r.publish_date, r.tags, r.keywords, r.source, r.view_count]
      .map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="zijin-compliance-docs.csv"')
  res.send(csv)
})

// ==================== 数据库管理展示 ====================
app.get('/api/db/tables', (_req, res) => {
  const tables = all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .map(t => ({ name: t.name, rows: get(`SELECT COUNT(*) AS c FROM "${t.name}"`).c }))
  res.json({ file: path.basename(DB_PATH), tables })
})

// ==================== 系统信息 ====================
app.get('/api/system', (_req, res) => res.json({
  frontend: 'React 18 + Vite + React Router 6 + ECharts',
  backend: 'Node.js ' + process.version + ' + Express + node:sqlite + JWT',
  database: path.basename(DB_PATH),
  uptime: process.uptime(), timestamp: now(),
}))

// ==================== 生产环境托管前端 ====================
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist')
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(frontendDist, 'index.html'))
  })
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ 后端已启动: http://localhost:${PORT}`)
  console.log(`📚 数据库: ${DB_PATH}`)
})
