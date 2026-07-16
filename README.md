# 🏸 羽球 App（Badminton Super-App）

> 最后更新:**2026-07-17** · 分支 `Branch-for-merge-to-main-CHECKPOINT`

一个羽毛球垂直应用,采用「**三端一门 + 云端服务端**」架构。本文件说明**完整运行环境**,让任何人拿到仓库都能跑起来。

---

## 一、这是什么(架构总览)

```
① 消费者小程序(C 端)   门户INDEX + 用户端信息流卡片 + 天梯/装备/赛事/定场/教学
② 场馆端小程序(B 端)   场地 / 教练 / 竞赛 / 裁判计分
③ 平台运营后台           跨馆运营总控(/ops,独立 Web)
──────────────────────────────────────────────
④ 云端服务端(三端共用)  FastAPI + Ollama + 数据库 + 爬虫
```

当前**代码仍在同一仓库内**,用 Next 路由组 `app/(consumer|venue|platform)/` 逻辑隔离,URL 不变。
详见 [`docs/architecture-split.md`](docs/architecture-split.md)。

---

## 二、技术栈 & 版本

| 层 | 技术 | 版本 / 说明 |
|---|---|---|
| **前端** | Next.js (App Router, Turbopack) | **16.2.6** |
| | React / React-DOM | 19.2.4 |
| | TypeScript | ^5 |
| | Tailwind CSS | ^4 + tw-animate-css |
| | UI | shadcn / base-ui / lucide-react |
| | 云数据 | @supabase/ssr + supabase-js(部分页面) |
| **后端** | FastAPI | >=0.110 |
| | Uvicorn | >=0.29 |
| | Pydantic | >=2.6 |
| | httpx | >=0.27(调 Ollama + 爬虫) |
| **本地 LLM** | Ollama | 模型 `qwen2.5:3b` |
| **数据库** | SQLite(默认) | 文件 `rebuild/server/data/feed.db` |
| | SQL Server(可选) | `FEED_BACKEND=mssql`,需 pyodbc + ODBC Driver 18 |
| **爬虫** | httpx / Playwright(msedge) | 装备 4 品牌 + 赛事(过 SHA256 PoW 盾) |

### 运行时环境要求
- **Node.js** ≥ 20 + **pnpm**(前端)
- **Python** 3.10+;推荐 **conda base**(仓库用 `C:\ProgramData\anaconda3` 的 python)
- **Ollama** 已安装并 `ollama pull qwen2.5:3b`(用户端信息流决策需要)
- (可选)**SQL Server** + ODBC Driver 18;不装则默认走 SQLite,零配置
- (可选)**Playwright msedge**:`python -m playwright install msedge`(仅跑爬虫时)
- 操作系统:开发在 **Windows 11**;云端目标 **Windows Server**(RDP 部署)

---

## 三、端口一览

| 服务 | 地址 | 说明 |
|---|---|---|
| 前端 Next | `http://localhost:3000` | 用户访问入口 |
| 后端 FastAPI | `http://127.0.0.1:8077` | 三端共用 API |
| Ollama | `http://localhost:11434` | 本地大模型 |
| SQL Server | `localhost:1433` | 可选(默认用 SQLite) |
| Supabase | 云端(见 `.env.local`) | 部分页面数据 |

---

## 四、跑起来

### 1) 后端(FastAPI,先起)
```bash
# 在 rebuild/server 目录
conda activate base
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8077
# 自检:GET http://127.0.0.1:8077/health  → {"ok":true,"ollama":true,"model":"qwen2.5:3b"}
```

### 2) 前端(Next)
```bash
pnpm install
pnpm dev            # http://localhost:3000
```

> ⚠️ **本机代理注意**:若挂了 Clash/TUN 系统代理,测 `localhost` 服务要用 `-NoProxy`(PowerShell)或 `trust_env=False`(httpx),否则本机请求会被代理拦截。国内环境优先用国内镜像(pip 清华源等)。

---

## 五、环境变量

**前端** `.env.local`
```
NEXT_PUBLIC_SUPABASE_URL=...        # Supabase 项目地址
NEXT_PUBLIC_SUPABASE_ANON_KEY=...   # Supabase anon key
NEXT_PUBLIC_FEED_API=http://localhost:8077   # 后端地址(默认即此,可省)
```

**后端**(环境变量,均有默认值)
```
FEED_BACKEND=sqlite | mssql         # 默认 sqlite
FEED_DB=<path>                      # sqlite 库路径,默认 rebuild/server/data/feed.db
MSSQL_SERVER / MSSQL_DB             # mssql 时,默认 localhost / badminton
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5:3b
```

---

## 六、目录结构

```
app/                     Next 路由(路由组隔离三端,URL 不变)
  (consumer)/            门户 / 信息流 / 定场 / 天梯 / 装备 / 赛事 / 教学 / 地图
  (venue)/venue/         场馆端
  (platform)/ops/        平台运营后台
  api/health/            健康检查
rebuild/                 各模块前端实现(app 下 page.tsx 只是 re-export 的路由壳)
  feed/ booking/ coaching/ shop/ rank/ tournament/ venue/ ops/ portal.tsx
  server/                FastAPI 后端
    app/                 main + 各模块 routes/repo/schemas + *_crawler.py
    data/feed.db         SQLite 数据(含已爬的赛事/装备等)
    requirements.txt     后端依赖
    tournament_crawl_all_sample.py   全站赛事爬虫(样例,手动跑)
    bench_full_data.py   全量数据接口基准(输出 logs/perf_full.log)
docs/architecture-split.md   三单元拆分说明
```

---

## 七、爬虫(数据来源)

数据靠自建爬虫填充,各站反爬不同(详见各 `rebuild/server/app/*_crawler.py`):
- **装备**:YONEX / VICTOR / KUMPOO / 李宁 官网(httpx / Playwright 渲染 / JSON API)
- **赛事**:中羽在线 badmintoncn.com(**SHA256 PoW 盾**,Playwright 过盾取 cookie → httpx 快抓)
- **天梯**:业余 Elo(对局真算)+ 职业 BWF(headless Edge 过 Cloudflare)

**全站赛事爬取**:`python tournament_crawl_all_sample.py`(严格遵守 robots.txt、3s 限速、断点续爬;默认不自动运行,部署后手动跑)。

---

## 八、性能基准

`rebuild/server/bench_full_data.py` 对全部接口计时(单位 tick = 0.1ms),结果见 `rebuild/server/logs/perf_full.log`。
全量数据下 DB 接口普遍 1–16ms;唯一较慢的是 Ollama 决策(LLM 固有开销,与数据量无关)。
