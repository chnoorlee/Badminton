# SAR Creator 2D 小游戏开发 SOP

在 SAR Creator 中从 0 到 1 产出可运行的 Sar 2D 小游戏 MVP，并在编码前形成可替换素材清单与正式素材契约，便于编码、迭代与美术替换。

## 执行原则

- 构建可运行 MVP 优先。
- 程序化与真实素材按资产性质决策。
- 必须在编码前输出可替换素材清单，并完成真实素材生产。
- 非必要环节一律省略。
- 首版必须闭环：开始状态 -> 可玩交互 -> 失败/胜利/结算 -> 重新开始。

## 适用范围

- 适用于：单核心玩法、单局时长短、单主场景的 2D 小游戏 MVP 首版。
- 不适用于：复杂关卡编辑器、多场景强叙事、强依赖外部素材库的首版。

## 主链路

1 阅读模板约束 -> 2 MVP 方案 -> 3 UI 骨架 -> 4 素材清单与生产 -> 5 游戏开发 -> 6 测试修复 -> 7 后续方向

## 前置条件

- 使用本 SOP 前，模板类型必须已经确定为 `2d`。
- 游戏设计尺寸必须已经确定；本 SOP 不再负责模板和尺寸决策。
- 项目已通过 `install-sar-game.sh` 完成初始化，`sar_game/` 目录已存在。

## 步骤 1：阅读模板约束

- 读取 `AGENTS.md`。
- 该文件只提供 template-2d 的工程结构、设计尺寸、构建与验证规则。

## 步骤 2：产出 MVP 文档

- 使用 skill：`sar-game-2d-mvp-doc`
- 产出：`src/game-plan/MVP.md`
- 检查点：`MVP.md` 明确包含设计尺寸、核心玩法、状态流转、胜负/结算/重开规则。

## 步骤 3：填充 UI 骨架

- 使用 skill：`sar-game-2d-mvp-ui`
- 输入：`src/game-plan/MVP.md`
- 产出：`src/game-art/ui.json`
- 检查点：UI 结构与 MVP 一致；所有节点 id 稳定且可被代码引用。

## 步骤 4：素材清单与生产

- 使用 skill：`sar-game-asset-list`
- 输入：`src/game-plan/MVP.md`、`src/game-art/ui.json`
- 产出：`src/game-art/asset-list.json`
- **必须严格遵循 `sar-game-asset-manage` 的 Yes/No 硬规则判断 `raster_image` 与 `canvas_image`，禁止随意降级为程序化。产出的 `asset-list.json` 格式必须与 skill 中定义的一致，两种类型的字段结构不可混用。图片生成时**必须**调用 `sar-game-asset-manage` 中的生图脚本，**禁止**使用小程序的文生图工具（如平台注入的 tool）。**
注意：
- **游戏运行时用到的所有资源必须通过cdn url引用，不得在编译期和运行期直接使用本地文件路径**，本地文件可以用于加工或提取信息，但不能直接用于游戏运行与参与编译构建。
- 所有游戏运行时使用的非音频素材，都必须在 `src/game-art/asset-list.json` 中注册，非程序化素材都必须使用cdn资源而不是本地资源。


## 步骤 5：完成游戏开发

- 使用 skill：
  - `sar-2d-game-develop-light`
  - `sar-game-2d-mvp-code`
- 输入：`MVP.md`、`ui.json`、`asset-list.json`、`src/game-code` 现有框架。
- 输出：可运行 MVP 游戏代码。
- 检查点：实现 MVP 中的核心玩法、开始/运行/结算/重开状态、主要反馈与最小音效；代码必须以 `asset-list.json` 的资源 id、`size`、`uri` 作为资源契约，不再临时猜测真实素材尺寸。

## 步骤 6：测试与修复

- 必跑：`yarn typecheck`
- 报错必须修复，不允许用 `ts-ignore` 掩盖。
- 引擎 API 报错时，必须依据 `sar-2d-game-develop-light` 的参考与避坑说明修复。

## 步骤 7：后续优化：
根据用户的指示，继续优化游戏效果
1. 视觉表现力打磨：使用 `sar-game-visual-polish` 优化镜头、动效、震动、粒子、拖尾、打击感。
2. 素材上传，生产与管理：参考 `sar-game-asset-manage` skill 中声明的素材处理方式。

## 每个步骤前必读的 skill

- `sar-game-2d-mvp-doc`：MVP 文案指导。
- `sar-game-2d-mvp-ui`：UI 骨架指导。
- `sar-2d-game-develop-light`：引擎 2D 开发主参考。
- `sar-game-2d-mvp-code`：代码规范与实现指导。
- `sar-game-visual-polish`：视觉表现力打磨指导。
- `sar-game-asset-manage`：素材管理，素材生产指引（重要）
