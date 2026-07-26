---
name: microapp-generate-skill
description: 当用户要求生成、改造或优化抖音小程序、Feed 卡、自定义 feed 卡（opencard）、用户异形卡或小程序 H5 落地页时使用；也用于用户直接描述卡片主题、内容、样式或场景，希望产出 Feed 卡或自定义 feed 卡的请求，以及涉及 Taro + React + NestJS 模板 SOP、跨端兼容、网络请求收敛、UI/UX、运行校验的需求；还适用于 SAR 游戏（SarNative / Sar Engine / 3D 游戏引擎）集成到小程序的场景。
---

# Microapp Generate Skill

## 定位

本 `SKILL.md` 只承载公共入口、公共资源路径、场景路由和通用约束。不要在根文件里记忆或推断具体业务形态的目标目录、源码目录、端口、初始化命令、构建命令或平台差异；这些必须通过 `references/` 渐进式披露。

## 路径约定

- 先解析本文件的绝对路径，再把所在目录记为 `SKILL_DIR`。
- 打开、检索或执行本 skill 内资源时，一律使用绝对路径，例如 `${SKILL_DIR}/references/microapp/microapp.md`。
- 不要只写 `SKILL.md`、`references/...`、`templates/...` 这类相对路径，工作目录变化时容易读错文件。
- 业务代码只写入已初始化的目标项目；除非用户明确要求修改 skill 或模板，否则不要改 `SKILL_DIR` 下的 `templates/`、`references/` 或脚本。

## 公共资源

