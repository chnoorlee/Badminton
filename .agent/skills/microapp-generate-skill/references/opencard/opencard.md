# 自定义 Feed 卡生成规范

本 reference 承接**自定义 Feed 卡**场景的具体路径、安装入口、执行命令、源码范围、样式策略和校验要求。技术实现挂载在 microapp 工作区下的 **`opencard/` 子应用**。

**路由硬约束**：一旦判定为自定义 Feed 卡（用户选择/说明，或命中 `opencard`、开放卡片、小花卡等信号），**必须**以本文件为唯一入口继续执行；**禁止**退回 `microapp.md` Feed 章节在主应用 `src/` 实现卡片；**禁止**在未安装 `opencard/` 子应用前编写卡片 UI。根 `SKILL.md` 只负责识别场景，识别后一律以本文件为准。

自定义 Feed 卡不是脱离 Feed 规范的另一种独立产物，而是 Feed 卡中的某个 widget 区域由 `opencard` 子应用负责自定义渲染。因此自定义 Feed 卡除了要初始化 `opencard` 子应用外，仍然必须保留并遵循 `feed/feed-card.json` 与 `ALL /api/dy_card/data` 这两项常规 Feed 卡规范。

**固定 widget 硬约束**：`opencard` 最终只渲染到宿主 Feed 卡里的「自定义内容区域」，形态类似 iOS widget，是固定宽高的嵌入式组件，不是可纵向滚动页面。该区域宽度可按约 `375px` 设计，高度常见约 `300px`～`375px`（不同设备和宿主环境下可能更高）；当内容超过固定区域时，正确做法是减少和重组内容，错误做法是增加页面高度、启用纵向滚动或继续堆叠模块。仅按 `300px` 塞满却在 `375px` 留下大片空白，同样视为不合格。

**【默认必须】高度双档硬约束（约 `300px` 底线 + 约 `375px` 饱满 + 纯 CSS）**：宿主 widget 高度常见约 `300px`～`375px`（及更高）。卡片场景**默认必须**同时满足两档，不可只保 300 而在 375 留大片空白：

- **`300px` 底线（防截断）**：约 `300px` 内核心信息、主操作完整可见，不被宿主裁切；禁止为「填满」而堆到超出最小高度。
- **`375px` 饱满（防空旷，默认视觉档）**：约 `375px` 时内容必须看起来饱满——标题/主视觉/指标/CTA 等关键区块应随高度流式放大或吃掉剩余空间，**禁止**中间或模块间出现大面积空白、稀疏散落；用户抱怨「375 太空」时优先加密度（放大字号/球号/指标、收紧无效 padding、让主体 `flex` 吃高），不是再减内容。
- **方案（唯一推荐默认）**：纯 CSS —— `flex` 列布局 + `vh` / 百分比高度链路；根容器 `width/height: 100%` + `display: flex; flex-direction: column`，主体 `flex: 1 1 0`；间距/字号/图片/球号/按钮高度优先用 `vh` / `%` / `flex` 随高度伸缩，避免写死过大 `px`（300 裁切）或写死过小 `px`（375 空旷）。
- **禁止**：`@media` / 媒体查询；用纵向滚动、`overflow-y`、拉高页面承接溢出；把多余高度全部变成空白 padding/margin。
- **验收口诀**：`300` 不裁切、`375` 不空旷；两档同一套 CSS，靠 `flex`+`vh` 自适应。

**交互硬约束**：`opencard` 的滚动与手势能力分为以下四类，互相独立。本段是滚动/手势规则的单一事实源；其他 reference 只补充各自层面（事件、CSS、组件）的写法，不重复解释规则本身。

- **纵向滚动（禁止）**：固定 widget 没有纵向滚动。禁止 `scrollY`、`overflow-y: auto` / `scroll`、`ScrollView` 等白名单外纵向滚动组件，以及依赖浏览器纵向自然溢出后滚动查看。内容超出固定区域时，用减项、摘要化、状态切换、区域重组解决，不用滚动承接。
- **横向滚动（受限允许）**：仅用于明确的横向信息带（标签、卡片带等），必须固定高度、数量可控；不能承接纵向内容溢出，也不能与纵向滚动组合。`scrollX` 和 `overflow-x` 只在此场景使用。
- **业务层 move 手势（禁止）**：禁止在业务层处理连续 move 阶段来模拟滑动、拖拽、跟手移动，包括 `onTouchMove` / `onMouseMove` / `onPointerMove` / `onDrag*` / `onPan*` / `onSwipe*`，以及在 `window` / `document` / `globalThis` / `Taro.eventCenter` 上注册的全局 move 监听。
- **离散交互与组件自身能力（允许）**：`onClick` / `onTap` / `onTouchStart` / `onTouchEnd` / `onTouchCancel` 可用于点击、按压态、聚焦态和局部状态切换；`components.md` 白名单内的 `Swiper`（横向轮播）、`Slider`（数值选择）使用组件自身交互能力即可，不需要也不允许在业务层补写 move 手势。

