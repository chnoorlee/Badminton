# Canvas 2D 使用规范（H5 + 小程序）

当需求涉及持续动画、粒子/轨迹、游戏循环、复杂图表、Canvas 事件坐标换算、Canvas 与 overlay UI 叠层交互时，必须加载并遵循本文件。

> opencard 例外：如果当前场景是自定义 Feed 卡 / `opencard/`，以 `${SKILL_DIR}/references/opencard/opencard.md` 和 `taro-dsl.md` 的交互硬约束为准。opencard 可保留点击、tap、touch start/end 等离散交互，但不得生成或运行 Canvas 的拖拽移动、滑动、跟手绘制、全局 `touchmove` / `mousemove` / `pointermove` 监听；本文件中涉及 move/drag 的游戏写法不适用于 opencard。

## 0. 小游戏优先复用模板工具

生成打飞机、躲避、拖拽移动、持续射击等 Canvas 小游戏时，优先使用模板内置工具 `src/lib/canvas-game.ts`：

- `useCanvas2D()`：统一处理 `Taro.createSelectorQuery()`、`ctx`、画布区域缓存、初始化重试与失败态
- `useFrameScheduler()`：统一处理 `requestAnimationFrame` / `setTimeout` fallback 与清理
- `toCanvasPoint()`：基于缓存的 `canvasRectRef.current` 做触摸/鼠标坐标换算
- `GAME_ONE_SCREEN_CLASS` / `GAME_STAGE_CLASS` / `GAME_CANVAS_FILL_CLASS`：一屏游戏布局类，避免页面出现滚动条
- `GAME_OVERLAY_PASSTHROUGH_CLASS` / `GAME_OVERLAY_INTERACTIVE_CLASS`：overlay 事件透传与按钮可点区域类

页面/组件仍需自行保存业务状态，但长生命周期逻辑必须读 `gameStateRef.current`、`targetRef.current` 等 ref；UI 显示条件必须读 React state。拖拽类游戏必须把最新触点写入 `targetRef.current`，渲染循环从 ref 读取目标位置，禁止只在事件回调里临时改 state 后依赖下一帧自然同步。

Canvas 小游戏页面默认必须在一屏内完成，不要把整页放进 `ScrollView`，也不要把排行榜、说明、按钮堆到画布下方造成滚动。将开始菜单、暂停、结算、排行榜、操作提示做成 Canvas 上方 overlay 或固定在同一个 `game-stage` 内；内容过多时优先压缩文案/改成弹层/分页，不牺牲一屏操作。

需要“按键操作”的小游戏（如俄罗斯方块、贪吃蛇、平台跳跃、射击）必须提供小程序可用的屏幕按键：上、下、左、右及必要动作键（旋转、发射、跳跃、暂停等）都要显式渲染为可点击/可触摸控件，热区不小于 44px。

## 1. 先判断是否真的需要 Canvas

- 只有在以下场景优先选择 Canvas：持续动画、粒子/轨迹、游戏循环、复杂图表、CSS 难以表达的动态图形
- 普通装饰图形、静态卡片、简单进度条、按钮与图标优先使用 `View` + Tailwind / 现有 UI 组件
- 若使用 Canvas，必须同时考虑 H5 与小程序两端的初始化、事件坐标、尺寸、降级方案，不能按浏览器 DOM 思路直接生成

## 2. 统一通过 Taro 查询 Canvas，不要直接依赖 DOM API

- **无论 H5 还是小程序环境，获取 canvas 实例统一使用 `Taro.createSelectorQuery()`**
- `Canvas` 组件显式写 `type="2d"`，不要省略
- 初始化至少同时获取两类信息：
- 1. `fields({ node: true, size: true })` 用于拿 `canvas node` 与逻辑尺寸
- 2. `boundingClientRect()` 用于拿显示区域，供触摸/点击坐标换算
- **禁止**为 H5 单独编写 `document.getElementById('...')`、`document.querySelector()`、DOM `ref.current.getContext('2d')` 之类的浏览器分支；H5 和小程序统一走 `Taro.createSelectorQuery()`
- 不要在关键逻辑中依赖 `e.target.getBoundingClientRect()`、DOM ref 直取 canvas、`document.querySelector()` 等 H5 专属方式

