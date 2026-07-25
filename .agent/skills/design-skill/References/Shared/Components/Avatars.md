# Avatars

## 用途
用于展示用户、角色、队伍或对象头像。

## base

```
inline-flex items-center justify-center overflow-hidden rounded-full
```

image:
- `object-fit: cover`

border:
-  默认使用 `0.5px` border

## Types

| type | 说明 |
| --- | --- |
| `normal` | 常规头像 |
| `badge` | 带标识头像 |
| `loading` | 加载态头像 |
| `fallback` | 兜底默认头像，无图片资源时使用 |


## Structure

### normal

| structure | 说明 |
| --- | --- |
| `container` | 必需，头像外层容器，圆形裁切 |
| `image` | 必需，头像图片内容 |

### badge

| structure | 说明 |
| --- | --- |
| `container` | 必需，头像外层容器，圆形裁切 |
| `image` | 必需，头像图片内容 |
| `badge` | 必需，头像右下角标识 |

### loading

| structure | 说明 |
| --- | --- |
| `container` | 必需，头像外层容器，圆形裁切 |
| `loading-placeholder` | 必需，加载中的默认占位内容 |

### fallback

| structure | 说明 |
| --- | --- |
| `container` | 必需，头像外层容器，圆形裁切 |
| `placeholder-avatar` | 必需，默认占位头像图形 |


## Styles

| type       | Figma 样式      | 说明          | background  | border        | extra                 |
| ---------- | ------------- | ----------- | ----------- | ------------- | --------------------- |
| `normal`   | `Normal`      | 常规图片头像      | `BgDefault` | `LineDefault` | `none`                |
| `badge`    | `ID`          | 头像右下角带标识    | `BgDefault` | `LineDefault` | `badge`               |
| `loading`  | `Loading`     | 加载态头像       | `BgPrimary` | `LineDefault` | `loading-placeholder` |
| `fallback` | `Placeholder` | 无图片资源时的默认头像 | `BgDefault` | `LineDefault` | `placeholder-avatar`  |

## Sizes

当前节点中这 4 类头像均展示了同一组尺寸梯度：

| size | Width | Height | Radius | 说明 |
| --- | --- | --- | --- | --- |
| `16` | `16px` | `16px` | `radius.full` | 超小头像 |
| `20` | `20px` | `20px` | `radius.full` | 小头像 |
| `24` | `24px` | `24px` | `radius.full` | 小头像 |
| `32` | `32px` | `32px` | `radius.full` | 默认小尺寸头像 |
| `36` | `36px` | `36px` | `radius.full` | 中小头像 |
| `40` | `40px` | `40px` | `radius.full` | 默认中尺寸头像 |
| `48` | `48px` | `48px` | `radius.full` | 中大头像 |
| `56` | `56px` | `56px` | `radius.full` | 大头像 |
| `64` | `64px` | `64px` | `radius.full` | 大头像 |
| `72` | `72px` | `72px` | `radius.full` | 超大头像 |

## Rules

| item        | 规则                                               |
| ----------- | ------------------------------------------------ |
| `shape`     | 圆形头像                                             |
| `image fit` | `object-fit: cover`                              |
| `normal`    | 使用真实头像图片                                         |
| `badge`     | 在头像右下角叠加标识，优先使用预置 badge asset                    |
| `loading`   | 图片加载中时使用，默认填充背景色 `BgPrimary`                     |
| `fallback`  | 图片缺失、加载失败或无资源时使用，优先使用预置 placeholder asset        |
| `size`      | `badge / loading / fallback` 与对应 `normal` 保持相同尺寸 |

## Assets

`path` 默认相对于当前 skill 根目录解析。

| asset | 用途 | path | 备注 |
| --- | --- | --- | --- |
| `badge-check-yellow` | badge 默认标识资源 | `Assets/Avatar/badge-check-yellow.svg` | 预置资源，优先使用 |
| `badge-check-blue` | badge 默认标识资源 | `Assets/Avatar/badge-check-blue.svg` | 预置资源，优先使用 |
| `badge-check-pink` | badge 默认标识资源 | `Assets/Avatar/badge-check-pink.svg` | 预置资源，优先使用 |
| `placeholder-default` | fallback 默认头像资源 | `Assets/Avatar/placeholder-default.png` | 预置资源，优先使用 |

## Badge

| item  | 规则                                                                     |
| ----- | ---------------------------------------------------------------------- |
| 位置    | 右下角                                                                    |
| 相对头像  | 叠加在头像容器之上                                                              |
| 尺寸    | 头像尺寸在 24px及以下时 为 8px；头像尺寸在32px ~40px之间时 为 12px；头像尺寸在40px以上时 为 16px     |
| 资源    | 使用 `badge-check-yellow / badge-check-blue / badge-check-pink` 预置 asset |
| 是否可自绘 | 优先使用预置资源，不满足需求再自绘                                                      |


## Loading

| item       | 规则                 |
| ---------- | ------------------ |
| 使用场景       | 图片加载中              |
| 内容         | 使用纯色圆形占位，不展示真实图片内容 |
| shape      | `circle`           |
| background | `BgPrimary`        |
| 是否依赖真实图片   | 否                  |
| 是否依赖预置资源   | 否                  |


## Fallback

| item  | 规则                               |
| ----- | -------------------------------- |
| 使用场景  | 图片资源缺失、加载失败、无可用头像资源              |
| 内容    | 使用默认占位头像资源 `placeholder-default` |
| shape | `circle`                         |
| size  | 与对应头像尺寸保持一致                      |
| 是否可自绘 | 否，优先使用预置资源                       |




## 使用规则

| 场景               | 建议            |
| ---------------- | ------------- |
| 用户 / 角色 / 队伍头像展示 | 使用 `Avatars`  |
| 需要展示账号 / 身份标识 | 使用 `badge` |
| 图片加载中 | 使用 `loading` |
| 无图片资源时 | 使用 `fallback` |
| 需要表达身份主体时        | 优先使用头像        |
| 非头像类图标展示         | 不使用 `Avatars` |
