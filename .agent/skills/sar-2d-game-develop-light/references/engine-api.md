# SAR 2D Game API Reference
> 本文档仅作 Sar 引擎 2D 常用 API 的**签名确认和纠错**使用，重点标注不明显的属性/方法。

## @sar-creator/engine/core
#### Entity
```typescript
class Entity {
  name: string;
  readonly transform: Transform;
  addChild(child: Entity): void;
  createChild(): Entity;
  createChild(components: ComponentClassType[]): Entity;
  createChild(...components: ComponentClassType[]): Entity;
  getChildByName(name: string): Entity | undefined;
  removeFromParent(): void;
  addComponent<T extends ComponentBase>(component: ComponentClassType<Function, T>): T;
  getComponent<T extends ComponentBase>(component: ComponentClassType<Function, T>): T | undefined;
  hasComponent(componentClass: ComponentClassType): boolean;
  removeComponent(componentClass: ComponentClassType): void;
  addScript<T extends Script>(type: Class<T, [Entity]>, values?: Partial<T>): this;
  getScript<T extends Class<Script>>(type: T): InstanceType<T> | undefined;
  removeScript(type: Class<Script>): void;
  clone(): Entity;
  destroy(): void;
  disable(): void;
  enable(): void;
  on<T extends EventMessage>(type: SystemEventType | string, callback: EventCallback<T>): void;
  off<T extends EventMessage>(type: SystemEventType | string, callback: EventCallback<T>): void;
}
```
#### World
```typescript
class World {
  readonly engine: Engine;
  readonly rootEntities: Entity[];
  currentScene: Entity | undefined;
  useDefaultScene(): Entity;

  createEntity(): Entity;
  createEntity(components: ComponentClassType[]): Entity;
  createEntity(name: string, components: ComponentClassType[]): Entity;
  createEntity(name?: string | ComponentClassType, ...components: ComponentClassType[]): Entity;
  removeEntity(entity: Entity): number;

  addSystem<T extends ComponentSystem>(type: Class<T, [World]>, values?: Partial<T>): this;
  hasSystem(type: Class<ComponentSystem>): boolean;
  getSystem<T extends Class<ComponentSystem>>(type: T): InstanceType<T> | undefined;
}
```
#### Script
```typescript
abstract class Script {
  readonly world: World;
  readonly entity: Entity;
  enabled: boolean;
  onStart?(): void;
  onUpdate?(delta: number, time: number): void;
  onDestroy?(): void;
  onEnable?(): void;
  onDisable?(): void;
}
```
#### Transform
```typescript
class Transform extends NativeComponentBase {
  position: Vector3;
  scale: Vector3;
  rotation: Quaternion;
  rotationEuler: EulerDegree; // 角度制

  setPosition(x: number, y: number, z: number): void;
  setScale(x: number, y: number, z: number): void;
  setRotationEuler(x: number, y: number, z: number, order?: EulerOrder): void;
  translateOnX(distance: number): this;
  translateOnY(distance: number): this;
  translateOnZ(distance: number): this;
  rotateX(angle: number): this; // 角度制
  rotateY(angle: number): this;
  rotateZ(angle: number): this;
}
```
#### Camera
```typescript
class Camera extends NativeComponentBase {
  kind: CameraKind;
  clearMode: CameraClearMode;
  uiRenderMode: CameraUIRenderMode;
  priority: number;
  visibility: number;
  backgroundColor: Color;
  viewport: Vector4;
  fov: number;
  orthoHeight: number;

  screenToViewportPoint(point: IVector2 | IVector3, out?: Vector2): Vector2;
  viewportPointToRay(point: IVector2 | IVector3, out?: Ray): Ray;
  screenPointToRay(point: IVector2 | IVector3, out?: Ray): Ray;
  worldToScreen(worldPos: Vector3, out?: Vector2): Vector2;
}
```
#### UITransform
```typescript
class UITransform extends NativeComponentBase {
  width: number;
  height: number;
  get boundingBox(): Box3; // 2D 世界中的包围盒
  raycast(raycaster: Raycaster, intersects: IIntersection[]): void;
}
```
#### UICanvas
```typescript
class UICanvas extends NativeComponentBase {
  static screenToUICoordinate(world: World, screenPos: Vector2, out: Vector2): void;
}
```
#### LayerList
```typescript
enum LayerList {
  UI2D = 1073741824,
  Default = 33554432,
}
// 可按需拓展，自定义层级数值需 < 10000；不同层可位运算组合
```
#### LabelRenderer（成品 UI 应按用途使用完整排版与表现参数）
```typescript
class LabelRenderer extends UIRendererBase {
  text: string;
  fontSize: number;
  lineHeight: number;
  color: Color;
  align: LabelAlign;
  verticalAlign: LabelVerticalAlign;
  overFlow: LabelOverFlow;
  weight: LabelWeight;
  font: TTFontResource | BMFontResource | SystemFontResource | null;
  enableShadow: boolean;
  shadowColor: Color;
  shadowOffset: Vector2;
  shadowBlur: number;
  enableOutline: boolean;
  outlineColor: Color;
  outlineWidth: number;
  isItalic: boolean;
  isUnderline: boolean;
  underlineHeight: number;
  letterSpacing: number;
}
class SystemFontResource {
  constructor(fontFamily: string); // 默认传 'sans-serif'，不要传带逗号/引号的 CSS font-family 回退链
}
```
#### 枚举速查
```typescript
enum SizeMode { Custom = 0, Raw = 2 }
enum LabelAlign { Left = 0, Center = 1, Right = 2 }
enum LabelVerticalAlign { Top = 0, Center = 1, Bottom = 2 }
enum LabelOverFlow { None = 0, Clamp = 1, ResizeHeight = 2 }
enum LabelWeight { Normal = 0, Bold = 1 }
enum CameraClearMode { Skybox = 0, SolidColor = 1, DepthOnly = 2, Nothing = 3 }
enum CameraKind { Perspective = 0, Orthographic = 1 }
enum CameraUIRenderMode { DesignMode = 0, SceneMode = 1 }
enum SystemEventType { TouchStart, TouchMove, TouchEnd, TouchCancel }
enum TextureWrapping { Repeat, ClampToEdge, MirroredRepeat }
```
#### Texture2D（UV 变换，模板未直接使用）
```typescript
class Texture2D extends Texture {
  constructor(data: ImageDataSource | ImageResource, options?: ITextureOptions);
  offset: Vector2;           // UV 偏移，默认 (0, 0)
  size: Vector2;             // UV 尺寸比例，默认 (1, 1)；>1 平铺，<1 放大
  center: Vector2;           // 旋转中心，默认 (0, 0)
  rotation: number;          // 弧度，默认 0
  updateUvMatrix(): void;    // 修改参数后必须调用
  wrapU: TextureWrapping;
  wrapV: TextureWrapping;
}
interface ITextureOptions {
  originBottomLeft?: boolean; // 默认 false
  premulAlpha?: boolean;
}
```
#### SpriteAnimation / SpriteAtlas
```typescript
class SpriteAnimation extends NativeComponentBase {
  spriteAtlas: SpriteAtlas | undefined;
  play(): void;
  stop(): void;
  wrapMode: AnimationWrapMode;
  speed: number;
  frameRate: number;
  playOnload: boolean;
  duration: number;
}
enum AnimationWrapMode { Loop, Once, ClampWhenFinished }
class SpriteAtlas extends Resource {
  constructor(texture: Texture, spriteSheet: SpriteKeyframeValueType[]);
}
```
#### 数学类型
```typescript
class Vector2 { x: number; y: number; set(x, y): this; normalize(): this; multiplyScalar(v): this; clone(): Vector2; }
class Vector3 { x: number; y: number; z: number; constructor(x?, y?, z?); set(x, y, z): this; clone(): Vector3; normalize(): this; length(): number; }
class Quaternion { x: number; y: number; z: number; w: number; setFromEulerAngle(x, y, z): this; }
class Color {
  r: number; g: number; b: number; a: number;
  static readonly black: Readonly<Color>;
  static readonly white: Readonly<Color>;
  constructor(hex: number);
  constructor(r: number, g: number, b: number, a?: number);
  set(r, g, b, a?): this;
  clone(): Color;
}
```
---

