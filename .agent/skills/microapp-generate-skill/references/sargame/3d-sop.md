# SAR Creator 3D 小游戏开发 SOP

在 SAR Creator 中从 0 到 1 产出可运行的 Sar 3D 小游戏 MVP，所有素材（纹理、模型、材质、动画）均程序化生成，无外部资源依赖。

## 执行原则

- 构建可运行 MVP 优先。
- 所有素材程序化生产，无外部模型/纹理导入。
- 首版必须闭环：开始状态 -> 可玩交互 -> 失败/胜利/结算 -> 重新开始。

## 适用范围

- 适用于：单核心玩法、单局时长短、全程序化 3D 素材的小游戏 MVP 首版。
- 不适用于：需要外部美术资源、复杂关卡编辑器、多场景强叙事的首版。

## 主链路

1 初始化项目 -> 2 阅读模板约束 -> 3 MVP 方案 -> 4 UI 骨架 -> 5 游戏开发 -> 6 测试修复 -> 7 构建交付 -> 8 后续方向

## 前置条件

- 使用本 SOP 前，模板类型必须已经确定为 `3d`。
- 游戏设计尺寸必须已经确定；本 SOP 不再负责模板和尺寸决策。

## 步骤 1：初始化目标工作区

- 若目标工作区为空，按 `sar-game-buildtool` 当前平台的「项目初始化」章节执行，传入 `3d` 模板与合理项目名。
- 初始化完成后继续后续步骤；不要用 `yarn dev` 等长期命令等待。

## 步骤 2：阅读模板约束

- 读取 `AGENTS.md`。
- 该文件提供 template-3d 的工程结构、模块职责、设计尺寸、构建与验证规则。

## 步骤 3：产出 MVP 文档

- 使用 skill：`sar-game-3d-mvp-doc`
- 产出：`src/game-plan/MVP.md`
- 检查点：`MVP.md` 明确包含设计尺寸、核心玩法、状态流转、胜负/结算/重开规则、3D 视觉方向（镜头、光照、风格）。

## 步骤 4：填充 UI 骨架

- 使用 skill：`sar-game-3d-mvp-ui`
- 输入：`src/game-plan/MVP.md`
- 产出：`src/game-art/ui.json`
- 检查点：UI 结构与 MVP 一致；仅声明 HUD/controls/overlay 三层；所有节点 id 稳定且可被代码引用；`asset_id` 引用 TextureFactory 注册 key。

## 步骤 5：完成游戏开发

- 使用 skill：
  - `sar-3d-game-develop-light`
  - `sar-game-3d-mvp-code`
- 输入：`MVP.md`、`ui.json`、`src/game-code` 现有框架。
- 输出：可运行 MVP 游戏代码。
- 检查点：
  - 实现 MVP 中的核心玩法、开始/运行/结算/重开状态、主要反馈与最小音效。
  - 代码必须以 `texture-factory.ts` 与 `model-factory.ts` 作为唯一资源契约：`ui.json` 中所有 `asset_id` 必须在 `TextureFactory.generateAll()` 注册；`MVP.md` 程序化建模清单中每个 key 必须在 `ModelFactory` 注册构建器。
  - 不允许导入任何外部图片 / 模型 / 音频静态文件。
  - 动画必须使用 `@tweenjs/tween.js` + `onUpdate` 代码直驱，不使用 AnimationSystem / CombinedAnimation。

## 步骤 6：测试与修复

- 必跑：`yarn typecheck`
- 每次改动完成后，无论改动范围大小，都必须继续进入步骤 7，重新构建并上传 CDN；不允许以"本地构建已通过"作为交付结束条件。
- 报错必须修复，不允许用 `ts-ignore` 掩盖。
- 引擎 API 报错时，必须依据 `sar-3d-game-develop-light` 的参考与避坑说明修复；编码范式问题对照 `sar-game-3d-mvp-code` 的约束修正。

## 步骤 7：构建交付

- 按 `sar-game-buildtool` 当前平台的「构建发布」章节执行。
- 禁止跳过构建。
- 禁止只执行 `yarn build` 不上传；交付动作统一指"重新构建并上传到 CDN"。
- 构建失败时定位修复并重试，推荐最多 3 次。
- 禁止用 `bash` 执行 `yarn dev` 等长期运行命令。
- 交付说明控制在 200 字内，包含完成内容、验证结果、CDN 预览地址和可继续扩展方向。

## 步骤 8：后续优化方向

每次项目交付完成后，或 bug 修复完成并说明结果后，向用户确认下一步方向，并提供两个方向：

1. 系统设计优化：流程、上手难度、数值、交互反馈。
2. 视觉表现力打磨：使用 `sar-game-3d-visual-polish` 进行 3D 专项视觉优化（光照氛围、材质质感、运镜表现、动效节奏、粒子特效、后处理调性、空间反馈与打击感）。

## 每个步骤前必读的 skill

| 步骤 | skill | 补充阅读 |
|------|-------|---------|
| 3 | `sar-game-3d-mvp-doc` | MVP 文案指导 |
| 4 | `sar-game-3d-mvp-ui` | UI 骨架指导 |
| 5 | `sar-3d-game-develop-light` | Sar引擎开发指导 |
| 5 | `sar-game-3d-mvp-code` | 3D 编码规范与实现指导 |
| 8 | `sar-game-3d-visual-polish` | 3D 视觉表现力打磨指导 |
