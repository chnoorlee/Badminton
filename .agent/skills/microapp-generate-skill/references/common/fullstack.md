# 公共全栈生成规范

本 reference 承接 `microapp` 与自定义 Feed 卡共享的前端、服务端、工具调用、UI/UX、跨端兼容和校验约束。进入任何具体场景后，先读取对应场景 reference，再读取本文件。目标根目录、源码目录、端口和命令以场景 reference 为准。

## 读取顺序

1. 读取根 `SKILL.md`，解析 `SKILL_DIR`。
2. 根据 query 读取场景 reference：数据型 Feed 卡 / 普通小程序 → `${SKILL_DIR}/references/microapp/microapp.md`；**自定义 Feed 卡 → 必须** `${SKILL_DIR}/references/opencard/opencard.md`（不得用 microapp Feed 章节代替）。
3. 读取本文件，套用公共约束。
4. 如命中 Canvas 等专项场景，再读取对应场景 reference。**数据型 Feed 卡**规则在 microapp reference 中维护；**CardDataModel** 仅自定义 Feed 卡读取 `card-data-model.md`。

## 变量约定

场景 reference 会给出以下路径。实现时先确认真实文件，不要靠记忆硬写：

| 变量 | 含义 |
| --- | --- |
| `APP_ROOT` | 当前项目工作区根目录 |
| `FRONTEND_SRC` | 当前业务前端源码目录，如 `src/` 或自定义 Feed 卡子应用源码目录 |
| `SERVER_ROOT` | 共享 NestJS 服务端目录，通常为 `server/` |
| `RUNTIME_URL` | 当前前端运行时检查 URL |

本文中的 `src/`、`app.config.ts`、`server/` 等路径是逻辑名；实际路径必须替换为场景 reference 指定的 `FRONTEND_SRC` / `SERVER_ROOT`。

## 工具调用策略

- 若工具 B 的参数不依赖工具 A 的返回结果，需在同一轮操作中并行发起调用。
- 查找文件和文本优先使用 `rg` / `rg --files`。
- 涉及第三方导入、图标名、组件导出、Hook 或工具函数时，先搜索现有用法、读取类型声明或导出列表，确认后再写代码。
- 不要在未确认导出的情况下猜测名称；如果 lint 或运行时报导入错误，先回到类型声明/导出列表核验。
- 只在确有必要时新增依赖；优先使用模板已有依赖、Taro 能力和项目内封装。

## 执行环境

- 统一使用 `pnpm` 管理依赖和执行脚本；不要使用 `npm` 或 `yarn` 作为项目入口。
- 具体 `dev` / `build` / `lint` / runtime check 命令以场景 reference 为准。
- 页面、路由、TabBar 和 `app.config.ts` 属于场景能力：普通 microapp 可按 microapp reference 生成多页面/跳转/TabBar；自定义 Feed 卡默认没有页面跳转和 TabBar，不要从 common 推导生成。

## 数据来源判定

实现任何页面前，先判断页面是否存在业务数据流。这里不是关键词白名单：用户没有显式说“接口 / server / 动态数据”，也不能据此省略服务端。只要页面需要展示、生成、拆解、提交、保存、刷新或个性化业务内容，默认就必须建设真实 server 接口。

| 类型 | 判定 | 实现方式 |
| --- | --- | --- |
| 无业务数据 / 纯静态视觉 | 固定标题、固定说明、纯布局占位、无业务含义的视觉示例，或用户明确要求本地静态 / mock / demo | 可以放在前端常量、JSON 或组件内状态中 |
| 业务数据 / 生成内容 | 页面展示或生成题目、选项、列表、详情、步骤、报告、总结、教程拆解、卡片运行时内容、用户态内容、表单结果、历史记录、个性化内容等；数据可能来自用户输入、平台上下文、LLM、OpenAPI、数据库或外部接口 | 必须建设 `SERVER_ROOT` 下的真实 server 接口，并完成前后端接口一致性校验 |

- 默认规则：**有业务数据就走 server；前端本地数据是例外，不是默认。**
- 数据库基础判断：对业务有复用价值的数据，或用户提交 / AI 生成 / OpenAPI 拉取后需要二次加载、刷新后恢复、再次进入页面继续展示的数据，默认优先设计 DB 持久化；如果只是一次性展示、临时计算结果或是否留存取决于产品取舍，先询问用户是否需要保存。
- 关键词只用于辅助识别，不能作为触发 server 的必要条件；不要因为用户没写“接口”“server”“真实数据”就把业务数据写成前端 mock。
- 前端 mock 只允许作为首屏 fallback、视觉骨架、接口失败兜底、无数据空态或用户明确要求的 static/demo 模式。
- 业务数据禁止只在前端写 mock 数组、硬编码响应、随机模板或伪造异步请求来冒充接口。
- 命中业务数据时，按本文「服务端公共约束」先定义并验收 server 接口，再实现前端请求、状态流、Loading、Empty 和错误恢复。

## 前端公共约束

### 技术栈

- 框架：Taro 4.x。
- UI：React Functional Components + Hooks。
- 语言：TypeScript。
- 样式策略以场景 reference 为准；普通 microapp 默认 TailwindCSS 优先，自定义 Feed 卡明确使用纯 CSS 时不套用 Tailwind 规则。
- 普通 microapp 的布局、间距、字号、圆角、阴影、颜色、响应式和状态样式优先写 `className`。
- 普通 microapp 中 SCSS / CSS Modules 只用于 Tailwind 难以表达的复杂动画或平台兼容补丁；自定义 Feed 卡按其 reference 使用 CSS 文件承接样式。
- 内联 `style` 只允许用于运行时动态值或 Taro 兼容补丁；普通 microapp 在 Tailwind lint 要求时提前加 `// eslint-disable-next-line tailwind/no-inline-style`，自定义 Feed 卡按其 CSS-only 规则处理。

