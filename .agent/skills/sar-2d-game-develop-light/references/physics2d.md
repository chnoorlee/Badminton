# Physics2D
Sar 引擎 2D 物理：Box2D 初始化、刚体、碰撞器、事件、同步、射线检测。

## 一、初始化
使用前必须先注册 Box2D 再添加物理系统：
```typescript
import { Vector2 } from '@sar-creator/engine/core';
import { Physics2DSystem, Box2DEntry } from '@sar-creator/engine/addon-physics2d';
await Box2DEntry.register();
world.addSystem(Physics2DSystem, { enableEventListener: true });
const physicsSystem = world.getSystem(Physics2DSystem)!;
physicsSystem.gravity = new Vector2(0, -9.8);
```
- 不调用 `Box2DEntry.register()` 物理系统不可用
- `enableEventListener` 必须在初始化时开启
- 重力默认朝 y 负方向

## 二、刚体类型
| 类型 | 用途 | 特点 |
|------|------|------|
| `Static` | 地面、墙壁 | 不受外力 |
| `Dynamic` | 玩家、箱子 | 受外力和碰撞 |
| `Kinematic` | 移动平台 | 不受物理但影响其他物体 |

常用属性：`gravityScale`（重力缩放）、`linearDamping`（线性阻尼）、`angularDamping`（角阻尼）、`fixedRotation`（固定旋转）、`bullet`（防高速穿透）

## 三、碰撞器尺寸
推荐统一通过 `UITransform.boundingBox` 计算：
```typescript
const uiTransform = entity.getComponent(UITransform)!;
const collider = entity.addComponent(BoxCollider2D).resize(1).get(0);
const box = uiTransform.boundingBox;
collider.size.set(box.max.x - box.min.x, box.max.y - box.min.y);
collider.refresh();
```
三种碰撞器：
```typescript
// BoxCollider2D
collider.size.set(width, height);
// CircleCollider2D
circleCollider.radius = Math.min(width, height) / 2;
// PolygonCollider2D（凸多边形，3-8 顶点）
polygonCollider.points = [new Vector2(0, 50), new Vector2(50, 0), new Vector2(0, -50), new Vector2(-50, 0)];
```
设置后必须 `refresh()`。渲染尺寸与碰撞尺寸同步时，碰撞器应基于 `boundingBox` 重新计算。

## 四、碰撞事件与触发事件
### Contact vs Trigger
| 模式 | 特点 | 场景 |
|------|------|------|
| `Contact` | 实体碰撞，产生排斥力 | 墙壁、地面 |
| `Trigger` | 虚体穿透，只触发事件 | 金币、传送点、检测区 |

### 碰撞组合表（高频坑）
| 组合 | ContactEnter | TriggerEnter |
|------|:---:|:---:|
| Contact + Contact | YES | NO |
| Trigger + Trigger | NO | YES |
| Contact + Trigger | **NO** | **NO** |

