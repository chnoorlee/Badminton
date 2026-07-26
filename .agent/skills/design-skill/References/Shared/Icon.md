# Icon

## 用途
定义小程序和异形卡 widget 中 icon 的通用使用规则，约束 icon 的来源、颜色、尺寸和复用方式。

## 资源来源

规则：
- 若组件或模块需使用 `icon`，默认优先从 `Assets/icon` 中选择已有资源
- `path` 默认相对于当前 skill 根目录解析
- 非必要不新增、自绘或替换 icon
- 若现有资源无法满足语义，再在对应组件 / 模块文档中标记 `TODO`

## 默认颜色规则

规则：
- 若组件 / 模块文档未单独定义 icon 颜色，icon 默认继承所在语义位置的文字颜色
- 可理解为：`icon color` 默认跟随同位置文本的 `text color`
- 若同一结构中 icon 与文字并列出现，默认使用与文字一致的颜色 token
- 仅当组件 / 模块文档明确指定特殊 icon 颜色时，才覆盖默认继承规则

示例：
- Button 的 `icon` 默认跟随按钮文字色
- Tag 的 `icon` 默认跟随标签文字色
- Module 中辅助 icon 若未单独定义，也默认跟随相邻文字色

## 常见结构

| mode | 说明 |
| --- | --- |
| `icon-only` | 仅展示图标 |
| `icon-label` | 图标与文字并列 |
| `decorative` | 装饰性 icon，不承担核心信息 |
| `semantic` | 语义型 icon，用于表达播放、点赞、警告、搜索等含义 |

## Sizes

规则：
- 优先使用组件 / 模块文档中已定义的 icon 尺寸
- 若上层文档未定义，优先使用当前资源最接近的系统尺寸
- 不得随意使用未定义尺寸拉伸 icon

当前 skill 中常见 icon 展示尺寸：

| size | 说明 |
| --- | --- |
| `12px` | 超小辅助 icon |
| `16px` | 默认小 icon，最常用 |
| `20px` | 中等 icon |
| `24px` | 较大 icon |

## Assets
常用示例资源如下

| asset | path |
| --- | --- |
| `AI_filled` | `Assets/icon/AI_filled.svg` |
| `play_filled` | `Assets/icon/play_filled.svg` |
| `shoppingcart_outlined` | `Assets/icon/shoppingcart_outlined.svg` |
| `arrowright_outlined` | `Assets/icon/arrowright_outlined.svg` |

## 使用规则

| 场景         | 建议                                    |
| ---------- | ------------------------------------- |
| 已有合适资源     | 直接复用 `Assets/icon`                    |
| icon 与文字并列 | 默认跟随文字色                               |
| 仅作为辅助表达    | 优先使用 `decorative` / `semantic` 小 icon |
| 需要新增语义     | 先检查现有资产是否可复用，不满足再标 `TODO`             |

补充：
- 组件 / 模块文档中的具体 icon 规则优先级高于本文件
- 本文件只定义通用规则，不单独定义某个业务场景必须使用哪个 icon
