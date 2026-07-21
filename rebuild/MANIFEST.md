# Rebuild —— 所有代码都在这个文件夹

本次 rebuild 的**全部实现**都集中在 `rebuild/`。`app/` 下只剩 Next 强制要求的路由壳（每个 `page.tsx` 就一行 `export { default } from "@/rebuild/..."`，不含逻辑）。

```
rebuild/
├── feed/                用户端(C 端 · 信息流卡片)
│   ├── types.ts             卡片契约(CardEntry/Hook/…)
│   ├── feed-api.ts          调 /feed/decide、/feed/feedback
│   ├── card-shell.tsx       顶层:decide + 全互通跳转 + 观看时长埋点 + 搜索
│   ├── feed-card.tsx        单卡渲染(钩子/chips/CTA)  ← 卡片视觉在这
│   └── mini-program-entry.tsx  进小程序入口(mock,待接抖音 deeplink)
├── venue/               场馆端(B 端 · 管理台)
│   ├── api.ts               场馆端 API 客户端 + 类型
│   ├── overview.tsx         概览(四模块统计)
│   ├── layout.tsx           导航
│   ├── courts.tsx           场地管理
│   ├── coaches.tsx          教练管理
│   ├── competitions.tsx     竞赛管理(分制 + 局数可调)
│   └── referee.tsx          裁判计分台(记分牌 + 得分按钮 + 撤销)
├── server/              服务端(FastAPI + Ollama + SQL Server)
│   ├── app/main.py          入口 + 路由挂载
│   ├── app/agent.py         feed 决策(意图/选卡/兜底)     ← LLM prompt、直达阈值
│   ├── app/ollama_client.py Ollama 客户端               ← 模型名(qwen2.5:3b)
│   ├── app/scoring.py       三层打分                     ← 打分权重、content_bias 三锚点
│   ├── app/repo.py          双后端持久化(SQLite/SQL Server)
│   ├── app/cards.py         用户端卡片目录               ← 卡片钩子数据、关键词、deeplink
│   ├── app/schemas.py       feed 契约
│   ├── app/venue_schemas.py 场馆端契约                   ← 得分原因按钮、分制、局数
│   ├── app/venue_repo.py    场馆端数据 + 计分引擎(事件重放)
│   └── app/venue_routes.py  场馆端 API 路由
└── tools/
    └── card-tuner.html      卡片母版调节器(体育风黑白红 6:3:1)

app/  ← Next 硬性要求，只留路由壳(一行 re-export)
├── page.tsx                 → rebuild/feed/card-shell(CardShell)
└── venue/**/page.tsx        → rebuild/venue/*
```

> 注:`app/page.tsx` 还引用了 `@/components/layout/iphone-frame`(旧版工程的手机外壳,非本次 rebuild),故保留。`lib/` 下 supabase/courts/map-geo 等也是旧版遗留。

## 数据库（SQL Server · `badminton` 库）
用户端: `feedback` / `user_pref` / `content_bias`
场馆端: `venue_court` / `coach` / `competition` / `game_match` / `score_event`

## ▶️ 启动（重启电脑后）
```powershell
Start-Service MSSQLSERVER                             # 1. SQL Server(管理员)
& "E:\Ollama\.main\ollama.exe" serve                 # 2. Ollama
$env:FEED_BACKEND='mssql'                             # 3. 后端(从 rebuild\server)
conda run -n base python -m uvicorn app.main:app --app-dir E:\combat\Hackerson_Combat\rebuild\server --port 8077
pnpm dev                                              # 4. 前端 → localhost:3000 · /venue
```
> 本机挂系统代理,命令行测 localhost 要 `-NoProxy` / `curl --noproxy "*"`。