| 资源 | 用途 | 读取/执行时机 |
| --- | --- | --- |
| `${SKILL_DIR}/init.sh` | 初始化基础模板，并可按参数注入可选能力 | 只按已加载 reference 的命令执行 |
| `${SKILL_DIR}/scripts/install-opencard.sh` | 给已有 microapp 项目安装自定义 Feed 卡子应用（`opencard/`） | 只在自定义 Feed 卡 reference 要求时执行 |
| `${SKILL_DIR}/templates/taro/` | 基础 Taro + NestJS 模板 | 修改模板或排查初始化问题时查看 |
| `${SKILL_DIR}/templates/fragments/opencard/` | 自定义 Feed 卡子应用片段模板（目录名 `opencard/`） | 修改/排查自定义 Feed 卡模板时查看 |
| `${SKILL_DIR}/references/common/fullstack.md` | microapp 与自定义 Feed 卡共用的前端、服务端、工具调用、UI/UX、校验约束 | 读取具体场景 reference 后必读 |
| `${SKILL_DIR}/references/common/openapi.md` | 抖音 OpenAPI SDK 导入方式、OpenAPI 分类（需用户授权 / 不需用户授权）、用户授权与 token 管理规则、当前支持接口清单与限制 | 只要准备调用/建议调用/生成 OpenAPI 相关服务端逻辑，或命中抖音用户授权 / 用户态 token 时必读 |
| `${SKILL_DIR}/references/common/card-data-model.md` | **仅自定义 Feed 卡**（`opencard/`）的 CardDataModel、dy_card/data、读写分离 | 自定义 Feed 卡涉及服务端接口时必读 |
| `${SKILL_DIR}/references/common/canvas-2d.md` | Canvas 2D、小游戏、逐帧动画、碰撞、坐标换算等规范 | 只有需求命中 Canvas/游戏/动画时读取 |
| `${SKILL_DIR}/references/microapp/microapp.md` | 所有场景的 microapp 入口、适用边界、普通抖音小程序 + H5 + 数据型 Feed 卡路径、命令、SOP 与实现规范 | 所有场景必读；自定义 Feed 卡场景只读取其入口/边界与转出规则，不把普通主应用规则套到 `opencard/` |
| `${SKILL_DIR}/references/opencard/opencard.md` | 自定义 Feed 卡（`opencard/` 子应用）的路径、安装、执行、源码范围与校验规范 | 自定义 Feed 卡场景必读 |
| `${SKILL_DIR}/references/opencard/taro-dsl.md` | 自定义 Feed 卡的 Taro DSL / TSX 输出层约束与优先级 | 自定义 Feed 卡需要生成或审查页面、组件、TSX 输出时读取 |
| `${SKILL_DIR}/references/opencard/components.md` | 自定义 Feed 卡 Taro 组件能力的单一事实源：白名单、公共属性、差异属性、Svg 与 Canvas | 自定义 Feed 卡需要生成或审查组件导入、组件属性、Svg 或 Canvas 时读取 |
| `${SKILL_DIR}/references/opencard/api.md` | 自定义 Feed 卡 Taro 运行时 API 能力的单一事实源：API 白名单分层、useCardTaro 时序、H5 facade 支持、禁用 API | 自定义 Feed 卡需要生成或审查 @tarojs/taro API、useCardTaro 或运行时实例能力时读取 |
| `${SKILL_DIR}/references/opencard/rendering.md` | 自定义 Feed 卡的 Lynx 渲染与 CSS 兼容能力约束 | 自定义 Feed 卡需要实现或审查 UI、样式、布局、动画时读取 |
| `${SKILL_DIR}/references/microapp/horoscope-template.md` | 星座运势/测算/匹配分析参考实现与迁移要求 | query 命中该业务域后读取 |
| `${SKILL_DIR}/references/sargame/sargame.md` | SAR 游戏（SarNative / Sar Engine）场景的开发规范：项目结构、初始化、构建、产物集成 | 命中 SAR 游戏场景时必读 |
| `${SKILL_DIR}/references/sargame/install-sar-game.sh` | 初始化 SAR 游戏项目（`sar_game/`，与 `microapp/` 同级）+ 注入构建配置 + 完成入口配置（内部调 `replace_index.sh`） | 由 `sargame.md` 要求时执行 |
| `${SKILL_DIR}/references/sargame/replace_index.sh` | 对 microapp 做入口配置：patch `config/index.ts`（withSarGameBuild）+ 替换首页为 SarGame 组件 | 由 `install-sar-game.sh` 自动调用；不需要单独调用|
| `${SKILL_DIR}/references/sargame/build-sar-game.sh` | SAR taro 构建 + 产物拷贝脚本：构建 SAR 游戏产物并复制到 microapp | 由 `sargame.md` 要求时执行 |
| `${SKILL_DIR}/references/sargame/component_sar_game.ts` | SAR 游戏 Taro 构建配置（`withSarGameBuild` 包装函数） | 由 `install-sar-game.sh` 自动复制到 `microapp/config/` |

## 场景路由

先判断用户需求属于哪个生成面，然后读取最小必要 reference。

**硬约束（reference 读取）**：

1. 无论命中普通小程序、数据型 Feed 卡、自定义 Feed 卡、Canvas 或其他扩展场景，均必须先读取 `${SKILL_DIR}/references/microapp/microapp.md`，用于确认 microapp 入口、初始化边界、场景转出和主应用适用范围。
2. 命中自定义 Feed 卡时，在读取 `microapp.md` 后必须继续读取 `${SKILL_DIR}/references/opencard/opencard.md`；`microapp.md` 中普通小程序主应用的实现规则不得外溢到 `opencard/` 子应用，除非 opencard reference 明确要求复用。

**硬约束（Feed 卡）**：

