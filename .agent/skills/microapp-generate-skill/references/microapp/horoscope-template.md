# 星座运势小程序参考规范（AI）

受众：生成/改写本场景的 Taro 前端与 Nest 服务端时的执行规范。  
输出：用户代码里**不要**粘贴本文件的说明性长注释、流程散文、字段词典式注释。

**数据模型**：JSON / 接口共用 `HoroscopeCardContent`（定义见 `src/components/horoscope-ui/horoscope-card-content.ts`）。有 Feed 时 `dy_card/data` 返回结构须符合 `feed/feed-card.json` DataSchema；星座域字段语义以本文件与 `horoscope-ui` 为准。**不套用** opencard / CardDataModel（`opencard/card-data/types.ts` 的 `views` 包装）；自定义 Feed 卡才走 `opencard.md` + `card-data-model.md`。

**样式强约束**：生成星座运势小程序页面与 `horoscope-ui` 调用层时，**必须优先使用 TailwindCSS**。布局、间距、字号、圆角、阴影、透明背景、文字颜色等优先写 `className`；内联 `style` 只用于运行时动态值（如 `CardBackgroundUrl` 渲染、`theme.accent` / `theme.cardBg` 等主题 token、Taro 动态定位/尺寸）。禁止用成片内联 style 或新增 SCSS 代替 TailwindCSS。

**最小交付（无附加需求时）**

- **有后端接口**：按 **§2** 做 `GET user-constellation` + `GET public` 分流（有用户星座 → 仅七天日期条 + 运势；无 → 星座选择 + 今日）。
- **无后端接口**：按 **§0b / §1 / §6** 用 mock `HoroscopeCardContent` + `horoscope-ui` 静态渲染，不调用 `public` / `user-constellation`。
- **路由**：对照 `references/horoscope/frontend/pages/index/index.tsx` 手写；无单独门户需求时可删 `pages/index`，仅 **`pages/landing/index`** 且置于 `app.config` **首位**，含 Feed 时路径与主编排一致。
- **禁止**整份拷贝 reference 代替手写。

适用边界：本规范服务**星座运势链路**（`public` + §2 分流）。其他静态 schema 页只需映射到 `HoroscopeCardContent` 并消费 `horoscope-ui`，不必套全文流程。

**快速索引**：0 前置判定 → 1 参考实现 → 2 页面分流 → 3 组件 → 4 Feed → 5 背景 → 6 Hook 数据流 → 7 服务端复制 → 8 自检。

---

## 0. 写代码前必须完成

### 判定：`feed/feed-card.json` 是否存在（强制，第一步）

在**业务仓库根目录**（与 `pnpm-workspace.yaml` / `package.json` 同级）**必须先实际检查**：

```bash
test -f feed/feed-card.json && echo FEED_JSON_OK || echo FEED_JSON_MISSING
```

> **唯一 SSOT 路径**：Feed 卡 JSON 只维护 **`feed/feed-card.json`（项目根目录）**。模板/历史遗留的 `server/src/feed/feed-card.json` **不是** SSOT，禁止当作判定依据；生产 Feed 卡时只写入根目录 `feed/`。

无法执行 shell 时，用等价方式（读文件 / 列目录）得到明确结论。

| 输出 / 结论 | 后续 |
|-------------|------|
| `FEED_JSON_OK` | **§0a** + §4 |
| `FEED_JSON_MISSING` | **§0b** + §4；**自拟**可读 mock；**禁止**假装读过根目录 `feed/feed-card.json`。 |

生成页面前：`write_todos`；**判定结论落定后再写页面**。

本节与主 SKILL SOP 一致；以下按是否维护 Feed **异形卡**分流。

### 0a. 有 Feed 卡（业务维护 `feed/feed-card.json`）