### Taro 组件与平台 API

- 页面代码使用 Taro 标准组件：`View`、`Text`、`Image`、`Button`、`Input`、`Textarea` 等；普通小程序 / H5 主应用可使用 `ScrollView`，自定义 Feed 卡的组件白名单以 `${SKILL_DIR}/references/opencard/components.md` 为准，不包含滚动组件。
- 禁止在 Taro 页面中直接写浏览器 HTML 标签，如 `div`、`span`。
- 平台 API 优先使用 `Taro.*`，例如 `Taro.showToast`；页面跳转 API 只在场景 reference 明确支持页面跳转时使用。
- 禁止直接使用 `tt.*`、`wx.*` 等平台 API，除非先用 `Taro.getEnv()` 做环境判断。
- 平台判断直接读取 `Taro.getEnv()`，不要用 `useState + useEffect` 异步设置平台状态导致初始渲染错误。

```tsx
const isDouyin = Taro.getEnv() === Taro.ENV_TYPE.TT;
```

### 路由与页面配置

- 页面文件放在场景 reference 指定的 `FRONTEND_SRC/pages/[pageName]/index.tsx`。
- 普通 microapp 支持页面跳转和 TabBar；新增页面、跳转路径、TabBar 配置和图标生成规则见 `${SKILL_DIR}/references/microapp/microapp.md`。
- 自定义 Feed 卡默认没有页面跳转和 TabBar；不要生成 `Taro.navigateTo` / `redirectTo` / `reLaunch` / `switchTab`、`tabBar` 配置或 TabBar 图标。

### 网络请求

- 前端访问服务端接口必须走项目网络收敛层。若当前 `FRONTEND_SRC` 已有 `network.ts`，使用 `Network.request` / `Network.uploadFile` / `Network.downloadFile`。
- 不要直接使用 `Taro.request` / `Taro.uploadFile` / `Taro.downloadFile` 绕过网络层。
- 不要自己另造 Network 文件覆盖模板封装。
- 请求业务接口使用 `/api/...` 相对路径，让项目配置处理域名拼接。
- 禁止在业务代码中硬编码 `http://localhost:3000`、完整域名或服务端 IP。
- 业务 JSON 可能在 `data` 内或返回 `null`；访问响应字段前先判空，使用可选链与默认值。
```tsx
const body = res?.data as YourShape | null;
if (body?.code === 0) {
  // ...
}
```

#### config/meta 与 H5 代理（禁止修改）
以下文件由平台/模板约定，Agent **不得**为“去掉重复 `/api`”“缩短 URL”或“修复 404”而修改：

- `config/meta.ts`（`conversationId`、`aioServerPath`、`previewBasePath`、`PROJECT_DOMAIN` 等）
- `config/dev.ts` 中依赖 `meta` 的 `devServer.proxy` 与 `rewrite`
- 主应用与 `opencard/` 子应用均适用；`opencard/config/index.ts` 只允许通过 `defineConstants` **注入** `PROJECT_DOMAIN`，不得改写 meta 推导出的代理前缀逻辑。

业务侧只声明**服务端真实路由**：`Network.request({ url: '/api/业务路径' })`（与 NestJS `@Controller('api')` 一致）。域名与网关前缀由全局 `PROJECT_DOMAIN` + H5 devServer proxy 自动拼接，不要在业务代码里手写完整代理路径。

#### H5 完整 URL 语义（含连续 `/api/api/`）

H5 开发时，浏览器地址栏或 Network 面板里看到的 URL 由「**代理前缀** + **服务端路由**」拼接而成；**路径中出现连续 `.../api/api/...` 是合理且预期的**，不是配置错误，禁止为此改动 meta/proxy。

| 环境 | 代理前缀（devServer 匹配段，非 Nest 路由） | 服务端真实路由（rewrite 后转发到 `localhost:3000`） |
| --- | --- | --- |
| 本地纯开发（无云端 meta） | `/api/` | `/api/{业务路径}`，例如 `/api/new-year/generate` |
| 云端 H5 预览（存在 `conversation_id`） | `/api/apps/open_ai_coding_chat_server/aio_server/{conversationId}/api/` | `/api/{业务路径}` |

示例（云端 H5，`opencard` 端口常为 `10087`，主应用常为 `10086`）：

```text
http://localhost:10086/api/apps/open_ai_coding_chat_server/aio_server/conv_xxx/api/api/new-year/generate
|←———————————————————— 代理前缀 ————————————————————→||←— 服务端路由 —→|
```

- 代理前缀对应 `meta.ts` 的 `aioServerPath`（末尾固定为 `/api`），由网关/devServer 消费。
- `/api/new-year/generate` 才是 NestJS 侧应实现的业务路径；前端仍只写 `url: '/api/new-year/generate'`。
- 验收接口、排查联调问题时，以 **rewrite 后的服务端路由** 为准，不要把代理前缀误当成 Controller 路径，也不要把浏览器里的双 `/api` 当成需要“修复”的 bug。


### SVG、图形与 Canvas

- 页面代码禁止直接写 H5 原生 SVG 标签，如 `<svg>`、`<circle>`、`<path>`、`<defs>`。
- 图标使用项目已适配的图标方案；圆环、进度、装饰形状优先用 `View` + 当前场景的样式策略表达。
- 图形外层容器必须有明确宽高，避免资源渲染失败导致布局塌陷；普通 microapp 可用 Tailwind 尺寸类，自定义 Feed 卡写入 CSS class。
- 只有复杂动态绘制、游戏循环、碰撞检测、轨迹、粒子、Canvas 坐标换算等场景，才读取 `${SKILL_DIR}/references/common/canvas-2d.md`。