1. 场景判定前先做触发词归一化：忽略大小写、空格和中英文间隔；`自定义feed卡`、`自定义Feed卡`、`自定义 feed 卡`、`自定义 Feed 卡` 均视为「自定义 Feed 卡」。
2. 用户选择或明确说明「**自定义 Feed 卡**」，或 query 同时命中「自定义」+「feed」+「卡」，或命中 `opencard` / `open card` / `open-card` / 开放卡片 / 小花卡等自定义信号 → **必须**进入 `${SKILL_DIR}/references/opencard/opencard.md` 全流程；**禁止**在普通 microapp 主应用 `src/` 写卡片 UI，**禁止**只读 `microapp.md` Feed 章节代替 opencard。
3. 判定为自定义 Feed 卡后，写任何卡片代码前须确认项目已存在 `opencard/` 子应用；若无则 **必须**执行 `init.sh ... --with opencard` 或 `install-opencard.sh`，不得跳过。
4. **自定义 Feed 卡布局默认硬约束（必须遵守，不可跳过）**：宿主 widget 高度常见约 `300px`～`375px`。实现**默认必须**同时做到：约 `300px` 内核心内容不被截断，约 `375px` 时内容饱满、无大面积空白；用纯 CSS（`flex` + `vh` / 百分比）同一套布局自适应；**禁止** `@media`、纵向滚动兜底，也**禁止**只按 300 写死偏小尺寸导致 375 空旷。细则见 `${SKILL_DIR}/references/opencard/opencard.md`。
5. 数据型 Feed 卡（主应用 + `feed/feed-card.json` + feed 落地页）→ **只**走 `microapp.md` Feed 章节；**不得**进入 opencard / CardDataModel。

| 场景 | 触发词/信号 | 必读 reference |
| --- | --- | --- |
| 普通小程序 / H5 / 全栈小程序 | 小程序、抖音小程序、Taro、H5、全栈、前后端、默认未命中 Feed 卡 / 自定义 Feed 卡 | 先读 `${SKILL_DIR}/references/microapp/microapp.md`，再读 `${SKILL_DIR}/references/common/fullstack.md` |
| Feed 卡创建（类型未明） | 创建 Feed 卡、生成 Feed 卡、用户异形卡，且用户未说明 Feed 卡类型 | 已先读 `${SKILL_DIR}/references/microapp/microapp.md` 后，**先询问** Feed 卡类型；选定「自定义 Feed 卡」后**立即**转入 opencard 流程；选定「数据型」后走 microapp Feed 章节 |
| 数据型 Feed 卡 | 普通/数据型 Feed 卡、`feed/feed-card.json`、`DataSchema`、`/api/dy_card/data`、feed 落地页 | 先读 `${SKILL_DIR}/references/microapp/microapp.md` Feed 章节，再读 `fullstack.md`；**禁止**进入 opencard |
| 自定义 Feed 卡 | 用户明确选择/说明「自定义 Feed 卡」；或 query 同时命中「自定义」+「feed」+「卡」；或 `opencard`、`open card`、`open-card`、开放卡片、小花卡 | **必须**先读 `${SKILL_DIR}/references/microapp/microapp.md` 确认边界，再读 `${SKILL_DIR}/references/opencard/opencard.md` 并完成 `opencard/` 初始化/补装，再读 `fullstack.md`；涉及服务端接口时再读 `card-data-model.md`；涉及页面/组件/TSX 时读 `taro-dsl.md`；涉及组件导入、组件属性、Svg 或 Canvas 时读 `components.md`；涉及 @tarojs/taro API、useCardTaro 或运行时实例能力时读 `api.md`；涉及 UI/样式/动画时再读 `rendering.md` |
| 星座/运势/匹配分析 | 星座、运势、占卜、匹配分析、feed 卡落地页等 | 先读所属场景 reference 和 common fullstack，再读 `${SKILL_DIR}/references/microapp/horoscope-template.md` |
| Canvas/小游戏/持续动画 | Canvas、画布、游戏、小游戏、粒子、轨迹、碰撞、游戏循环、逐帧绘制、`requestAnimationFrame` | 先读所属场景 reference 和 common fullstack，再读 `${SKILL_DIR}/references/common/canvas-2d.md` |
| SAR 游戏 / 3D 游戏引擎 | SAR、SarNative、Sar Engine、sar-creator、3D 游戏、sar 游戏、`sar_game` | 先读 `${SKILL_DIR}/references/microapp/microapp.md`，再读 `${SKILL_DIR}/references/sargame/sargame.md`；新项目使用 `init.sh <workspace_root> --with sar -t <2d|3d> --name <name>` 一键初始化 |

