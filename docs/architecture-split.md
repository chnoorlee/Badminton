# 三端一门 · 架构拆分说明

目标:把当前"一个 Next App 装全部"逐步拆成 **两个小程序 + 一个云端服务端** 三个可独立部署单元。
本文件是拆分的**权威映射表**:谁属于哪个单元、代码在哪、后续怎么独立出去。

## 单元总览

| 单元 | 是什么 | 面向 | 部署形态 |
|---|---|---|---|
| ① 消费者小程序(C 端) | 门户 INDEX + 用户端卡片 + 天梯/装备/赛事/定场 | 球友 | 抖音小程序 |
| ② 场馆端小程序(B 端) | 场地/教练/竞赛/裁判计分 | 场馆运营 | 独立小程序(与①并行) |
| ③ 云端服务端 | FastAPI + Ollama + 数据库 + 爬虫 + 运营后台 | 平台方 / 三端共用后端 | 云服务器 |

> 命名注意:产品语境的"服务端"= ③ 云端后端基础设施(= 技术后端 FastAPI),**不是**某个前端页面。

## 前端:Next 路由组映射(URL 不变)

已用 Next 路由组 `app/(xxx)/` 物理隔离三单元(括号组不影响 URL):

```
app/
├─ layout.tsx · globals.css · favicon        # 根级共享
├─ api/health/route.ts                        # 基础设施(健康检查)
│
├─ (consumer)/     ← ① 消费者小程序
│   ├─ page.tsx        /            门户 INDEX(rebuild/portal.tsx)
│   ├─ user/           /user        用户端信息流卡片(rebuild/feed/*)
│   ├─ booking/        /booking     定场(rebuild/booking/*)
│   ├─ rank/           /rank        天梯榜
│   ├─ shop/           /shop        装备选购
│   ├─ tournament/     /tournament  羽坛赛事
│   └─ map/            /map         附近球馆地图
│
├─ (venue)/        ← ② 场馆端小程序
│   └─ venue/          /venue/*     场地/教练/竞赛/裁判计分(rebuild/venue/*)
│
└─ (platform)/     ← ③ 平台运营后台(随云端部署,不进小程序)
    └─ ops/            /ops         跨馆运营总控(rebuild/ops/*)
```

实现代码都在 `rebuild/<模块>/`,`app/**/page.tsx` 只是 `export { default } from "@/rebuild/..."` 的**路由壳**。
因用 `@/` 别名引用,移动 app 下位置**不影响 import**。

## 后端:云端服务端(③)

`rebuild/server/`(FastAPI,默认 :8077),三端共用:

- 数据后端:`repo.py` 双后端(SQLite 默认 / SQL Server),表由 `*_repo.py` 的 `init_*()` 幂等建。
- 决策:`ollama_client.py`(qwen2.5:3b @ :11434)+ `agent.py`。
- 业务路由:`venue_routes`(场馆+**定场** `/venue/booking/*`、`/venue/bookings`)、`rank_routes`、`shopping_routes`、`tour_routes`、`/feed/*`。
- 爬虫脚本:`*_crawler.py`(装备 4 品牌 + 赛事 + BWF)。

前端连后端:`NEXT_PUBLIC_FEED_API`(默认 `http://localhost:8077`)。

## 后续独立部署路径(拆分收尾时做)

1. **①/② 转小程序**:各自路由组 + `rebuild/` 对应目录抽成独立小程序工程(Taro / uni-app 或抖音原生);两者共享 `rebuild/server` 后端 API。
2. **③ 上云**:`rebuild/server` + Ollama + 数据库 + 爬虫计划任务部署到云服务器;`/ops` 作为独立 Web 一起部署。
   - 目标机:阿里云 Windows Server(RDP 部署;当前本机后台先跑,暂不上云)。
3. **配置**:小程序侧把 `NEXT_PUBLIC_FEED_API` 指向云端后端公网地址;后端 CORS 放行小程序域名。

## 现状(2026-07)

- 三单元已在同一仓库内用路由组 + 目录逻辑隔离,URL 全部不变、验证 9 条路由均 200。
- 后端在**本机后台**运行(conda base 的 uvicorn,:8077),Ollama/SQL Server 就绪。**暂不上阿里云。**
