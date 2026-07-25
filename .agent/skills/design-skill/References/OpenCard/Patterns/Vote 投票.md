# Vote 投票

## 定义
用于表达“邀请用户从给定候选项中站队、预测或投票”的投票型 pattern。
核心是让用户基于当前题目，在多个候选项中做出一次明确选择。

## 适用场景
- 站队
- 偏好投票
- 观点二选一 / 多选一
- “你支持谁” / “你更看好哪个” / “你会选哪一个” 类场景

## Pattern 目标
- 向用户清晰提出一个投票主题
- 给出一组候选项，引导用户完成一次选择
- 帮用户完成“理解题目 → 浏览候选项 → 投票”的决策过程


## 投票结构模式

当前支持 2 种结构模式：

| mode | 说明 |
| --- | --- |
| `head-to-head` | 两个明确对立对象正面对立 |
| `multi-option` | 3-5 个候选项中选 1 个 |

规则：
- 若投票对象为 2 个明确对立对象，使用 `head-to-head`
- 若投票对象为 `3-5` 个候选项，使用 `multi-option`
- 若候选项有图片资源，使用 `Vote block` 的默认样式
- 若候选项无图片资源，使用 `Vote block` 的轻量样式
- 当前不支持 `1` 个候选项，也不支持超过 `5` 个候选项

## 推荐模块组合

| 场景 | 默认模块组合 | 说明 |
| --- | --- | --- |
| 双对象对立投票 | `Header` + `Comparison` + `Vote block` | `Comparison` 用于建立双方对立语境 |
| 多候选项投票 | `Header` + `Vote block` | 不使用 `Comparison` |

规则：
- `Header 标题组`  默认使用 `title-subtitle` 类型
- `Vote block 投票按钮组` 为必需核心模块
- `Comparison 对比` 仅在双对象正面对立时使用
- `AI Analysis` 不作为该 pattern 的默认核心模块

## 默认内容顺序

```text
head-to-head：Header → Comparison → Vote block
multi-option：Header → Vote block
```

规则：
- `Header` 位于最上方，用于表达投票主题或提问句
- `head-to-head` 中，`Comparison` 位于 `Header` 与 `Vote block` 之间
- `multi-option` 中，不使用 `Comparison`
- `Vote block` 始终作为最终投票交互区出现

## 使用约束

- 该 pattern 用于“发起投票 / 邀请站队”，不用于“展示投票结果”
- 该 pattern 不用于“推荐对象”或“赛果回顾”
- 候选项之间应属于同一题目语境，不应混入无关对象
- 候选项文案应尽量短，保证在 `Vote block` 中可稳定展示
- 若为双对象投票，`Comparison` 与 `Vote block` 中的对象语义必须一一对应

## 不适用场景

- 已完成投票后展示支持比例或结果反馈
- 需要展示一个或多个推荐对象供浏览
- 已经产生结果的事件总结 / 赛果回顾
- 候选项数量超过 `5`
