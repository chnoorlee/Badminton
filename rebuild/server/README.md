# 羽球 Feed Agent（服务端）

区赛级别的最小服务：FastAPI + 本地 Ollama 决策，SQLite 起步，MMSM 随后接。

## 启动（conda base 环境）

```bash
conda activate base
cd rebuild/server
pip install -r requirements.txt

# 指定本地 Ollama 模型（按你 ollama list 里的名字改）
set OLLAMA_MODEL=qwen2.5        # Windows CMD
# $env:OLLAMA_MODEL="qwen2.5"   # PowerShell

uvicorn app.main:app --reload --port 8077
```

前置：`ollama serve` 已运行，且已 `ollama pull <模型>`。

## 自测

```bash
# 健康检查（确认 ollama 在线 + 当前模型名）
curl http://localhost:8077/health

# 决策：强意图“买拍” → 应直达装备卡
curl -X POST http://localhost:8077/feed/decide -H "Content-Type: application/json" ^
  -d "{\"query\":\"想买一支进攻型球拍\"}"

# 泛刷（空 query）→ 推荐若干卡
curl -X POST http://localhost:8077/feed/decide -H "Content-Type: application/json" -d "{\"query\":\"\"}"
```

## 结构

```
app/
  main.py          FastAPI 路由: /health /feed/decide /feed/feedback
  agent.py         feed-agent: 一次 LLM 调用判意图+选卡, 失败关键词兜底
  ollama_client.py 本地 Ollama 客户端(JSON 输出)
  cards.py         卡片目录 + CardEntry 组装 + 关键词兜底
  schemas.py       接口契约(与前端 lib/cards/types.ts 对齐)
```

## 数据后端（env FEED_BACKEND）
- `sqlite`(默认)：零配置，server/data/feed.db
- `mssql`：SQL Server + Windows 认证。先起服务(管理员)：`Start-Service MSSQLSERVER`，再：

```powershell
$env:FEED_BACKEND='mssql'   # 可选 MSSQL_SERVER=localhost MSSQL_DB=badminton
conda run -n base python -m uvicorn app.main:app --app-dir <repo>\rebuild\server --port 8077
```

三表(feedback/user_pref/content_bias)首次启动自动建。
