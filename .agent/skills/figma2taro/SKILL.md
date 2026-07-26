---
name: figma2taro
description: |
  将 Figma 设计稿一键转换为 Taro 小程序代码，并补充交互逻辑与后端 API 对接。
  触发场景：
  - Figma → Taro / 小程序 / D2C / 设计稿转代码
  - Incut 转码 / incut 生成代码
  - 用户给了 Figma 链接并要求"转成代码/组件/页面"
  注意：本技能与 microapp-generate-skill 是两条独立链路，使用 Figma 场景时不要参考 microapp-generate-skill。
---

# Figma → Taro 一键转码

> **⚠️ 重要提示**：本技能是**独立的 Figma 转码链路**，与 `microapp-generate-skill` 是**两条独立的链路**。
>
> **使用 Figma 场景时，一定不要参考 `microapp-generate-skill`**，请严格遵循本文档的流程和规范。

## 流程总览

```
Figma URL
  → 1. Incut D2C 转码
  → 2. 读尺寸配 designWidth
  → 3. 转 Taro 页面代码（含跨端规则）
  → 4. 写入项目 & 注册路由
  → 5. 补交互逻辑（前端）
  → 6. 后端 API 开发（含全栈规范）
  → 7. 运行时错误检查
```

**避坑索引卡**（动手前扫一眼）

- Step 3：内联 `px` 要 `Taro.pxTransform`；`app.css` 的 `!important` 必须去掉；Icon 颜色不能靠 className
- Step 3：H5 端 `Text`/`Input`/`fixed+flex` 踩坑多 → 见步骤内清单
- Step 5/6：后端 `@Controller` 必须带 `api` 前缀；前端只用 `Network`，**禁止** `fetch` / 直接 `Taro.request` / 硬编码域名

**并行规则**：无依赖的工具调用必须在同一轮并行发起。

**前置检查**：`/workspace/project/microapp` 若未初始化为 Taro 项目，先运行：

```bash
bash <skill_path>/init.sh /workspace/project/microapp
```

脚本会使用Taro 模板，然后后台异步执行 `pnpm install && pnpm dev`（日志 `install.log`），无需等待即可进入 Step 1。

---

## Step 1: Incut D2C 转码

**入参校验**：Figma URL 必须包含 `node-id` 参数；相同链接**不要重复创建任务**，有 taskId 直接轮询。

```bash
# 1) 创建任务（首次），输出 taskId
node <skill_path>/scripts/incut-create.js "<figma_selection_url>"

# 2) 轮询状态（总耗时通常 10 min 左右）
# ⚠️ 必须 sleep 一段时间后再轮询，建议 sleep 120s；网络波动失败不用担心，继续 sleep 120s 后重试即可
# 禁止：不 sleep 直接执行轮询脚本
sleep 120 && node <skill_path>/scripts/incut-poll.js <taskId>
```

- 完成后结果写入 `microapp/.incut-temp/incut-result-<taskId>.json`
- 忘了 taskId？直接看 `microapp/.incut-temp/` 下的文件名
- `stage=FAILED` → 展示 `error` 字段并协助排查

## Step 2: 配置 designWidth

```bash
node <skill_path>/scripts/figma-api.js --task-id=<taskId>
# → {"name":"...","width":390,"height":844,...}
```

更新 `config/index.ts`：

- `designWidth` 置为 `width`
- `deviceRatio` 中新增一条 `<width>: 750 / <width>`（保留原有条目）
- 已正确则跳过

配置完成后继续后续步骤。

## Step 3: 转 Taro 页面代码

读取 `incut-result-<taskId>.json` 的 `project_files`，逐文件适配。

**通用改造**

- **⚠️ 必须使用 `px` 作为单位**：Incut 产出的样式若包含 `rem`、`em`、`pt`、`vw`、`vh`、`rpx` 等非 px 单位，转换时**必须全部换算为 `px`**。`postcss-pxtransform` 只处理 `px` 单位，其他单位会被原样保留导致小程序端尺寸错乱。
- HTML → Taro 组件：`div→View`、`span/p→Text`、`img→Image`、`input→Input`、`button→Button`、`textarea→Textarea`、`a→Navigator|Text`、`scroll-view→ScrollView`
- 删除 `import React from 'react'`，按需从 `@tarojs/components` 导入
- `<Image>` 不支持 `alt`，移除
- Input 事件 `onChange` → `onInput`
- 单文件不超过 1000 行；组件 >200 行拆到页面目录下 `components/`

**Taro 专属坑**