## @sar-creator/engine/addon-ui
```typescript
class Button extends ComponentBase {
  interactable: boolean;
  transition: Transition;
  normalColor: Readonly<Color>;
  pressedColor: Readonly<Color>;
  disabledColor: Readonly<Color>;
  normalSprite: SpriteFrame | undefined;
  pressedSprite: SpriteFrame | undefined;
  disabledSprite: SpriteFrame | undefined;
  duration: number;
  zoomScale: Vector2;
}
enum ButtonEvent { Click = "click" }
enum Transition { NONE = 0, COLOR = 1, SPRITE = 2, SCALE = 3 }
```
---

## @sar-creator/engine/addon-input
```typescript
class TouchEventMessage extends EventMessage {
  touch?: Touch;
  getChangedTouches(): Touch[];
  getAllTouches(): Touch[];
}
class Touch {
  target?: Entity;
  getPosX(): number;
  getPosY(): number;
  getScreenPos(out: Vector2, pixelRatio: number): Vector2;
  getDelta(out: Vector2): void;
  getID(): number;
}
class TouchInput {
  on(type: SystemEventType, callback: EventCallback<TouchEventMessage>): void;
  off(type: SystemEventType, callback: EventCallback<TouchEventMessage>): void;
  getAllTouches(): Touch[];
}
```
---

