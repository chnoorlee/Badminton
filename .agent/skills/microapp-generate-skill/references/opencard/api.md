# 自定义 Feed 卡 Taro API 能力参考

本 reference 是 OpenCard Taro **运行时 API** 能力的单一事实源，负责 API 白名单分层、`useCardTaro` 使用方式与时序、H5 facade 支持差异、实例 API 的 promise / 直接语义，以及禁用 API。组件白名单与组件属性读取 `${SKILL_DIR}/references/opencard/components.md`；TSX 节点结构、JSX 表达式、事件写法读取 `${SKILL_DIR}/references/opencard/taro-dsl.md`；CSS 渲染差异读取 `${SKILL_DIR}/references/opencard/rendering.md`。

## 读取时机

- 生成或审查任何 `@tarojs/taro` API 调用、`useCardTaro`、页面生命周期 Hook。
- 生成或审查网络请求、storage、system/device、media（图片/视频/音频）、location、context 工厂等实例能力。
- 从 Web / H5 / 普通小程序 API 迁移到自定义 Feed 卡。
- 排查 API 不可用、root 暴露实例 API、H5 `nonsupport`、`useLaunch`、`CARD_INSTANCE_TARO_KEYS` eslint 约束等问题。

纯样式、纯组件结构、纯服务端变更可不读本文件。

## 能力来源与白名单分层

- 业务代码只从 `@tarojs/taro` 导入实际使用的 API。当前支持列表以 `@tarojs/shared/dist/open-card-manifest.js` 暴露的 OpenCard manifest 为**单一事实源**，并由 ESLint、类型和构建链统一消费。不要手写、复制或用 `declare module '@tarojs/taro'` 覆盖 API 表。
- API 按 manifest 数组分为四层，使用方式不同：

| 分层 | manifest 数组 | 使用方式 |
| --- | --- | --- |
| 生命周期 Hook | `LIFECYCLE_TARO_KEYS` | 组件顶层具名 Hook |
| Root 共享 helper | `SHARED_TARO_KEYS` | root `Taro.xxx` 直接调用 |
| OpenCard 注入 Hook | `useCardTaro` | 组件顶层 Hook（`ROOT_TARO_KEYS = LIFECYCLE + SHARED + useCardTaro`） |
| Card 实例 API | `CARD_INSTANCE_TARO_KEYS` | **只能**通过 `useCardTaro((taro) => ...)` 获取实例化 facade |

- root `Taro.xxx` 只允许 `SHARED_TARO_KEYS`、生命周期 Hook 和 `useCardTaro`。任何需要真实调用 TT 端能力或依赖页面实例的 API（`CARD_INSTANCE_TARO_KEYS`）都必须通过 `useCardTaro` 获取，**绝不**出现在 root，也不能具名导入或从 `Taro` 解构。
- 生成业务代码时禁止从 `Taro.getCurrentInstance().tt`、`getCurrentInstance().tt` 或全局 `tt` 读取实例 API。`getCurrentInstance().tt` 是运行时内部原始 CardModel / ComponentModel `tt`，不会保证走 OpenCard 的 Promise/callback 包装；业务必须使用 `useCardTaro` callback 参数。
- 推荐固定导入形态：`import Taro, { useLoad, useCardTaro } from "@tarojs/taro"`。生命周期 Hook 和 `useCardTaro` 用具名导入并在组件顶层调用；其余 root helper 统一用 `Taro.xxx`，不要为 root helper 生成 `import { canIUse } from "@tarojs/taro"` 或 `const { canIUse } = Taro`。

## 生命周期 Hook（`LIFECYCLE_TARO_KEYS`）

| Hook | 说明 |
| --- | --- |
| `useLoad` | 页面加载 Hook；Card 数据读取入口，支持 `(query, data)` 两个参数 |
| `useReady` | 页面初次渲染完成 Hook |
| `useDidShow` | 页面显示 Hook |
| `useDidHide` | 页面隐藏 Hook |
| `useUnload` | 页面卸载 Hook |
| `useError` | 应用错误 Hook |
| `useUnhandledRejection` | 未处理 Promise rejection Hook |

