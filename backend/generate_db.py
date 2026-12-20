# -*- coding: utf-8 -*-
"""
生成 zijin.sqlite 数据库文件（增强版：包含用户、审计、采集任务、风险规则等）。
运行： python generate_db.py
"""
import sqlite3
import os
import json
import hashlib

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "zijin.sqlite")
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

# 动态删除所有已存在的表（幂等，兼容 WAL 模式与中断残留）
existing = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
for t in existing:
    if t != "sqlite_sequence":
        cur.execute(f'DROP TABLE IF EXISTS "{t}"')
conn.commit()
cur.execute("PRAGMA wal_checkpoint(TRUNCATE)")
conn.commit()

cur.executescript("""
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT '研究员',
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE compliance_texts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  risk_score INTEGER DEFAULT 0,
  publish_date TEXT NOT NULL,
  tags TEXT NOT NULL,
  keywords TEXT NOT NULL,
  content TEXT NOT NULL,
  source TEXT DEFAULT '公开政策库',
  status TEXT DEFAULT '已入库',
  view_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE keywords (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  heat INTEGER NOT NULL,
  category TEXT DEFAULT '合规风控'
);

CREATE TABLE stats (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL,
  label TEXT
);

CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  status TEXT DEFAULT '完成',
  owner TEXT DEFAULT 'ZIJINZIJIN',
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE collection_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT DEFAULT '运行中',
  collected INTEGER DEFAULT 0,
  operator TEXT DEFAULT 'admin',
  created_at TEXT DEFAULT (datetime('now','localtime')),
  finished_at TEXT
);

CREATE TABLE collection_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER,
  message TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  doc_id INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE(user_id, doc_id)
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  doc_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE operation_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  action TEXT NOT NULL,
  target TEXT,
  detail TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE risk_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  keyword TEXT NOT NULL,
  weight INTEGER NOT NULL,
  category TEXT,
  enabled INTEGER DEFAULT 1
);

CREATE TABLE search_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  keyword TEXT,
  result_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE theses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  author TEXT,
  year INTEGER,
  summary TEXT
);

CREATE TABLE versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT NOT NULL,
  description TEXT,
  released_at TEXT DEFAULT (datetime('now','localtime'))
);
""")

def pwd_hash(p):
    return hashlib.sha256(("zijin_salt_" + p).encode()).hexdigest()

# 默认管理员账号 admin / admin123
cur.execute("INSERT INTO users (username,password_hash,role) VALUES (?,?,?)",
            ("admin", pwd_hash("admin123"), "管理员"))
cur.execute("INSERT INTO users (username,password_hash,role) VALUES (?,?,?)",
            ("researcher", pwd_hash("123456"), "研究员"))