## 图标与组件复用

- 先检查目标项目是否提供本地 `icons/` 或 `lucide-taro` 包。存在时，业务代码统一 `import { ... } from 'lucide-taro'`；`lucide-taro` 可按 `lucide-react` 的图标名和组件 API 理解。
- 使用图标前必须搜索可用图标名，不要猜测。
- `lucide-taro` 图标在模板中通常渲染为 `Image`，`className` 只作用于外层；颜色/尺寸用 `color`、`size`、`strokeWidth`。
- 图标容器必须固定宽高并居中：`size-* flex items-center justify-center`。禁止只靠 `p-*` 撑开圆形或圆角按钮。
- 实现页面前，先检查目标 `FRONTEND_SRC/components/ui` 是否已有可复用组件；有则复用，没有则按当前场景决定是否补齐，不要臆造不存在的导出。
- 通用 UI 组件存在时从 `@/components/ui/*` 导入；组件缺失时优先补齐到组件库，再在页面引用。

## 导航栏与布局

- 原生导航栏由对应 `app.config.ts` 的 `window` 字段控制，必须与整体设计风格一致。
- 未设置 `navigationStyle: 'custom'` 时，正文区域已经从系统标题栏下方开始，不要在首块容器上再写超大 `pt-*`。
- 只有自定义导航栏时，才需要动态计算状态栏与胶囊高度；**禁止**在非自定义导航栏的页面里插入 `nav-space` / `custom-nav-space` 等自定义占位 View。
- 自定义导航栏页面里，nav 占位 View 下方的内容容器不要写死 `100vh` / `h-screen` / `min-h-screen`：占位 + 一屏高会把内容推出视口。
- 普通 microapp 的 TabBar 页面根容器规则见 microapp reference；自定义 Feed 卡不套用 TabBar 根容器规则。

## Taro 跨端兼容

- 垂直排列、独占一行、需要 `margin` 生效的 `Text` 必须加 `block`。H5 上 Taro `Text` 默认内联，连续 `Text` 容易贴在同一行。
- 条件渲染用 `{condition ? <Component /> : null}`，避免 `0`、空字符串或非节点值泄漏到页面。
- 固定比例图片必须用固定宽高 `View` 包裹并隐藏溢出；普通 microapp 可用 Tailwind 尺寸/圆角/溢出类，自定义 Feed 卡必须把等价的 `width` / `height` / `overflow` / `border-radius` 写入 CSS class。内部 `Image` 需要填满容器并 `mode="aspectFill"`。
- `Image src="@/assets/..."` 或 `src="/assets/..."` 是否被改写取决于模板插件；最稳妥写法始终是 import 资源后传变量。
- 原生 `Input` / `Textarea` 样式放外层 `View`，不要把背景、边框、圆角都压在原生输入组件上；H5 端 Input 是 inline 元素，直接写复杂布局样式不稳定。
- `Textarea` 需要填满容器并可滚动时，不要用 `ScrollView` 包裹；外层给固定高度或 `flex-1`，内部用绝对定位或场景样式策略让 `Textarea` 填满。
- Taro 原生 Input + Button 横向布局时，flex 放在外层 `View`，Input 自身用 `width: 100%`；不要依赖原生 Input 参与 flex。
- Fixed + Flex 在 H5 上不稳定时，用 inline style 显式写 `position: fixed` 与 `display: flex`；普通 microapp 需要按 lint 规则加 `tailwind/no-inline-style` disable，自定义 Feed 卡只允许此类无法静态化的兼容补丁。
- H5 不可用的原生组件，如 Camera、Map、Canvas、Video、RecorderManager，必须检测平台并提供 H5 降级；不要让不支持的原生能力导致 H5 白屏。
- 平台检测直接读取 `Taro.getEnv()`，不要用 `useState + useEffect` 异步设置平台状态，否则初始渲染可能走错分支。

## 服务端公共约束

本节承接 `microapp` 与自定义 Feed 卡共享的业务数据、服务端接口、数据库、LLM、OpenAPI、接口验收和前后端接口约定规则。页面存在业务数据流或服务端能力时，默认按本节执行；若涉及抖音 OpenAPI、用户授权、用户态 OpenAPI 凭证、`access_token` / `refresh_token`，必须额外读取 `${SKILL_DIR}/references/common/openapi.md`。

### 服务端默认策略

只要页面存在业务数据流，就必须进入本节。以下只是常见例子，不是封闭关键词列表：

- 页面要展示或生成题目、选项、列表、详情、步骤、报告、总结、教程拆解、卡片运行时内容。
- 页面要提交、保存、刷新、读取历史记录、读取用户态或输出个性化内容。
- 需求依赖数据库、LLM、大模型、OpenAPI、外部 API、文件上传下载、主小程序/自定义 Feed 卡共享接口。
- 生成结果、用户输入、授权后拉取的数据、业务配置、收藏/点赞/投票/打卡/排行榜等信息后续仍要展示、查询、聚合或恢复。
- Feed 卡数据、卡片运行时数据、平台 schema 数据、需要从 Header 读取用户身份或委托 token。
- 需要新增或修改 `SERVER_ROOT` 下 Controller / Service / Module / SQL / lib 封装。

除非用户明确要求本地静态、mock、demo 或纯视觉占位，否则业务数据必须建设真实 server 接口。不要用前端随机函数、本地数组、模板池或 `setTimeout` 伪造“实时生成”。命中业务数据时，先明确接口路径、方法、入参、响应结构和错误结构，再实现并验收服务端；服务端接口规范稳定后再写前端请求、状态流、Loading、Empty 和错误恢复。

在实现数据库操作、LLM、大模型、OpenAPI、外部 API、文件上传下载等动作时，需要编写日志输出，记录请求参数、响应结果、错误信息等。