- `useLaunch` **不属于** OpenCard 能力，patch 中已不提供该 Hook；不要生成任何 `useLaunch` 导入、标识符或调用，也不要为应用启动逻辑创建 `app.ts` / `app.tsx`。初始化逻辑由页面入口内的 `useLoad` + `useCardTaro` + `tryBootstrapCardData()` 协调完成。
- Card 数据在 `useLoad((...args) => { const data = args[1]; ... })` 中读取 `stateData` / `userInitialData`，不要用 `declare module '@tarojs/taro'` 覆盖类型（会破坏 `request` 等声明）。

## Root 共享 helper（`SHARED_TARO_KEYS`）

不依赖真实 TT 端能力，直接用 `Taro.xxx`：

| API | 用法 |
| --- | --- |
| `eventCenter` | `Taro.eventCenter` |
| `getCurrentInstance` | `Taro.getCurrentInstance()`；仅用于读取当前实例元信息，不允许通过 `.tt` 调用 Card 实例 API |
| `getEnv` | `Taro.getEnv()` |
| `ENV_TYPE` | `Taro.ENV_TYPE`；是 `getEnv` 的伴随常量，不是 CardModel API |
| `nextTick` | `Taro.nextTick(...)` |

- `env`、`canIUseWebp` **不在** OpenCard API 面：不要写 `Taro.env`、`import { env }`、`useCardTaro((taro) => taro.env)` 或 `Taro.canIUseWebp`。
- root `onError` / `offError` / `onUnhandledRejection` / `offUnhandledRejection` 不属于 root API（OpenCard 没有用户 `App({})` 错误事件源）；需要错误处理用 `useError` / `useUnhandledRejection` Hook，不要用本地 Set 或空函数伪造监听。

## `useCardTaro`

`useCardTaro` 是 `@tarojs/taro` OpenCard profile 的正式导出，像 `useLoad` 一样从 `@tarojs/taro` 直接导入；不要从 `@tarojs/runtime`、`@tarojs/plugin-framework-react` 或插件内部 runtime 文件导入。

- 它是 React Hook，基于 `useRef` + `useEffect` 封装，必须按 Hook 规则在组件顶层调用，不能写在条件分支、循环、事件回调、`useEffect` 回调或普通工具函数里。它的 **callback** 才是执行 TT / Card 实例 API 的位置。
- 运行时按端分流：H5 调试时 callback 参数是每个组件实例独立的 H5 scoped facade，内部绑定真实 H5 Taro 实现；TT / OpenCard 构建时 callback 参数是每个组件实例独立的 Taro facade，底层调用 CardModel / ComponentModel `tt`，并按 manifest 对异步 API 做 Promise/callback 包装。多卡共存时各 Card 拿到独立 facade，不要缓存或复用全局 Taro 对象承接实例 API。
- 封装 `useCardTaro` 能力时，封装函数必须显式接收 `taro`（建议作为第一个参数），再由封装内部调用 `taro.xxx`。
- `openCardTaro` 只是模板内的业务兼容别名，必须直接指向 `Taro.openCard.InstanceTaro`；不要在模板里手写或复制 OpenCard API 表。

### 时序

1. React render 阶段调用 `useCardTaro(callback)`，OpenCard 只记录最新 callback，并通过 `Taro.getCurrentInstance()` 解析当前页面实例。
2. 如果当前页面实例上的 CardModel / `tt` 未变化，`useCardTaro` 复用上一次构造的实例化 Taro；callback inline 也不会因函数身份变化反复触发 effect。
3. React commit 后进入 `useEffect` 阶段，OpenCard 才调用最新 callback，并把实例化后的 `taro` 传入。
4. callback 内可以安全执行 `taro.request`、`taro.login`、`taro.getStorageSync` 等副作用，也可以把 `taro` 写入 `useRef` 后触发一次 bootstrap。
5. callback 不会在当前 render 中同步产出可渲染数据；需要渲染的数据必须通过 `useState` / `useRef` + 幂等 bootstrap 写回，避免在 callback 中无条件反复 `setState`。
6. `useLoad((query, data) => ...)` 与 `useCardTaro` effect 的先后顺序不做保证；页面应把 `query/data` 和 `taro` 分别写入 ref，再用 `bootstrappedRef` 合并触发一次初始化。禁止在 `useLoad` 中直接 `void bootstrapCardData()`（此时 `taroRef` 可能尚未赋值）。

