# 爆发吧小羽宙 · 技术文档

> 抖音 AI 创变者计划 2026 · 赛道三：AI 体验 · 刷到懂你的瞬间

---

## 一、技术架构总览

### 1.1 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 框架 | Next.js 16 (App Router) + React 19 + TypeScript 5 | 全栈 SSR 框架 |
| 样式 | Tailwind CSS 4 + shadcn/ui + CSS-in-JS (局部) | 毛玻璃设计语言 |
| 动画 | CSS Keyframes + requestAnimationFrame + SVG | 流畅过渡与球路动画 |
| 数据库 | Supabase (PostgreSQL + RLS) | 用户数据持久化 |
| AI | 关键词意图识别 + 上下文感知 + 假流式输出 | 原型阶段 mock，预留 LLM 接口 |
| 输入法 | 自研拼音 IME + QWERTY 虚拟键盘 | 纯前端中文输入方案 |

### 1.2 架构图

```mermaid
graph TD
    subgraph IPhoneFrame["IPhoneFrame（iPhone 外壳）"]
        subgraph HomeFlow["HomeFlow（主编排层）"]
            subgraph CardCarousel["CardCarousel（scroll-snap 手势引擎）"]
                P0["Page 0 · 装备"]
                P1["Page 1 · 赛事"]
                P2["Page 2 · 场馆地图"]
                P3["Page 3 · 教学"]
                P0 -.- P1 -.- P2 -.- P3
            end
            BottomNav["BottomNav（页码指示器）"]
            subgraph ChatBox["ChatBox（AI 球友对话面板）"]
                KB["KeyboardProvider + VirtualKeyboard"]
            end
        end
    end

    Supabase[("Supabase PostgreSQL")]

    CardCarousel -- "onIndexChange" --> BottomNav
    CardCarousel -- "onIndexChange" --> ChatBox
    HomeFlow -- "认证 / 数据" --> Supabase
```

### 1.3 组件层级

```mermaid
graph TD
    Page["page.tsx"]
    Page --> IPhoneFrame
    IPhoneFrame --> HomeFlow
    HomeFlow --> KP["KeyboardProvider"]
    HomeFlow --> CC["CardCarousel"]
    HomeFlow --> BN["BottomNav"]
    HomeFlow --> CB["ChatBox"]

    CC --> CS0["CardScreen"]
    CC --> CS1["CardScreen"]
    CC --> VMS["VenueMapScreen"]
    CC --> CS3["CardScreen"]

    CS0 --> SC["ShoppingCard"]
    CS1 --> TC["TournamentCard"]
    CS3 --> CoachC["CoachingCard"]

    CB --> VK["VirtualKeyboard"]
```

---

## 二、「刷到即用」体验设计思路

### 2.1 设计原则

赛道评审关注的是**用户刷到时是否会停下来、被打动、产生互动**，而非功能复杂度。因此设计遵循三个原则：

| 原则 | 实现方式 |
|------|---------|
| **从爱好出发** | 首屏默认停在「场馆地图」页——用户最刚需的场景；4 页内容覆盖装备/赛事/场馆/教学全链路 |
| **刚好的时刻出现** | AI 药丸常驻底部，文案随当前页动态切换（「想换装备？」「今晚去哪打？」），在用户还没开口时就给出暗示 |
| **内容持续变化** | 场馆推荐有综合评分排序 + 性价比/距离/评分三种维度；AI 回复根据关键词匹配不同领域的话术 |

### 2.2 信息流卡片交互模型

```mermaid
sequenceDiagram
    participant User as 用户
    participant Feed as 抖音信息流
    participant Card as 懂你卡片
    participant AI as AI 球友

    User->>Feed: 刷到卡片
    Note over Card: 0s — 球场绿色主色调 + 羽毛球 icon<br/>一眼识别羽毛球内容
    User->>Card: 注意力停留
    Note over Card: 1s — 卡片标题「装备·懂你所需」<br/>直白传达价值
    User->>Card: 横滑探索 4 页
    Note over Card: 3s — AI 药丸文案随页面切换<br/>「今晚去哪打？」
    User->>AI: 点击药丸展开对话
    AI-->>User: 上下文感知的智能回复
```

**关键体验指标**：

1. **0 秒识别** — 球场绿色主色调 + 羽毛球 icon，一眼看出是羽毛球相关内容
2. **1 秒理解** — 卡片标题「装备·懂你所需」「赛事·为你而战」直白传达价值
3. **3 秒互动** — AI 药丸文案随页面切换，引导用户点击展开对话
4. **持续沉浸** — 4 页横滑 + 地图交互 + SVG 教学动画，内容密度高但手势统一

