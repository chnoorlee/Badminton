"""feedback-loop 打分（观看时长% 为核心的流媒体特征）。

三层：
  ① content_bias(a)  用户对"羽毛球"内容域整体的爱/中性/厌 → 门控推不推、推多少
  ② pref[type]       羽毛球内部各卡类型偏好 → 弱意图时排序
  ③ engagement       单次反馈的即时参与分 → 驱动①②更新

区赛级别：在线增量更新(EMA)，无需离线重训。
"""
from __future__ import annotations

# engagement 各信号方向（观看时长% 为主）
_ACTION_DELTA = {
    "open_miniapp": 0.50,   # 转化，强正（北极星）
    "jump": 0.20,           # 探索，正
    "impression": 0.00,     # 中性
    "ignore": -0.05,        # 轻微负
    "fast_skip": -0.45,     # <1.5s 划走，强负
}

# content_bias(a) 三锚点
A_COLD = 1.0    # 冷启动：中性，给试探曝光
A_MIN = -1.0    # 讨厌：关闸
A_MAX = 3.0     # 喜欢：加推上限

_PREF_ALPHA = 0.3    # pref EMA 学习率
_BIAS_K = 0.6        # content_bias 每次反馈的调整力度


def engagement(action: str, consumption: float, dwell_ms: int = 0) -> float:
    """单次反馈 → 参与分 0~1。consumption=观看时长百分比(核心)。"""
    score = 0.5 * max(0.0, min(consumption, 1.0))
    score += _ACTION_DELTA.get(action, 0.0)
    return max(0.0, min(score, 1.0))


def update_pref(prev: float, eng: float) -> float:
    """卡类型偏好 EMA 在线更新。prev 默认 0.5(中性)。"""
    return _PREF_ALPHA * eng + (1 - _PREF_ALPHA) * prev


def update_bias(prev_a: float, eng: float) -> float:
    """内容域偏置更新：eng>0.5 → a 上升(更爱羽毛球)，<0.5 → 下降(趋厌)。

    冷启动 a=1 推出去后，用首轮 engagement 把用户分流到 爱(→3) / 厌(→-1)。
    """
    a = prev_a + (eng - 0.5) * _BIAS_K
    return max(A_MIN, min(a, A_MAX))


def exposure_weight(a: float) -> float:
    """域门控：a<=0 不推羽毛球卡；a=1 基线；a>1 放大曝光。"""
    return max(0.0, a)
