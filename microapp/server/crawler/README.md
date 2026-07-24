# 中羽在线（badmintoncn）赛事对阵表爬虫 — 部署与运行

> 给服务器上负责部署的 AI：本文件是唯一操作依据，按顺序执行即可。目标是把中羽在线
> 全站赛事的**系列 / 历届 / 单届名单 / 逐日对阵表**抓全，落入 **SQLite** 数据库。

---

## 0. 这个爬虫在干什么（策略概述）

**四级层次**，逐级下钻：

```
tournament_series.php                 → 赛事系列        (约 120 个)
 └ tournament_series_view.php?id=N     → 该系列历届赛事  (全站约 459 届)
    └ tournament.php?tid=X             → 单届：级别/地点/日期 + 5 项目名单(种子)
       └ tournament_match.php?tid=X&date=D → 逐日对阵表  ← 核心数据
```

**反爬（关键）**：badmintoncn 有 **SHA256 工作量证明盾（PoW，"点击验证"页）**。
攻法 = Playwright 无头浏览器真实点击过盾一次 → 取 `waf_pow`/`waf_cv` cookie →
切 httpx 复用 cookie 快抓；cookie 约 5 分钟失效，抓取中遇 `请稍候`/`点击验证`
会**自动重新过盾**。

**合规**：启动即拉 `robots.txt` 校验（赛事页未被 Disallow 才开爬，命中禁止则中止）；
默认 **3 秒/请求** 限速；只碰 5 类 `tournament*.php`，绝不触碰 `/api /uploads /cbo_*` 等禁止目录。

**健壮**：单页失败重试 3 次、网络错误冷却 10 秒；**断点续爬**——每完成一届写
`tournament_crawl_checkpoint.json`，中断后重跑自动跳过已完成的届。

---

## 1. 目录结构（上传后应是这样）

```
bdcn_crawler_bundle/
├─ README.md                       ← 本文件
├─ requirements.txt
├─ tournament_crawl_all_sample.py  ← 入口：运行这个
├─ db_monitor.py                   ← 可选：可视化监视看板(见 5.1)
└─ app/
   ├─ __init__.py
   ├─ bdcn_crawler.py              ← 爬虫核心（过盾 + 解析）
   ├─ tour_repo.py                 ← 数据层（建表 + 落库，SQLite）
   └─ repo.py                      ← SQLite 连接（已裁剪为纯 SQLite）
```

---

## 2. 环境准备

需要 **Python 3.9+**（有 conda 就用 `conda activate base`）。

```bash
# 进入包目录
cd bdcn_crawler_bundle

# 装依赖
pip install -r requirements.txt

# 装浏览器内核（二选一，见下条“浏览器 channel”）
python -m playwright install chromium      # Linux 服务器 / 无 Edge 时用这个
# 或 Windows 已装 Edge 可跳过，或： python -m playwright install msedge
```

### 浏览器 channel（务必按服务器系统选对）

| 服务器系统 | 怎么做 |
|---|---|
| **Windows**（装了 Edge） | 默认即可，无需设置 |
| **Linux** / 无 Edge | 先 `python -m playwright install chromium`，再运行时设环境变量 `BDCN_BROWSER_CHANNEL=chromium` |

- Linux：`export BDCN_BROWSER_CHANNEL=chromium`
- Windows PowerShell：`$env:BDCN_BROWSER_CHANNEL='chromium'`（仅当没有 Edge 时）

---

## 3. 数据库（SQLite，零配置）

- 默认写到 **`bdcn_crawler_bundle/data/feed.db`**（首次运行自动创建目录和表）。
- 想换路径：设 `FEED_DB` 环境变量指向 `.db` 文件绝对路径。
  - Linux：`export FEED_DB=/data/badminton/feed.db`
  - Windows：`$env:FEED_DB='D:\data\feed.db'`
- 建表全自动，无需手动执行 SQL。生成 4 张表：

| 表 | 内容 | 关键列 |
|---|---|---|
| `tour_series` | 赛事系列 | id, name, url |
| `tour_event` | 历届赛事 | tid, series_id, year, name, level, location, date_start, date_end |
| `tour_entry` | 单届名单/种子 | tid, type, project, player, seed |
| `tour_match` | **逐日对阵表** | tid, match_date, court, project, round, player_a/b, seed_a/b, games_a/b, sets, duration, raw |

---

## 4. 运行