- **内联 `px` 不会被 `postcss-pxtransform` 处理**，必须 `Taro.pxTransform(n)`；能放 CSS 就优先放 CSS
- **Icon 是 `<Image>` + `data:image/svg+xml,...` 渲染**：`className` 只作用在 Image 本身，**不会**影响 SVG 内部 `stroke/fill`，不要用 className 改 icon 颜色

**⚠️ H5 / 小程序跨端兼容清单**

- 垂直 `Text` 在 H5 会白屏 → 加 `block` 类或平台判断
- 原生 `Input`/`Button` 的 flex 在 H5 不生效 → `View` 包裹，flex/样式放外层
- `fixed + flex` Tailwind 在 H5 失效 → 改用 `style={{ position:'fixed', display:'flex' }}`
- 底部固定元素 `bottom ≥ 50` 并给列表底部 padding，避免 TabBar 重叠
- 原生能力（RecorderManager 等）H5 不可用 → `Taro.getEnv() === 'WEAPP'` 分支 + H5 降级

## Step 4: 写入项目 & 注册路由

1. **页面写入策略**（二选一，优先判断路径一）：
   - **路径一：直接覆盖 `index`**（绝大多数情况）：若 `src/pages/` 只有一个 `index` 页面（即 init.sh 创建的空模板），直接覆盖 `src/pages/index/` 下的文件，不需要新建页面目录。**大多数需求直接走这条路径即可。**
   - **路径二：新建页面**：仅当项目已有多个页面（非空模板）时，才创建新页面目录。此时需：
     - **页面命名**：取 Figma `name` 的核心语义，转 kebab-case，≤3 词；无语义则兜底 `figma-<nodeId>`；先扫 `src/pages/` 避免冲突。
     - **生成文件**：
       ```
       src/pages/<page-name>/
       ├── index.tsx
       ├── index.css           # 跟随项目已有预处理器
       ├── index.config.ts     # definePageConfig({ navigationBarTitleText: '<中文标题>' })
       └── components/         # 如有拆分
       ```
     - **注册路由**：`src/app.config.ts` 的 `pages` 追加 `'pages/<page-name>/index'`；已存在则跳过；若项目使用 `subPackages` 主动询问放哪个分包。

## Step 5: 补交互逻辑（前端）

D2C 产出的是纯静态 UI，这一步把页面变成可交互的业务页。

**状态管理**

- 硬编码的文案、列表、开关状态 → 抽成 `useState` / store
- 多组件共享的状态（如用户信息、全局配置）→ 放到 Taro 的 `globalData` 或独立 store 文件，通过 props / context 下发
- 列表数据用 `useState<T[]>([])` 初始化为空数组，避免 `.map()` 报错

**事件绑定**

- 绑定按钮点击（`onClick`）、输入变化（`onInput`）、表单提交（`onSubmit`）、Tab 切换等事件
- 表单场景：收集各字段到 state，提交前做必填校验，校验不通过用 `Taro.showToast({ title: '提示', icon: 'none' })` 提示
- 输入防抖：搜索框等实时请求场景用 `setTimeout` / `useRef` 做简易防抖，避免频繁调用接口
- 列表项点击：通过 `data-*` 属性传参，在事件回调中用 `e.currentTarget.dataset` 取值

**异步三态**

- 给异步流程补 `loading / error / empty` 三态
- loading：请求前 `setLoading(true)`，结束后 `setLoading(false)`（放在 finally 里确保执行）
- error：catch 中 `setError(err.message)`，UI 上展示重试按钮，点击重新发起请求
- empty：列表数据为空时展示占位提示，避免白屏

**页面接口调用**

- 页面接口调用放在 `useEffect`（进入页面时请求一次）或 `useDidShow`（每次可见时刷新）
- `useEffect` 的依赖数组不要遗漏依赖项，也不要把对象/函数直接放进依赖导致死循环
- 下拉刷新：用 `usePullDownRefresh` 或 `onPullDownRefresh` 生命周期，请求完后调用 `Taro.stopPullDownRefresh()`

**前端服务层**

- 前端调用抽到 `src/services/`，组件里只 import
- 每个 service 函数只做一件事，函数命名语义化（如 `getUserInfo`、`submitOrder`）
- service 层负责拼装请求参数、转换响应数据格式；组件层只关心 UI 和状态流转

**⚠️ 网络请求硬规则**

- 前端统一 `import { Network } from '@/network'`，用 `request / uploadFile / downloadFile`，参数与 Taro 一致。**禁止**：
  - 直接用 `Taro.request/uploadFile/downloadFile` 或 `fetch`
  - 自行再封装一套 Network
  - 修改 `@/network`（即使 tsc 报错）
  - 在 URL 中硬编码 `http://localhost:3000` 或完整域名 → 一律 `/api/xxx` 相对路径，域名由 Network 自动拼接