docs = [
    ("东南亚海外镍矿跨境资金与矿业税务监管新政解读（2026）", "政策法规", "中风险", "2026-03-12",
     ["东南亚矿区", "矿业外汇", "矿山资金结算"], ["海外矿区", "矿业外汇", "矿山资金出境", "矿产出口回款备案"],
     "东南亚多国更新海外矿产投资资金监管规则，针对外资矿山企业利润汇回、矿区设备采购付汇、矿产出口回款做出全新限制。矿山企业需在矿产品出关30日内完成矿业外汇收支备案，未按时备案将限制次年海外矿区投资资金额度。文档覆盖印尼、菲律宾、缅甸、越南四国矿产行业差异化监管细则。", "东南亚矿业监管公报"),
    ("欧盟CSRD企业可持续披露合规完整指南", "ESG与绿色贸易", "高风险", "2026-02-28",
     ["欧盟", "CSRD", "ESG披露", "碳关税"], ["可持续发展", "跨境财报", "绿色合规", "碳排放核算"],
     "欧盟CSRD法案正式全面落地，所有年营收超1.5亿欧元的境外企业进入欧盟市场必须完整披露全产业链碳排放、劳工权益、供应链环保数据。未达标企业将面临全球营收4%的高额罚款，同时限制欧盟境内商品销售权限。", "欧盟官方公报"),
    ("中东海外投资自贸区税务筹划指引", "跨境投资布局", "低风险", "2026-01-15",
     ["中东", "海外投资", "税务筹划", "自贸区"], ["离岸公司", "免税自贸区", "跨境税务", "利润留存"],
     "阿联酋、沙特、卡塔尔自贸区推出外资10年企业所得税全免政策，详细梳理不同国家投资门槛、资本利得税、利润汇回规则与年度合规申报要求，适合制造业、贸易类企业海外布局参考。", "中东投资促进署"),
    ("美国跨境贸易制裁清单企业排查规范", "政策法规", "高风险", "2026-04-02",
     ["美国", "贸易制裁", "进出口风控"], ["实体清单", "跨境贸易", "合规筛查", "美元结算"],
     "更新美国OFAC实体清单排查流程，企业跨境合作前必须完成上下游合作方资质筛查，禁止与清单内主体发生美元结算、货物贸易往来，违规将冻结企业全部美元账户。", "OFAC公告"),
    ("RCEP区域原产地证书跨境通关规则", "行业动态", "低风险", "2026-02-10",
     ["RCEP", "关税减免", "区域贸易"], ["原产地证", "跨境关税", "区域产业链"],
     "RCEP新版原产地证书电子化申报规则落地，区域内商品可享受阶梯式关税减免，企业可线上自助申领证书，简化跨境清关流程，降低东南亚进出口贸易成本。", "RCEP秘书处"),
    ("跨境电商海外仓税务合规管理办法", "企业公告", "中风险", "2026-01-22",
     ["跨境电商", "海外仓", "VAT税务"], ["海外仓储", "跨境零售", "增值税申报"],
     "欧盟、英国海外仓VAT税务新规，所有跨境电商企业必须在仓储所在国注册本地税号，按月申报销售增值税，未注册税号货物将被海关扣留销毁。", "欧盟税务海关总司"),
    ("澳洲境外投资外资审查新规解读", "跨境投资布局", "中风险", "2026-03-05",
     ["澳大利亚", "外资审查", "海外并购"], ["境外投资", "并购审批", "产业准入限制"],
     "澳大利亚外资审查委员会下调敏感产业投资审批门槛，矿产、能源、通信行业外资并购无论金额大小均需前置审批，审批周期延长至90个工作日。", "澳大利亚FIRB"),
    ("全球供应链劳工权益合规标准白皮书", "ESG与绿色贸易", "中风险", "2026-02-18",
     ["供应链", "劳工权益", "海外工厂"], ["供应链风控", "劳工合规", "境外工厂审计"],
     "国际商会发布全球供应链劳工合规统一标准，海外代工厂需提供工时、薪资、劳保完整台账，跨国采购企业需每年完成现场审计，不合规将终止长期合作。", "国际商会ICC"),
    ("新加坡跨境资金池运营管理政策", "企业公告", "低风险", "2026-04-10",
     ["新加坡", "资金池", "跨境资金归集"], ["跨境资金集中运营", "区域财务中心", "外汇归集"],
     "新加坡金融管理局放宽跨国企业区域资金池运营限制，允许集团内境外子公司资金自由归集调拨，简化跨境资金划转审批流程。", "新加坡金管局MAS"),
    ("拉美跨境贸易货币结算风险提示", "行业动态", "中风险", "2026-03-28",
     ["拉美", "货币汇率", "跨境结算"], ["本币结算", "汇率波动", "贸易避险工具"],
     "拉美多国本币汇率大幅波动，企业开展跨境贸易需配套远期结售汇工具，避免短期汇率波动造成大额经营亏损，文档附带主流避险金融工具对比。", "拉美贸易观察"),
    ("跨境数据传输个人信息合规条例（GDPR修订版）", "政策法规", "高风险", "2026-01-08",
     ["欧盟", "GDPR", "跨境数据"], ["个人信息出境", "数据合规", "用户授权管理"],
     "GDPR修订版收紧跨境数据传输要求，企业向欧盟境外传输用户数据必须获取单独书面授权，违规数据泄露最高处以全球年营收5%罚款。", "欧盟数据保护委员会"),
    ("非洲自贸区跨境贸易统一关税框架", "跨境投资布局", "低风险", "2026-02-22",
     ["非洲自贸区", "统一关税", "区域贸易"], ["非洲跨境贸易", "零关税商品目录", "区域产业链布局"],
     "非洲大陆自贸区正式落地统一关税体系，区域内80%商品实现零关税流通，适合轻工、矿产贸易企业开拓非洲市场。", "非盟贸易司"),
]

# 风险评分引擎：根据 risk_rules 权重对每篇文档打分
RULES = [("制裁", 30, "贸易管制"), ("罚款", 25, "法律责任"), ("高风险", 20, "综合"),
         ("冻结", 20, "资金安全"), ("限制", 12, "经营限制"), ("审批", 10, "行政许可"),
         ("备案", 8, "合规义务"), ("披露", 10, "信息透明"), ("税", 5, "税务"), ("关税", 5, "税务")]

for rule in RULES:
    cur.execute("INSERT INTO risk_rules (keyword,weight,category) VALUES (?,?,?)", rule)