```bash
cd bdcn_crawler_bundle

# ★ 全站全量（约 459 届，耗时 4–6 小时）——这是主目标
python tournament_crawl_all_sample.py

# 可选：只爬某个系列（如世锦赛 id=1）
python tournament_crawl_all_sample.py --series 1

# 可选：只爬某一届
python tournament_crawl_all_sample.py --tid 1527

# 可选：更礼貌的间隔（秒）
python tournament_crawl_all_sample.py --delay 5

# 可选：清空断点从头重爬
python tournament_crawl_all_sample.py --reset
```

### 长时间后台运行（推荐，4–6 小时别占前台）

- **Linux**：
  ```bash
  export BDCN_BROWSER_CHANNEL=chromium
  nohup python tournament_crawl_all_sample.py > crawl.log 2>&1 &
  tail -f crawl.log          # 看进度
  ```
- **Windows PowerShell**：
  ```powershell
  Start-Process -NoNewWindow python "tournament_crawl_all_sample.py" -RedirectStandardOutput crawl.log
  Get-Content crawl.log -Wait -Tail 20
  ```

启动会打印：
```
[robots] 5 类赛事页均未被禁 ✓  采用间隔=3.0s
[pow] 过盾 ok: ['waf_pow', 'waf_cv']
[plan] 目标 459 届, 待爬 459, 间隔 3.0s
[1/459] tid=1527  名单 272 · 对阵 0
[2/459] tid=1530  名单 0 · 对阵 149
...
```

---

## 5. 查进度 / 验证结果

任何时候（爬取中也可，SQLite 支持并发读）执行：

```bash
python -c "import sqlite3,os; d=os.getenv('FEED_DB','data/feed.db'); c=sqlite3.connect(d); \
print('系列',c.execute('SELECT COUNT(*) FROM tour_series').fetchone()[0]); \
print('赛事',c.execute('SELECT COUNT(*) FROM tour_event').fetchone()[0]); \
print('名单',c.execute('SELECT COUNT(*) FROM tour_entry').fetchone()[0]); \
print('对阵',c.execute('SELECT COUNT(*) FROM tour_match').fetchone()[0]); \
print('有对阵的届',c.execute('SELECT COUNT(DISTINCT tid) FROM tour_match').fetchone()[0])"
```

断点文件 `tournament_crawl_checkpoint.json` 里的元素个数 = 已完成的届数（满 459 即全站完成）。

### 5.1 可视化监视看板（可选，随包附带 `db_monitor.py`）

暗色网页看板，每 2 秒自动刷新：实时看对阵/名单计数、459 届进度条、录入速率、最近入库对阵流水。**纯标准库、只读连库，不干扰爬虫。**

```bash
python db_monitor.py          # 打印 [monitor] http://127.0.0.1:8099
```

浏览器打开 **http://127.0.0.1:8099**。

- 默认读本包 `data/feed.db`，只监听 `127.0.0.1`（仅本机）。
- 要**远程访问**：改 `db_monitor.py` 顶部 `HOST = "127.0.0.1"` → `"0.0.0.0"`，并放行服务器安全组/防火墙 `8099` 端口。
- 换库路径 / 端口：改文件顶部 `DB`、`PORT` 常量。
- 服务器只爬赛事时装备区自动隐藏，看板聚焦赛事。

---

## 6. 故障排查

| 现象 | 原因 / 处理 |
|---|---|
| `[pow] 首次过盾失败` | 浏览器内核没装好，或服务器无 Edge。→ 装 chromium 并设 `BDCN_BROWSER_CHANNEL=chromium` |
| `playwright ... Executable doesn't exist` | 没跑 `python -m playwright install chromium` |
| 某届反复 `ERROR` 被跳过 | 该届页面异常，脚本会跳过不记完成、下次续爬；不影响整体 |
| `database is locked` | 已设 30s 等锁重试；若仍报，勿多进程同时写同一 `.db` |
| 想重头再来 | 删 `tournament_crawl_checkpoint.json` 或加 `--reset` |

---

## 7. 注意事项

- **单进程运行**：不要对同一个 `.db` 并发起多个爬虫进程（SQLite 写锁）。想加速用 `--series` 分片到**不同 .db 文件**再合并。
- **不要调低 `--delay` 到 3 秒以下**：礼貌限速，避免给站方造成压力（robots 若设了更大 Crawl-delay 会自动采用更大值）。
- 全量跑完约 **459 届**；中途断了直接重跑同一条命令即可续。