### 外部数据源初始化 DB

当用户明确给出**飞书文档、飞书表格、飞书 Base、飞书云盘文件、在线 CSV、在线 JSON、公开/私有下载链接、附件文件**等外部数据源，并要求将其中数据**初始化 / 导入 / 回填 / 同步**到数据库时，必须执行以下约束：

- 必须先真实访问数据源，再做解析、字段映射与写库；禁止跳过访问步骤，直接根据需求描述、字段名、截图印象或业务常识编造数据。
- 飞书数据优先通过对应能力读取：飞书文档用 `lark-doc`，飞书电子表格用 `lark-sheets`，飞书 Base 用 `lark-base`，飞书云盘文件用 `lark-drive`；在线文件或 URL 必须先下载/抓取真实内容。不要把“应该能读到的数据”当作“已经读到的数据”。
- 读取失败、权限不足、链接失效、文件不存在、格式损坏或内容为空时，必须立即停止后续落库动作，明确说明阻塞原因，并向用户索取权限、可访问链接、文件副本或格式说明；**不得**自动降级为 mock 数据、示例 seed、占位 SQL 或“先按推测结构写一版”。
- 若用户同时要求“保存到 DB”，交付必须包含完整链路：`数据源访问` → `解析/清洗` → `字段映射` → `写库方案` → `真实写入或可执行 seed`。任一环节未完成时，要明确标记未完成项和阻塞点。
- 除非用户明确要求静态 demo，初始化数据的行数、主键、业务字段值必须以真实读取结果为准；禁止私自补齐缺行、虚构默认记录、扩写示例数据或把空表需求写成带演示数据的初始化脚本。

### 服务端 Todo 要求

涉及服务端多步改动时，如目标环境提供 `write_todos` / TodoList 工具，必须先调用；否则至少在计划中显式覆盖以下事项：

- 数据来源判定与接口约定；默认有业务数据就建 server。
- Controller / Service / Module / DTO / `app.module.ts` 注册。
- 数据库：SQL 与初始化逻辑写好即可；复杂需求以 `pnpm verify` 收尾（static 含 `init-mysql-db`）。
- LLM / OpenAPI/ 抖音AI平台应用环境延迟检查与降级。
- 接口实现 + Python 脚本验收 + 前后端匹配验证，作为同一任务链路。
- 复杂需求：`pnpm verify`（见下文「`pnpm verify` / `pnpm check-runtime-errors`」）。

涉及数据库的 Todo 必须明确：可以先写不连库的代码；复杂需求以 `pnpm verify` 收尾（自动含迁库尝试）。涉及 LLM 的 Todo 必须明确：环境变量可能延迟注入，不能在 import 阶段让服务崩溃。

### 模块结构

服务端使用 NestJS + TypeScript，正式业务接口必须放在独立业务模块中。

```text
SERVER_ROOT/
├── src/
│   ├── app.module.ts
│   ├── app.controller.ts       # 模板参考入口，不继续堆正式业务接口
│   ├── app.service.ts          # 模板参考实现
│   ├── [module]/
│   │   ├── [module].controller.ts
│   │   ├── [module].service.ts
│   │   └── [module].module.ts
│   └── lib/
│       ├── db.ts
│       └── douyin_ai_agent.ts
└── sql/
```

关键约束：

- `SERVER_ROOT/src/app.controller.ts` 只保留模板参考接口和示例写法；生成正式业务时不要继续在这里堆叠接口。
- 新增业务至少包含 Controller、Service、Module，并在 `SERVER_ROOT/src/app.module.ts` 的 `imports` 中注册。
- 业务 Controller 必须显式带 `api` 前缀，例如 `@Controller('api')`。
- 所有成功请求统一返回 HTTP 200；POST 等默认 201 的接口必须显式 `@HttpCode(200)`。
- 全栈统一使用 ESM `import` / `export`，不要使用 `require` / `module.exports`。
- DTO 只作为类型使用时，用 `import type`。
- 避免单文件超过 1000 行；复杂业务按 repository/helper/schema 等小文件拆分。

### 用户内容安全检测

- 只要业务流程会接收用户输入文字、富文本、标题、描述、评论、表单内容，或接收用户上传图片，并且这些内容会被保存、发布、展示、发送给 LLM、写入 DB、提交到 OpenAPI / 外部接口或驱动后续业务流程，就必须先做内容安全检测。
- 文本内容优先调用 `${SKILL_DIR}/references/common/openapi.md` 中的 `censorText()`，图片内容优先调用 `censorImage()`；不要跳过检测直接进入后续逻辑，也不要只在前端做弱提示后继续提交。
- 同一次提交里若同时包含文本和图片，两类检测都要执行；任一检测未通过，都必须中断后续流程，并向用户返回“内容不合规”或等价的明确提示。
- 检测未通过时，不得继续执行保存 DB、调用 LLM、生成内容、发布、发送消息、转发到下游服务或发起其他 OpenAPI / 外部接口请求。
- 若需求明确要求更细的违规原因、命中字典、字段级定位或申诉链路，再向用户补充确认产品规则；在未补充前，至少要完成“检测通过才继续、未通过就阻断”的基础闭环。

业务接口骨架：

```ts
import { Body, Controller, Get, Headers, HttpCode, Post, Query } from '@nestjs/common';

@Controller('api')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Get('example')
  @HttpCode(200)
  async getExample(@Query('id') id?: string) {
    return this.exampleService.getExample(id);
  }

  @Post('example')
  @HttpCode(200)
  async createExample(
    @Body() body: CreateExampleDto,
    @Headers('x-tt-openid') openId?: string,
    @Headers('x-dy-delegatetoken') delegateToken?: string,
  ) {
    return this.exampleService.createExample(body, { openId, delegateToken });
  }
}
```