1. **Feed 卡数据**：`feed/feed-card.json` 由 Feed 卡 Skill 产出，供 verify 与线上一致；**落地页 runtime 不 import 该文件**。
2. **Agent 同步（强制）**：写落地页前**必须先读取** `feed/feed-card.json`，将 envelope 字段**字面量写入** `@/utils/feed-card-from-json`：

   | JSON 字段 | 写入导出 |
   |-----------|----------|
   | `CardBackgroundUrl` | `RAW_FEED_CARD_BACKGROUND_URL` |
   | `PrimaryColor` | `RAW_PRIMARY_COLOR` |
   | `DataFetchMode` | `DATA_FETCH_MODE` |
   | `DataContent` | `RAW_INITIAL_CONTENT` |

   **背景与主题色只走这条链路**，不由 `/api/dy_card/data` 或 `/api/horoscope/public` 返回。JSON 更新后须再次同步本文件。
3. **图与背景**：`DataContent` 内 `IconImageURI` 等与 `CardBackgroundUrl` 可直接写完整签名 CDN URL（含 `x-expires`、`x-signature` 等 query）；同步到 `RAW_FEED_CARD_BACKGROUND_URL` 后在落地页用 `Taro.Image` 直接引用。**禁止**下载 Feed 图片、**禁止**维护本地 URL 映射表、**禁止**截断 query。
4. **主题 accent 回退**：`PrimaryColor` 为空时用 `DESIGN.md`，再空则用 `DEFAULT_THEME` / 页面 `DEFAULT_ACCENT`。

### 0b. 无 Feed 卡（不维护根目录 `feed-card.json`）

1. **mock**：`MOCK_HOROSCOPE_CARD` / `createExampleMockHoroscopeCard` + `useState(...)`；`DATA_FETCH_MODE` 用常量或与后端约定。**无接口 / static 时** mock 即可单独驱动 UI，可直接修改 `@/utils/horoscope-page-helpers` 中的 `createExampleMockHoroscopeCard` 示例数据（或自建 `createMockHoroscopeCard(sign)` / 静态多份 mock），不必发 `public`。**不要求**视频：`VideoListInfo` 可空列表，**可不挂** `VideoList`（§3）。须完整可读 `HoroscopeCardContent`，禁止全空骨架；配图写完整 CDN URL 字面量（含 `x-expires` 等 query）。
2. **主题**：以 **`DESIGN.md`** 为主；占位 JSON 若有 `PrimaryColor` 可参与 accent。
3. **图**：同 **§0a 第 3 步**，或留空。
4. **接口成功后**：`public` 返回 → `HoroscopeCardContent` → 直接写入 state。

---

## 1. 参考实现

- 模板：`templates/taro/src/`（`horoscope-ui/`、`hooks/use-horoscope-landing-requests`（**标准星座落地页必须用它承载数据获取、loading、fallback 与首屏回退**；后端已实现 **§7** 同款接口时 `effectiveFetchMode: 'dynamic'`，无接口 / 纯 mock 时 `effectiveFetchMode: 'static'`）、`utils/horoscope-page-helpers`（含 `createExampleMockHoroscopeCard` 无 Feed 示例 mock））；**有 Feed** 再加 `utils/feed-card-from-json`）。
- **Hook 获取顺序（有后端时强制）**：见 **§6**。
- **无后端接口时**：可直接用 **mock `HoroscopeCardContent`**（§0b；可改 `@/utils/horoscope-page-helpers` 的 `createExampleMockHoroscopeCard`，或自拟）+ `use-horoscope-landing-requests`（`effectiveFetchMode: 'static'`）+ `horoscope-ui` 展示星座运势与分流布局（星座 Tab / 今日等由页面状态驱动），**无需**调用 `GET public` / `GET user-constellation`；待接口就绪后只切到 `dynamic` 并确保后端接口约定与 §7 一致。
- 编排：`references/horoscope/frontend/pages/index/index.tsx` — **§2 分流**落地参考；在 **`pages/landing/index`**（推荐）或 **`pages/index/index`** 对照实现，勿整文件搬运。
- 服务端：**接口规范与业务逻辑**以 `references/horoscope/server/` 为权威，复制与注册步骤见 **§7**。

样式与组件见 **§3**。

---

## 2. 页面结构（逻辑）