for d in docs:
    text = d[6] + "".join(d[4]) + "".join(d[5])
    score = min(100, sum(w for kw, w, _ in RULES if kw in text))
    cur.execute(
        "INSERT INTO compliance_texts (title,type,risk_level,risk_score,publish_date,tags,keywords,content,source) VALUES (?,?,?,?,?,?,?,?,?)",
        (d[0], d[1], d[2], score, d[3], json.dumps(d[4], ensure_ascii=False), json.dumps(d[5], ensure_ascii=False), d[6], d[7])
    )

keywords = [("跨境外汇",96),("ESG合规",82),("海外税务",75),("资金出境",68),
            ("自贸区政策",62),("跨境审计",55),("贸易制裁",48),("供应链风控",42),
            ("碳关税",39),("外资审查",35),("跨境数据",31),("海外仓VAT",28)]
for name, heat in keywords:
    cur.execute("INSERT INTO keywords (name,heat,category) VALUES (?,?,?)", (name,heat,"矿业跨境合规"))

stats = [("totalDocs",126,"已整理合规文档总数"),("policyCount",43,"政策法规文献"),
         ("industryNews",37,"行业企业动态"),("companyAnnounce",26,"上市企业公告"),
         ("coreKeywords",216,"AI提取合规关键词"),("riskAlert",12,"高合规风险预警")]
for k,v,label in stats:
    cur.execute("INSERT INTO stats (key,value,label) VALUES (?,?,?)", (k,v,label))

for title in ["东南亚镍矿资金监管采集","欧盟CSRD披露文本解析","美国制裁清单动态更新","RCEP原产地规则采集"]:
    cur.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
for title,author,year in [("跨境合规文本智能采集与可视化研究","ZIJINZIJIN团队",2026),("海外矿业投资风控模型分析","研究组",2025)]:
    cur.execute("INSERT INTO theses (title,author,year,summary) VALUES (?,?,?,?)", (title,author,year,"平台配套研究成果"))
cur.execute("INSERT INTO versions (version,description) VALUES (?,?)", ("2.0.0","新增用户系统/智能采集/风险引擎/审计日志"))

# 历史采集任务与日志
cur.execute("INSERT INTO collection_tasks (name,source,status,collected) VALUES (?,?,?,?)", ("欧盟政策月度采集","欧盟官方公报","已完成",8))
cur.execute("INSERT INTO collection_tasks (name,source,status,collected) VALUES (?,?,?,?)", ("东南亚矿业法规采集","东南亚矿业监管公报","已完成",6))
cur.execute("INSERT INTO collection_logs (task_id,message) VALUES (?,?)", (1," Start 采集任务，连接数据源"))
cur.execute("INSERT INTO collection_logs (task_id,message) VALUES (?,?)", (1," NLP 关键词提取完成，命中 8 条规则"))
cur.execute("INSERT INTO collection_logs (task_id,message) VALUES (?,?)", (2," 文本去重完成，入库 6 条"))

# 初始评论与收藏（用于演示）
cur.execute("INSERT INTO comments (user_id,doc_id,content) VALUES (?,?,?)", (1,2,"该指南对企业欧盟业务影响很大，建议重点关注碳排放披露部分。"))
cur.execute("INSERT INTO comments (user_id,doc_id,content) VALUES (?,?,?)", (2,4,"制裁清单排查流程已更新，合规部需据此调整尽调 checklist。"))
cur.execute("INSERT INTO comments (user_id,doc_id,content) VALUES (?,?,?)", (1,1,"东南亚矿区的外汇备案时限缩短，需同步更新内部制度。"))
cur.execute("INSERT INTO favorites (user_id,doc_id) VALUES (?,?)", (1,2))
cur.execute("INSERT INTO favorites (user_id,doc_id) VALUES (?,?)", (1,4))
cur.execute("INSERT INTO favorites (user_id,doc_id) VALUES (?,?)", (2,11))

# 初始审计日志
for u,a,t,d in [("admin","登录系统","/api/auth/login","管理员登录成功"),
                ("admin","新增文档","compliance_texts","演示数据初始化"),
                ("researcher","收藏文档","favorites","收藏 GDPR 合规条例")]:
    cur.execute("INSERT INTO operation_logs (username,action,target,detail) VALUES (?,?,?,?)", (u,a,t,d))

conn.commit()
conn.close()
print("数据库已生成:", DB_PATH)
_check = sqlite3.connect(DB_PATH)
_table_count = _check.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").fetchone()[0]
_check.close()
print("文档:", len(docs), "条；风险规则:", len(RULES), "条；数据表:", _table_count, "张")
