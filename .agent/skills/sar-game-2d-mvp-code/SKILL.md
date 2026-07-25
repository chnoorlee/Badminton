---
name: sar-game-2d-mvp-code
description: 用于按技术规范实现小游戏代码，覆盖主舞台架构、坐标系、镜头设计、动态/静态对象、物理碰撞、输入事件、资源使用、音效、重开重置与工程规范。使用场景：`MVP.md`、`ui.json`、`asset-list.json` 已准备完成，开始编写或组织游戏代码时。不要用于：前置方案设计、UI 骨架填充、素材清单与正式素材生产或视觉抛光时。
---

# 小游戏 MVP 开发技术注意事项

## 游戏主舞台
所有主舞台内容必须挂在 `mainScript` 的 `stageRootEntity` 下，子实体层级必须为 `LayerList.Default`。
> **严禁将主舞台内容挂到 UI2D 或 Background，否则渲染顺序错误。**

### 主舞台 / UI / 背景边界
- **Stage**：角色、敌人、子弹、掉落物、场内特效、飘字、跟随场内对象的状态条
- **UI2D / ui.json**：HUD、按钮、开始层、结算层、提示层
- **Background**：纯背景氛围
- 禁止：HUD / 开始按钮 / 结算按钮放进 `stageCanvasEntity`；角色 / 敌人 / 投射物 / 掉落物放进 UI2D；主玩法对象放进 Background

### 坐标基准与舞台范围
- 单位像素，坐标基准为舞台中心 `(0, 0)`
- 可视区域：`__GAME_WIDTH__ x __GAME_HEIGHT__`
- 舞台范围：`[-W/2, W/2] x [-H/2, H/2]`（W/H = GAME_WIDTH/HEIGHT）
- 缓冲区可扩展到舞台范围 1.5 倍
- 游戏内容集中在屏幕中段，避开顶部 HUD 与底部操作区

### 玩家活动区
- 通常为屏幕可见区域的一个矩形
- 根据游戏类型划定具体范围
- 不允许把关键生成点放在常驻按钮正下方
- 拖拽 / 点击需求需避开摇杆 / 主按钮交互区

### 镜头设计
- 默认固定镜头：优先保证核心玩法区域完整可见
- 仅在玩法明确需要滚动 / 跟随时启用跟随，不默认做跟随
- 若启用跟随：必须约束主舞台常驻交互对象位置，避免触摸区、关键可点击对象跑出可见区；设计生成点、活动区、危险区时按最终镜头策略一起检查
- HUD / 开始层 / 结算层 / 提示层始终在 `UI2D`，不跟随镜头

### 动态 / 静态对象规则
- **静态对象**：初始化时创建（地形、静态障碍、棋盘等）
- **动态对象**：实时生成，需要生成 / 销毁 / 回收策略
  - 敌人 / 动态障碍：从生成区进入，活动区内运动或攻击，离场销毁
  - 掉落物：事件触发点或敌人死亡点附近生成，仅在玩家可达区域
  - 投射物：从发射点产生，沿既定方向或轨迹移动，命中或出界销毁
  - 特效 / 飘字：附着事件点或对象挂点，播放完销毁
- 补充：动态对象必须有统一创建入口与销毁入口；同类对象集中管理，不散落；销毁时同步清理事件、计时器、引用；高频对象优先复用，低频对象可销毁重建

### 运动、碰撞与层级
- 每类对象应定义基本运动方式与生命周期结束条件
- 碰撞范围不默认等于表现尺寸，可按玩法单独收缩 / 扩展
- 主舞台渲染顺序：**自顶向下，越晚添加越晚渲染，层级越高**
- 不同层级之间的对象可互相碰撞

### 空间约束
- 不允许对象直接生成在玩家安全区或不可达区域
- 动态对象生成时应满足最小间距，避免重叠或贴脸出生

---

## 架构决策
尽可能把核心逻辑写在 `mainScript`，避免散落。辅助模块（`resource-manager` / `ui-manager` / `sound-manager` 等）负责资源加载、UI 管理、音效等辅助功能。

### 最小代码结构要求
- `mainScript`：场景初始化、主舞台挂载、生命周期调度
- 输入处理：集中管理，不散落
- 运行时更新：统一 update 入口
- 动态对象：统一创建 / 销毁 / 回收管理
- 结算与重开：独立处理，不混进普通 update 分支

---

## 视觉元素映射
| 美术元素 | Sar 组件 |
|---|---|
| 背景图 | `SpriteRenderer` + `UITransform` |
| 主舞台对象 | `Entity` + `SpriteRenderer` / `LabelRenderer` + `UITransform` + 物理组件 + `SystemEventType` |
| UI 面板 | `ui.json` 结构 + 事件绑定 |
| 按钮交互 | `Button` 组件 + 事件监听 |