### 2.3 手势分层策略

手势冲突是移动端交互的核心难题。本项目采用分层方案：

```mermaid
graph LR
    subgraph L0["层级 0 · 最外层"]
        CC["CardCarousel<br/>横向 scroll-snap 分页<br/>（触摸 + 鼠标 + 滚轮）"]
    end
    subgraph L1["层级 1 · 卡片内"]
        SC["装备/赛事/教学<br/>竖向 overflow-y 滚动"]
        MAP["场馆地图<br/>双指缩放 + 拖拽平移"]
        TAB["教学 Tab<br/>点击切换，不接管横滑"]
    end
    subgraph L2["层级 2 · 浮层"]
        CHAT["ChatBox<br/>药丸 → 全屏面板"]
        KB["VirtualKeyboard<br/>固定底部"]
    end

    L0 --> L1 --> L2
```

**地图手势隔离**：场馆地图使用 `touch-action: manipulation` 的透明覆盖层，将缩放/平移与外层轮播的横滑手势隔离，避免手势冲突。

---

## 三、AI 能力使用方式

### 3.1 当前架构（Prototype 阶段）

当前原型采用**纯前端关键词匹配 + 假流式输出**方案，模拟真实 AI 对话体验：

```mermaid
flowchart TD
    INPUT["用户输入文本"] --> MATCH{关键词匹配}
    MATCH -- "/场|馆|预订|约/" --> VENUE["场馆推荐回复"]
    MATCH -- "/拍|装备|线|磅/" --> GEAR["装备建议回复"]
    MATCH -- "/杀|步法|反手/" --> TECH["技术指导回复"]
    MATCH -- "/赛|比赛|报名/" --> EVENT["赛事信息回复"]
    MATCH -- "未命中" --> GENERIC["随机通用回复"]
    VENUE --> STREAM["假流式打字机效果<br/>26ms/字"]
    GEAR --> STREAM
    TECH --> STREAM
    EVENT --> STREAM
    GENERIC --> STREAM
```

### 3.2 上下文感知系统

AI 不只是被动回复，而是**感知用户当前所在页面**，主动调整引导策略：

| 页面 | AI 引导语 | 输入框占位符 |
|------|----------|-------------|
| 装备 | 「想换装备？问问 AI 球友该买啥」 | 聊聊球拍 / 球线 / 球鞋… |
| 赛事 | 「想找比赛打？AI 帮你挑赛事」 | 问问报名 / 赛程 / 对手… |
| 场馆 | 「今晚去哪打？让 AI 帮你找场馆」 | 问问订场 / 距离 / 价格… |
| 教学 | 「技术卡壳？让 AI 球友拆解动作」 | 问问杀球 / 步法 / 反手… |

实现方式：`CHAT_CONTEXTS` 数组与 4 页一一对应，`onIndexChange` 回调触发时动态切换上下文。

### 3.3 AI 推荐算法

#### 场馆综合推荐分

```typescript
recommendScore = rating × 0.42 + proximity × 0.34 + value × 0.24
```

- **评分 (42%)** — 球馆质量权重最高
- **距离 (34%)** — 便利性次之
- **性价比 (24%)** — 价格敏感度最低

#### 性价比分

```typescript
valueScore = (rating/5 × 0.5 + priceNorm × 0.5) × 100
// priceNorm = clamp((75 - price) / 55, 0, 1)
```

#### 排序维度

用户可在地图页切换三种排序：性价比优先 / 距离优先 / 评分优先。

### 3.4 天梯排名系统（Rank）

天梯系统为每位用户建立**综合水平评分（Rank）**，贯穿场馆推荐、对手匹配、赛事分组三大场景，是产品的核心社交驱动层。

#### 数据模型

```mermaid
erDiagram
    USER {
        string id PK
        string name
        int rank_score "综合水平分 (800–2000)"
        string tier "段位: 青铜 / 白银 / 黄金 / 铂金 / 钻石"
        int match_count "累计对局数"
        float win_rate "胜率"
        string play_style "打法风格: 进攻 / 防守 / 全面"
    }
    VENUE {
        string id PK
        string name
        int avg_rank "场馆平均 Rank"
        int player_count "活跃球友数"
    }
    MATCH_RECORD {
        string id PK
        string user_id FK
        string venue_id FK
        int rank_delta "本场 Rank 变化 (+/-)"
        string result "胜 / 负"
        datetime played_at
    }
    USER ||--o{ MATCH_RECORD : "has"
    VENUE ||--o{ MATCH_RECORD : "hosts"
```

#### Rank 分计算