```text
落地页：user-constellation 分流 —— 有用户星座 → 仅七天日期 Tab + 运势；无 → 星座选择 + 今日（不展示七天条）。
可删 pages/index，只留 pages/landing/index 置首位；门户首页按需另建。
```

- **有后端接口时分流**：`useDidShow` 等时机必须先调用 Hook 文件里的 `fetchUserConstellationLockedSign()` 获取用户星座（需 `x-tt-openid`；失败 / 未登录 / `hasConstellation === false` → 按「无用户星座」）。请求完成前必须保持 `layoutMode: 'resolving'`，**禁止**提前展示星座选择；只有确认获取不到合法用户星座后，才切到「无用户星座」并展示星座 Tab。`constellation` 须在枚举内，否则当「无」。
- **有用户星座**：`fetchUserConstellationLockedSign()` 返回合法星座后，必须在同一个 bootstrap 分支里立即 `await fetchHoroscope(userSign, dateStr)`（`fetchHoroscope` 来自 `useHoroscopeLandingRequests()`）主动加载该星座运势；**禁止**只 `setSelectedSign(userSign)` 后依赖额外 `useEffect` 或用户切 Tab 才请求。UI **必须**七天 Tab（今起 7 天 `YYYY-MM-DD`）；**不展示**整行星座选择（除非产品要求）。
- **无用户星座**：`SelectorTabs` 选星座；**仅今日** `date`；**不展示**七天条。
- **无后端接口时**：不调用 `user-constellation` / `public`；用页面状态 + mock 驱动同类 UI（通常是星座选择 + 今日运势）。
- **路由 query**：Feed 带参时，有用户星座固定用用户星座、`date` 在七天内可初始化 Tab；无用户星座可用 query 预填星座，**日期仍以今日为准**。
- **`POST user-constellation`**：首次写入由产品决定；成功后下次走「有用户星座」分支。

---

## 3. 前端组件与数据（`horoscope-ui`）

入参：`horoscopeContent: HoroscopeCardContent`，可选 `theme?: ThemeConfig`。类型见 `horoscope-card-content.ts`。

### 组件与字段（与 `horoscope-ui/index.ts` 对齐）

| 导出 | `HoroscopeCardContent` 字段 / 角色 | 备注 |
|------|-------------------------------------|------|
| `SuggestionCard` | `AtmosphereInfo` | 柱高 `Taro.pxTransform` |
| `DosDontsCard` | `IconTextListInfo` | |
| `LuckyItems` | `IconAttributeListInfo`（4 格） | |
| `TextCard` | `ParagraphListInfo`（**数组**） | 非 `ParagraphDataList` 包一层 |
| `VideoList` | `VideoListInfo` | 小程序端**永远不渲染**；仅保留数据结构；`VideoDataList: []` |
| `SwipeProgress` | — | 按需 |
| `SelectorTabs` | — | 星座 / 日期 Tab |
| `LoadingOverlay` | — | |
| `HoroscopeContentFallback` | — | 失败 / 空态 |
| `buildTheme` / `DEFAULT_THEME` | — | |
| `ThemeConfig` | — | 类型 |
| `HoroscopeCardContent` | （类型） | JSON / 接口结构 |
| `HoroscopeScoreItem` | （类型） | `ScoreDataList` 元素 |

