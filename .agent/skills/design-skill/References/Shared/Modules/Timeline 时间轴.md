# Timeline 时间轴

## 模块定义
用于按时间顺序或事件顺序展示一组连续节点，帮助用户快速理解事件发展过程。

## 适用场景
- 事件进展
- 过程回顾
- 新闻时间线
- 观点或内容的阶段性展开

## 信息结构

| variant | 字段组合 | 说明 |
| --- | --- | --- |
| `text-only` | timeline item × n | 纯文字时间轴 |
| `with-content` | timeline item × n | 带缩略图内容时间轴 |

单个 `timeline item`：

| variant | 字段组合 |
| --- | --- |
| `text-only` | dot + line + title + body |
| `with-content` | dot + line + title + body + thumbnail |

规则：
- 时间轴为自上而下的纵向结构
- `text-only` 与 `with-content` 的区别仅在于是否带右侧缩略图
- 每个节点至少包含 `title + body`

## 字段与样式

| field       | variant                      | 推荐组件 / 样式                                                            | 规则                                                       |
| ----------- | ---------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------- |
| `dot`       | `text-only` / `with-content` | `custom dot`                                                         | 时间轴节点标记；`8px × 8px`；`1px` 描边，描边色 `neutral.950`，填充色`none` |
| `line`      | `text-only` / `with-content` | `custom line`                                                        | 连接上下节点的纵向轴线；`1px` 描边，描边色 `LineDefault`                   |
| `title`     | `text-only` / `with-content` | `font.system` <br> `text.lg` <br> `font.medium` <br> `TextPrimary`   | 节点标题；单行，超出打点截断                                           |
| `body`      | `text-only` / `with-content` | `font.system` <br> `text.sm` <br> `font.regular` <br> `TextTertiary` | 节点正文；当前稿中为 `2 lines`，超出打点截断                              |
| `thumbnail` | `with-content`               | `image`                                                              | 右侧缩略图；`54px × 72px`；`radius.lg`                          |

## 结构

### `text-only`

```text
[dot + line] [title + body]
[dot + line] [title + body]
[dot + line] [title + body]
```

### `with-content`

```text
[dot + line] [title + body + thumbnail]
[dot + line] [title + body + thumbnail]
[dot + line] [title + body + thumbnail]
```

规则：
- 每个节点由“左侧轴线区 + 右侧内容区”组成
- 左侧轴线区包含 `dot` 与位于其下方的 `line`
- 右侧内容区包含 `title` 与 `body`
- 时间轴轴线区位于左侧，内容区位于右侧
- 节点按纵向顺序排列
- `dot` 与 `title` 上下居中对齐
- `body` 位于 `title` 下方
- `line` 位于 `dot` 下方，不进入右侧内容区
- `with-content` 中，文字信息在左，缩略图在右
- 缩略图不改变时间轴主结构，仅作为附加内容

## 间距与对齐

| item                              | 规则            |
| --------------------------------- | ------------- |
| `line-content gap`                | `spacing.xl`  |
| `dot-line gap`                    | `spacing.sm`  |
| `title-body gap`                  | `spacing.sm`  |
| `text-only item gap`              | `spacing.3xl` |
| `with-content item gap`           | `spacing.2xl` |
| `with-content text-thumbnail gap` | `spacing.xl`  |
| `item alignment`                  | 所有节点沿同一纵轴对齐   |


## 使用约束

- 该模块用于表达“顺序”与“过程”，不用于承载并列比较关系
- 不应在该模块中混入按钮、价格、投票交互等无关信息
- 若只有文字信息，优先使用 `text-only`
- 若节点需要补充内容封面或缩略图，使用 `with-content`
- 同一条时间轴内节点结构应尽量一致，不应混用过多不同样式

## 相关组件

- `Fonts`
