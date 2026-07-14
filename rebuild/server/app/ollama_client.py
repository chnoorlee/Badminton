"""本地 Ollama 客户端。默认连 http://localhost:11434。

模型名用环境变量 OLLAMA_MODEL 配置（默认 qwen2.5）。
"""
from __future__ import annotations

import json
import os

import httpx

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")


class OllamaError(RuntimeError):
    pass


async def chat_json(system: str, user: str, timeout: float = 30.0) -> dict:
    """调 Ollama chat，强制 JSON 输出，返回解析后的 dict。

    用 /api/chat + format=json，Ollama 会保证返回合法 JSON 字符串。
    """
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "stream": False,
        "format": "json",
        "options": {"temperature": 0.3},
    }
    try:
        # trust_env=False:不走系统代理(localhost 直连);connect 短超时,ollama 没起时快速失败
        limits = httpx.Timeout(timeout, connect=2.0)
        async with httpx.AsyncClient(timeout=limits, trust_env=False) as client:
            resp = await client.post(f"{OLLAMA_HOST}/api/chat", json=payload)
            resp.raise_for_status()
            data = resp.json()
    except httpx.HTTPError as e:
        raise OllamaError(f"Ollama 请求失败: {e}") from e

    content = (data.get("message") or {}).get("content", "")
    try:
        return json.loads(content)
    except (json.JSONDecodeError, TypeError) as e:
        raise OllamaError(f"Ollama 返回非 JSON: {content!r}") from e


async def ping() -> bool:
    """检查 Ollama 是否在线。"""
    try:
        async with httpx.AsyncClient(timeout=2.0, trust_env=False) as client:
            r = await client.get(f"{OLLAMA_HOST}/api/tags")
            return r.status_code == 200
    except httpx.HTTPError:
        return False
