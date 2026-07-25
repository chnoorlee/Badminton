---
name: design-skill
description: Use when tasks involve 小程序页面、 Feed 卡（OpenCard / 自定义异形卡）的界面设计、视觉设计、页面风格调整、 UI 方案决策或调整时调用，先于编写视觉代码或设计文档。
---

# Design Skill

## 定位

本 skill 负责**小程序页面与自定义 Feed 卡（OpenCard / 自定义异形卡）的设计文档和视觉约束**，不替代工程实现、数据协议或渲染规则。

- 设计产出统一写入项目根 **`/workspace/project/microapp/DESIGN.md`**
- 如同时涉及小程序与 `OpenCard`，通过章节区分，不拆成两份文档
- 实现代码仍由对应实现 skill / 工程流程负责

## 当前范围

当前规则库按 3 层组织：

1. `Shared`：小程序与 `OpenCard` 共用的 token、icon、component、module
2. `OpenCard`：仅 Feed 卡 / 异形卡使用的布局、pattern、背景图与卡片规则
3. `MicroApp`：仅小程序页面使用的布局、页面级规则与视觉边界

## 路径约定

- 解析本文件绝对路径，所在目录记为 `DESIGN_SKILL_DIR`
- 模板文件：`${DESIGN_SKILL_DIR}/References/design-md-template.md`
- 设计规则库目录：`${DESIGN_SKILL_DIR}/References/`

## 何时触发

命中以下任一信号，且即将产出设计文档或编写 UI 视觉方案时，必须先完整读取本 `SKILL.md`：

- 自定义 Feed 卡、异形卡、`OpenCard`、开放卡片、小花卡
- 小程序、小程序页面、小程序首页、小程序详情页、小程序功能
- 用户要求统一设计一套“小程序 + Feed 卡”的视觉方案
- 需要先产出 `DESIGN.md` 再进入 UI 实现
- 需要产出或更新 `CardBackgroundUrl`、卡片背景图、AI 生图素材时，须**完整读取** `${DESIGN_SKILL_DIR}/References/OpenCard/CardBackgroundUrl.md`；背景图中间产物统一在 **`/workspace/tmp/images`** 目录读写。

## Surface 判断

生成方案前，先判断本次任务属于哪一类：

- **OpenCard only**：只生成异形卡设计
- **MicroApp only**：只生成小程序页面设计
- **both**：同一需求同时产出小程序与 `OpenCard` 设计

规则：

- 不要默认把任何需求都扩展成双端设计
- 若用户只提 Feed 卡 / 异形卡，按 `OpenCard only`
- 若用户只提小程序页面，按 `MicroApp only`
- 只有当用户明确说要“小程序 + 异形卡联动”或语义上明显涉及两端分发时，才按 `both`

## 输出定义

本 skill 的产物是一份 `DESIGN.md`，用于沉淀本次设计决策。

默认流程：

1. 读取 `${DESIGN_SKILL_DIR}/References/design-md-template.md`
2. 创建或更新目标项目中的 `DESIGN.md`
3. 仅更新与当前任务相关的章节，避免无关覆盖

默认章节结构：

- 若本次为 **OpenCard only**：
  - 写 `OpenCard Design`
- 若本次为 **MicroApp only**：
  - 写 `MicroApp Design`
- 若本次为 **both**：
  - 写 `Shared Foundation`
  - 写 `MicroApp Design`
  - 写 `OpenCard Design`

## 规则读取顺序

生成方案时，按以下顺序读取规则：

1. 判断当前 surface：`OpenCard` / `MicroApp` / `both`
2. `${DESIGN_SKILL_DIR}/References/Shared/Token.md`
3. `${DESIGN_SKILL_DIR}/References/Shared/Icon.md`
4. `${DESIGN_SKILL_DIR}/References/Shared/Components/*.md`
5. `${DESIGN_SKILL_DIR}/References/Shared/Modules/*.md`
6. surface 专属总规则
   - `OpenCard` → `${DESIGN_SKILL_DIR}/References/OpenCard/OpenCard Skill Rules.md`
   - `MicroApp` → `${DESIGN_SKILL_DIR}/References/MicroApp/MicroApp Skill Rules.md`
7. surface 专属基础规则
   - `OpenCard` → `${DESIGN_SKILL_DIR}/References/OpenCard/Widget Layout.md`
   - `MicroApp` → `${DESIGN_SKILL_DIR}/References/MicroApp/Page Layout.md`
   - `MicroApp` → `${DESIGN_SKILL_DIR}/References/MicroApp/DefaultVisualLanguage.md`
1. surface 对应 pattern / module / component
   - `OpenCard` → `${DESIGN_SKILL_DIR}/References/OpenCard/...`
   - `MicroApp` → `${DESIGN_SKILL_DIR}/References/MicroApp/...`
9. 若涉及 `OpenCard` 背景图、`CardBackgroundUrl` 或 `feed-card.json` 图片字段
   - 必须额外读取 `${DESIGN_SKILL_DIR}/References/OpenCard/CardBackgroundUrl.md`

规则：

- 先读 `Shared`，再读 surface 专属规则
- 若局部文档与全局文档冲突，以更具体规则优先
- `References/Cross-Surface/` 当前不默认读取
- 若涉及 `OpenCard` 背景图，不得把原始生图直接当作最终 `CardBackgroundUrl`


## DESIGN.md 共用要求

- 只写设计决策，不写实现代码
- 按当前任务真实涉及的 surface 写章节，不要机械补齐另一端
- `Shared Foundation` 只写会同时影响两个 surface 的规则
- 若使用的是受约束自定义结构，必须显式标注
- 若存在未覆盖能力，使用 `TODO` 标记，不编造

## 共用禁止事项

- 禁止为了凑结构而发明未定义颜色、字号、字体、圆角或间距
- 禁止在已有 pattern / module 能承载时优先新造结构
- 禁止把 `DESIGN.md` 写成组件清单或实现代码草稿

## 交付检查

- [ ] 已判断本次任务是 `OpenCard` / `MicroApp` / `both`
- [ ] 已区分 `Shared` 决策与 surface 专属决策
- [ ] 已根据用户意图完成 pattern 决策
- [ ] 已说明 module 组合与顺序
- [ ] 所有颜色 / 字体 / 间距 / 圆角均可追溯到现有规则库
- [ ] 若无现成结构，已明确标注为“受约束自定义结构”
- [ ] 未编造未定义能力
