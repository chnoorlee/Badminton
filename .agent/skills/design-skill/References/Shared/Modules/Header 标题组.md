# Header 标题组

## 模块定义
用于在卡片顶部表达主题，是信息内容开始前的标题说明区。

## 适用场景
- 卡片的标题区
- 内容分组标题

## 信息结构

### 必需字段
- `title`

### 可选字段
- `subtitle`
- `tag`

规则：
- `title` 必须出现
- `subtitle` 用于补充说明，不单独成立
- `tag` 用于附加强调信息

## 推荐组件使用

| 角色  | 推荐组件 / 样式        | 说明    |
| --- | ---------------- | ----- |
| 标题  | `Fonts.title`    | 主标题   |
| 副标题 | `Fonts.subtitle` | 辅助说明  |
| 标签  | `Tag`            | 小尺寸标签 |

规则：
- `Header.title` 默认使用 `Fonts.title`
-  仅当用户明确要求标题更强、更醒目，或该标题承担整张卡主视觉文案角色时，才允许升级为 `Fonts.hero-title`

## 布局结构

```text
title
title + subtitle
title + tag
title + tag + subtitle
```

规则：
- 模块仅由文字与标签组成
- 不包含图片、头像、按钮、icon
- 默认不新增独立背景块或额外容器

## 变体

| variant              | 字段组合                     | 说明           |
| -------------------- | ------------------------ | ------------ |
| `title-only`         | `title`                  | 仅展示主题标题      |
| `title-subtitle`     | `title + subtitle`       | 标题下补充一行说明    |
| `title-tag`          | `title + tag`            | 标题搭配标签信息     |
| `title-tag-subtitle` | `title + tag + subtitle` | 标题、标签、说明同时出现 |

规则：
- 若用户没有特殊指明，默认使用 `title-subtitle`
- 若无补充说明，使用 `title-only` 或 `title-tag`
- 若存在标签与补充说明，使用 `title-tag-subtitle`

## 布局规则

| item            | 规则                                   |
| --------------- | ------------------------------------ |
| `title-line`    | 单行标题，超出打点截断                          |
| `subtitle-line` | 单行摘要说明，超出打点截断                        |
| `tag-count`     | 可出现 1 个或多个 tag                       |
| `tag-placement` | 单个 `tag` 时与 `title` 左右同排；多个 `tag` 时位于 `title` 下方单独成行 |

## 使用约束

- 该模块只负责顶部信息引导，不承载正文主体内容
- 不应在该模块中加入价格、CTA、评论列表等主体信息
- `subtitle` 应保持简短，避免写成长段正文
- `tag` 仅用于附加分类 / 状态 / 话题信息，不应替代标题本身

## 字段规则

### title
- 必需
- 位于模块顶部
- 默认使用`Fonts.title`样式
- 单行截断

### subtitle
- 可选
- 位于标题信息之后
- 用于补充说明或一句话摘要
- 单行截断

### tag
- 可选
- 使用 `Tag`
- 可与标题共同组成标题信息区
- 可出现单个 tag 或多个 tag

## 相关组件

- `Fonts`
- `Tag`
