# 2D Tween 动效范式

template-2d 默认内置 `src/game-code/common/motion-manager.ts`，基于 `@tweenjs/tween.js` 统一管理一次性 UI / 实体动效。production 代码应优先复用 `MotionManager`，只有模板缺失能力时才在业务侧局部扩展。

## 适用范围

| 场景 | 推荐方式 |
|---|---|
| 场景、HUD、弹层淡入淡出 | `motionManager.fadeIn` / `fadeOut` |
| 开始按钮、结算面板、升级弹层入场 | `motionManager.popIn` |
| 分数、收集、升级、按钮点击强调 | `motionManager.pulse` |
| 奖励飞向 HUD、提示条位移 | `motionManager.moveTo` |
| 受击、错误选择、危险提示 | `motionManager.shake` |
| 循环呼吸、漂浮、旋转 | `onUpdate(delta, time)` 中用 `Math.sin/cos` 直驱 |
| 跟随目标、拖拽、摇杆移动 | 业务状态 + damping / 速度积分，不用 Tween |

## 使用约定

1. `MotionManager.update()` 必须在 `mainScript.onUpdate()` 调用。template-2d 已默认接入。
2. 场景重开、大状态切换或销毁大量实体前，调用 `motionManager.removeAll()` 或停止关联 tween，避免回调继续操作旧实体。
3. Tween 时间使用毫秒；引擎 `onUpdate(delta, time)` 的 `delta/time` 是秒。
4. Tween `onUpdate` 直接写 `entity.transform.position/scale` 或 renderer `color.a`，不要另建一套影子状态后忘记同步。
5. 按钮 hover/press 反馈优先使用引擎 `Button` 的 `Transition.SCALE`，不要用 Tween 重写按钮基础按压态。

## 常用代码

```typescript
import { MotionManager } from './common/motion-manager';

class MainScript extends Script {
  motionManager = new MotionManager();

  onUpdate(): void {
    this.motionManager.update();
  }

  showResultPanel(panel: Entity): void {
    this.motionManager.fadeIn(panel, { durationMs: 180 });
    this.motionManager.popIn(panel, { durationMs: 220, from: 0.86, to: 1 });
  }

  hideOverlay(overlay: Entity): void {
    this.motionManager.fadeOut(overlay, { durationMs: 160, disableOnComplete: true });
  }

  onScoreChanged(scoreLabel: Entity): void {
    this.motionManager.pulse(scoreLabel, { durationMs: 180, to: 1.12 });
  }

  onInvalidAction(target: Entity): void {
    this.motionManager.shake(target, { amplitude: 10, durationMs: 240 });
  }
}
```

## Button 默认反馈

```typescript
import { Button, Transition } from '@sar-creator/engine/addon-ui';

const button = buttonEntity.getComponent(Button)!;
button.transition = Transition.SCALE;
button.duration = 0.08;
button.zoomScale.set(0.96, 0.96);
```

可见可点击按钮默认都要有缩放反馈。透明 hitbox、棋盘格、disabled 按钮、或已由专用 sprite/color 状态表达反馈的控件可以例外，但要在代码或资产消费记录里说明原因。

## 常见错误

- 不要用 `setTimeout` / `setInterval` 分散实现补间；这会在暂停、重开、销毁实体时留下难排查的回调。
- 不要让 tween 持续修改已隐藏或已销毁实体；切换场景时要停止或 `removeAll()`。
- 不要对 UI 单图做非等比 scale 来凑布局；Tween 缩放应保持 `scaleX === scaleY`。
- 不要用 Tween 接管拖拽或持续跟随目标的位置；目标持续变化时用实时计算或 damping。