### 前后端接口约定

前端请求必须通过项目网络收敛层发起，业务接口使用 `/api/...` 相对路径，不硬编码 `localhost`、完整域名或服务端 IP。

接口设计时逐项写清：

| 项目 | 要求 |
| --- | --- |
| 路径 | 前端 `Network.request({ url })` 与后端 Controller 路由完全一致 |
| 方法 | GET / POST / PUT / DELETE 与后端装饰器一致 |
| 入参 | Query / Path / Body / 文件上传 `name` 的字段名、类型、必填性一致 |
| 出参 | 响应字段名、层级、类型、枚举值、分页结构一致 |
| 错误 | 成功/失败判定字段、错误码、错误信息和前端展示方式一致 |

- 业务数据任务必须包含 server 接口；禁止只有前端 mock 而没有真实接口实现，除非用户明确要求静态 / mock / demo。
- 后端接口任务必须包含：接口实现、Python 脚本验收、前后端联调匹配验证。
- 前端访问响应字段前必须判空。不同端或封装下业务 JSON 可能在 `data` 内或返回 `null`，不要直接访问深层字段。

### CardDataModel（仅自定义 Feed 卡 / OpenCard）

**仅当**已命中自定义 Feed 卡并读取 `${SKILL_DIR}/references/common/card-data-model.md` 时，前后端接口约定按 **TypeScript 类型驱动 + 统一数据模型渲染 + 读写分离** 执行。数据型 Feed 卡（主应用 + `feed/feed-card.json`）**不读本节**，按 `microapp.md` Feed 章节与业务 reference 的 DataSchema 实现。

| 项目 | 要求 |
| --- | --- |
| 规范文件 | `opencard/card-data/types.ts` 为 SSOT；同步 `server/src/card-data/card-data.types.ts` |
| 读接口 | network 兜底：`ALL /api/dy_card/data`（前端优先 stateData → userInitialData）；响应壳 `{ success, data: string }` |
| 写接口 | mutation 独立路径；**禁止**返回 UI 渲染字段 |
| 多交互态 | `views` 覆盖全部视图；禁止第二个 GET 渲染接口 |
| 服务端 | `CardDataService.buildCardData()` 返回完整 CardData（含默认兜底） |
| 前端 | opencard 使用 `resolveCardData()`（stateData → userInitialData → network）；类型从 `opencard/card-data/types.ts` 导入 |

生成顺序：视图清单 → types.ts → server dy_card/data → opencard 读封装 → mutation → 验收。

### 数据库

涉及 DB 时可以先完成代码开发。复杂需求交付时跑 `pnpm verify` 即可（static 并行含 `pnpm init-mysql-db`）。

仅在 verify 失败或本地排查时手动：

```bash
pnpm init-mysql-db
```

数据库约束：

- 数据库连接必须从环境变量读取 `MYSQL_ADDRESS` / `MYSQL_USERNAME` / `MYSQL_PASSWORD`，禁止硬编码地址、用户名或密码。
- 迁库、初始化与服务启动必须使用同一套 `MYSQL_*` 环境变量，避免服务能连库但迁库连不上，或相反。
- 默认库名按模板约定使用 `myapp`；若具体项目已有不同约定，以项目脚本和 `.env` 为准。
- SQL 文件放在 `SERVER_ROOT/sql/*.sql`，建议使用数字前缀：`001_*.sql`、`002_*.sql`。
- 编写 SQL 文件时，禁止包含注释等影响 SQL 语句执行的内容。
- 表已存在时，新增字段必须新建 SQL 文件并使用 `ALTER TABLE`；禁止直接改历史 `CREATE TABLE` 补字段。
- SQL 禁止 `DROP TABLE`、`DROP DATABASE`、清空业务表等破坏性操作，除非用户明确要求并确认风险。
- 业务代码优先复用 `SERVER_ROOT/src/lib/db.ts` 的 `getConnection()` 和环境变量校验能力；业务 CRUD 代码参考示例表的写法，在独立 `repository` 中通过 `const pool = await getConnection()` 后执行 SQL。除非项目中已存在对应封装，否则不要为新业务修改或新增 `db.ts` 的通用导出（如 `getPool`、`query`、`execute`）。
- 部署环境区分 `dev` 与 `prod`：vibecoding 仅可操作 `dev` 环境。涉及固定业务数据、预置数据、赛程数据、seed 数据或初始化数据时，不要假设 agent 可直接操作 `prod` 数据库；`prod` 数据注入只能通过服务启动或初始化阶段执行的 SQL / 脚本完成。
- 若任务是“把外部数据源初始化到 DB”，`dev` 环境在完成真实读取、数据库预检和表结构确认后，可以直接通过 SQL 写入开发库；写入内容必须来自已解析的真实数据，不能是 mock。
- `prod` 环境禁止 agent 直连数据库、手工执行在线写库或绕过服务初始化链路灌数；必须把真实读取后的结果沉淀为 `SERVER_ROOT/sql/*.sql` 幂等 seed 文件，或项目既有的初始化脚本，并保证服务启动/初始化阶段可执行。
- 面向 `prod` 的 seed / 初始化脚本必须幂等，优先使用 `INSERT IGNORE`、`ON DUPLICATE KEY UPDATE` 或同等级幂等写法；禁止产出只能执行一次的脆弱脚本。
- 生成 seed 前必须先明确目标表、唯一键/主键、字段映射和去重策略；若这些信息缺失，先补齐 schema 或向用户说明阻塞，不要凭空猜测。

数据库初始化流程（verify 之外的手动迁库，或 verify 失败后的修复）：

```bash
pnpm init-mysql-db
```

