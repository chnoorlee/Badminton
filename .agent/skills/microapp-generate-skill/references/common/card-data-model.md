# CardDataModel（自定义 Feed 卡 / OpenCard）

本 reference 定义 **CardDataModel** 通用架构：**TypeScript 类型驱动**、统一数据模型渲染、读写分离。**仅适用于自定义 Feed 卡**（`opencard/` 子应用）；**不包含**具体业务字段（投票、问答等由项目 types 自行定义）。

**进入条件（必须同时满足）**：

1. 已按 `${SKILL_DIR}/references/opencard/opencard.md` **完整进入**自定义 Feed 卡流程（`opencard/` 已初始化或补装，卡片 UI 在 `opencard/src/`）；
2. **涉及服务端接口**（如 `/api/dy_card/data` 或 mutation）。

**不适用范围**：普通/数据型 Feed 卡（主应用 + `feed/feed-card.json` + feed 落地页）以及其他主应用业务域——这些按 `microapp.md` Feed 章节与对应业务 reference 实现，`feed/feed-card.json` DataSchema 为 SSOT，**不读本文件**。

## 与 opencard 的关系

| 场景 | 读本文件时机 | 渲染消费方 |
| --- | --- | --- |
| 自定义 Feed 卡 + 服务端接口 | 判定涉及服务端接口后**立即**读取 | `opencard/src/` 通过 `resolveCardData()`（stateData → userInitialData → network） |

**优先级**：在 opencard 场景中为 **P0.5**，高于 `taro-dsl.md` 的业务数据部分，低于 `opencard.md` 的目录/命令边界。与 `fullstack.md` 冲突时，本文件优先约束 **自定义 Feed 卡读模型**；mutation、DB、LLM 等仍遵循 `fullstack.md`。

## 核心原则

1. **统一数据模型渲染**：卡片上所有可见业务内容，最终必须符合 **CardDataModel** 结构（`CardData.views` 等）。前端按 **stateData → userInitialData → network** 顺序获取；network 兜底走 `ALL /api/dy_card/data`（`fetchCardData()`）。
2. **全态 payload**：`CardData.views` 必须覆盖卡片上**全部交互态/视图态**所需字段，包括点击、展开、切换后才会展示的区块。
3. **写读分离**：提交、投票、保存等 mutation 走独立 `POST/PUT /api/...`，**禁止**在 mutation 响应里返回 UI 渲染字段。
4. **类型先行**：先定 `opencard/card-data/types.ts`，再写 server / opencard；禁止先写页面再反推结构。
5. **默认数据在后端**：`CardDataService.buildCardData()` 返回完整 CardData（含默认兜底）；前端只消费类型定义，不做运行时 schema 校验。
6. **前端只切换视图**：前端允许维护 `viewPhase` / 本地 `activeViewId`，**禁止**本地拼装业务文案、统计、AI 内容。

## 规范文件与目录

目标项目根目录 `APP_ROOT` 通常为 `/workspace/project/microapp`：

```text
APP_ROOT/
├── feed/
│   └── feed-card.json           # 平台配置；业务字段须映射到 types/views
├── server/
│   └── src/card-data/           # dy_card/data 模块
│       ├── card-data.types.ts   # 与 opencard/card-data/types.ts 同步
│       └── card-data.service.ts # buildCardData() 返回 CardData
└── opencard/
    ├── card-data/
    │   └── types.ts             # TypeScript 类型（SSOT）
    └── src/services/card-data.ts    # resolveCardData() / fetchCardData()
```

模板初始化后，`--with opencard` 或 `install-opencard.sh` 会注入独立 `opencard/` 项目（内置 `opencard/card-data/`）、`server/src/card-data/` 并在 `app.module.ts` 注册 `CardDataModule`；生成业务时**扩展 types 中的 views**，不要绕过规范目录另起类型。

## 类型设计规范

### 平台外层响应壳（固定）

```ts
interface DyCardApiResponse {
  success: boolean;
  data: string; // JSON.stringify(CardData)
}
```

- 路由：`ALL /api/dy_card/data`
- Controller：`@Controller('api')` + `@All('dy_card/data')`
- HTTP 200；正式实现放在独立业务 Module，不堆在 `app.controller.ts`

### 内层 CardData 通用结构

每个项目的 `opencard/card-data/types.ts` 必须至少包含以下语义（字段名可扩展，但语义不可缺）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `contractVersion` | string | 版本标识，便于演进 |
| `displayMode` | string | 服务端判定的初始展示视图 ID |
| `views` | Record<string, …> | **全部视图**的渲染数据；key = 视图 ID |
| `userState` | object? | 服务端已知用户态 |
| `meta` | object? | 元信息 |

设计约束：

1. **`views` 必须覆盖 PRD 中所有「点击/切换后才会出现」的 UI 区块**。
2. `displayMode` 的值必须是 `views` 的 key 之一。
3. 禁止为「点击后内容」新增第二个 GET 渲染接口；需要刷新时 **refetch 同一** `/api/dy_card/data`。
4. 若平台 `feed/feed-card.json` 存在 `DataSchema`，自定义 Feed 卡将其字段映射进 `views` 的具体 view 类型，不得遗漏 required 字段。

扩展业务时在 `types.ts` 中为每个 view 定义 interface，例如：

