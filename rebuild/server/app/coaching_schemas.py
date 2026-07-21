"""教学(coaching)数据契约:羽毛球教学视频 + 分类/难度体系。

用途:等外部教学视频接入时,分类器把视频打上 category(技术分类)+ level(难度),
经 /coaching/videos/import 灌入 coaching_video 表;前端「无头播放器」按分类/难度筛选播放。
本模块只定义契约与分类表;分类器本身在数据侧,不在此。
"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel

# 羽毛球教学技术分类(分类器输出的枚举;前端筛选 tab)
CATEGORIES = [
    "发球", "网前技术", "后场高远", "杀球", "吊球",
    "步法", "接杀防守", "双打站位", "单打战术", "体能",
]
# 难度
LEVELS = ["初级", "中级", "高级"]


class TeachingVideo(BaseModel):
    id: Optional[int] = None
    title: str
    category: str                 # 见 CATEGORIES(分类器打标)
    level: str = "初级"           # 见 LEVELS
    coach: str = ""               # 讲解教练/UP 主
    cover_url: str = ""           # 封面
    video_url: str                # 播放地址(无头播放器取此)
    duration_s: int = 0           # 时长(秒)
    source: str = ""              # 来源平台(抖音/B站/YouTube…)
    source_url: str = ""          # 原视频链接(去重键)
    tags: str = ""                # 逗号分隔关键词