```tsx
import Taro, { useReady } from "@tarojs/taro";

// 禁止写 `import * as Taro from "@tarojs/taro"` 再调用 `Taro.useReady()`；
// H5 预览下容易被编译成运行时未定义引用。Canvas 文件统一使用默认导入 + 命名 Hook。

const GAME_W = 600;
const GAME_H = 400;

const canvasRef = useRef<any>(null);
const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
const canvasRectRef = useRef({
  left: 0,
  top: 0,
  width: GAME_W,
  height: GAME_H,
});
const canvasRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
const [canvasReady, setCanvasReady] = useState(false);
const [canvasInitFailed, setCanvasInitFailed] = useState(false);

const initCanvas = useCallback((attempt = 0) => {
  const query = Taro.createSelectorQuery();
  query.select("#game-canvas").fields({ node: true, size: true });
  query.select("#game-canvas").boundingClientRect();
  query.exec((res: any[]) => {
    const canvasInfo = res?.[0];
    const rect = res?.[1];
    const canvas = canvasInfo?.node;
    const retry = () => {
      if (attempt >= 8) {
        setCanvasInitFailed(true);
        return;
      }
      canvasRetryTimerRef.current = setTimeout(() => initCanvas(attempt + 1), 150);
    };

    if (!canvas) {
      retry();
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      retry();
      return;
    }

    canvasRef.current = canvas;
    ctxRef.current = ctx;
    canvas.width = GAME_W;
    canvas.height = GAME_H;
    canvasRectRef.current = {
      left: rect?.left || 0,
      top: rect?.top || 0,
      width: rect?.width || canvasInfo?.width || GAME_W,
      height: rect?.height || canvasInfo?.height || GAME_H,
    };
    setCanvasInitFailed(false);
    setCanvasReady(true);
  });
}, []);

// useReady 可以作为 Canvas 初始化入口，但不能假设 selectorQuery 一定一次成功。
// initCanvas 内必须处理 !canvas / !ctx：有限重试，失败后展示空态；开始按钮用 canvasReady 守门，避免点击无反馈。
useReady(() => {
  initCanvas();
});

useEffect(() => {
  return () => {
    if (canvasRetryTimerRef.current) {
      clearTimeout(canvasRetryTimerRef.current);
    }
  };
}, []);
```

## 3. 分离“逻辑尺寸”和“显示尺寸”，不要只靠 `height: auto`

- `canvas.width / canvas.height` 或 `width` / `height` 属性用于定义**逻辑绘制分辨率**
- 样式层负责定义**显示尺寸**
- 小程序端不要只写 `width: 100%; height: auto` 或只依赖 `aspect-ratio`，这类写法并不总是稳定
- **必须给 Canvas 或其外层容器明确可见高度**，否则容易出现“逻辑上有画布，视觉上高度为 0”的黑屏
- 需要等比缩放时，优先给外层容器固定宽高或同时给 Canvas 写明确 `width` 与 `height`
- **小游戏页面必须避免滚动条**：根容器用 `GAME_ONE_SCREEN_CLASS`，游戏区域用 `GAME_STAGE_CLASS`，Canvas 用 `GAME_CANVAS_FILL_CLASS`；不要使用整页 `ScrollView`、`min-h-screen` 加内容自然撑高、或画布外再追加大段说明/榜单。

