# 紫金矿业跨境合规文本采集可视化平台

React 前端 + Node.js 后端 + SQLite 数据库的前后端分离项目。按老师考核要求重构，并扩展了智能采集、风险评分、知识图谱、操作审计等功能。

## 一、项目目录（严格按老师架构图）

```
xiaozuzuoye-main/
├── frontend/     # React 前端
├── backend/      # Node.js 后端 + 数据库
├── docs/         # 项目文档及个人报告
├── README.md     # 项目说明及线上地址
├── start.bat     # Windows 一键启动脚本（附加便利工具）
├── render.yaml   # Render 部署配置
└── Procfile      # 部署启动配置
```

`frontend/` 与 `backend/` 是前后端分离的两个独立工程，`backend/` 同时负责托管构建后的前端，因此部署后只需一个公网地址即可同时提供页面和接口。

## 二、线上地址（按老师要求提交）

以下三项必须在完成 GitHub push 和 Render 部署后填入，交给老师时缺一不可：

- GitHub 项目地址：`待填写`
- 线上前端 URL：`待填写`，例如 `https://www.zjhegui.club/`
- 后端接口 URL：`待填写`，例如 `https://www.zjhegui.club/api/health`
- 数据库管理工具：DB Browser for SQLite 打开 `backend/data/zijin.sqlite`

说明：老师文档写的是“线上任何用户都能访问的 URL”。如果老师口头要求自购域名，需自行购买域名并在 Render 的 Custom Domains 中绑定；买域名不等于上线，必须配合部署。

## 三、严格对照考核要求

| 老师要求 | 本项目实现 | 状态 |
| --- | --- | --- |
| 用 React 重构，必须 React | React 18 + Vite + React Router 6，9 个 `.jsx` 页面，无任何 Vue 代码 | 符合 |
| 改成前后端应用，不要纯前端 | 前端所有数据经 REST API 从 Node.js 后端获取，前端无静态数据源 | 符合 |
| 后端用 Node.js | Node.js + Express，30 余个 API 接口 | 符合 |
| 必须加数据库 | SQLite，14 张表，后端全程真实读写 | 符合 |
| 运行项目时展示数据库管理工具 | DB Browser 打开 `backend/data/zijin.sqlite`，可现场演示数据变化 | 符合 |
| 每组提交 GitHub 项目地址 | 见第二节，push 后填写 | 待本人填写 |
| 线上任何用户可访问的 URL | 见第二节，部署后填写 | 待本人部署 |
| 后端上线接口 URL | 同域 `/api/...`，如 `/api/health`、`/api/system` | 待本人部署 |
| 每个人都交一份报告 | `docs/个人报告模板.md`，老师模板发下后替换填写 | 待本人填写 |

未实际接入 Node.js 后端或数据库的项目视为未完成技术要求；本项目的前后端与数据库联动均可现场验证。

## 四、四大创新点

1. 智能采集流水线（`/collect`）：一键启动采集任务，后端按“抓取、清洗去重、关键词提取、风险规则评分、入库”五步执行，每步写入 `collection_logs`，任务与结果落库。前端有终端风格执行日志和历史任务表格。
2. 可配置风险评分引擎（`/risk`）：`risk_rules` 表定义关键词权重，后端对文档加权计算风险分（0-100）。前端可在线修改权重并立即重算，全程数据库驱动、可解释、可追溯。
3. 合规知识图谱（`/graph`）：后端根据文档关键词与热门关键词表自动构建力导向图，前端 ECharts 支持拖拽、缩放、悬停高亮关联。
4. 全链路操作审计（`/audit`）：登录、注册、采集、新增文档、收藏、评论、规则调整等关键操作写入 `operation_logs`，前端时间线展示 + 数据库表实时行数 + CSV 导出。

其他增强：JWT 登录注册与角色权限、文档收藏与评论、相关文档推荐、多条件筛选、搜索历史、统计看板、系统信息接口。

## 五、本地运行

环境：Node.js 版本不低于 22.5（后端使用 Node 内置 SQLite 模块），Python 3 仅用于重新生成数据库。

```bash
npm run install:all   # 安装前后端依赖
npm run seed          # 重新生成数据库（仓库已自带，一般不需要执行）
npm run build         # 构建前端
npm start             # 启动后端，同源托管前端，一个端口访问全部
```

打开 `http://localhost:3001`。开发模式：终端一执行 `npm run dev:server`，终端二执行 `npm run dev:client`（5173，API 自动代理到 3001）。

演示账号：`admin / admin123`（管理员）、`researcher / 123456`（研究员），登录弹窗可一键填入。

### 在 VSCode 中打开并运行