事件写法读取 `${SKILL_DIR}/references/opencard/taro-dsl.md`；滚动/手势相关 CSS 读取 `${SKILL_DIR}/references/opencard/rendering.md`；组件白名单与 `Canvas` 边界读取 `${SKILL_DIR}/references/opencard/components.md`。

**组件硬约束**：`opencard` 业务代码只从 `@tarojs/components` 导入白名单组件。组件白名单、不支持属性、`Svg src/content` 与 `Canvas` 页面配置统一读取 `${SKILL_DIR}/references/opencard/components.md`，不要在其他 reference 中复制维护。

**API 硬约束**：`opencard` 业务代码只使用 OpenCard manifest 内的 Taro 运行时 API。root `Taro.xxx` 只允许共享 helper、生命周期 Hook 和 `useCardTaro`；`request` / storage / system / media / location / context 等实例能力（`CARD_INSTANCE_TARO_KEYS`）必须通过 `useCardTaro` 获取，绝不上 root，也不能从 `Taro.getCurrentInstance().tt` 或全局 `tt` 读取。`useLaunch` 不支持。API 白名单分层、`useCardTaro` 使用方式与时序、H5 facade 支持与禁用 API 统一读取 `${SKILL_DIR}/references/opencard/api.md`，不要在其他 reference 中复制维护。

```text
Host Feed Card
+--------------------------------------------------+
| Header / avatar / title / native feed chrome     |
|--------------------------------------------------|
|                                                  |
|  Custom Content Widget Area                      |
|  +--------------------------------------------+  |
|  | opencard renders ONLY inside this box      |  |
|  | width ~= 375px, height ~= 300~375px+     |  |
|  | MUST: fit ~300px AND fill ~375px dense  |  |
|  | via flex+vh (no @media, no empty voids) |  |
|  | no vertical page scroll                 |  |
|  +--------------------------------------------+  |
|                                                  |
|--------------------------------------------------|
| Native footer / actions / feed metadata          |
+--------------------------------------------------+
```

## 触发识别

用户 query 包含以下任一信号时，进入本 reference：

- 自定义 Feed 卡
- 自定义feed卡、自定义Feed卡、自定义 feed 卡（忽略大小写、空格和中英文间隔后均视为自定义 Feed 卡）
- query 同时包含「自定义」+「feed」+「卡」
- 用户在 Feed 卡类型选择中选择「自定义 Feed 卡」
- `opencard`、`open card`、`open-card`、开放卡片、抖音开放卡片、小花、小花卡（与「自定义 Feed 卡」同义，均走本 reference）

用户只说创建 Feed 卡、生成 Feed 卡或用户异形卡但**未说明类型**时，不要直接进入本 reference；应先让用户选择 Feed 卡类型。**用户选定「自定义 Feed 卡」后，必须立即进入本 reference**，不得继续在 microapp 主应用流程中实现卡片。

如果自定义 Feed 卡页面存在任何业务数据流，先按本文件确定子应用目录和命令，再读取 `${SKILL_DIR}/references/common/card-data-model.md`（CardDataModel / `/api/dy_card/data`）与 `${SKILL_DIR}/references/common/fullstack.md` 中的数据来源判定、服务端实现和验收规范。同时仍需保留并遵循根工作区 `feed/feed-card.json` 的常规 Feed 卡规范（见上文「项目关系」）。业务数据流包括展示、生成、拆解、提交、保存或刷新题目、列表、详情、步骤、教程拆解、卡片运行时内容等，即使用户未显式说接口/server。涉及页面、组件或 TSX 输出时，读取 `${SKILL_DIR}/references/opencard/taro-dsl.md`；涉及组件导入、组件属性、`Svg` 或 `Canvas` 时，读取 `${SKILL_DIR}/references/opencard/components.md`；涉及 `@tarojs/taro` API、`useCardTaro` 或运行时实例能力时，读取 `${SKILL_DIR}/references/opencard/api.md`。涉及 UI、样式、布局、动画或渲染兼容时，再读取 `${SKILL_DIR}/references/opencard/rendering.md`。

## 读取顺序