- **样式**：可有独立视觉稿；**须**用上述组件接数据。**有 Feed / JSON 为 SSOT**：禁止无关硬编码文案。**无 Feed mock**：文案自拟，须符合需求与 `DESIGN.md`。
- **数据入口**：首屏 `INITIAL_CONTENT` 来自 **§0**（`feed-card-from-json` 或 mock）；片段见 **§4**。
- **组件 props 必须对齐模板 `horoscope-ui`**：`SelectorTabs` 用 `items` / `activeKey` / `accent` / `accentBorder` / `onChange`，不是 `tabs` / `theme`；`SuggestionCard`、`DosDontsCard`、`LuckyItems`、`TextCard` 只传 `horoscopeContent` 与可选 `theme`，不是 `content`，也**不要**拆传 `accent` / `cardBg`；`LoadingOverlay` 用 `loading` / `cardBg` / `accent` / `accentBorder`，不是 `theme`；`HoroscopeContentFallback` 必传 `theme` 与 `errorDetail`，重试用 `showRetry` / `onRetry`。参考 `references/horoscope/frontend/pages/index/index.tsx` 的调用方式，生成后若出现 props 类型错误，优先按本条修正调用方，**不要**改组件类型去兼容错误 props。
- **星座 state 必须显式用联合类型**：`selectedSign` 这类状态用 `useState<HoroscopeSign>(DEFAULT_SELECTED_SIGN)`，不要写 `useState('处女座')` / `useState('天秤座')` 这类裸字符串，否则 TypeScript 会把 setter 收窄为单个字面量，切换星座时报 `SetStateAction<"处女座">` 类错误。
- **`SelectorTabs.onChange` 与 `HoroscopeSign` 收窄**：`SelectorTabs` 的 `onChange` 参数类型为 `string`；在星座 Tab 回调里**必须先** `isKnownHoroscopeSign(sign)`，通过后再 `setSelectedSign(sign)` 并 `fetchHoroscope(sign, …)`，禁止直接把 `string` 传给 `setSelectedSign`。

---

## 4. Feed 卡数据规则

字段同步见 **§0a**；mock 见 **§0b**。本节只保留代码示例。

**片段 A：有 Feed / 占位 JSON**

```ts
import { RAW_INITIAL_CONTENT, RAW_FEED_CARD_BACKGROUND_URL } from '@/utils/feed-card-from-json'

const INITIAL_CONTENT = RAW_INITIAL_CONTENT
const cardBg = RAW_FEED_CARD_BACKGROUND_URL.trim()
```

**片段 B：无 Feed mock（默认；勿 import feed-card-from-json）**

```ts
import type { HoroscopeCardContent } from '@/components/horoscope-ui/horoscope-card-content'
import { createExampleMockHoroscopeCard } from '@/utils/horoscope-page-helpers'

const INITIAL_CONTENT: HoroscopeCardContent = createExampleMockHoroscopeCard()
const theme = buildTheme('#8B5CF6', 'rgba(0,0,0,0.6)')
```

**片段 A 仅在有 Feed 时使用**；无 Feed 时页面**禁止**顶层 import `@/utils/feed-card-from-json`。

---

## 5. 主题与背景

**Accent / 背景**：见 **§0a** 第 3–4 步；无 Feed 见 **§0b**。`buildTheme(accent, cardBg)`。接口不提供主题色。**禁止** CSS `background-image` 引本地图。

---

## 6. 数据流与 `fetchHoroscope`

星座与 `date` 的组合规则见 **§2**。

**强制请求层**：标准星座落地页必须通过 `@/hooks/use-horoscope-landing-requests` 暴露的 `useHoroscopeLandingRequests` 承载 `GET public`、loading、fallback、首屏回退与重试；`user-constellation` 分流必须通过同文件的 `fetchUserConstellationLockedSign`。页面启动必须先调用 `fetchUserConstellationLockedSign()`；若返回合法星座，必须立即调用 `fetchHoroscope(userSign, dateStr)`。页面层只调用 Hook 返回的 `fetchHoroscope` / `prepareRefetch` / `startBootstrapLoading` 等方法，**禁止**在页面直接写 `Network.request('/api/horoscope/public')` 或 `Network.request('/api/horoscope/user-constellation')`；也禁止另写一套同名请求解析逻辑。

`fetchHoroscope`：`DATA_FETCH_MODE !== 'dynamic'`（含**无后端、纯 mock 展示**）则 Hook 不发 `public`、保留 mock 首屏；失败保留 state 内首屏（JSON 或 mock 的 `INITIAL_CONTENT`）；loading：内容半透明 + `LoadingOverlay`。

---

## 7. 服务端接口

**接口与业务逻辑不在本文重写**，以复制后的 reference server 为准；本文只保留生成顺序与前端必须知道的响应壳。