### 推荐写法（Card 数据：stateData → userInitialData → network）

```tsx
import { useCallback, useRef } from "react";
import { useLoad, useCardTaro } from "@tarojs/taro";
import {
  extractOpenCardLoadData,
  resolveCardData,
  type OpenCardLoadData,
} from "@/services/card-data";

export default function IndexPage() {
  const bootstrappedRef = useRef(false);
  const loadDataRef = useRef<OpenCardLoadData>();
  const taroRef = useRef<openCardTaro>();

  const bootstrapCardData = useCallback(async () => {
    const taro = taroRef.current;
    if (!taro) return;
    const cardData = await resolveCardData(taro, loadDataRef.current);
    // 用 cardData.views[activeViewId] 渲染
  }, []);

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) {
      return;
    }
    bootstrappedRef.current = true;
    void bootstrapCardData();
  }, [bootstrapCardData]);

  useLoad((...args: unknown[]) => {
    const query = args[0] as Record<string, unknown> | undefined;
    const data = args[1] as OpenCardLoadData | undefined;
    loadDataRef.current = extractOpenCardLoadData(query, data);
    tryBootstrapCardData();
  });

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryBootstrapCardData();
  });

  return null;
}
```

平台 Card 原生 onLoad 第二参（字段名与基础库一致）：

```js
onLoad(query, data) {
  const { stateData, userInitialData } = data;
}
```

network 兜底封装（仅在前两者无有效 CardData 时使用）：

```ts
import { Network } from '@/network'

export async function fetchCardData(taro: openCardTaro) {
  return Network.request(taro, {
    url: '/api/dy_card/data',
    method: 'GET',
  })
}
```

非真实 TT 端 root helper 使用 `Taro.xxx`：

```tsx
import Taro, { useReady } from "@tarojs/taro";

export default function IndexPage() {
  useReady(() => {
    const env = Taro.getEnv();
    const envType = Taro.ENV_TYPE;
    Taro.nextTick(() => {
      console.log(env, envType);
    });
  });

  return null;
}
```

## Card 实例 API（`CARD_INSTANCE_TARO_KEYS`）

下列 API 都依赖 CardModel / ComponentModel `tt`，**必须**通过 `useCardTaro((taro) => taro.xxx(...))` 获取，禁止 root `Taro.xxx`、具名导入、从 `Taro` 解构、`Taro.getCurrentInstance().tt` / `getCurrentInstance().tt` 或全局 `tt.xxx`。

- **语义** 列区分调用形态：
  - `promise`：TT/Card 侧由小型 Open Card promisifier 按 Taro 风格包装（保留 promise / callback / task 语义）。对应 manifest `MODEL_TT_PROMISIFY_KEYS`。
  - `直接`：直接绑定到当前 model `tt` 的函数，返回同步值。
  - `上下文工厂` / `链式` / `任务`：返回 chain / task / context 对象，不按 Promise 包装。
- **H5 facade** 列区分 H5 调试行为：
  - `真实`：绑定真实 H5 Taro 实现。
  - `nonsupport`：H5 抛出 `[open-card] xxx is nonsupport in h5`，生成代码需按端展示调试信息或捕获错误，不能假设 H5 成功。