1. 先读本文件，确认自定义 Feed 卡的目录、命令、源码边界和场景专属约束。
2. 若涉及服务端接口，读取 `${SKILL_DIR}/references/common/card-data-model.md`，按 CardDataModel SOP 设计 `types.ts` 与 `/api/dy_card/data`。
3. 再读 `${SKILL_DIR}/references/common/fullstack.md`，复用服务端、工具调用、网络请求、Taro 基础和校验公共规则。
4. 只要要生成、迁移、审查自定义 Feed 卡页面 / 组件 / TSX 输出，就继续读 `${SKILL_DIR}/references/opencard/taro-dsl.md`。
5. 只要要生成、迁移、审查组件导入、组件属性、`Svg` 或 `Canvas`，就继续读 `${SKILL_DIR}/references/opencard/components.md`。
6. 只要要生成、迁移、审查 `@tarojs/taro` 运行时 API、`useCardTaro` 或实例能力（network / storage / system / media / location / context 等），就继续读 `${SKILL_DIR}/references/opencard/api.md`。
7. 只要要生成、迁移、审查自定义 Feed 卡 UI / 样式 / 布局 / 动画，就继续读 `${SKILL_DIR}/references/opencard/rendering.md`。

自定义 Feed 卡的场景专属规则优先级高于 common fullstack。common fullstack 中关于 TailwindCSS 优先的描述不适用于自定义 Feed 卡。

## Reference 优先级

自定义 Feed 卡场景存在多层约束时，按以下顺序处理冲突：

| 优先级 | Reference | 职责 | 冲突处理 |
| --- | --- | --- | --- |
| P0 | 本文件 | 目录、命令、源码边界、数据来源判定、是否允许写 `server/` 或主应用 | 任何 reference 都不能越过本文件扩大写入范围；页面存在业务数据流时允许并要求写共享 `server/` |
| P0.5 | `${SKILL_DIR}/references/common/card-data-model.md` | CardDataModel、TS 类型定义、dy_card/data、读写分离 | 卡片渲染数据必须走 dy_card/data；mutation 不得返回 UI 字段 |
| P1 | `${SKILL_DIR}/references/opencard/taro-dsl.md` | Taro DSL / TSX 输出形态、节点选择、事件与条件渲染 | TSX 输出必须先满足 DSL 规范；不能为了样式或渲染便利改写成 HTML / 原生 SVG 标签 / 非 Taro 节点 |
| P1.5 | `${SKILL_DIR}/references/opencard/components.md` | Taro 组件白名单、组件属性边界、`Svg` 与 `Canvas` 差异 | 组件导入、禁用属性、`Svg src/content` 和 Canvas 页面配置以 `components.md` 为准 |
| P1.6 | `${SKILL_DIR}/references/opencard/api.md` | Taro 运行时 API 白名单分层、`useCardTaro` 时序、H5 facade 支持、禁用 API | 运行时 API、`useCardTaro` 与实例能力以 `api.md` 为准；不在其他 reference 复制 API 表 |
| P2 | `${SKILL_DIR}/references/opencard/rendering.md` | Lynx CSS 渲染能力、布局、选择器、动画和样式兼容 | 只约束 CSS 与渲染表达；不能反向覆盖 P1 的 TSX/DSL 输出结构 |
| P3 | `${SKILL_DIR}/references/common/fullstack.md` | 网络请求、工具调用、通用 Taro、业务数据、服务端、数据库、LLM、OpenAPI、UI/UX 与校验规则 | 作为公共兜底；遇到自定义 Feed 卡专属规则时让位 |
| P4 | 业务专项 reference | 业务数据、文案、接口语义、领域模板 | 只能约束业务内容，不能降低 P0-P3 的平台规则 |

如果 P1 / P1.5 / P2 同时命中，先决定 TSX 节点结构、组件导入和 class 边界，再写 CSS；如果 CSS 需要额外节点承载样式，必须仍使用 Taro DSL 允许的真实节点和 `components.md` 白名单组件。

## 项目关系

自定义 Feed 卡不是独立复制一套根模板，而是挂载在 microapp 工作区下的独立 Taro 子应用；子应用目录名为 `opencard/`：

```text
/workspace/project/microapp/
├── src/                 # 普通小程序主应用，自定义 Feed 卡场景默认不写这里
├── server/              # 共享 NestJS 服务端；`install-opencard.sh` 注入 card-data module（dy_card/data）
├── opencard/            # 自定义 Feed 卡子应用（对外亦称 opencard）
│   ├── card-data/       # CardDataModel：types.ts
│   ├── config/
│   ├── src/
│   │   ├── services/    # resolveCardData() / fetchCardData() 等读封装
│   │   ├── network.ts   # 网络收敛层
│   │   ├── components/
│   │   ├── pages/
│   │   ├── app.css          # 应用级全局样式（opencard 无 app.ts）
│   │   ├── app.config.ts    # 应用级配置（pages、renderType 等）
│   ├── package.json
│   └── tsconfig.json
└── package.json
```

