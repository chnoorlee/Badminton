# 环境与运行要求（Requirements）

羽毛球 AI 助手 —— 一套「Next.js 前端 + FastAPI 服务端 + 本地 LLM(Ollama)」的全栈应用。
本文件说明**跑起来需要装什么、配什么环境变量、怎么启动**。产品需求见 [`docs/request.md`](docs/request.md)。

> 开发环境为 Windows 11 + PowerShell。SQL Server 走 Windows 认证是 Windows-only；
> 其余部分（SQLite 后端、前端、Ollama）在 macOS / Linux 同样可跑。

---

## 1. 组件总览

| 层 | 技术 | 端口 | 是否必需 |
|---|---|---|---|
| 前端 | Next.js 16 · React 19 · Tailwind 4 · shadcn | 3000 | ✅ |
| 服务端 | FastAPI · Uvicorn (Python) | 8077 | ✅ |
| LLM | Ollama · `qwen2.5:3b` | 11434 | ✅（feed 决策/文案）|
| 数据库 | SQLite（默认，零配置） / SQL Server（可选） | — | ✅（默认 SQLite）|
| 爬虫 | Playwright (msedge) + httpx | — | ⬜ 可选（装备/赛事数据采集）|

前端通过 `NEXT_PUBLIC_FEED_API`（默认 `http://localhost:8077`）访问服务端。

---

## 2. 软件版本要求

**前端**
- Node.js ≥ 20
- pnpm ≥ 9（本仓库用 pnpm，勿用 npm/npx —— 见 `.claude/settings.json` 已 deny）

**服务端**
- Python ≥ 3.10（开发用 conda `base`）
- 依赖见 [`rebuild/server/requirements.txt`](rebuild/server/requirements.txt)

**LLM**
- [Ollama](https://ollama.com/)，并已 `ollama pull qwen2.5:3b`

**可选**
- SQL Server（Express 即可）+ ODBC Driver 18 for SQL Server —— 仅 `FEED_BACKEND=mssql` 时
- Playwright + msedge —— 仅跑爬虫时

---

## 3. 安装

```bash
# 前端依赖
pnpm install

# 服务端依赖（在 rebuild/server 下）
pip install -r rebuild/server/requirements.txt          # 用清华源更快: -i https://pypi.tuna.tsinghua.edu.cn/simple

# LLM 模型
ollama pull qwen2.5:3b

# 可选：SQL Server 后端
pip install pyodbc
# 可选：爬虫
pip install playwright && python -m playwright install msedge
```

---

## 4. 环境变量

复制 `.env.example` 为 `.env.local` 并按需填写。

**前端（`.env.local`）**

| 变量 | 默认 | 说明 |
|---|---|---|
| `NEXT_PUBLIC_FEED_API` | `http://localhost:8077` | 服务端地址 |
| `NEXT_PUBLIC_SUPABASE_URL` | — | 旧版遗留，当前流程非必需 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | — | 同上 |

**服务端（进程环境变量）**

| 变量 | 默认 | 说明 |
|---|---|---|
| `FEED_BACKEND` | `sqlite` | `sqlite`（零配置）或 `mssql` |
| `MSSQL_SERVER` | `localhost` | 仅 mssql |
| `MSSQL_DB` | `badminton` | 仅 mssql |
| `MSSQL_DRIVER` | `ODBC Driver 18 for SQL Server` | 仅 mssql |
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama 地址 |

---

## 5. 启动（默认 SQLite，跨平台）

```bash
# 1) Ollama
ollama serve

# 2) 服务端（默认 SQLite，无需数据库）—— 在 rebuild/server 目录
uvicorn app.main:app --app-dir rebuild/server --port 8077

# 3) 前端
pnpm dev            # → http://localhost:3000   （场馆端在 /venue）
```

**Windows + SQL Server 版启动**（本机原始环境，供参考）

```powershell
Start-Service MSSQLSERVER                              # 管理员
ollama serve
$env:FEED_BACKEND='mssql'
uvicorn app.main:app --app-dir rebuild/server --port 8077
pnpm dev
```

> ⚠️ 本机若挂了系统代理，命令行测 `localhost` 需加 `-NoProxy` / `curl --noproxy "*"`，否则请求被代理吞掉。

---

## 6. 数据库

- **SQLite（默认）**：文件 `rebuild/server/data/feed.db`。**仓库已附带一份从 SQL Server `badminton` 库导出的数据快照**（21 表 / 约 6200 行），clone 后用默认后端即可直接跑、带真实数据，无需 SQL Server。首次启动时应用会 `CREATE TABLE IF NOT EXISTS`（已存在则跳过）。
- **SQL Server**：库名 `badminton`，Windows 认证。表：
  - 用户端 `feedback` / `user_pref` / `content_bias`
  - 场馆端 `venue_court` / `coach` / `competition` / `game_match` / `score_event`
  - 天梯/装备/赛事另有若干表（注册表驱动自动 DDL）
- 造测试数据：`rebuild/server/` 下的 `seed_test_data.py` / `gen_matches.py` / `assign_players.py`。

---

## 7. 目录速览

```
app/            Next.js 路由壳（每个 page.tsx 一行 re-export，逻辑在 rebuild/）
rebuild/        本项目全部实现（前端组件 + server/）
  ├─ feed/ venue/ rank/ tournament/ shop/   各端前端
  └─ server/    FastAPI 服务端（app/ 下路由 + 爬虫 + 打分/决策）
components/ lib/ supabase/   旧版遗留（手机外壳、supabase client 等）
demo/           静态 HTML 演示页
docs/           产品文档（PRD、技术文档、赛题）
public/         静态资源（含 public/shop 爬来的装备图 ~65MB）
```

---

## 8. 不进版本库的东西（已在 `.gitignore`）

`node_modules/` · `.next/` · `__pycache__/` · `.env*`（除 `.env.example`）·
`*.db`（**例外**：`rebuild/server/data/feed.db` 数据快照随库提交）· **`rebuild/server/data/` 其余内容**（含浏览器登录态 `edge_profile/`、`bdcn_cookies.json` 等，**含个人登录凭据，切勿提交**）。