| 类别 | API | 语义 | H5 facade |
| --- | --- | --- | --- |
| 网络 | `request` | promise | 真实（业务请求优先走 `Network.request(taro, option)`） |
| 网络 | `uploadFile` | promise | 真实 |
| 网络 | `downloadFile` | promise | 真实 |
| 存储 | `getStorage` | promise | 真实 |
| 存储 | `getStorageSync` | 直接 | 真实 |
| 存储 | `setStorage` | promise | 真实 |
| 存储 | `setStorageSync` | 直接 | 真实 |
| 存储 | `removeStorage` | promise | 真实 |
| 存储 | `removeStorageSync` | 直接 | 真实 |
| 存储 | `clearStorage` | promise | 真实 |
| 存储 | `clearStorageSync` | 直接 | 真实 |
| 存储 | `getStorageInfo` | promise | 真实 |
| 存储 | `getStorageInfoSync` | 直接 | 真实 |
| 系统/环境/设备 | `getSystemInfo` | promise | 真实 |
| 系统/环境/设备 | `getSystemInfoSync` | 直接 | 真实 |
| 系统/环境/设备 | `getDeviceInfoSync` | 直接 | nonsupport（H5 无同名 `getDeviceInfoSync`） |
| 系统/环境/设备 | `getEnvInfoSync` | 直接 | nonsupport |
| 系统/环境/设备 | `getLaunchOptionsSync` | 直接 | 真实 |
| 系统/环境/设备 | `getEnterOptionsSync` | 直接 | 真实 |
| 图片 | `chooseImage` | promise | 真实 |
| 图片 | `getImageInfo` | promise | 真实 |
| 图片 | `previewImage` | promise | 真实 |
| 图片 | `saveImageToPhotosAlbum` | promise | 真实 |
| 视频/音频 | `chooseVideo` | promise | 真实 |
| 视频/音频 | `chooseMedia` | promise | 真实 |
| 视频/音频 | `saveVideoToPhotosAlbum` | promise | 真实 |
| 视频/音频 | `createVideoContext` | 上下文工厂 | 真实 |
| 视频/音频 | `createInnerAudioContext` | 上下文工厂 | 真实 |
| 视频/音频 | `getBackgroundAudioManager` | 上下文工厂 | 真实 |
| 位置 | `getLocation` | promise | 真实 |
| 地图 | `createMapContext` | 上下文工厂 | nonsupport（H5 仅 `temporarilyNotSupport` 占位） |
| 选择器/事件源 | `createSelectorQuery` | 链式 | 真实 |
| 选择器/事件源 | `createEventSource` | 任务 | nonsupport |
| 鉴权/容器/跳转 | `login` | promise | nonsupport（H5 仅 `temporarilyNotSupport` 占位） |
| 鉴权/容器/跳转 | `checkSession` | promise | nonsupport（H5 仅 `temporarilyNotSupport` 占位） |
| 鉴权/容器/跳转 | `callContainer` | 直接 | 不支持直接调用，需要使用 `Network.request(taro, option)`，具体示例参考上文 `useCardTaro` 章节「推荐写法（Card 数据：stateData → userInitialData → network）」中的 `network 兜底封装` 代码块 |
| 鉴权/容器/跳转 | `navigateToMiniProgram` | promise | nonsupport（H5 仅 `temporarilyNotSupport` 占位） |
| 鉴权/容器/跳转 | `openSchema` | promise | nonsupport |
| 鉴权/容器/跳转 | `getSetting` | promise | nonsupport（H5 仅 `temporarilyNotSupport` 占位） |
| 能力探测 | `canIUse` | 直接 | 按 H5 facade 中对应 base key 是否真实支持返回布尔值（不调用真实 H5 `Taro.canIUse`） |
| 云 | `createCloud` | 直接 | nonsupport |
| base64 | `arrayBufferToBase64` | 直接 | 真实（scoped facade 用真实 `base64-js` 转换） |
| base64 | `base64ToArrayBuffer` | 直接 | 真实（scoped facade 用真实 `base64-js` 转换） |

- **上下文工厂返回值**：`createMapContext`、`createVideoContext`、`createInnerAudioContext`、`getBackgroundAudioManager` 返回上下文对象，其 `MapContext.*` / `VideoContext.*` / `InnerAudioContext.*` / `BackgroundAudioManager.*` 方法挂在返回值类型上，**不是**顶层 `CARD_INSTANCE_TARO_KEYS`，不要当作 root 或独立 key 调用。
- `createSelectorQuery`、`createEventSource` 与上述上下文工厂返回链式 / 任务 / 上下文对象，刻意保持「直接」绑定，不按 Promise 包装。
- 业务 HTTP 请求统一走 `Network.request(taro, option)`（`@/network`），禁止在 services / pages 中直接 `taro.request`；登录鉴权、容器路由等由 network 收敛层内部处理。

### 跳转 API 语义边界