如果接口验收提示**缺库或缺表**（SQL / 迁库脚本问题），先修复 SQL 或重新执行 `pnpm init-mysql-db`，再重跑验收。检查失败时，不要做依赖 DB 的接口验收；可以继续处理不依赖数据库的代码。

**数据库资源未就绪（立刻停止，禁止自修）：** 若出现 `数据库资源初始化失败`、`MYSQL_ADDRESS` / `MYSQL_USERNAME` / `MYSQL_PASSWORD` 环境变量未设置，**禁止**尝试改代码、写 `.env`、硬编码连接串、反复重试 `init-mysql-db` 或绕过检查。立即停止当前任务，明确告知用户：平台数据库资源尚未就绪，请**重新发起对话**后再尝试修复/继续。

涉及外部数据源初始化 DB 时，补充执行顺序如下：

1. 真实读取源数据并确认记录数/关键字段。
2. 完成字段映射、去重策略和目标表确认。
3. `dev`：执行数据库预检后，允许直接写开发库并做真实查询校验。
4. `prod`：只生成并校验幂等 seed / 初始化 SQL，不执行直连写库。
5. 在交付总结中说明数据来源、读取结果、落库方式（dev 直写 / prod seed）与未完成项。

### AI 调用路由

AI 调用约束：

- 若用户 query 里想要调用 AI 功能，但没有详细指明调用方式、接口形态、平台或接入方案，默认优先调用 `ai-platform-llm-skill` 生成 AI 平台底层模型调用代码。
- `ai-platform-llm-skill` 负责生成式模型调用相关的模型选择、鉴权、流式/非流式接口、图片生成、视频生成与任务查询等接入代码；`microapp-generate-skill` 只负责把 AI 能力接入到小程序业务结构、页面、服务端模块和交互链路中。
- 若用户已经明确指定沿用项目内现有 AI 封装，可以按项目现状做局部适配；
- 只有当用户明确给出 `agent_id`，或明确指定要接 AI 平台某个智能体 / Agent / workflow / 工作流 时，才允许走 AI 平台 Agent 调用路径。
- 需要调用抖音 OpenAPI 或其他外部接口时，优先复用 `SERVER_ROOT/src/lib/openapi.ts`。


### OpenAPI / 外部接口调用

OpenAPI 说明已拆分到 `${SKILL_DIR}/references/common/openapi.md`。只要准备调用、建议调用或生成会调用抖音 OpenAPI 的服务端逻辑，必须先读取该文件，并遵循其中的 SDK 导入方式、能力清单、入参要点和已知限制。

关键约束：

- 当前模板通过 `@open-dy/ai_coding_sdk/openapi` 使用抖音 OpenAPI，禁止再生成或推荐项目内 `SERVER_ROOT/src/lib/openapi.ts`。
- 需要委托调用时读取 `x-dy-delegatetoken` 并通过 `CallOptions.delegateToken` 传入；需要透传日志时读取 `x-tt-logid` 并通过 `CallOptions.logid` 传入。
- 失败时返回明确错误结构，前端能展示错误并保留恢复路径。


### 抖音 AI 平台应用 / Agent / workflow 调用
抖音 AI 平台应用 / Agent / workflow 约束：

- 只有当用户明确给出 `agent_id`，或明确指定要接 AI 平台某个智能体 / Agent / workflow / 工作流 时，才进入本节；否则默认回到上面的 AI 调用路由，走底层模型调用。
- `douyin_ai_agent.ts` 适用于抖音 AI 平台 `chat_outer` 的 Agent / workflow 非流式对话：`apiKey`、`agent_id`、`tenant_id`、`user_id` 必须由调用方显式传入；其中 `user_id` 应优先按运行时实际用户上下文透传。`open_id` 优先透传 `openid/openId/open_id`，仅在缺失且提供 `channel` 时才按 `agent_id + "_" + channel + "_" + user_id` 自动拼接。
- 若需求涉及调用抖音 AI 平台应用 / Agent / workflow，开始实现前必须强制校验 `apiKey`、`agent_id`、`tenant_id` 是否为空；
- 若 `apiKey`、`agent_id`、`tenant_id` 任一为空，必须优先调用“获取 AI 应用信息”类工具补齐；若工具返回后的对应字段仍为空，才允许暂停本次输出，并必须调用 `ask_user_question` 工具向用户补充询问缺失参数。
- 若 `workflow_config` 为空、缺失、解析失败、`inputs` / `outputs` 为空，或参数项缺少 `key` / `type`，必须优先调用“获取 AI 应用信息”类工具重新获取；若仍不可用，必须调用 `ask_user_question` 工具向用户补充询问缺失的工作流输入/输出参数定义。
- 调用 `ask_user_question` 时，必须明确列出当前缺失的参数项，例如 `apiKey`、`tenant_id`、工作流输入参数定义、工作流输出参数定义；禁止仅用“缺少相关参数”这类模糊表述。`user_id` 默认来自运行时用户上下文，不应作为固定值向用户索要。
- “获取 AI 应用信息”类工具的返回结果可作为前置参数来源；常见字段包括 `api_key`、`tenant_space`、`workflow_config`。其中 `api_key` 可映射为 `apiKey`，`tenant_space` 可映射为 `tenant_id`。`api_key` 可直接作为服务端业务层调用抖音 AI 平台接口时的前置参数来源。
- `workflow_config` 通常是一个 JSON 字符串，需先反序列化后再使用；其内部约定包含 `inputs`、`outputs`、`app_mode`、`output_mode`、`content_template`。`inputs` / `outputs` 每项至少包含 `key` 与 `type`，可作为工作流业务接口设计、参数映射与结果解析的直接依据。
- 当 `workflow_config.app_mode` 为 `CONTAINER`时，表示 AI 平台应用是 workflow 类型；必须额外关注 `inputs` 与 `outputs`，按 `inputs` 定义构造调用参数，按 `outputs` 定义解析返回字段，禁止把 workflow 当普通 Agent 只传 prompt 或自由文本。
- workflow 输出模式由 `workflow_config.output_mode` 决定：`json` 表示模型严格按 JSON 输出，业务层必须按 `outputs` 字段逐项解析和校验；`text` 表示文本模式，业务层应结合 `content_template` 中的 `{{.key}}` 占位符与 `outputs` 字段解析或拼接展示内容。
- `output_mode=text` 时若 `content_template` 为空，或模板中的占位符无法与 `outputs.key` 对齐，必须重新调用“获取 AI 应用信息”类工具；仍不可用时暂停并询问用户，禁止猜测文本拼接格式。
- 示例返回：
  ```json
  {
    "api_key": "xxx",
    "tenant_space": "aicore_internal",
    "workflow_config": "{\"inputs\":[{\"key\":\"home_team\",\"type\":\"string\"},{\"key\":\"away_team\",\"type\":\"string\"}],\"outputs\":[{\"key\":\"home_predict_text\",\"type\":\"string\"},{\"key\":\"away_predict_text\",\"type\":\"string\"}],\"app_mode\":\"CONTAINER\",\"output_mode\":\"text\",\"content_template\":\"{{.home_predict_text}}\\n{{.away_predict_text}}\"}"
  }
  ```