```mermaid
flowchart TD
    INPUT["对局结束"] --> CALC["Rank 变动计算"]
    CALC --> BASE["基础分变动 ±16"]
    CALC --> EXP{"对手 Rank vs 自己"}
    EXP -- "对手更高" --> BONUS["加分 × 1.3<br/>（以弱胜强奖励）"]
    EXP -- "对手更低" --> PENALTY["加分 × 0.7<br/>（输给弱者惩罚）"]
    EXP -- "相近" --> FAIR["加分 × 1.0"]
    BONUS --> UPDATE["更新用户 Rank"]
    PENALTY --> UPDATE
    FAIR --> UPDATE
    UPDATE --> TIER{"是否触发段位变更？"}
    TIER -- "是" --> PROMOTE["段位晋升/降级动画"]
    TIER -- "否" --> DONE["结束"]
    PROMOTE --> DONE
```

#### 段位体系

| 段位 | Rank 区间 | 颜色 |
|------|----------|------|
| 青铜 | 800–999 | #CD7F32 |
| 白银 | 1000–1199 | #C0C0C0 |
| 黄金 | 1200–1399 | #FFD700 |
| 铂金 | 1400–1699 | #E5E4E2 |
| 钻石 | 1700–2000 | #B9F2FF |

#### 场馆-玩家匹配

场馆展示**平均 Rank**，帮助用户选择水平匹配的球馆。AI 推荐时将 Rank 差距纳入匹配维度：

```typescript
matchScore = rankCloseness × 0.40 + proximity × 0.30 + timeSlotFit × 0.20 + value × 0.10
// rankCloseness = 1 - min(|userRank - venueAvgRank|, 400) / 400
```

#### 赛事分组

业余赛事根据 Rank 自动分组，避免水平悬殊的对局：

| 组别 | Rank 区间 | 说明 |
|------|----------|------|
| D 组 | 800–1099 | 入门娱乐组 |
| C 组 | 1100–1399 | 进阶竞技组 |
| B 组 | 1400–1699 | 高水平对抗组 |
| A 组 | 1700+ | 精英组 |

#### 在「刷到即用」中的呈现

天梯信息以**极轻量方式**嵌入卡片体验：

- **场馆地图页**：每个球馆气泡旁显示平均 Rank 标签（如「Avg 1350」），用户一眼可知「这家球馆的人和我水平差不多」
- **赛事页**：报名入口直接标注建议组别（如「你的水平约在 C 组」），消除用户「我够不够格」的犹豫
- **AI 药丸**：用户输入「约球」时，AI 回复自动带上 Rank 匹配信息（如「这个场馆平均 Rank 1300，和你的 1280 很接近，打起来有来有回」）

### 3.5 向 LLM 演进的路径

当前架构已为接入真实 LLM 预留接口：

```mermaid
flowchart LR
    subgraph Current["当前（Prototype）"]
        A1["pickReply(text)"] --> A2["setInterval<br/>假流式输出"]
    end
    subgraph Future["未来（生产）"]
        B1["POST /api/chat<br/>{message, context, pageId}"] --> B2["Supabase Edge Function<br/>（Deno）"]
        B2 --> B3["AWS Bedrock / Claude API"]
        B3 --> B4["SSE 流式返回"]
    end
    Current -.->|"替换为"| Future
```

关键接口设计：
- `ChatContext` 类型已标准化（hint + placeholder）
- 消息列表结构 `Msg { id, role, text }` 兼容 OpenAI/Claude 格式
- 流式输出使用 `setInterval` 模拟，可无缝替换为 SSE `EventSource`

---

## 四、核心实现逻辑

### 4.1 CardCarousel 手势引擎

**核心技术：CSS scroll-snap + 鼠标拖拽补齐**

```typescript
// CSS scroll-snap 原生支持：触摸、触控板、滚轮
// 鼠标拖拽由 JS 补齐：
// 1. pointerdown 记录起始位置
// 2. pointermove 超过 DRAG_THRESHOLD(6px) 时接管
// 3. 临时关闭 scrollSnapType = "none"，直接改 scrollLeft
// 4. pointerup 恢复 snap，平滑滚动到最近页
```

**拖拽结束后的误触防护**：

```typescript
// 拖拽结束瞬间抑制 click 事件，防止误触地图展开/卡片选中
el.addEventListener("click", stop, { capture: true, once: true });
```

**fullBleed 模式**：地图页使用 `fullBleed` prop 取消页内边距，实现真正的全屏铺满，同时保持手势引擎统一。

### 4.2 虚拟城市地图系统

**坐标系统**：370×798 像素，与手机屏幕 1:1 映射，无缩放形变。