**生成后端的强制顺序**：先复制 reference server 的业务实现，再适配项目。不要只看接口表后从零写 controller/service/repository。

1. 复制 `references/horoscope/server/src/horoscope/` → 业务仓 `server/src/horoscope/`。
2. LLM 模型调用已改用 `@open-dy/ai_coding_sdk/ai_platform_llm` 提供的 `generate()` 方法，`horoscope.service` 中的 `callLLM` 已内联 SDK 调用。`ModelTenant` / `ModelKey` 配置参考 `${SKILL_DIR}/skills/ai-platform-llm-skiil/SKILL.md` 确认模型权限后修改`horoscope.service.ts` 和 `app.service.ts`，默认值为 `all` / `doubao-seed-2.0-lite-260215`
3. 复制 `references/horoscope/server/sql/` → 业务仓 `server/sql/`（如业务仓已有 SQL，按编号追加/合并，勿删除历史迁移）。
4. 在业务仓 `server/src/app.module.ts` 注册 `HoroscopeModule`（默认模板不含 `CardDataModule`；若项目同时装了 opencard 占位 module，须避免与 `HoroscopeModule` 的 `dy_card/data` 路由重复）。
5. `server/src/lib/db.ts` 使用业务仓初始化模板；OpenAPI 不再复制 `src/lib/openapi.ts`，统一从 `@open-dy/ai_coding_sdk/openapi` 导入，规则见 `${SKILL_DIR}/references/common/openapi.md`。reference 的 `src/lib/` 仅作对照，**不要**整目录覆盖。 `server/src/lib/douyin_ai_agent.ts` 使用业务仓初始化模板；需要接抖音 AI 平台 Agent / workflow 非流式对话时，优先复用 `douyin_ai_agent.ts`，由业务层显式传入 `apiKey`、`agent_id`、`tenant_id`、`user_id` 与用户 `openid/openId/open_id`；其中 `user_id` 优先按运行时实际用户上下文透传。
6. 按需求删减/保留接口：无 Feed 可去掉或不接 `ALL /api/dy_card/data`；有 Feed 必须保留；`public` 与 `user-constellation` 需与前端 Hook 接口约定一致。
7. 最后处理 import、类型、lint、数据库初始化与接口验收。

**前端只依赖两类响应壳**：

- `GET /api/horoscope/user-constellation`：根级含 `constellation`、`hasConstellation`，由 `fetchUserConstellationLockedSign()` 消费。
- `GET /api/horoscope/public?constellation&date`：根级 `{ data: HoroscopeCardContent }`，由 `fetchHoroscope()` 消费。

**Feed 卡接口**：有 Feed 时保留 `ALL /api/dy_card/data`，响应仍按 reference controller：`{ success: boolean; data: string }`，其中 `data` 是 JSON 字符串。

除非同时修改 `use-horoscope-landing-requests`，不要改上述路径、字段名或响应壳。

---

## 8. 禁止与自检

**禁止**：结构残缺首屏；CSS `background-image` 本地背景；**分流与 §2 冲突**（有用户星座却无七天条 / 无用户星座却强制七天条或无星座选择）；首页与落地重复主流程选星座；多余样板 state（除非需求写明）。

**自检（按节核对）**

- **§0**：已判定 `feed/feed-card.json`；有 Feed 时已完成 §0a 同步。
- **§2**：分流 UI 与 `GET public` 参数一致。
- **§3**：组件与 `HoroscopeCardContent` 字段齐全；无 Feed mock 非空可读（§0b）。
- **§6**：`dynamic` 与是否调用 `/api/horoscope/public` 一致。
- **§7**：已先复制 `references/horoscope/server/src/horoscope/` 与 `sql/`，再适配；路径、请求头、响应壳（如 `dy_card` 的 `data` 为字符串、`public` 的 `{ data }`）与 `references/horoscope/server` 中 controller/service 一致。
- 双页场景：首页与落地不重复选星座；仅落地时 `app.config` 首位与 Feed 跳转一致；用户代码无本规范式长注释。