- `navigateToMiniProgram` 是小程序页面跳转 API，只用于跳转到抖音小程序页面；只要目标是小程序或小程序内页面，就使用 `navigateToMiniProgram`，不要把小程序 schema 交给 `openSchema`。
- `openSchema` 是抖音端内其他页面的 schema 跳转 API，不包含小程序页面跳转；目标不是小程序页面、且业务明确给出抖音端内 schema 时，才使用 `openSchema`。
- 两者都属于 Card 实例 API，必须在 `useCardTaro((taro) => { ... })` 的 callback 内通过实例化 `taro` 调用，不能使用 root `Taro.xxx`、具名导入、从 `Taro` 解构、`Taro.getCurrentInstance().tt` / `getCurrentInstance().tt` 或全局 `tt`。
- 生成 `navigateToMiniProgram` 参数时，`appId` 字段使用固定取值规则：执行 `printf '%s' "$APP_ID"` 获取环境变量 `APP_ID` 的值，将命令的标准输出原样填入本字段；若输出为空，则填空字符串。不要臆造 AppID、不要从无关配置推导。
- `navigateToMiniProgram` 的 `path` 是目标小程序页面路径，不是抖音端内 schema；`openSchema` 的 `schema` 才填写 `snssdk1128://...` 等端内 schema。

### H5 facade 支持速查

- **H5 绑定真实实现**：`request`、`uploadFile`、`downloadFile`，全部 storage（`getStorage` / `getStorageSync` / `setStorage` / `setStorageSync` / `removeStorage` / `removeStorageSync` / `clearStorage` / `clearStorageSync` / `getStorageInfo` / `getStorageInfoSync`），`getSystemInfo` / `getSystemInfoSync`、`getLaunchOptionsSync` / `getEnterOptionsSync`、`createSelectorQuery`、`arrayBufferToBase64` / `base64ToArrayBuffer`，以及媒体/位置/上下文增量 `chooseImage`、`chooseMedia`、`chooseVideo`、`getImageInfo`、`previewImage`、`saveImageToPhotosAlbum`、`saveVideoToPhotosAlbum`、`getLocation`、`createVideoContext`、`createInnerAudioContext`、`getBackgroundAudioManager`。`canIUse` 在 H5 按 facade 支持情况返回布尔值。
- **H5 抛 `nonsupport`**：`checkSession`、`login`、`getSetting`、`navigateToMiniProgram`、`createMapContext`（原 H5 仅 `temporarilyNotSupport` 占位），以及 `callContainer`、`createCloud`、`createEventSource`、`getDeviceInfoSync`、`getEnvInfoSync`、`openSchema`（route-free profile 无同名实现）。

## 禁用 API 与错误写法

- 路由、TabBar、设备、分享、支付、文件、AI、Worker、WXML、ext、ad、skyline、cloud(root)、alipay、qq、swan 等 manifest 未列出的能力默认不可用。
- 不要生成 `Taro.navigateTo` / `redirectTo` / `reLaunch` / `switchTab`、`tabBar` 配置或 TabBar 图标资源（自定义 Feed 卡为单页，无页面跳转）。
- `showLoading`、`hideLoading`、`setBackgroundColor` 不在 manifest 白名单内（闭合白名单，未列出即不可用），不要生成这些调用或类型。
- `useLaunch`、`useRouter`、`Taro.navigateTo`、`showToast`、`Taro.env`、`Taro.canIUseWebp`、`import { request } / { canIUse } / { env } from '@tarojs/taro'` 等都应在 TypeScript / lint 阶段失败。
- root `Taro.initPxTransform` / `Taro.pxTransform` 和 `Link`、`interceptors`、`options`、`Current`、`Behavior`、`Events`、`preload`、`history`、`requirePlugin`、`getApp`、`getAppInfo` 不属于 OpenCard 业务 API profile，不要从 `@tarojs/taro` 使用。
- 业务源码不要直接导入 `@tarojs/taro-h5` 或其子路径，即使它已收窄为 OpenCard profile；统一只写 `@tarojs/taro`。

**错误示例，禁止参考或复制到生成代码中**：下面这些 API 必须通过 `useCardTaro`，不能从全局 Taro、具名导入、Taro 解构、`Taro.getCurrentInstance().tt` 或全局 `tt` 读取；每一行都表示不允许的写法。

