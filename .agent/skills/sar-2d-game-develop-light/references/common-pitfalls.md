# Common Pitfalls
高频问题排查。物理相关见 `physics2d.md`；音频相关见 `audio.md`。

## 一、初始化与生命周期
### 1.1 `onStart()` 中做耗时操作
- `onStart()` 只做轻量同步初始化，耗时任务放 `async init()`
- `onUpdate()` 需空值判断
```typescript
class GameScript extends Script {
  private inited = false;
  public onStart(): void { void this.init(); }
  private async init(): Promise<void> {
    // 加载资源、构建场景
    this.inited = true;
  }
  public onUpdate(): void { if (!this.inited) return; }
}
```
### 1.2 `onUpdate()` 访问未初始化对象
排查：对象是否在 `init()` 后才赋值、脚本是否已完成初始化、是否缺空值判断

### 1.3 `addScript()` 返回值
`entity.addScript()` 返回的是 `Entity`，不是 `Script`：
```typescript
entity.addScript(PlayerController, { speed: 10 });
const controller = entity.getScript(PlayerController);
```

## 二、输入与事件
### 2.1 直接使用屏幕坐标
必须用 `UICanvas.screenToUICoordinate` 转换；不要自己写坐标转换逻辑

### 2.2 事件类型使用错误
禁止监听 `touchstart`；对象级触摸用 `SystemEventType.TouchStart`；按钮用 `ButtonEvent.Click`

### 2.3 对象级触摸不触发
排查：`UITransform` 是否存在、宽高是否设置、是否被遮挡、`InputSystem` 是否注册

### 2.4 `TouchEnd`/`TouchCancel` 数据不稳定
稳定数据应来自 `TouchStart` / `TouchMove`

### 2.5 全屏透明交互区遮挡对象点击
全屏 container 会消费所有触摸事件；拆成局部区域或避开对象交互区

## 三、渲染与 UI
### 3.1 节点不可见
排查：是否加入 Scene/Root、`spriteFrame` 是否设置、相机 `visibility` 是否包含该层、相机 Z 轴位置

### 3.2 Button 无法响应
排查：`InputSystem` 是否注册、`UITransform` 是否存在、`SpriteRenderer` 是否存在、是否被遮挡

### 3.3 `UITransform` 缺失
后果：无尺寸、点击区域异常、`boundingBox` 无法使用、2D 输入与渲染都可能异常

### 3.4 旋转单位混用
`entity.transform.rotation.setFromEulerAngle()` 角度制；`Texture2D.rotation` 弧度制
```typescript
entity.transform.rotation.setFromEulerAngle(0, 0, 45);
texture.rotation = Math.PI / 4;
```

### 3.5 动态纹理修改后无效果
排查：是否调用 `texture.updateUvMatrix()`；`wrapU`/`wrapV` 是否与目标效果匹配

## 四、快速排查清单
1. **对象创建**：是否加入 Scene/Root，关键组件是否已挂载
2. **初始化完成**：是否把耗时逻辑塞进 `onStart()`，`onUpdate()` 是否做空值判断
3. **输入链路**：`InputSystem` 是否注册，是否用 `SystemEventType`/`ButtonEvent.Click`，是否缺 `UITransform`
4. **渲染链路**：`spriteFrame` 是否设置，相机层级/`visibility` 是否匹配，动态纹理是否 `updateUvMatrix()`
5. **物理链路**：`Box2DEntry.register()` 是否调用，collider 是否 `refresh()`，事件模式是否匹配，是否 `syncTransform()`
6. **音频链路**：mp3 是否在 `asset-list.json` 注册，非循环音效 entity 是否及时清理