## 路径与范围

| 项目 | 路径 |
| --- | --- |
| 工作区根目录 | `/workspace/project/microapp` |
| 自定义 Feed 卡子应用 | `/workspace/project/microapp/opencard` |
| 自定义 Feed 卡业务源码 | `/workspace/project/microapp/opencard/src` |
| 自定义 Feed 卡页面 | `/workspace/project/microapp/opencard/src/pages` |
| 自定义 Feed 卡组件 | `/workspace/project/microapp/opencard/src/components` |
| 自定义 Feed 卡构建配置 | `/workspace/project/microapp/opencard/config` |
| 共享服务端 | `/workspace/project/microapp/server` |
| CardData 数据规范 | `/workspace/project/microapp/opencard/card-data/`（SSOT；作为 opencard 内部源码直接引用，不作为包或依赖） |
| 读封装 | `/workspace/project/microapp/opencard/src/services/card-data.ts` |
| 片段模板 | `${SKILL_DIR}/templates/fragments/opencard` |

默认只在 `opencard/src/`、`opencard/config/`、`opencard/package.json` 等子应用范围内生成或修改纯 UI / 纯静态代码。只要页面存在业务数据流，就必须同时修改共享 `server/` 建设接口；用户是否说出“接口 / server / 真实数据”不是必要条件。只有固定文案、纯视觉占位，或用户明确要求本地静态、mock、demo 时，才不写 `server/`。前端、工具调用、UI/UX、跨端兼容、业务数据、服务端、数据库、LLM、OpenAPI 与接口验收读取 `${SKILL_DIR}/references/common/fullstack.md`；自定义 Feed 卡样式与渲染兼容规则读取 `${SKILL_DIR}/references/opencard/rendering.md`。自定义 Feed 卡还必须保留根工作区中的 `feed/feed-card.json`，并在共享 `server/` 提供 `ALL /api/dy_card/data` 作为整张 Feed 卡的数据入口；widget 区域内的卡片运行时数据另按 `card-data-model.md` 的 CardDataModel 建模。
自定义 Feed 卡默认是单页卡片体验，没有普通小程序的页面跳转和 TabBar。不要在自定义 Feed 卡中生成 `Taro.navigateTo` / `redirectTo` / `reLaunch` / `switchTab`，不要配置 `tabBar`，不要运行 TabBar PNG 生成工具。多步骤交互应在当前页面内用状态切换、条件渲染、弹层或局部组件完成。

## 数据来源判定

自定义 Feed 卡页面生成前必须先判断是否存在业务数据流。这个判定优先级属于 P0，会决定是否必须写共享 `server/`。默认有业务数据就走 server；前端本地数据是例外。

| 数据诉求 | 是否可前端本地实现 | 规则 |
| --- | --- | --- |
| 固定标题、固定说明、纯视觉示例、用户明确要求本地静态 / mock / demo | 可以 | 放在自定义 Feed 卡子应用的常量、JSON 或组件状态中，不需要写 server |
| 题目、选项、列表、详情、步骤、教程拆解、视频总结、卡片运行时内容、用户态、个性化、提交保存、历史记录、跨页面持久化、远端 API、DB、LLM、OpenAPI | 不可以 | 必须在共享 `server/` 建设真实接口，再由自定义 Feed 卡前端请求消费 |

- 不要把“用户没说接口/server”当作前端 mock 的理由；只要页面需要业务数据，就先建设 server。
- 生成题目、实时出题、视频/教程步骤拆解、总结、解析、报告等都属于业务数据流；禁止只用前端数组、随机函数或模板池实现。
- 前端 mock 只能作为 loading fallback、空态示例、接口失败兜底或用户明确要求的 static/demo 模式。
- 业务数据接口必须遵循 `${SKILL_DIR}/references/common/fullstack.md`：独立业务模块、`@Controller('api')`、HTTP 200、数据库/LLM/OpenAPI 预检、接口验收和前后端接口一致性校验。
- 自定义 Feed 卡若缺少网络收敛层，使用模板 `opencard/src/network.ts`，再调用 `/api/...` 相对路径；不要硬编码 `localhost` 或完整域名。

## 初始化与补装

新项目且用户选择或明确说明创建自定义 Feed 卡时，初始化必须直接带上可选模板：

```bash
bash "${SKILL_DIR}/init.sh" /workspace/project/microapp --with opencard
```

已有 microapp 项目但缺少自定义 Feed 卡子应用时，执行补装脚本（会安装独立 pnpm 项目 `opencard/`，其中内置 `opencard/card-data/`，并注入 `server/src/card-data/`、注册 `CardDataModule`；server 可独立部署，`card-data.types.ts` 随 CardDataModule 一起发布）：