如果一个 query 同时命中多个场景，在已读取 `microapp.md` 后，优先读取更具体的 reference。例如 `自定义 Feed 卡 Canvas 页面` 继续先读 opencard reference，再读对应专项 reference。

## 标准工作流

1. 解析 `SKILL_DIR`，先读取 `${SKILL_DIR}/references/microapp/microapp.md`，再根据「场景路由」读取其他必要 reference。读取前不要写业务代码；命中自定义 Feed 卡时必须继续读取 `${SKILL_DIR}/references/opencard/opencard.md`。
2. 从场景 reference 中取得目标根目录、源码目录、初始化/补装命令、启动命令、构建命令、lint 命令和运行时校验 URL；从 common reference 中取得前端、服务端、数据库、LLM、OpenAPI、抖音用户授权与校验公共约束。
3. 若目标项目不存在，按 reference 初始化；若目标项目已存在，先探查目录结构，再按 reference 判断是否需要补装可选能力。**命中自定义 Feed 卡时**：新项目必须 `init.sh ... --with opencard`；已有项目缺 `opencard/` 必须先 `install-opencard.sh`，再写卡片代码。
4. 实现前先探查项目真实文件：`package.json`、workspace、源码目录、配置文件、已有组件、网络层、服务端模块。
5. 判定业务数据流：页面需要**动态业务数据**（接口返回、用户态、提交/保存/刷新、个性化内容等）→ 默认建真实 server 接口；仅固定文案、纯视觉占位或用户明确要求 mock/demo 时，才用前端本地常量。若数据对业务有复用价值，或提交后需要二次加载 / 再次进入页面继续展示，默认优先设计数据库持久化；若是否需要留存存在产品分歧，再主动询问用户是否要保存。**自定义 Feed 卡**涉及服务端接口 → 先读 `card-data-model.md`，定 `types.ts`，再实现 `/api/dy_card/data` 与 `resolveCardData()`。**数据型 Feed 卡** → 按 `feed/feed-card.json` DataSchema 实现 `/api/dy_card/data`，不走 opencard。其余业务 → 按 `fullstack.md` 先验收 server，再写前端。
6. 若用户明确指定**飞书文档 / 飞书表格 / 飞书 Base / 飞书云盘文件 / 在线 CSV / 在线 JSON / 线上附件 / 可下载 URL 文件**作为数据源，并要求“导入 / 初始化 / 回填 / 同步”到数据库，必须先真实访问该数据源并完成解析，再落库。**飞书文档必须通过飞书文档类工具（如 `lark-doc`）读取，飞书表格必须通过飞书表格类工具（如 `lark-sheets`）读取。** 禁止跳过访问动作后直接编造样例数据、mock 记录、伪造 seed 或按字段名脑补内容。若因权限、链接失效、格式损坏或网络失败而无法读取，必须暂停继续实现，明确说明阻塞点并向用户索取权限、链接或文件；**不得**在读取失败时用 mock 数据代替。
7. UI 实现以项目根 **`DESIGN.md`** 为准；该文档由 **`design-skill`** 产出，本 skill **只读**并按文档实现（触发条件与流程见编排 prompt）。
8. 复杂需求完成后执行 `pnpm verify`（见 `fullstack.md`）；简单需求可跳过，见编排 prompt。阻塞时说明失败阶段与未验证项。

## 通用约束

- 使用 `pnpm` 管理依赖和执行脚本；不要使用 `npm` 或 `yarn` 作为项目命令入口。
  - **例外**：SAR 游戏子项目（`sar_game/`）使用 `yarn`，不受此约束。