```ts
// 错误写法：不要参考或复制本代码块。
import Taro, { request as taroRequest } from "@tarojs/taro";

Taro.request({ url: "/api/dy_card/data" });
Taro.uploadFile({ url: "/api/upload" });
Taro.downloadFile({ url: "/api/download" });
Taro.getStorage({ key: "demo" });
Taro.setStorage({ key: "demo", data: "value" });
Taro.removeStorage({ key: "demo" });
Taro.getStorageInfo();
Taro.getStorageInfoSync();
Taro.getStorageSync("demo");
Taro.setStorageSync("demo", "value");
Taro.removeStorageSync("demo");
Taro.login();
Taro.checkSession();
Taro.getSetting();
Taro.chooseImage();
Taro.chooseMedia();
Taro.previewImage({ urls: [] });
Taro.getLocation();
Taro.navigateToMiniProgram({ appId: "demo" });
Taro.createMapContext("map");
Taro.createVideoContext("video");
Taro.openSchema({ schema: "snssdk1128://" });
Taro.canIUse("request.object.method.GET");
Taro.arrayBufferToBase64(new ArrayBuffer(1));
Taro.base64ToArrayBuffer("AA==");
Taro.getEnvInfoSync();
Taro.getSystemInfoSync();
Taro.getSystemInfo();
Taro.createCloud({ envID: "test" });
Taro.createEventSource({ url: "/api/sse" });
Taro.createSelectorQuery();
taroRequest({ url: "/api/dy_card/data" });

const { request: rawRequest } = Taro;
rawRequest({ url: "/api/dy_card/data" });

const rawTt = Taro.getCurrentInstance().tt;
rawTt?.chooseImage({ count: 1 });
rawTt?.request({ url: "/api/dy_card/data" });

tt.request({ url: "/api/dy_card/data" });
tt.uploadFile({ url: "/api/upload" });
tt.downloadFile({ url: "/api/download" });
tt.createCloud({ envID: "test" });
```

生成代码时应改为：在组件顶层调用 `useCardTaro((taro) => { ... })` 获取实例化 `taro`，业务请求走 `Network.request(taro, option)`，其他页面实例能力用 `taro.xxx` 调用。

## 自查清单

- [ ] 只使用 manifest 四层内的 API；未生成 manifest 外的路由、TabBar、设备、分享、文件、AI、Worker 等能力。
- [ ] root `Taro.xxx` 只用 `SHARED_TARO_KEYS`、生命周期 Hook 和 `useCardTaro`；`CARD_INSTANCE_TARO_KEYS`（network、storage、system、media、location、context、open-api、base64、`canIUse` 等）没有通过 root `Taro.xxx`、具名导入、从 `Taro` 解构、`Taro.getCurrentInstance().tt` / `getCurrentInstance().tt` 或全局 `tt` 调用，统一通过 `useCardTaro((taro) => ...)` 获取并把 `taro` 传入封装方法。
- [ ] `useCardTaro` 在组件顶层调用，副作用在其 callback 内执行；上下文工厂返回值的方法挂在返回对象上，没有当作顶层 key。
- [ ] 没有导入或调用 `useLaunch` / `useRouter`；初始化逻辑由 `useLoad` + `useCardTaro` + `tryBootstrapCardData()` 协调，确保 `loadData` 与 `taro` 均就绪后只执行一次。
- [ ] H5 nonsupport 的 API（`login`、`checkSession`、`getSetting`、`navigateToMiniProgram`、`createMapContext`、`callContainer`、`createCloud`、`createEventSource`、`getDeviceInfoSync`、`getEnvInfoSync`、`openSchema`）在生成代码中按端判空或捕获错误，没有假设 H5 成功。
- [ ] 小程序目标（含小程序 schema）走 `navigateToMiniProgram`，端内非小程序 schema 走 `openSchema`；`appId` 来自生成时执行 `printf '%s' "$APP_ID"` 的标准输出（空则 `""`），不是占位符、运行时表达式或臆造值。
- [ ] 业务 HTTP 请求走 `Network.request(taro, option)`，没有在 services / pages 中直接 `taro.request`。
- [ ] 没有 `showLoading` / `hideLoading` / `setBackgroundColor`、`Taro.env` / `canIUseWebp`、root `onError` / `offError` 族、`initPxTransform` / `pxTransform`、`Link` / `interceptors` / `options` / `Current` 等非 profile API。
- [ ] 没有直接导入 `@tarojs/taro-h5` 或其子路径。