- 在前置参数未补齐或 workflow 参数定义不可用前，禁止继续编写、保留或默认生成实际 AI 调用联调逻辑；最多只允许保留接口占位、参数注释、环境变量读取骨架或 `TODO`，不得产出可被误认为已完成联调的实现。
- 若"获取 AI 应用信息"类工具返回了工作流输入输出参数名和参数类型，vibecoding agent 必须以此作为业务层调用 AI 平台应用对话接口的参数约定依据：先按参数定义设计业务接口入参与出参，再在业务层完成参数映射、调用封装与结果解析，禁止脱离工具返回的参数定义自行猜测字段名、类型或输出结构。
- 变量参数若按平台约定通过 `query` 传递，可直接在业务层先序列化后传入 `callDouyinAIAgent()`；`biz_context`、`conversation_id`、`file` 等字段按需透传，不要在 lib 外重复封装一套同协议请求。

### 接口验收

- 凡是新增、修改或被前端依赖的服务端接口，交付前必须逐一执行真实调用测试，确认接口可以正常返回数据；禁止只通过 TypeScript 编译、Controller 注册或前端代码推断接口可用。
- 接口验收必须覆盖本次实现涉及的所有 HTTP 方法与路径，包括页面查询接口、保存等 mutation API、`/api/dy_card/data`、文件上传接口以及 AI/DB 间接依赖的业务接口。
- 每个接口必须使用真实请求路径、方法、query/body/header 参数进行调用，并检查 HTTP 状态码、响应 body、业务成功字段、关键数据字段和错误结构是否符合前后端接口约定。
- 若接口依赖数据库、AI 平台、OpenAPI 或用户身份 Header，必须构造可验证的最小参数；依赖无法满足时，不得跳过验收，必须在交付中明确列出未验证接口、缺失依赖和剩余风险。
- 验收结果必须在交付中说明：已调用的接口列表、请求方法与路径、是否正常返回数据、失败接口的错误信息与排查结论。

后端接口验收统一使用 Python 脚本。GET query 必须用 `urllib.parse.urlencode` 编码，禁止手工拼接未编码 URL。

GET 示例：

```bash
python3 -c "
import urllib.request, urllib.parse
params = urllib.parse.urlencode({'keyword': '测试', 'page': 1})
url = 'http://localhost:3000/api/your-path?' + params
try:
    resp = urllib.request.urlopen(url, timeout=10)
    print('Status:', resp.status)
    print('Body:', resp.read().decode('utf-8')[:1000])
except Exception as e:
    print('Error:', e)
"
```

POST 示例：

```bash
python3 -c "
import urllib.request, json
data = json.dumps({'key': 'value'}).encode('utf-8')
req = urllib.request.Request(
    'http://localhost:3000/api/your-path',
    data=data,
    headers={'Content-Type': 'application/json'},
    method='POST'
)
try:
    resp = urllib.request.urlopen(req, timeout=10)
    print('Status:', resp.status)
    print('Body:', resp.read().decode('utf-8')[:1000])
except Exception as e:
    print('Error:', e)
"
```

保活检查：

```bash
python3 -c "import urllib.request; r=urllib.request.urlopen('http://localhost:3000/v1/ping', timeout=5); print('Status:', r.status)"
```

### 404 排查顺序

新增接口出现 404 时，按以下顺序检查：

1. Controller 是否写了 `@Controller('api')` 前缀。
2. 方法装饰器路径是否与前端 `/api/...` 完全对应。
3. `[module].module.ts` 是否注册了 controller 和 service。
4. `SERVER_ROOT/src/app.module.ts` 是否已在 `imports` 中注册新模块。
5. 首次新增模块文件后，是否重启了 dev 服务。

### 服务端验证顺序

有服务端接口时，复杂需求在 microapp 根目录执行 `pnpm verify`（阶段编排见下文表格）。

verify 之前或并行仍须完成：
- 接口 Python 脚本验收
- 前后端匹配验证（路径、方法、入参、响应 schema、错误结构）

简单需求可跳过 verify，见编排 prompt。禁止手工探活/自检，见编排 prompt Step 5。

涉及数据库时，迁库在 `pnpm verify` 的 static 阶段并行执行 `init-mysql-db`（`pnpm dev` 也会尝试）。失败时说明阶段与未验证项：SQL/缺表可修后重跑 verify；`MYSQL_*` 未设置等资源类错误按上文「立刻停止，禁止自修」。