- 除抖音 AI 平台的 api-key 外，不要硬编码密钥、数据库凭据、完整域名或 `localhost` 到业务代码。前端请求和服务端环境变量规则以已加载 reference 为准。
- 除用户明确要求本地静态、mock 或 demo 数据外，不要用前端 mock 冒充业务数据；业务数据默认必须通过 server 接口完成生成、获取或保存。
- 数据库使用判断：对业务有用、或二次打开/重新加载后仍需展示的数据（如投票结果、提交记录、用户偏好、历史列表等），优先落库持久化。
- 若用户已明确给出外部数据源并要求初始化数据库，必须保留“真实读取 -> 解析/映射 -> 写库”链路；不能把外部数据源请求降级成手填数组、固定 fixture、假下载逻辑或示例 seed。飞书文档、飞书表格分别使用对应的飞书文档类 / 飞书表格类工具读取，不得混用或跳过。
- 涉及外部数据源初始化 DB 时，`dev` 环境可在完成数据库预检后直接通过 SQL 写入开发库；`prod` 环境禁止 agent 直连或直写数据库，只能把解析后的初始化数据沉淀为服务初始化阶段执行的幂等 SQL / seed 脚本。
- 第三方导入、图标名、组件导出、Hook 或工具函数必须先通过项目现有用法、类型声明或导出列表确认，再写入代码。
- Taro 模板内的 `lucide-taro` 是本地 Lucide 兼容包，面向模型可按 `lucide-react` 的图标名和组件 API 理解；业务代码统一从 `lucide-taro` 导入，不要再生成 `lucide-react` 导入。
- 优先复用模板已有组件、网络层、工具函数和服务端封装；确有缺口时再新增文件或依赖。
- Taro 页面代码默认使用 Taro 标准组件，不直接写浏览器 HTML 标签。原生 SVG、Canvas、图片资源、导航栏、页面跳转、TabBar 等平台差异必须遵循已加载场景 reference。
- 页面跳转与 TabBar 是普通小程序能力，自定义 Feed 卡（`opencard/`）默认没有页面跳转和 TabBar；新增页面、跳转、TabBar 或路由配置只在场景 reference 明确支持时生成，并按 reference 要求同步配置和重启/重建。
- **【默认必须】** 自定义 Feed 卡（`opencard/`）布局：约 `300px` 不裁切 + 约 `375px` 饱满少空白；纯 CSS（`flex` + `vh`）自适应；禁止 `@media`、纵向滚动兜底、375 大面积留白。见上文「硬约束（Feed 卡）」第 4 条与 `opencard.md`。
- 涉及数据库或外部服务时，允许先完成不依赖真实连接的代码；迁库用 `pnpm init-mysql-db`（`pnpm dev` / `pnpm verify` 也会尝试）。
- 若用户 query 里想要调用 AI 功能，但没有详细指明调用方式、接口形态、平台或接入方案，优先调用 `ai-platform-llm-skill` 生成 AI 调用代码。
- 只有当用户明确给出 `agent_id`，或明确指定接 AI 平台某个智能体 / workflow / 工作流 时，才走 AI 平台 Agent 调用路径。本 skill 不再负责通用 Ark API 调用方案的展开说明。若项目已删除 Ark API 实例代码，也不要在本 skill 下自行补回，直接按 `ai-platform-llm-skill` 的规则生成模型调用代码。
- OpenAPI 使用规范：当你“准备调用/建议调用/需要使用”抖音 OpenAPI 能力时，必须先读取 `${SKILL_DIR}/references/common/openapi.md`。OpenAPI 相关细节统一以该文件为准；当前模板通过 `@open-dy/ai_coding_sdk/openapi` 使用 OpenAPI，禁止再生成或推荐项目内 `server/src/lib/openapi.ts`。
- 生成代码保持模块化，避免超大文件；业务接口不要继续堆在模板示例入口里。
- 报错只出现在开发/预览控制台且不影响业务功能时（如 Vite HMR WebSocket、Source Map 警告、dev overlay 提示等），视为环境/平台侧噪声，直接忽略，不要改工程配置或业务代码去绕开，最终交付时向用户说明即可。