```tsx
import {
  GAME_CANVAS_FILL_CLASS,
  GAME_ONE_SCREEN_CLASS,
  GAME_STAGE_CLASS,
} from "@/lib/canvas-game";

return (
  <View className={`${GAME_ONE_SCREEN_CLASS} bg-[#0a0a1a]`}>
    <View className={GAME_STAGE_CLASS}>
    <Canvas
      id="game-canvas"
      type="2d"
      width={String(GAME_W)}
      height={String(GAME_H)}
      className={GAME_CANVAS_FILL_CLASS}
    />
    </View>
  </View>
);
```

## 4. 持续渲染不要假设 `requestAnimationFrame` 一定可用

- H5 与部分小程序运行环境对 `requestAnimationFrame` / `cancelAnimationFrame` 的支持并不完全一致
- 如果 Canvas 需要持续刷新、动画更新、物理模拟、实时图表或逐帧绘制，必须封装调度器：优先 `requestAnimationFrame`，不可用时退回 `setTimeout(..., 16)`
- 只有在 `ctx` 与 `canvasReady` 就绪后才启动循环
- 在切换到需要持续绘制的状态前，先主动 `render()` 一帧，再启动循环，避免覆盖层消失后首帧未绘制导致空白或黑屏
- 卸载或暂停时必须同时清理 `requestAnimationFrame` 与 `setTimeout` 两种句柄
- 若循环在 `useReady` / `useEffect` 中创建，要把它视为长生命周期回调，不能假设它会自动读到最新的 React state

```tsx
const rafRef = useRef<number>(0);
const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

const scheduleNextFrame = useCallback((callback: FrameRequestCallback) => {
  if (typeof requestAnimationFrame === "function") {
    rafRef.current = requestAnimationFrame(callback);
    return;
  }
  timerRef.current = setTimeout(() => callback(Date.now()), 16);
}, []);

const cancelScheduledFrame = useCallback(() => {
  if (typeof cancelAnimationFrame === "function" && rafRef.current) {
    cancelAnimationFrame(rafRef.current);
  }
  rafRef.current = 0;
  if (timerRef.current) {
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }
}, []);
```

## 5. 长生命周期回调不要直接读取 React state，必须同步到 ref

- 只要存在常驻渲染循环、动画回调、计时器、事件订阅或异步回调，就不要在回调内部直接依赖 `mode`、`status`、`progress`、`score` 这类 React state
- 原因：长生命周期回调通常在初始化阶段创建闭包，后续交互触发状态更新后，回调仍可能读取旧值，表现为“UI 状态变了，但 Canvas 仍停在旧画面或不刷新”
- 正确做法：保留 UI 渲染所需的 `useState`，同时用 `useRef` 镜像一份运行时状态；长生命周期逻辑只读 `ref.current`
- 进入某个绘制状态、结束某个流程、重置数据等关键动作，除了 `setState`，还要同步更新对应 `ref.current`
- **禁止模式**：在 `useReady` 里启动 `renderLoop()`，而 `renderLoop()` 内部直接写 `if (mode === 'active')`
- **禁止模式**：交互后只调用 `setMode('active')`，却没有保证循环或回调读取的是最新状态

```tsx
const [mode, setMode] = useState<"idle" | "active">("idle");
const [progress, setProgress] = useState(0);
const modeRef = useRef<"idle" | "active">("idle");
const progressRef = useRef(0);

useEffect(() => {
  modeRef.current = mode;
}, [mode]);

useEffect(() => {
  progressRef.current = progress;
}, [progress]);

const activate = () => {
  progressRef.current = 0;
  modeRef.current = "active";
  setProgress(0);
  setMode("active");
};