**H5/小程序上传差异**

- H5 用 `Network.uploadFile(tempFilePath)`；抖音 AI 平台 SW 会拦截 blob fetch，必要时 H5 端取原始 File 对象手动构建 FormData 绕过
- 后端接收文件要同时处理小程序的 `file.path` 与 H5 的 `file.buffer`

## Step 6: 后端 API 开发

若页面需要后端接口，按本步骤完成服务端开发。

**执行前规划（强制）**

- 任何涉及服务端多步改动的任务，必须先调用 `write_todos`
- Todo 建议覆盖：数据库环境预检、`sql/` 迁移、`db.ts`、DTO、Controller / Service / `[module].module.ts`、`app.module.ts` 注册、curl 验收、完整重启
- 涉及数据库的 Todo 项必须显式包含：
- 1. 开发阶段可先写代码（即使 `MYSQL_*` 暂未 ready）
- 2. 由于环境变量在初始化阶段可能尚未加载完，**预检放到服务启动时执行**：在"启动服务 / 迁库 / 执行任何真实连库动作"前执行一次 `./scripts/check-db-env.js`（脚本会等待 60 秒后重试一次），退出码为 0 后再继续
- 涉及大模型（LLM）的 Todo 项必须显式包含：
- 1. 开发阶段可先写代码（即使 `ARK_*` 暂未 ready）
- 2. 由于大模型环境变量在初始化阶段可能尚未加载完，LLM 的环境检查放到"服务启动时/首次调用时"执行；若未 ready 应降级或给出可定位的错误信息（不能让服务在 import 阶段直接崩溃）

**关键文件职责**

- `server/src/app.controller.ts`：模板参考 Controller,包含 `GET /api/hello`、`ALL /api/examples/dy_card/data`、`GET /v1/ping` 以及用户 Header、Body、Query、OpenAPI 委托 Token 等常见写法示例；生成正式业务时不要继续在这里堆叠新接口
- `server/src/[module]/[module].controller.ts`：业务接口定义入口，所有新增业务路由都放这里
- **CRITICAL：只要需求包含用户异形卡（Feed 卡）数据，就必须实现并注册 `ALL /api/dy_card/data` 接口**（返回体需匹配 `feed-card.json` 的 schema）。模板中的 `ALL /api/examples/dy_card/data` 只是示例路由，不能替代正式接口。
- `server/src/[module]/[module].service.ts`：业务逻辑实现
- `server/src/[module]/[module].module.ts`：当前模块的 controller、service、provider 组织入口
- `server/src/app.module.ts`：根模块，负责注册各业务模块
- `server/src/db.ts`：数据库封装参考，提供连接池、环境变量校验与 CRUD
- `server/src/llm.ts`：大模型封装参考，支持 ByteDance Ark `/responses` 与 OpenAI 兼容 `/chat/completions`
- `server/src/openapi.ts`：外部接口封装参考，提供抖音 OpenAPI 通用调用、视频搜索与用户星座示例

### 接口实现示例

#### 数据接口（`@All` + Header 提取示例）

```typescript
/**
 * 抖音卡片数据接口
 * 演示要点：
 * 1. 使用 @All 支持多种 HTTP 方法
 * 2. 使用 @Headers 提取用户身份相关 Header（x-tt-openid 获取用户 openid）
 * 3. 使用 @Headers 提取委托令牌（x-dy-delegatetoken）用于 OpenAPI 调用
 * 4. 错误处理和统一响应格式
 */
@All('dy_card/data')
@HttpCode(200)
async getDyCardData(
  @Headers('x-tt-openid') openId?: string,
  @Headers('x-dy-delegatetoken') delegateToken?: string,
): Promise<{ success: boolean; data: string }> {
}
```

#### Feed 卡数据获取过程

- 需要生成 Feed 卡时，先读取 `feed-card.json` 中的 schema 定义，明确返回字段、层级和数据类型
- 获取当前用户信息，结合用户身份、星座、历史行为或其他上下文生成千人千面的数据
- 将生成结果按 `feed-card.json` 的 schema 结构逐项填充，保证字段名、层级和类型完全匹配
- 将填充完成的数据序列化后作为 `/api/dy_card/data` 接口响应返回
- 如果涉及星座信息、视频搜索、OpenAPI 调用或 LLM 生成，优先参考 `skills/microapp-generate-skill/references/horoscope/server/src/app.service.ts`、`skills/microapp-generate-skill/server_code_example/lib/openapi.ts` 与相关实现
- 禁止脱离 schema 自行设计返回结构；返回体必须严格符合 `feed-card.json` 的定义
- 需要千人千面时，优先使用当前用户信息生成个性化内容，而不是返回所有用户完全相同的静态数据