```ts
interface InitialViewPayload {
  title: string;
}

interface AfterActionViewPayload {
  /* ... */
}

interface CardDataViews {
  initial: InitialViewPayload;
  'after-action': AfterActionViewPayload;
}

interface CardData {
  contractVersion: string;
  displayMode: string;
  views: CardDataViews;
}
```

模板里的 `initial` / `expanded` 仅为示例 view 名，业务可自定（如 `pending` / `result`）。

### 多交互态建模（生成前必做）

| 视图 ID | 触发条件 | 包含 UI 区块 |
| --- | --- | --- |
| `initial` | 首屏 | … |
| `after-action` | 用户完成某操作后 | … |

## 标准生成 SOP

**顺序不可颠倒**：

1. 读取本文件 + `opencard.md` + `fullstack.md`
2. 梳理视图清单（含所有交互后可见区块）
3. 更新 `opencard/card-data/types.ts`，并同步 `server/src/card-data/card-data.types.ts`
4. **Server**：扩展 `CardDataService.buildCardData()` 返回完整 CardData（含默认兜底）；mutation 仅写库
5. **Opencard**：`resolveCardData()` 消费（优先 onLoad 注入的 stateData / userInitalData）；无本地数据时 `fetchCardData()` 兜底；mutation 后切 view 或 refetch
6. 验收：复杂需求 `pnpm verify`（见 `fullstack.md`）；涉及接口时联调 `/api/dy_card/data`

## 服务端规范

**部署约束**：`server/` 可单独发布到抖音云（仅拷贝 server 目录）。`server/src/card-data/card-data.types.ts` 随 CardDataModule 一起发布，与 `opencard/card-data/types.ts` 保持同步。

### `dy_card/data` Service

1. 读取 Header（`x-tt-openid`、`x-dy-delegatetoken` 等，按业务需要）
2. 组装完整 `CardData`（含全部 `views`）；未实现业务逻辑时返回模板内置 `DEFAULT_CARD_DATA`
3. `return { success: true, data: JSON.stringify(payload) }`

### Mutation 接口

- 路径：`POST /api/[module]/[action]`（**不是** `dy_card/data`）
- 只做：参数校验 → 写 DB → 返回 `{ success: boolean }`
- **禁止**返回 UI 渲染字段

## Opencard 前端规范

### Card 数据获取优先级（必须遵守）

平台在 Card 生命周期中向开发者注入数据；**禁止**跳过本地数据直接请求 network。

| 优先级 | 来源 | 说明 |
| --- | --- | --- |
| 1 | `stateData` | 用户恢复状态数据。卡片销毁时调用 `onSaveState`，宿主保存；再次进入时通过 `onLoad(query, data)` 的 `data.stateData` 传回 |
| 2 | `userInitialData` | 服务端预取的用户数据。基础库启动时在 `onLoad` 时机通过 `data.userInitialData` 传给开发者（字段名与平台一致，含 `Inital` 拼写） |
| 3 | network | 上述均无有效 CardData 时，请求 `ALL /api/dy_card/data`（`fetchCardData()`） |

```js
// Card 原生 onLoad 签名（平台）
onLoad(query, data) {
  const { stateData, userInitialData } = data
}
```

Taro React 页面通过 `useLoad((...args) => { const query = args[0]; const data = args[1]; ... })` 读取 onLoad 第二参（Taro 类型仅声明单参，Card 宿主会传 `query, data`）；再与 `useCardTaro` 配合，通过 `tryBootstrapCardData()` 在 `loadData` 与 `taro` 均就绪时调用 `resolveCardData(taro, loadData)`（只 bootstrap 一次，详见 `api.md` 推荐写法）。

**状态持久化**：需要在卡片销毁后恢复 UI 时，实现 `onSaveState` 并返回可序列化的 CardData（或含 CardData 的 state 对象）；宿主会在下次 `onLoad` 的 `stateData` 中回传。

### 读封装

- 统一入口：`resolveCardData(taro, loadData?): Promise<CardData | null>` — stateData → userInitialData → network
- 网络兜底：`fetchCardData(taro): Promise<CardData | null>` — 经 `Network.request` 请求 `/api/dy_card/data`
- 类型从 `opencard/card-data/types.ts` 导入
- 页面只读 `cardData.views[activeViewId]` 渲染；mutation 不消费 UI 字段

## 反模式（禁止）

| 反模式 | 正确做法 |
| --- | --- |
| 点击后再 GET「详情渲染接口」 | 数据已在 `views` 中，或 refetch 同一 `dy_card/data` |
| mutation 返回 UI 字段 | mutation 只写库 |
| 前端拼 AI 文案/统计 | 必须来自 `CardData.views` |
| 在前端维护 fixtures / 默认 mock 数据 | 默认兜底由 `buildCardData()` 返回 |
| 在 `app.controller.ts` 堆 dy_card/data | 独立 `card-data` module |

## 验收清单

- [ ] 已读本 reference
- [ ] `types.ts` 覆盖全部交互态 views，且与 `server/.../card-data.types.ts` 同步
- [ ] `ALL /api/dy_card/data` 在独立 Module 注册，`buildCardData()` 返回完整 CardData
- [ ] 复杂需求 `pnpm verify` 通过（见 `fullstack.md`）
- [ ] opencard 使用 `resolveCardData()`（stateData → userInitialData → network）；mutation 不返回渲染数据