```bash
bash "${SKILL_DIR}/scripts/install-opencard.sh" /workspace/project/microapp
```

`--force` 只在用户明确同意覆盖既有 `opencard/` 时使用：

```bash
bash "${SKILL_DIR}/scripts/install-opencard.sh" /workspace/project/microapp --force
```

当前脚本要求目标项目来自已支持自定义 Feed 卡的最新 microapp 模板：根 `package.json` 需要包含通用 `dev`、`build`、`lint` 脚本。若脚本拒绝旧模板，不要手工做大范围补丁；向用户说明需要升级模板或重新初始化，除非用户明确要求兼容旧模板。

## 执行命令

在 `/workspace/project/microapp` 根目录执行：

```bash
pnpm dev
pnpm verify
```

根命令会在检测到 `opencard/` 时显式编排 `pnpm --dir opencard ...`：自定义 Feed 卡子应用存在且提供对应脚本时，会额外启动/构建/检查该子应用，不存在时自动跳过。`opencard/` 不是根 pnpm workspace package，也不包含自己的 `pnpm-workspace.yaml`。

安装自定义 Feed 卡子应用依赖时，必须忽略上层 microapp workspace：

```bash
pnpm --dir opencard install --ignore-workspace
```

只针对自定义 Feed 卡子应用时，可执行：

```bash
pnpm --dir opencard run dev
pnpm --dir opencard run build
pnpm --dir opencard run lint
```

默认端口：

| 服务 | 端口 |
| --- | --- |
| 主应用 H5 | `10086` |
| 自定义 Feed 卡 H5 | `10087` |
| 服务端 | `3000` |

### H5 本地开发注意

- `opencard/config/index.ts` 必须通过 `defineConstants` 注入 `PROJECT_DOMAIN`；`fetchCardData()` / `resolveCardData()` 须通过 `Network.request` 发起请求，禁止直接使用 `taro.request`。
- **禁止**修改 `opencard/config/meta.ts` 或 `opencard/config/dev.ts` 中的 `aioServerPath`、proxy、`rewrite`；H5 下出现 `.../aio_server/{conversationId}/api/api/...` 属于代理前缀与服务端 `/api/...` 路由的正常拼接，规则见 `${SKILL_DIR}/references/common/fullstack.md`「config/meta 与 H5 代理」「H5 完整 URL 语义」。
- 读封装放在 `opencard/src/services/`（**不要**用 `src/api/`，避免与 H5 dev 的 `/api` proxy 路径冲突）；页面 import 用 `@/services/card-data`。

## 代码生成规则

- 自定义 Feed 卡**必须**同时满足两层约束：
  - **常规 Feed 卡规范**：保留并读取 `feed/feed-card.json`，在共享 `server/` 实现正式接口 `ALL /api/dy_card/data`（整张卡统一数据入口，B/C 端预览与线上一致）。
  - **opencard 渲染规范**：`opencard/` 子应用负责 widget 区域自定义渲染；卡片运行时数据按 `${SKILL_DIR}/references/common/card-data-model.md` 完成 CardDataModel（`opencard/card-data/types.ts`），经 `resolveCardData()` 消费（**stateData → userInitialData → network**）。
- 不要把 `opencard` 当成替代整张 Feed 卡 schema 的独立产物，也不要用模板示例路由替代正式 `dy_card/data`。
  - 这条接口是 B 端预览、C 端扫码预览以及线上环境获取 Feed 卡数据的统一入口，不能省略，也不能用模板示例路由替代。
  - 先按 `${SKILL_DIR}/references/common/card-data-model.md` 完成 CardDataModel，再分别实现 server 与 `opencard/` 前端。
  - 接口入参按业务 controller 约定：优先从 Header 提取 `x-tt-openid`，需要 OpenAPI 时再读取 `x-dy-delegatetoken`。
  - 卡片渲染必须走 `opencard/src/services/card-data.ts` 的 `resolveCardData()`（优先 onLoad 的 stateData / userInitialData，network 兜底 `fetchCardData()`）；投票/提交/保存等写操作走独立 mutation API，mutation **不得**返回 UI 渲染字段。需要跨销毁恢复 UI 时实现 `onSaveState` 持久化 stateData。