**新增后端接口流程**

1. **判断是否需要扩展能力**：如果现有模板不足以满足需求，需要额外数据库、大模型、外部接口扩展能力时，优先参考并复用以下实现：
   - `skills/microapp-generate-skill/server_code_example/lib/db.ts`
   - `skills/microapp-generate-skill/server_code_example/lib/llm.ts`
   - `skills/microapp-generate-skill/server_code_example/lib/openapi.ts`
   - 若需要更完整示例，还可参考：
   - `skills/microapp-generate-skill/server_code_example/db.ts`
   - `skills/microapp-generate-skill/server_code_example/llm.ts`
   - `skills/microapp-generate-skill/server_code_example/openapi.ts`
   - 若当前需求是**星座运势 / 运势测算 / 匹配分析**类，服务端实现优先参考 `skills/microapp-generate-skill/references/horoscope/server/`，尤其是：
   - `skills/microapp-generate-skill/references/horoscope/server/src/app.controller.ts`
   - `skills/microapp-generate-skill/references/horoscope/server/src/app.service.ts`
   - `skills/microapp-generate-skill/references/horoscope/server/src/db.ts`
   - `skills/microapp-generate-skill/references/horoscope/server/src/llm.ts`
   - `skills/microapp-generate-skill/references/horoscope/server/src/openapi.ts`
   - `skills/microapp-generate-skill/references/horoscope/server/sql/*.sql`

2. **定义业务路由**：在 `server/src/[module]/[module].controller.ts` 中新增或修改接口
   - 业务 Controller 必须在 `@Controller()` 中显式带上 `api` 前缀，示例：`@Controller('api')`
   - POST 等接口显式返回 `200`（默认 201 不允许）
   - 不要修改 `server/src/app.controller.ts` 中已有的模板接口实现

3. **实现业务逻辑**：在 `server/src/[module]/[module].service.ts` 中实现业务逻辑
   - DTO 用于装饰器参数类型时，必须使用 `import type`
   - 全栈统一使用 ESM：`import` / `export`，不要使用 `require` / `module.exports`

4. **注册模块**：
   - 在 `server/src/[module]/[module].module.ts` 中注册当前模块的 controller、service
   - 同步将该模块加入 `server/src/app.module.ts` 的 `imports`
   - 修改 `app.module.ts` 时避免重复 `import`

5. **数据库初始化（如涉及 DB）**：
   - 数据库环境变量在初始化时可能还没加载完，因此预检以"启动服务时"为准：可以先完成代码开发；但在启动服务或执行迁库/初始化前，必须做一次预检

   ```bash
   node "${SKILL_DIR}/../microapp-generate-skill/scripts/check-db-env.js"
   ```

   - 退出码必须为 0，否则停止本次"启动服务 / 迁库 / 初始化"动作
   - **库名约定**：数据库库名默认固定为 `myapp`；如果实例里不存在该库，执行 `pnpm init-mysql-db` 会通过 `server/sql/001_create_database.sql` 自动创建
   - **数据库连接必须使用环境变量**：`MYSQL_ADDRESS` / `MYSQL_USERNAME` / `MYSQL_PASSWORD`，禁止硬编码
   - 预检通过后，在相同环境变量上下文下执行：

   ```bash
   pnpm init-mysql-db
   ```

6. **数据库初始化状态检查**：初始化脚本执行后，必须继续执行数据库初始化状态检查。该检查会从 `server/sql/*.sql` 推导业务表名，并连接 `myapp` 校验库和表是否存在；如果缺库/缺表，不能启动服务或进行 curl 验收：

   ```bash
   pnpm check-db-initialized
   ```

   若检查失败，按提示重新执行 `pnpm init-mysql-db` 后再次运行 `pnpm check-db-initialized`。如果项目没有新增业务表 SQL，该脚本会输出跳过，不会影响非 DB 项目。

**数据库规范**

- 表已存在时，新增字段必须新建 SQL 文件并使用 `ALTER TABLE`
- 禁止直接修改历史 `CREATE TABLE` 语句补字段
- SQL 文件禁止出现 `DROP TABLE` 等破坏性操作
- 建议使用数字前缀管理顺序：`001_*.sql`、`002_*.sql`
- 数据库连接建议使用连接池，常用配置参考 `skills/microapp-generate-skill/server_code_example/lib/db.ts`
- 迁库/初始化与服务启动必须使用同一套 `MYSQL_*` 环境变量