## @sar-creator/engine/addon-resource
```typescript
function loadImage(url: string): Promise<HTMLImageElement | undefined>;
```
---

## @sar-creator/engine/addon-physics2d
#### Box2DEntry / Physics2DSystem
```typescript
const Box2DEntry: IPhysics2DEntry;
Box2DEntry.register(): Promise<void>; // 使用前必须调用
class Physics2DSystem extends ComponentSystem {
  enabled: boolean;
  gravity: IVector2;
  allowSleep: boolean;
  readonly fixedTimeStep: number;
  readonly enableEventListener: boolean; // 初始化时开启，不允许动态改
  getPhysicsWorld(): IPhysics2DWorld | undefined;
}
```
#### RigidBody2D
```typescript
class RigidBody2D extends ComponentBase {
  type: RigidBody2DType;
  gravityScale: number;
  linearDamping: number;
  angularDamping: number;
  fixedRotation: boolean;
  bullet: boolean;
  allowSleep: boolean;
  awakeOnLoad: boolean;
  setAwake(value: boolean): void;
  getLinearVelocity(): IVec2Like;
  setLinearVelocity(value: Vector2): void;
  getAngularVelocity(): number;
  setAngularVelocity(value: number): void;
  resetVelocity(): void;
  applyForce(force: IVec2Like, point: IVec2Like, wake: boolean): void;
  applyForceToCenter(force: IVec2Like, wake: boolean): void;
  applyTorque(torque: number, wake: boolean): void;
  applyLinearImpulse(impulse: IVec2Like, point: IVec2Like, wake: boolean): void;
  applyLinearImpulseToCenter(impulse: IVec2Like, wake: boolean): void;
  applyAngularImpulse(impulse: number, wake: boolean): void;
  syncTransform(): void;
  setWorldRotationTranslation(eulerAngleZ: number, translation: IVec2Like): void;
}
enum RigidBody2DType { Dynamic = 0, Static = 1, Kinematic = 2 }
```
#### Collider2D
```typescript
abstract class Collider2D extends BufferComponentBase {
  offset: Vector2;
  isTrigger: boolean;
  enableContactEvent: boolean;
  enableTriggerEvent: boolean;
  material: Physics2DMaterial | undefined;
  tag: number;
  refresh(): void; // 修改后必须调用
}
class BoxCollider2D extends Collider2D { size: Vector2; }
class CircleCollider2D extends Collider2D { radius: number; }
class PolygonCollider2D extends Collider2D { points: Vector2[]; /* 凸多边形，3-8 顶点 */ }
class Physics2DMaterial extends JsDataResourceBase {
  density: number;   // [0, +∞]，默认 1.0
  bounciness: number; // [0, 1]，默认 0
  friction: number;   // [0, 1]，默认 0.6
}
```
#### 事件
```typescript
enum Contact2DType {
  ContactEnter = "ContactEnter2D",
  ContactExit = "ContactExit2D",
  ContactStay = "ContactStay2D",
  TriggerEnter = "TriggerEnter2D",
  TriggerExit = "TriggerExit2D",
}
class Physics2DContactEvent extends EventMessage {
  otherCollider: Collider2D;
  points?: IVec2Like[];
  normal?: IVec2Like;
  speed?: number;
}
```
---

## @sar-creator/engine/addon-audio
```typescript
class AudioSource extends ComponentBase {
  playOnLoad: boolean;
  clip: AudioClip | null;
  loop: boolean;
  volume: number;
  mute: boolean;
  play(): void;
  stop(): void;
  pause(): void;
}
class AudioClip extends JsDataResourceBase {
  constructor(source: HTMLAudioElement | AudioResource);
  dispose(): void;
}
class AudioListener extends ComponentBase {}
class AudioSystem extends ComponentSystem {}
```