- **禁止**在 `opencard/src/` 下创建 `app.ts`、`app.tsx`、`app.js`、`app.jsx` 或从主应用模板复制 `App` 根组件。opencard 不支持 Taro App 入口；应用级只允许 `app.config.ts`（路由、`renderType`）与 `app.css`（全局样式）。当前也不支持 `useLaunch`，不要从 `@tarojs/taro` 导入或调用它；初始化逻辑写在 `opencard/src/pages/index/index.tsx`，通过 `useLoad`、`useCardTaro` 和 `tryBootstrapCardData()` 协调完成。运行时 API 白名单与 `useCardTaro` 时序详见 `${SKILL_DIR}/references/opencard/api.md`。
- 页面入口固定优先放在 `opencard/src/pages/index/index.tsx`；默认不要新增多页面、页面跳转或 TabBar。
- 生成或修改首屏 screen 时，必须按 `${SKILL_DIR}/references/opencard/taro-dsl.md` 完成 Actual FMP 标注。
- 编写页面前必须先完成固定 widget 内容预算，再开始写 TSX/CSS：确定卡片根区域、头部、主体、底部操作区、标题行数、摘要行数、列表数量、图片比例、按钮数量和小高度设备降级策略。
- 自定义 Feed 卡按宿主提供的固定渲染区域交付。该区域宽度可按约 `375px` 设计，高度常见约 `300px`～`375px`（及更高）。页面实现必须以约 `300px` 内完整可用为底线（防截断），并以约 `375px` 内容饱满、少大面积空白为默认视觉档（防空旷）；更高区域继续用同一套 `flex`+`vh` 增强层次，不得按普通可纵向滚动页面处理，不得依赖页面级纵向滚动或额外长页面承接超出内容。
- 滚动相关代码按本文「交互硬约束」四类执行：根节点必须使用 `View`，禁止页面级或局部纵向滚动、`ScrollView` 等白名单外纵向滚动组件、可拖拽区域和局部纵向列表滚动；横向滚动仅用于标签、卡片带等固定高度、数量可控的横向信息带，不作为无限内容或小屏纵向溢出的兜底；`Swiper` / `Slider` 仅在业务明确需要轮播或数值选择时使用组件自身能力。组件白名单和禁用组件读取 `${SKILL_DIR}/references/opencard/components.md`。
- 禁止依赖纵向自然溢出：不得通过浏览器纵向自然滚动、宿主外层滚动、`overflow-y: auto`、`overflow-y: scroll` 或 `overflow: auto` / `overflow: scroll` 承接纵向内容；内容可能超出固定区域时，必须优先通过布局重分配和内容收敛处理。横向 `overflow-x` 仅用于明确横向内容带，并配合固定高度和纵向裁剪。
- 点击和离散触摸保留：按钮、选项、状态切换、表单聚焦等可继续使用 `onClick` / `onTap` / `onTouchStart` / `onTouchEnd` / `onTouchCancel`。禁止使用任何 `onXxxCapture`；除 `Swiper` / `Slider` 组件内部交互外，业务层不得处理连续 move 阶段来模拟滑动、拖拽或跟手移动，包括 `touchmove`、`mousemove`、`pointermove`、drag/pan/swipe 手势和全局 move 监听。
- Canvas 特例：`Canvas` 组件边界、禁用属性和页面配置读取 `${SKILL_DIR}/references/opencard/components.md`。若复用 `${SKILL_DIR}/references/common/canvas-2d.md`，OpenCard 的 Canvas 限制优先，common canvas 中的拖拽、移动、跟手绘制示例不适用于 opencard。
- 固定渲染区域内的布局必须采用显式高度约束与区域分配方案；未完成区域高度预算前，不得开始编写页面 TSX/CSS。实现时必须先确定卡片根区域，再将头部、主体、底部操作区划分为固定区、弹性区和可压缩区；预算需同时覆盖约 `300px`（能放下）与约 `375px`（不空旷）。
- **【默认必须】高度双档兼容（纯 CSS，见文首硬约束）**：生成/改造任何卡片 UI 时**默认必须**落地，禁止跳过或改用媒体查询：
  - 根容器：`display: flex; flex-direction: column; width: 100%; height: 100%;`（完整高度链路）。
  - 头/底：可控高度（可配合 `vh` / `%` 流式缩放）；主体：`flex: 1 1 0` 承接剩余空间，**把多余高度吃进内容区**，不要堆成空白。
  - 间距、字号、主视觉（球号/图/指标数字）、按钮高度优先 `vh` / `%` / `flex`：`300px` 不裁切，`375px` 时关键元素应明显更饱满。
  - **禁止**：按「最小高度能塞下」写死偏小 `px`，导致 `375px` 中间大片空白；禁止把 `flex: 1` 区域只当空白垫片而不放大主内容。
  - 示例骨架（业务 class 名可改，结构不可缺）：