**LLM / 外部接口规范**

- 需要 LLM 能力时，优先参考 `skills/microapp-generate-skill/server_code_example/lib/llm.ts`
- **LLM 环境变量可能延迟注入**（`ARK_API_KEY` / `ARK_MODEL` / `ARK_API_URL`）：
  - 允许先开发代码，不要求在开发阶段强制 ready
  - 不要在模块 import 阶段做强制校验导致服务启动失败；把校验放到"服务启动时/首次调用 LLM 时"
  - 未 ready 时必须有明确降级：返回 fallback 内容或抛出可定位错误
- 需要抖音 OpenAPI 或其他外部接口能力时，优先参考 `skills/microapp-generate-skill/server_code_example/lib/openapi.ts`
- LLM 调用必须有回退逻辑，使用 try-catch 包裹
- 外部接口调用需保留调试日志、错误处理与相对路径导入

**curl 验收**

- GET：

```bash
curl -sS "http://localhost:3000/api/your-path?foo=bar"
```

- POST：

```bash
curl -sS -X POST "http://localhost:3000/api/your-path" \
  -H "Content-Type: application/json" \
  -d '{"key":"value"}'
```

- 保活检查：

```bash
curl -i http://localhost:3000/v1/ping
```

**404 排查顺序**

1. 检查 `@Controller()` 是否带了正确的 `api` 前缀
2. 检查 `server/src/[module]/[module].module.ts` 是否注册了 controller / service
3. 检查 `server/src/app.module.ts` 是否已在 `imports` 中注册新模块
4. 若首次新增模块文件后仍 404，重启服务后重新执行 curl 验收

**服务端关键约定**

- 所有成功请求统一返回 HTTP 200
- 业务接口必须落在 `server/src/[module]/[module].controller.ts`
- `server/src/app.controller.ts` 只保留模板内置接口与保活接口
- 使用 TypeScript 与 NestJS 标准依赖注入模式
- 前端请求路径统一走 `/api/...`，并通过 `src/network.ts` 的 `Network.request` 发起

## Step 7: 运行时错误检查（必做）

按以下三步依次执行：

1. **`pnpm build`** — 确保编译通过零报错
2. **`pnpm dev`** — 启动开发服务（前端 H5 + 后端，日志会输出到 `/workspace/tmp/microapp-logs/dev.log` 下），日志里每次启动后会有 `--- DEV_RUN_START ---` 分隔符用于区分不同启动周期的日志
3. **`pnpm check-runtime-errors <url>`** — 检查运行时错误

下列时机**必须**检查：

- 首次完成某功能/模块
- 重构、新增依赖、结构调整等重大变更
- 修改 API / 组件 / 配置等关键文件
- 用户反馈页面异常

---

## 最终输出模板

```
✅ 设计稿：<name> (<width> × <height>)
✅ 配置：designWidth → <width>
✅ 图片：src/assets/images/
✅ 页面：src/pages/<page-name>/（或：已覆盖空模板 index）
✅ 路由：已注册（或：已覆盖空模板 index）
✅ 交互：已补充
✅ 后端 API：已开发
✅ 运行时检查：已通过
🔗 Incut 预览：<platform_url>
```

## 常见问题

| 问题                | 排查方向                                                  |
| ------------------- | --------------------------------------------------------- |
| `figma-api.js` 报错 | taskId 是否正确、任务阶段、网络                           |
| `width` 为 null     | 节点无 boundingBox，让用户确认选区                        |
| Incut 失败          | URL 格式、Figma 权限、设计稿规范                          |
| 页面名冲突          | 扫 `src/pages/` 加后缀                                    |
| API 路径 404        | 是否漏写 `api` 前缀、模块是否注册、见 Step 6 排查顺序     |
| H5 白屏/样式错乱    | 对照 Step 4 跨端兼容清单                                  |
| Icon 颜色不生效     | Icon 是 Image 渲染，className 改不了 SVG 内部 stroke/fill |

---

## 附录 A: Taro designWidth 配置示例

```typescript
// config/index.ts
export default defineConfig<"vite">(async (merge, { command, mode }) => {
  const baseConfig: UserConfigExport<"vite"> = {
    // ...
    designWidth: <width>,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      828: 1.81 / 2,
      <width>: 750 / <width>,   // ← 新增
    },
    // ...
  };
});
```