```mermaid
graph TD
    subgraph Grid["虚拟城市街道网格"]
        direction TB
        R1["y=12 ─ 奥体中心 🏟️ (127,132)"]
        R2["y=72 ─ 羽顺 🏸 (69,192)"]
        R3["y=252 ─ 飞鸟 🏠 (243,252)"]
        R4["y=312 ─ 用户 📍 (185,312) · 全民健身中心 🏢 (301,312)"]
        R5["y=372 ─ 星跃 💰 (69,372) · 鹿城体育馆 🏫 (301,372)"]
    end

    style Grid fill:none,stroke:rgba(255,255,255,0.16)
```

**沿街路径规划**（`streetRoute`）：

球馆位置全部落在街道交叉点上。路径算法模拟真实城市路网——先沿出发道路走一格，再横向拐入目标街，最后纵向到达——始终走直角折线，绝不对角穿越。

```typescript
streetRoute(to, from = USER) → Pt[]
// 输出: [from, {x: from.x, y: jogY}, {x: to.x, y: jogY}, to]
// 自动去重重合点，退化为 L 形时仍正确
```

**SVG 路线动画**：

```
stroke-dasharray: routeLength
stroke-dashoffset: routeLength → 0  (CSS transition 驱动)
```

通过 `ResizeObserver` 跟踪容器尺寸变化，弹簧动画（`cubic-bezier(0.22, 1, 0.36, 1)`）实现地图展开/收起的流畅过渡。

### 4.3 SVG 技术教学动画系统

**关键帧插值引擎**：

```typescript
type KF = { p: number; x: number; y: number };
// p: 归一化进度 [0, 1]
// x, y: SVG 坐标

function posAt(kf: KF[], p: number) {
  // 线性插值：在两个关键帧之间计算当前位置
  const t = (p - A.p) / (B.p - A.p);
  return { x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t) };
}
```

**动画循环**：

```mermaid
flowchart LR
    RAF["requestAnimationFrame"] --> ACC["累加进度<br/>p += dt / (BASE / speed)"]
    ACC --> SEGS["遍历 SEGS<br/>计算 polyline points"]
    SEGS --> DOTS["更新球/人物位置<br/>SVG transform"]
    DOTS --> PHASE["更新阶段文字<br/>+ 步骤高亮"]
    PHASE --> SEEK["更新进度条"]
    SEEK -->|"p < 1"| RAF
```

**双打跑位**：左右半场并排 SVG，同一回合中进攻方和防守方各有独立的球路和人员轨迹，展示「左右站位 → 前后轮转」的完整战术流程。

### 4.4 ChatBox 形变动画

**药丸 → 全屏面板的连续形变**：

```typescript
// 折叠态（药丸）
style={{
  left: 14, right: 14,                          // 两侧各 14px
  top: screenH - COLLAPSED_BOTTOM - COLLAPSED_H, // 吸附在底部
  borderRadius: 25,                             // 完整圆角
}}

// 展开态（全屏）
style={{
  left: 0, right: 0,                            // 全宽
  top: 50,                                      // 从顶部开始
  bottom: keyboardHeight,                       // 吸附在键盘上方
  borderRadius: "22px 22px 0 0",                // 顶部圆角
}}

// 共用 transition: all 320ms cubic-bezier(0.22,1,0.36,1)
```

所有属性在同一个 `transition` 中平滑过渡，实现从药丸到面板的连续形变效果。

### 4.5 自研虚拟键盘

**架构**：`KeyboardProvider`（Context 管理状态）+ `VirtualKeyboard`（渲染 UI）。

```mermaid
graph TD
    KP["KeyboardProvider<br/>（Context 状态管理）"]
    KP --> KH["keyboardHeight"]
    KP --> ATT["attach(inputEl, options)"]
    KP --> CLO["close()"]
    KP --> VK["VirtualKeyboard"]
    VK --> CN["中文层<br/>QWERTY + 拼音 IME + 候选词"]
    VK --> EN["英文层<br/>QWERTY + Shift/Caps"]
    VK --> NUM["数字层<br/>0-9 + 常用符号"]
    VK --> SYM["符号层<br/>标点 + 特殊字符"]
```

**拼音 IME**（`lib/pinyin-ime.ts`）：输入拼音 → 实时匹配候选汉字 → 点击选词 → 提交到输入框。

### 4.6 毛玻璃视觉系统

**设计 Token**：

```css
:root {
  --court: #1f6b4a;                /* 球场绿 */
  --glass: rgba(28, 74, 54, 0.55); /* 毛玻璃基底 */
  --accent: #22e0a1;               /* 强调绿 */
  --gold: #ffcf4a;                 /* 金色（评分星） */
  --pink: #ff7ab0;                 /* 粉色（赛事徽标） */
  --line: rgba(255, 255, 255, 0.16); /* 通用分割线 */
}
```