### `pnpm verify` / `pnpm check-runtime-errors`

| 命令 | 用途 |
| --- | --- |
| `pnpm verify` | 完整交付校验（`--auto-start --full`），分两阶段：见下表 |
| `pnpm check-runtime-errors` | 轻量入口：仅 dynamic（默认不 auto-start；服务宜已启动） |
| `pnpm check-runtime-errors --ports-only` | 仅确认端口监听 |
| `pnpm check-runtime-errors --static-only` | 仅 static 并行阶段 |
| `pnpm check-runtime-errors --auto-start --full` | 同 verify |

**`pnpm verify` 阶段编排：**

| 阶段 | 执行方式 | 内容 |
| --- | --- | --- |
| **static** | 并行；全部跑完后汇总失败一并退出 | `pnpm lint`、`pnpm build`、`pnpm init-mysql-db`、feed schema |
| **dynamic** | 串行 | ① 端口（3000 / 10086 / 有 opencard 时 10087；未就绪且带 `--auto-start` 时 **重启 `pnpm dev` 一次**，先等 install 就绪再等端口）→ ② `/api/dy_card/data`（存在 `feed/feed-card.json` 时；仅全量）→ ③ browser runtime（主 H5；有 opencard 时再查 10087；agent-browser；SAR 游戏跳过） |

轻量 `pnpm check-runtime-errors`（无 `--full`）：只跑 dynamic；端口检查默认不含 10087，但若项目有 `opencard/`，browser 仍可能访问 10087（不 auto-start 时需服务已起）。

参数：`--timeout <秒数>` 仅与 `--auto-start` 同用，默认 `90` 秒。自动启动日志：`/workspace/tmp/microapp-logs/dev.log`（Linux）或 `<project>/.tmp/microapp-dev/microapp-logs/dev.log`。退出码：`0` 通过，`1` 失败。dynamic 在 restart 后 **timeout 到期**（install 或端口）时，会输出最近一次 `--- DEV_RUN_START ---` 段内的**全部** `[error]` 行。

场景 reference 只负责给出主 H5 的 `RUNTIME_URL`（普通 microapp `http://localhost:10086/`；自定义 Feed 卡含 opencard 时全量 verify 会检查端口与 browser 的 `10087`）。

## UI/UX

- 实现 UI 前先判断应用类型、目标用户和主要使用频率。SaaS/CRM/运营工具应安静、密集、可扫描；游戏和强互动工具可以更表现化；不要默认做营销落地页。
- 默认移动端优先，核心操作路径应高效、可扫描、可重复使用；常见工作流要有完整控制、状态和反馈。
- 常规样式遵循场景 reference：普通 microapp 优先 Tailwind，自定义 Feed 卡使用纯 CSS；所有场景都禁止用大量 inline style 承接静态样式。
- 可点击热区至少 44x44px；按钮、图标按钮、开关、分段控件等要有明确反馈态。
- 数据加载要有 Loading，空数据要有 Empty，错误要可恢复并可定位。
- 不要使用 H5 原生 SVG 画装饰图形；图形外层必须有明确宽高，避免渲染失败后布局塌陷。

### 组件库复用

- 实现页面前，先检查目标项目是否有 `FRONTEND_SRC/components/ui` 或等价组件库；存在则优先复用，不要在页面里临时造通用按钮、卡片、输入框、弹窗、Tabs、Toast、Empty。
- 组件库中已有视觉容器的组件，如 `Input`、`Card`、`Badge`，不要在外层再套一层重复声明边框/背景的 `View`；需要覆写时通过组件 `className` 或场景样式入口传入。
- 组件库缺失且确实是可复用通用组件时，优先补齐到组件库再引用；业务局部结构可以留在页面或业务组件内。

## 校验与交付

- 复杂需求执行 `pnpm verify`（见上文表格）；简单需求见编排 prompt。
- 单项排查可用 `pnpm lint`（git 增量）或 `pnpm build`。
- 有接口时须完成 Python 脚本验收与前后端匹配验证；涉及 DB/LLM/OpenAPI 时按本文服务端专项约束执行。
- verify 无法执行或失败时，说明阶段与剩余风险；不要在对话中逐项罗列「已完成校验」清单。

## TodoList 约束

- 涉及多步开发时，如果运行环境提供 `write_todos` / TodoList 工具，必须先调用；若没有该工具，也必须在计划中显式覆盖同等事项。
- Todo 必须覆盖：需求识别、数据来源判定、后端接口规范、前端实现、UI/UX 自查、联调验证；复杂需求最后一项为 `pnpm verify`。
- 有业务数据或服务端接口时，接口实现、Python 脚本验收、前后端联调匹配验证必须作为同一任务链路覆盖，不能拆成互相独立且容易遗漏的步骤。
- 命中自定义 Feed 卡时，Todo 必须包含检查 `opencard/src/app.config.ts` 是否配置 `renderType: 'lynx'`，并确认页面级 `*.config.ts` 未重复配置 `renderType`。
- 涉及数据库的 Todo 必须包含：允许先写不连库代码；复杂需求最后一项为 `pnpm verify`（static 自动含迁库尝试）；SQL/缺表可手动修后重跑；`MYSQL_*` 资源未就绪则立刻停并提醒用户重新发起对话，禁止自修。
- 涉及 LLM 或 OpenAPI 的 Todo 必须包含环境延迟注入、降级路径和错误定位，不能在 import 阶段让服务崩溃。
- 如果涉及代码变更且为复杂需求，Todo 最后必须覆盖 `pnpm verify`。
- 前后端同时存在，或业务数据判定要求建设 server 时，先实现并验收服务端接口规范，再实现前端页面和状态流；纯前端静态需求除外。