const renderLoop = () => {
  if (modeRef.current === "active") {
    // update + render
  }
};
```

## 6. 交互触发与循环启动要解耦

- 不要把“用户交互触发状态切换”和“首次创建渲染循环”强耦合在一起
- 更稳的模式是：Canvas 就绪后先建立稳定的渲染机制；交互只负责重置数据并切换状态
- 若不采用常驻循环，则也必须保证交互触发时显式执行目标状态的首帧渲染并启动循环，不能只依赖状态变化“自然生效”
- 当 `canvasReady` 为 `false` 时，交互不应切换到依赖 Canvas 的状态，避免覆盖层消失但画布还没准备好
- **关键判断**：交互后只看到空白或黑底，通常不是交互逻辑本身错了，而是“覆盖层消失了，但 Canvas 还没有成功渲染目标状态的首帧”

## 7. 事件坐标必须基于缓存的画布区域换算

- 不要假设事件对象一定包含浏览器风格的 `clientX/clientY`
- 触摸/鼠标事件统一兼容读取：优先 `touch.x/y` → `touch.clientX/clientY` → `touch.pageX/pageY` → `e.clientX/clientY` → `e.pageX/pageY`
- 坐标换算应使用查询并缓存下来的 `canvasRectRef.current`
- 如果页面布局会变化，重新测量 `boundingClientRect()`，不要长期使用初始值
- 若 PC 鼠标按下同时代表“开始拖拽 / 开始射击 / 开始绘制”，必须把起始逻辑传给 `getMouseDragBindProps({ onStart })`；不要只传 `onMove`，否则 H5/PC 会只移动不触发开始态。

```tsx
import { getPointerPoint, getMouseDragBindProps } from "@/lib/pointer";

const handlePointerStart = useCallback((e: any) => {
  const point = getPointerPoint(e);
  if (!point) return;

  const rect = canvasRectRef.current;
  const clientX = point.clientX;
  const clientY = point.clientY;

  const x = ((clientX - rect.left) / rect.width) * GAME_W;
  const y = ((clientY - rect.top) / rect.height) * GAME_H;

  // 开始拖拽、开始射击、开始绘制等只应在起始事件里触发
  gameRef.current.setTarget(x, y);
  gameRef.current.setShooting(true);
}, []);

const handlePointerMove = useCallback((e: any) => {
  const point = getPointerPoint(e);
  if (!point) return;

  const rect = canvasRectRef.current;
  const x = ((point.clientX - rect.left) / rect.width) * GAME_W;
  const y = ((point.clientY - rect.top) / rect.height) * GAME_H;
  gameRef.current.setTarget(x, y);
}, []);

const handlePointerEnd = useCallback(() => {
  gameRef.current.setShooting(false);
}, []);

// 小程序：onTouchMove/onTouchStart；H5/PC：同时注入鼠标拖拽（鼠标移动时也会持续触发）
// ⚠️ CRITICAL：getMouseDragBindProps 的 onMouseDown 会在 Canvas DOM 上注册全局 mousemove/mouseup。
// 若 Canvas 上方有 overlay UI（菜单/结束弹窗等），Canvas 事件会先于 overlay onClick 触发，导致按钮失效。
// 必须根据业务状态动态控制 pointerEvents 和 getMouseDragBindProps 是否注入（见下方规则 8）。
<Canvas
  id="game-canvas"
  type="2d"
  onTouchStart={handlePointerStart as any}
  onTouchMove={handlePointerMove as any}
  onTouchEnd={handlePointerEnd as any}
  {...getMouseDragBindProps({
    enabled: true,
    onStart: handlePointerStart,
    onMove: handlePointerMove,
    onEnd: handlePointerEnd,
  })}