**GlassPanel 组件**：

```css
background: var(--glass);
backdrop-filter: blur(18px);
border: 1px solid var(--line);
box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3) inset;
border-radius: 16px;
```

**入场动画**：`.stagger-1` `.stagger-3` 类配合 `fadeInUp` keyframe，实现卡片内元素的交错出现。

---

## 五、数据流概览

```mermaid
flowchart TD
    CC["CardCarousel<br/>（手势引擎）"] -- "onIndexChange" --> HF["HomeFlow<br/>（状态编排层）"]
    HF --> BN["BottomNav<br/>（圆点更新）"]
    HF --> CB["ChatBox<br/>（上下文切换）"]
    HF --> PAGES["各页卡片组件<br/>（内容渲染）"]
    CB --> PR["pickReply()<br/>（关键词匹配）"]
    CB --> KP["KeyboardProvider<br/>（键盘管理）"]
```

---

## 六、项目结构

```
aws-tiktok-hachthon/
├── app/
│   ├── page.tsx                    # 入口：IPhoneFrame + HomeFlow
│   ├── layout.tsx                  # 根布局 + 字体配置
│   ├── globals.css                 # CSS 变量 + 动画 keyframes
│   └── map/page.tsx                # 场馆地图独立页（备用）
├── components/
│   ├── home-flow.tsx               # 主编排：轮播 + 导航 + 聊天
│   ├── feed/
│   │   ├── card-carousel.tsx       # 横向滑动手势引擎
│   │   └── court-backdrop.tsx      # 球场背板视觉
│   ├── cards/
│   │   ├── shopping-card.tsx       # 装备推荐页
│   │   ├── tournament-card.tsx     # 赛事信息页
│   │   └── coaching-card.tsx       # 技术教学页（SVG 动画）
│   ├── chat/
│   │   └── chat-box.tsx            # AI 对话组件（药丸 + 面板）
│   ├── keyboard/
│   │   ├── keyboard-provider.tsx   # 键盘状态管理
│   │   └── virtual-keyboard.tsx    # 中英虚拟键盘 UI
│   ├── map/
│   │   └── venue-map-screen.tsx    # 场馆交互地图
│   ├── layout/
│   │   ├── iphone-frame.tsx        # iPhone 外壳
│   │   ├── feed-header.tsx         # 信息流顶部
│   │   └── bottom-nav.tsx          # 底部导航
│   └── ui/
│       ├── glass-panel.tsx         # 毛玻璃卡片 + AI 引用语
│       ├── badge.tsx               # shadcn Badge
│       └── separator.tsx           # shadcn Separator
├── lib/
│   ├── courts.ts                   # 球馆数据 + 推荐算法
│   ├── map-geo.ts                  # 地图坐标 + 路径规划
│   ├── chat-contexts.ts            # 4 页聊天上下文配置
│   ├── pinyin-ime.ts               # 拼音输入法引擎
│   ├── animation.ts                # 弹簧动画常量
│   ├── supabase/
│   │   ├── client.ts               # 浏览器端 Supabase 客户端
│   │   └── server.ts               # 服务端 Supabase 客户端
│   └── utils.ts                    # cn() 等通用工具
├── middleware.ts                    # Supabase 认证中间件
└── docs/
    ├── prd.md                      # 产品需求文档
    └── tech-doc.md                 # 本文档
```

---

## 七、Prototype → 生产演进方向

| 模块 | 当前状态 | 演进方向 |
|------|---------|---------|
| AI 对话 | 关键词匹配 + mock 回复 | 接入 LLM（Claude / Bedrock），SSE 流式输出 |
| 天梯排名 | 数据模型 + 算法设计完成 | Supabase 实表存储对局记录，ELO 动态结算，段位动画 |
| 用户数据 | 硬编码 mock 数据 | Supabase 实表 + RLS，按用户画像个性化推荐 |
| 场馆地图 | 虚拟城市坐标系 | 接入高德/腾讯地图 SDK，真实地理数据 |
| 教学动画 | 手工关键帧 | AI 生成战术动画（根据用户弱项动态调整） |
| 输入法 | 自研虚拟键盘 | 嵌入抖音小程序后使用原生键盘 |
| 帧率优化 | CSS containment + will-change | 虚拟列表、离屏渲染、GPU 层优化 |
| 部署 | Vercel 预览部署 | 抖音小程序容器内嵌 H5 / 原生 SDK 卡片 |