```css
.card-root {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.card-header { flex: 0 0 auto; /* 可用 height: 8vh 等随高度伸缩 */ }
.card-body {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between; /* 或把主视觉再套一层 flex:1 居中放大，避免中间空洞 */
}
.card-footer { flex: 0 0 auto; /* 可用 height: 10vh */ }
```
- 根容器必须直接承接宿主给定的 widget 区域，按以下结构化约束实现：
  - **必须**：根节点具备 `width: 100%`、`height: 100%`、`box-sizing: border-box` 的明确尺寸链路。
  - **禁止**：根节点使用页面级 `padding`、`margin`、`min-height: 100vh`、安全区 padding 或普通 H5 页面外边距。
  - **禁止**：用根节点缩进、页面壳层缩进或安全区补偿来缩小宿主 widget 可用区域。
- `padding` / spacing 必须按以下规则使用：
  - **允许**：局部内容区使用少量 `padding` 表达内部 spacing。
  - **必须**：所有 `padding`、gap、按钮高度、标题行数和列表项高度计入约 `300px` 最小高度预算，并在约 `375px` 下复检：有效内容密度够、无大面积空白。
  - **禁止**：在根容器、页面壳层、大面积内层容器上叠加多层 padding。
  - **禁止**：因 padding 导致核心内容被挤压（`300px`），或因 padding/空白垫片导致 `375px` 信息密度过低、CTA 与主体割裂。
- “卡中卡”结构按以下规则处理：
  - **优先**：由根容器或主要内容区直接承载背景、圆角、描边、阴影或氛围图。
  - **禁止**：在宿主自定义区域内再放置一个几乎占满区域的二级大卡片。
  - **禁止**：二级大卡片内部只承载少量文案，却留下大面积空白。
- 加载态、空态和错误态按以下规则处理：
  - **必须**：在固定 widget 内紧凑表达。
  - **优先**：使用骨架、状态行、摘要卡或局部占位。
  - **禁止**：用大面积空白面板承接一个短 loading 文案。
  - **禁止**：状态切换改变根区域高度，或依赖纵向滚动查看后续内容。
- 核心信息、主操作和关键反馈必须在固定 widget 区域内完整可见。当内容可能超出固定区域时，必须优先删除、减行、减项、摘要化或隐藏次要说明、弱装饰信息和附加列表项；禁止通过纵向滚动、纵向溢出或继续增加内容高度解决。
- 不同移动设备的高度差异必须通过流式尺寸、视口单位（`vh`）、CSS 变量、`flex` 弹性布局或运行时 class 分档处理，不得依赖 `@media`。设计与实现阶段必须同步为约 `300px`（防裁切）和约 `375px`（防空旷）设定标题字数、摘要行数、列表数量、图片比例、间距和操作区高度；小高度降级用减行/减项/压缩装饰，增高时用放大主内容与重分配空间，而不是滚动、截断或大片留白。
- 自定义 Feed 卡应优先采用 widget 化信息架构：摘要卡、状态卡、任务卡、结果卡或入口卡。如果用户需求包含大量内容，应将完整内容压缩为摘要、重点列表或当前步骤，不得在卡片中完整展开。
- 禁止把普通 H5 长页面、详情页、教程页、表单页直接迁移到 `opencard`；禁止生成超过固定区域承载能力的多模块布局，例如头图 + 长列表 + 详情说明 + 多按钮 + 推荐区；禁止通过不可读小字号、过密行高或过小按钮硬塞内容。
- 自定义 Feed 卡组件优先放在 `opencard/src/components/`，不要复用主应用 `src/components/`，除非项目已经有明确的共享 alias 或用户要求抽公共包。
- 自定义 Feed 卡使用独立 `package.json` 维护依赖，核心 Taro/React/TypeScript 版本要与根模板对齐。
- 前端仍使用 Taro 标准组件与 React Hooks；具体 TSX / DSL 输出形态遵循 `${SKILL_DIR}/references/opencard/taro-dsl.md`，不要写浏览器 HTML 标签。
- 自定义 Feed 卡不使用 TailwindCSS。不要生成 Tailwind utility class，不要引入或依赖 `weapp-tailwindcss`，也不要把 common fullstack 的 Tailwind 优先规则套到自定义 Feed 卡。
- 自定义 Feed 卡静态样式只通过 CSS 文件编写：页面样式放在同目录 `index.css` 等文件，组件样式放在组件同目录 CSS，应用级变量和全局样式放在 `opencard/src/app.css`。
- **`:root` 硬约束（全项目仅 `opencard/src/app.css` 可用）**：只有 `opencard/src/app.css` 这一个文件允许出现 `:root`；其余任何 CSS（页面 `index.css`、组件 CSS、`base.css` 等）禁止出现 `:root`，以下变体同样禁止：页面/组件 CSS 里单独写 `:root`；`:root` 与其他选择器组合（如 `:root, page`、`page:root`、`.foo :root`）；写在 `@media`、`@supports` 等 at-rule 内的 `:root`。需要变量或全局值时：应用级变量、根背景、全局 reset 上移到 `opencard/src/app.css`；仅某页面或组件用到的变量定义在该页面/组件的局部 class 上（如 `.custom-feed-card { --gap: 8px }`），不要用 `:root`；主题切换用 `app.css` 里的 `.dark` 等 class。交付前必检：对除 `opencard/src/app.css` 外的所有 CSS 搜索 `:root`，命中数必须为 0。
- TSX 中使用语义化 `className` 连接 CSS class；`className` 只写稳定业务类名，不写 `px-*`、`flex`、`text-*`、`rounded-*` 等 Tailwind 类。
- 样式编写只通过 CSS 文件完成；运行时动态值优先用 CSS 变量或状态 class 表达。内联 `style` 只允许承接无法静态化的 Taro/Lynx 兼容补丁或 JS 几何计算结果，且不得承接静态布局、颜色、字号、圆角、阴影、动画。
- 导航、页面跳转、TabBar 等平台差异，遵循 `${SKILL_DIR}/references/common/fullstack.md` 和本项目真实配置；普通小程序的页面跳转、TabBar、纵向滚动容器、拖拽滑动和 Canvas move 交互规则不适用于自定义 Feed 卡。
- 组件白名单、不支持属性、`Svg src/content`、图片组件边界与 `Canvas` 页面配置读取 `${SKILL_DIR}/references/opencard/components.md`。
- 页面存在业务数据流时，先按 `card-data-model.md` 完成 CardDataModel 与 `/api/dy_card/data`，再实现 `opencard/` 页面；不要先用前端 mock 固化数据结构。
- 需要服务端能力时，接口、数据库、LLM、OpenAPI 的模块化实现与验收流程读取 `${SKILL_DIR}/references/common/fullstack.md`。