## 交付前检查

- 已读取并遵循命中场景的 reference，而不是只依赖根 `SKILL.md`。
- 命中**自定义 Feed 卡**时：已读 `opencard.md`；已初始化或补装 `opencard/`；卡片 UI 写在 `opencard/src/`，未误写主应用 `src/`。
- 命中**自定义 Feed 卡**且改动首屏 UI / 布局时：**已默认落地**约 `300px` 防裁切 + 约 `375px` 饱满（无大面积空白）+ 纯 CSS（`flex` + `vh`）；未使用 `@media` 或纵向滚动兜底。
- 命中**自定义 Feed 卡**且改动首屏页面 / 组件 / TSX 时：已按 `taro-dsl.md` 完成 Actual FMP 标注（复杂需求由 `pnpm verify` 验收）。
- 命中**自定义 Feed 卡**涉及服务端接口时，已按 `card-data-model.md` 完成 TypeScript 类型定义、`/api/dy_card/data`、`resolveCardData()`（stateData → userInitialData → network）与 `pnpm lint` 校验。
- 命中**数据型 Feed 卡**时，已按 `feed/feed-card.json` DataSchema 与业务 reference 实现 `/api/dy_card/data`，未误走 opencard / CardDataModel。
- 命中**星座运势 + Feed 卡落地页**时，已按 `horoscope-template.md` §0a 完成 `feed-card-from-json` 同步。
- 命中**SAR 游戏**时：已读 `sargame.md`；已执行 `install-sar-game.sh` 完成初始化与入口配置；游戏开发在 `sar_game/` 下完成；构建产物已拷贝到 `microapp/src/components/sar-game/`；`microapp/config/index.ts` 已 wrap `withSarGameBuild()`；`cd microapp && pnpm build` 通过。
- SAR 游戏场景**不要**执行 `pnpm check-runtime-errors`，自动化测试中无法获取带有webgl2的ctx。
- SAR 游戏场景改动 `sar_game/` 下的代码后，**必须**执行 `build-sar-game.sh`（SAR taro 构建 + 产物拷贝到 microapp）；**禁止**使用 SAR 引擎内置的构建指令（如 `yarn build:taro`）单独构建。产物拷贝完成后 `pnpm dev`（watch 模式）会自动热更新，无需手动执行 `pnpm build`。`pnpm build` 仅在最终交付校验时执行。
- SAR 游戏初始化阶段（`init.sh --with sar`）**不需要**单独执行 `build-sar-game.sh`，因为 `init.sh` 流程末尾已自动执行过一次完整构建+产物复制+小程序构建。
- 代码写入了 reference 指定的源码范围；自定义 Feed 卡没有误写到普通小程序 `src/`，除非需求明确要求联动。
- 复杂需求已执行或说明未执行的 `pnpm verify`（见 `fullstack.md`）；简单需求见编排 prompt。单项排查可用 `pnpm lint` 或 `pnpm build`。
- 如果修改了 skill/template 本身，构建前检查 reference 链接、脚本路径和触发词是否仍准确。

## 环境变量
- 可以读取 `APP_ID` 环境变量，作为小程序 AppID 使用；涉及 `app.config.ts`、开放平台应用标识、服务端应用身份或需要写明小程序身份的场景时，优先复用该值，不要再臆造新的 AppID。
- 可以读取 `APP_ENV` 环境变量，作为当前代码运行环境使用；包含 `DEV` 和 `PROD` 两个值。
- 可以读取 `APP_ID_SECRET` 环境变量，作为小程序 AppID 的 秘钥，用于生成小程序身份凭证或用户授权凭证等 Token。