> 所有 `Entity` 必须有 `UITransform`，否则渲染错误。
> `SpriteRenderer` 未设置 `spriteFrame` 则不可见。

### 资源与视觉实现
编码必须以 `src/game-art/asset-list.json` 作为资源契约：

- `raster_image`：使用清单中的 `id`、`size`、`uri` 加载和渲染图片；不得在代码中临时猜测素材尺寸或硬编码不存在的资源 id。
- `sprite_animation`: 使用Sar的 `SpriteAnimation` 组件，不要自己实现一套序列帧动画。
- `canvas_image`：保持程序化绘制，用于规则驱动素材、UI 底层结构、路径、粒子、拖尾、动态特效等。
- 碰撞范围、点击范围、布局尺寸优先依据玩法需要和 `asset-list.json.size` 设置，不默认等于图片可见轮廓。

---

## 物理系统
- 只有确实需要物理求解的对象才挂刚体 / 碰撞器
- 同一类碰撞响应集中管理
- 参考 `sar-2d-game-develop-light` 的 `references/physics2d.md`、`references/engine-api.md`
- 设置 collider 时必须同步设置碰撞体大小
- 第一版建议碰撞体带 gizmo：
```typescript
GizmoFactor.getInstance().createGizmo(world, ground, GizmoPhysics2DCollider);
```

---

## 音效与背景音乐
- 音效基于 Tone.js 实时方案，统一在 `sound-manager` 编写
- 背景音乐基于引擎音频系统；框架已实现，只需在 `sound-manager` 替换 `MVP.md` 召回的素材 url

---

## 输入事件
- 作用域分全局与对象级：
  - 全局：统一通过 `InputSystem` 管理输入能力；默认按移动端优先，不开启键盘。只有用户明确要求 PC / 双端键盘控制时，才使用 `inputSystem?.keyboardInput`（监听 `SystemEventType.KeyDown` / `KeyUp`）
  - 对象级：带 `UITransform` 的对象自身监听 `SystemEventType`（PC 鼠标与移动端触摸统一用 `SystemEventType.TouchXXX`，不再用 `MouseXXX`）
  - 特殊：`Button` 天生支持点击，监听 `ButtonEvent.Click`
- 摇杆组件已内置事件处理，使用时通过 `getDirection()` 获取方向
- 通过 touch 获取的屏幕坐标，必须经项目中已有的 `windowPositionToWorldPosition` 转换为世界坐标后再使用，**禁止直接使用屏幕坐标**
- `template-2d` 默认将该函数定义在 `src/game-code/mainScript.ts`；若当前项目已抽到 `common/util.ts` 等公共模块，则沿用现有路径，不要重复实现
- 该函数签名统一视为：`windowPositionToWorldPosition(engine, windowX, windowY)`
```typescript
const worldPosition = windowPositionToWorldPosition(this.world.engine, windowX, windowY);
```

---

## 重开 / 重置规范
重开时必须显式重置：游戏主状态 / 分数 / 时间 / 进度等核心数值 / 动态实体 / 计时器 / 调度器 / 输入状态 / 结算标记

要求：
- 禁止"重新创建一批对象但不清理旧引用"
- 重开后不得出现重复监听、重复生成、残留实体、残留计时器
- 结算进入重开时，旧局数据不得泄漏到新局

---

## 工程规范约束
增量开发，必须先读取并遵守：`package.json`、`tsconfig.json`、`src/game-code/` 下已有框架代码、`sar-2d-game-develop-light` 相关专题（API / 输入 / 渲染 / 物理 / 音频 / 避坑）

要求：
1. 代码风格对齐仓库现有实现，不自由发挥
2. 禁止臆造 API、类型、字段、路径、资源、Sar 接口
3. 优先复用现有类型、工具函数、组件、封装
4. 只做与当前任务直接相关的最小改动，禁止无关重构
5. 非必要不新增抽象层，不随意移动文件 / 改路径 / 改公共接口
6. 关键状态流转与复杂规则判断处必须写注释
7. 禁止遗留无用调试日志、临时 TODO、废弃分支代码
8. 编码需遵守 typecheck，禁止遗留 type error
9. 完成编码后必须主动执行校验：typecheck
10. 校验失败先分析根因再最小修复，不盲改
11. 旋转统一采用**角度制**
12. 注册输入事件不要用 `touchstart`，采用 `SystemEventType.XXX`