## 渲染与 CSS 兼容

- 当前 `opencard/` 子应用使用 Lynx 渲染，应用级 `opencard/src/app.config.ts` 必须保留 `renderType: 'lynx'`；页面级 `*.config.ts` 不要再重复配置 `renderType`。
- `${SKILL_DIR}/references/opencard/rendering.md` 来自 Lynx 渲染 CSS 兼容参考，是自定义 Feed 卡 UI、样式、布局、动画生成和 review 的专属依据。
- 生成 CSS 前先检查目标能力在 rendering reference 中是 `supported`、`diff`、`partial` 还是 `unsupported`；遇到 `diff` / `partial` / `unsupported` 时按 reference 的替代方案改写。
- 默认布局必须显式表达，不要依赖 Web block layout、BFC、margin collapse、float、table layout 或浏览器默认 body margin。
- 容器、图片和图形必须给明确宽高、比例或父级尺寸链路；`z-index` 必须配合 `position`。嵌套组件的内部元素非必要不要加 `z-index`；确需内部浮层时，由组件根建立局部 stacking context，不要跨 stacking context 直接比较父子数值。
- `Text` 是最小文本布局节点，不作为 Flex / Grid 容器；固定尺寸单行文字的水平、垂直居中按 `rendering.md` 使用 `text-align` 与和高度一致的 `line-height`。
- 响应式不要生成 `@media`，优先使用 `rem + vw`、`vw/vh` 或 JS class 切换。
- 不要使用 `::before` / `::after`、结构伪类、复杂 unsupported selector、负 padding、unsupported text/word 相关属性。
- 动画优先使用 `transform` 和 `opacity`，复杂 `@keyframes`、mask、clip-path、overflow、字体能力需要按 rendering reference 目标端验证。

## 校验要求

复杂需求：`pnpm verify`（流程见 `fullstack.md`，含 opencard 端口 10087）；简单需求见编排 prompt。阻塞时说明失败阶段与剩余风险。

**实现规范**（由 lint / verify 自动覆盖，不必手工搜索代码库）：

- 结构：`opencard/src/` 无 App 入口文件；`app.config.ts` 含 `renderType: 'lynx'`；页面级 `*.config.ts` 不重复 `renderType`。
- API：`useCardTaro` 时序与禁用 API 见 `api.md`；无 `useLaunch`、无页面跳转 / TabBar，实例 API 不从 `Taro.getCurrentInstance().tt` 或全局 `tt` 读取。
- DSL / 组件 / 渲染：见 `taro-dsl.md`、`components.md`、`rendering.md` 的允许与禁止表（根节点 `View`、无 HTML 标签、无纵向滚动、Actual FMP、固定 widget 约束等）。
- 数据：涉及服务端时按 `card-data-model.md` 完成 CardDataModel、`/api/dy_card/data`、`resolveCardData()`。