### 配置示例
```typescript
import { RigidBody2D, RigidBody2DType, BoxCollider2D, Contact2DType, Physics2DContactEvent, Physics2DMaterial } from '@sar-creator/engine/addon-physics2d';
import { GizmoFactor, GizmoPhysics2DCollider } from '@sar-creator/engine/addon-gizmo';
// --- 静态地面（Contact） ---
const ground = world.createEntity(UITransform, SpriteRenderer);
ground.transform.position.set(0, -5, 0);
const groundTrans = ground.getComponent(UITransform)!;
groundTrans.width = 2000; groundTrans.height = 100;
const groundBody = ground.addComponent(RigidBody2D);
groundBody.type = RigidBody2DType.Static;
const groundCollider = ground.addComponent(BoxCollider2D).resize(1).get(0);
const groundBox = groundTrans.boundingBox;
groundCollider.size.set(groundBox.max.x - groundBox.min.x, groundBox.max.y - groundBox.min.y);
groundCollider.refresh();
GizmoFactor.getInstance().createGizmo(world, ground, GizmoPhysics2DCollider);
// --- 动态方块（Contact + 碰撞事件） ---
const box = world.createEntity(UITransform, SpriteRenderer);
box.transform.position.set(0, 5, 0);
const boxTrans = box.getComponent(UITransform)!;
boxTrans.width = 100; boxTrans.height = 100;
const boxBody = box.addComponent(RigidBody2D);
boxBody.type = RigidBody2DType.Dynamic;
const boxCollider = box.addComponent(BoxCollider2D).resize(1).get(0);
const boxBox = boxTrans.boundingBox;
boxCollider.size.set(boxBox.max.x - boxBox.min.x, boxBox.max.y - boxBox.min.y);
boxCollider.material = new Physics2DMaterial({ density: 1.0, bounciness: 0.6, friction: 0.3 });
boxCollider.enableContactEvent = true;
boxCollider.refresh();
box.on(Contact2DType.ContactEnter, (event?: Physics2DContactEvent) => {
  if (event) console.log('碰撞:', event.otherCollider.entity.name, event.points, event.normal);
});
GizmoFactor.getInstance().createGizmo(world, box, GizmoPhysics2DCollider);
// --- 触发区域（Trigger） ---
const triggerZone = world.createEntity(UITransform, SpriteRenderer);
triggerZone.transform.position.set(0, -3, 0);
const triggerTrans = triggerZone.getComponent(UITransform)!;
triggerTrans.width = 500; triggerTrans.height = 50;
const triggerBody = triggerZone.addComponent(RigidBody2D);
triggerBody.type = RigidBody2DType.Static;
const triggerCollider = triggerZone.addComponent(BoxCollider2D).resize(1).get(0);
const triggerBox = triggerTrans.boundingBox;
triggerCollider.size.set(triggerBox.max.x - triggerBox.min.x, triggerBox.max.y - triggerBox.min.y);
triggerCollider.isTrigger = true;
triggerCollider.enableTriggerEvent = true;
triggerCollider.refresh();
triggerZone.on(Contact2DType.TriggerEnter, (event?: Physics2DContactEvent) => {
  if (event) console.log('触发进入:', event.otherCollider.entity.name);
});
```

## 五、物理与渲染同步
- **物理→渲染**：动态刚体由物理系统自动驱动
- **渲染→物理**：手动改 `entity.transform` 后必须 `syncTransform()`

### 传送 / 代码改位置
```typescript
entity.transform.position.set(10, 5, 0);
rigidBody.syncTransform();
rigidBody.resetVelocity();
rigidBody.setAwake(true);
```
### 旋转 / 缩放顺序
```typescript
collider.refresh();                                    // 先刷新碰撞体
entity.transform.rotation.setFromEulerAngle(0, 0, 45); // 再旋转/缩放
entity.transform.scale.set(1, 2, 1);
body.syncTransform();                                   // 最后同步物理
```
### 固定旋转
```typescript
rigidBody.fixedRotation = true; // 防止碰撞翻滚
```

## 六、2D 射线检测
```typescript
import { Vector2, World } from '@sar-creator/engine/core';
import { Physics2DSystem, IRaycast2DResult } from '@sar-creator/engine/addon-physics2d';
const physics2DWorld = world.getSystem(Physics2DSystem)?.getPhysicsWorld();
if (physics2DWorld) {
  const closest: IRaycast2DResult | null = physics2DWorld.raycastClosest(origin, translation);
  const all: IRaycast2DResult[] = physics2DWorld.raycastAll(origin, translation);
}
```
- `origin`：射线起点；`translation`：方向与长度

## 七、常见问题速查
| 问题 | 解决 |
|------|------|
| 刚体不移动 | `type=Dynamic`、`gravity` 已设置、`gravityScale != 0` |
| 碰撞不触发 | 双方有碰撞器、`refresh()`、启用正确事件、碰撞类型一致 |
| Contact+Trigger 混合不触发 | 两者混用不触发任何事件 |
| 传送后位置不对 | `syncTransform()` + `resetVelocity()` + `setAwake(true)` |
| 角色碰撞后翻滚 | `fixedRotation = true` |
| 旋转后碰撞体异常 | 先 `refresh()` → 再旋转/缩放 → 再 `syncTransform()` |