/>
```

## 8. Canvas 与 Overlay UI 的指针事件冲突（CRITICAL）

当 Canvas 上叠加菜单、结束弹窗等 React overlay 时，**必须避免 Canvas 事件拦截 overlay 按钮点击**：

### 8.1 核心原则：UI 渲染用 State，逻辑读取用 Ref

- **State 用于 UI 渲染**：`isPlaying`、`canvasReady` 等控制 UI 显示/隐藏的状态**必须使用 `useState`**，不能用 ref
- **Ref 用于长生命周期逻辑**：渲染循环、动画回调等需要读取最新值但不触发重渲染的场景用 ref
- **同步机制**：当状态变化时，用 `useEffect` 同步到 ref，确保两边一致

```tsx
// ✅ 正确：UI 渲染用 state，逻辑读取用 ref
const [gameStatus, setGameStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
const isPlayingRef = useRef(false);

// 派生状态用于 UI 渲染（必须有，不能直接用 ref 做条件渲染！）
const isPlaying = gameStatus === 'playing';

// 同步到 ref 供渲染循环读取
useEffect(() => {
  isPlayingRef.current = isPlaying;
}, [isPlaying]);

// ❌ 错误：直接用 ref 做 UI 条件渲染，状态变化不会触发重渲染
{isPlayingRef.current && <Overlay />}  // 永远不会更新！

// ✅ 正确：UI 条件渲染用 state
{isPlaying && <Overlay />}
```

### 8.2 Canvas 事件控制

- **`pointerEvents` 控制**：非游戏交互状态必须给 Canvas 加 `style={{ pointerEvents: 'none' }}`
- **`getMouseDragBindProps` 条件注入**：只在 `isPlaying` 状态才展开，非游戏状态传空对象 `{}`
- **`canvasReady` 守门**：Canvas 初始化完成前禁用按钮，用加载状态文案
- **overlay 透传**：游戏进行中，Canvas 上方的全屏 UI 根容器必须是 `pointerEvents: 'none'`；只有暂停按钮、开始/结束弹窗等真实可点击元素设置 `pointerEvents: 'auto'`

```tsx
// ✅ 正确：非游戏态 Canvas 让路给 overlay
<Canvas
  style={{ pointerEvents: isPlaying ? 'auto' : 'none' }}
  onTouchStart={handlePointerStart as any}
  onTouchMove={handlePointerMove as any}
  onTouchEnd={handlePointerEnd as any}
  {...(isPlaying
    ? getMouseDragBindProps({
        enabled: true,
        onStart: handlePointerStart,
        onMove: handlePointerMove,
        onEnd: handlePointerEnd,
      })
    : {})}
/>

// overlay 按钮：canvasReady 前禁用并展示加载态
<View
  onClick={canvasReady ? handleStart : undefined}
  style={{ opacity: canvasReady ? 1 : 0.5 }}
>
  <Text>{canvasReady ? '开始游戏' : '加载中...'}</Text>
</View>

// ✅ 正确：游戏进行中的 overlay 根容器透传事件，只让按钮可点
<View className="absolute inset-0" style={{ pointerEvents: "none" }}>
  <View
    onClick={handlePause}
    className="absolute right-3 top-3 h-10 w-10"
    style={{ pointerEvents: "auto" }}
  >
    <Text>暂停</Text>
  </View>
</View>

// ❌ 错误：全屏 pointer-events-auto 会盖住 Canvas，拖拽永远到不了 onTouchMove/onMouseDown
<View className="absolute inset-0 pointer-events-auto">
  <GameHud />
</View>

// ❌ 错误：用 ref 做条件渲染，状态变化不触发更新
<Canvas
  style={{ pointerEvents: isPlayingRef.current ? 'auto' : 'none' }}  // 永远保持初始值！
  {...(isPlayingRef.current ? getMouseDragBindProps(...) : {})}      // 不会响应状态变化
/>
```

### 8.3 overlay 单一来源

如果父页面已经渲染开始/暂停/结束弹层，Canvas 子组件不要再渲染同状态的全屏提示层；否则子组件 overlay 会盖住父页面按钮，表现为按钮点不中或点了无反应。

## 9. 原生 Canvas 组件需要降级与验收

### 9.1 降级方案（至少一项）

- 非支持环境的占位文案/静态预览
- 初始化失败时的空态提示
- 关键能力不可用时的降级交互

### 9.2 自检清单（必须逐项确认）

| 序号 | 检查项 | 常见问题 |
|------|--------|----------|
| 1 | 交互触发后是否能立即看到目标状态的首帧 | 首帧未绘制导致空白/黑屏 |
| 2 | 触摸/点击坐标是否与视觉位置一致 | 坐标换算错误导致偏移 |
| 3 | 暂停/恢复后是否会重复启动多个循环 | RAF/setTimeout 未清理导致多个循环 |
| 4 | H5 与小程序端是否都能拿到 `ctx` | 平台差异导致初始化失败 |
| 5 | 画布是否有明确可见尺寸 | `height: auto` 导致高度为0 |
| 6 | 是否彻底避免 `document.getElementById` / `document.querySelector` | 小程序端不支持 DOM API |
| 7 | 循环里读取的是最新状态，而不是初始化时闭包里的旧状态 | 状态与 ref 未同步 |
| 8 | 切换到依赖 Canvas 的状态时，是否先满足 `canvasReady` | 画布未就绪就隐藏占位层 |
| 9 | 首次 `selectorQuery` 失败时是否有重试策略 | 初始化时序问题 |
| 10 | Canvas 上方有 overlay UI 时，非游戏交互态是否已设置 `pointerEvents: 'none'` 并条件注入 `getMouseDragBindProps` | 事件拦截导致按钮无法点击 |
| 11 | **UI 条件渲染是否使用 state 而非 ref** | `isPlayingRef.current` 不会触发重渲染！ |
| 12 | **是否存在 ref 和 state 的双向同步** | 确保 `useEffect` 将 state 同步到 ref |
| 13 | **游戏页面是否一屏完成且无滚动条** | 整页 `ScrollView`、画布下方堆内容、`min-h-screen` 自然撑高 |

### 9.3 常见陷阱与快速修复

**问题：UI 不随游戏状态变化**
```tsx
// 错误
{isPlayingRef.current && <Overlay />}  // 永远显示或永远隐藏

// 正确
const isPlaying = gameStatus === 'playing';  // 派生状态
{isPlaying && <Overlay />}  // 正常响应状态变化
```

**问题：游戏状态变化后 Canvas 事件仍用旧值**
```tsx
// 错误
const canvasEvents = isPlayingRef.current ? {...} : {};  // 不会更新

// 正确
const canvasEvents = isPlaying ? {...} : {};  // 使用 state
```

## 10. fillText 前必须重置 fillStyle 为不透明色

Canvas 的 `fillStyle` 是**全局状态**，会被前一次绘制操作继承。如果上一步画了半透明图形（如阴影、光晕），紧接着调用 `fillText` 时，文字（包括 emoji）也会以该透明度渲染，导致字符几乎不可见。

```ts
// ❌ 错误：fillStyle 仍是 rgba(0,0,0,0.18)，emoji 变透明
ctx.fillStyle = "rgba(0,0,0,0.18)";
ctx.beginPath();
ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); // 阴影
ctx.fill();
ctx.font = "32px serif";
ctx.fillText("🌻", 0, 0); // ← emoji 几乎不可见！