1. 解压 zip 后，用 VSCode 打开解压出来的整个文件夹（例如 `xiaozuzuoye-main`），不要只打开单个文件。
2. 打开 VSCode 集成终端（`Ctrl + `），输入 `node -v` 确认版本不低于 22.5。
3. 双击根目录的 `start.bat`（或在终端执行 `.\start.bat`）。它会自动安装依赖、构建前端、启动服务并打开浏览器。
4. 浏览器访问 `http://localhost:3001`。若没有自动打开，手动输入该地址。
5. 停止服务：在终端按 `Ctrl + C`。

如果 `start.bat` 闪退，在 VSCode 终端里手动依次执行：`npm run install:all`、`npm run build`、`npm start`。

## 六、API 接口清单

认证：`POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`

文档：`GET /api/docs`（分类/风险/排序/搜索）、`GET /api/docs/:id`（详情+评论+相关推荐）、`POST /api/docs`

收藏评论：`GET /api/favorites`、`POST /api/favorites/:id`、`POST /api/comments/:id`

智能采集：`GET /api/collection/tasks`、`POST /api/collection/run`

风险引擎：`GET /api/risk/rules`、`PUT /api/risk/rules/:id`、`GET /api/risk/analyze`

图谱图表：`GET /api/graph`、`GET /api/keywords`、`GET /api/stats`、`GET /api/analysis`

审计导出：`GET /api/logs`、`GET /api/search/history`、`GET /api/export/docs`

数据库：`GET /api/db/tables`、`GET /api/system`、`GET /api/health`

## 七、上传 GitHub 与部署上线

### 上传 GitHub

```bash
git init
git add .
git commit -m "React+Node.js+SQLite 前后端分离项目"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

### Render 部署

New Web Service，连接仓库，Build Command 填写：

```
npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend
```

Start Command 填写：

```
npm start --prefix backend
```

环境变量：`NODE_VERSION=22`、`PORT=10000`。仓库自带 `render.yaml`，可自动识别。

部署后得到如 `https://zijin-compliance.onrender.com` 的地址：

- 前端 URL：`https://zijin-compliance.onrender.com/`
- 后端接口 URL：`https://zijin-compliance.onrender.com/api/health`
- 系统信息：`https://zijin-compliance.onrender.com/api/system`

Railway 部署方式：New Project，从 GitHub 仓库部署，Build/Start Command 同上，然后在 Settings、Networking 里生成域名。

### 绑定自购域名

在 Render 服务 Settings、Custom Domains 中添加 `www.你的域名.com`，然后在域名注册商的 DNS 解析中添加：

| 主机记录 | 类型 | 记录值 |
| --- | --- | --- |
| `www` | CNAME | `xxx.onrender.com` |
| `@` | A | `216.24.57.1` |

同时删除所有 AAAA 记录。回到 Render 点 Verify，状态变绿后自动签发 HTTPS 证书。海外 Render 服务器不需要 ICP 备案，但 `.cn` 及国内注册商购买的域名仍需完成实名认证。

## 八、给老师演示数据库

1. 用 DB Browser for SQLite 打开 `backend/data/zijin.sqlite`，可见 14 张表，含老师截图中的 `compliance_texts`、`tasks`、`theses`、`users`、`versions`。
2. 现场演示联动：登录，在资料库点“查看详情”（浏览数加一），收藏或发评论，在智能采集页启动采集（新增三条文档），在风险引擎调整规则权重，刷新 DB Browser，可看到 `compliance_texts`、`favorites`、`comments`、`collection_tasks`、`operation_logs` 表数据变化。
3. 打开 `/api/db/tables` 看后端返回的表清单和行数，`/api/logs` 看审计日志，`/api/export/docs` 导出 CSV。

## 九、报告与文档

`docs/` 目录包含：

- `项目文档.md`：技术栈、架构、数据库表、接口说明。
- `个人报告模板.md`：每位组员填写，老师模板发下后按模板替换。
- `答辩演示脚本.md`：现场演示顺序和讲解要点。

每人报告建议包含：个人分工、技术栈、关键实现、运行截图（首页、四大创新页面、DB Browser、线上 URL、GitHub 仓库）、总结与收获。

## 十、验证结果

- 9 个前端页面路由全部返回 200，30 余个 API 正常响应。
- 登录、发评论、收藏、改规则、智能采集全链路测试通过，数据经 Python 直读 SQLite 确认落盘。
- 知识图谱 63 节点 40 边，CSV 导出 12 行，审计日志记录完整。
- 数据库已重置为干净交付状态：12 篇文档、2 个采集任务、3 条评论、3 条收藏、3 条审计日志。