// ✅ 正确：fillText 前显式重置为不透明色
ctx.fillStyle = "rgba(0,0,0,0.18)";
ctx.beginPath();
ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#000000"; // ← 重置！emoji 用自身全彩色渲染
ctx.font = "32px serif";
ctx.fillText("🌻", 0, 0);
```

**规则**：每次调用 `fillText` / `strokeText` 前，确认 `fillStyle` / `strokeStyle` 已被设为预期颜色，不依赖前序状态。

## 11. Canvas 游戏循环关键规则

- 渲染循环是长生命周期回调，内部只读取 `gameStateRef.current` 等 ref 中的最新逻辑状态；不要依赖 `useCallback` 闭包里的 React state。
- 进入游戏态时，先同步更新逻辑 ref（如 `gameStateRef.current.isPlaying = true`），再更新用于 UI 展示的 state，避免首帧循环读到旧值。
- `updateGame(state)` 应返回新状态；复制对象时同步复制数组和嵌套对象，避免直接修改旧状态里的 `bullets`、`enemies`、`particles`、`player`。
- 生成子弹/敌机/道具等本帧新实体后，后续移动、碰撞、过滤必须继续基于已包含新实体的 `newState.*` 数组；不要再用旧 `state.*` 重新赋值，否则新实体会在同一帧被覆盖。
- 帧计数递增后，生成子弹/敌机等逻辑必须基于递增后的 frame；如果希望首帧就生成实体，显式处理 `frame === 1` 或使用 `(frame - 1) % interval === 0`。
- 碰撞检测时先把实体标记为 `active = false`，遍历完成后再统一 `filter` 清理，避免遍历中修改数组导致漏判。
