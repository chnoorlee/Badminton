# Microapp 生成规范

本 reference 只承接普通抖音小程序 / H5 的场景路由、初始化、目录、Feed 卡等 microapp 专属补充。前端、服务端、工具调用、UI/UX、跨端兼容和校验公共约束已抽到 `${SKILL_DIR}/references/common/fullstack.md`。

## 适用边界

- 本 reference 只作用于普通小程序主应用代码，包括 `/workspace/project/microapp/src`、`/workspace/project/microapp/server`、`/workspace/project/microapp/config` 及主应用相关脚本配置。
- 本 reference 不作用于 `opencard/` 自定义 Feed 卡子应用；凡是 `opencard/**` 内的目录结构、页面、组件、样式、渲染、数据规范和校验流程，均以 `${SKILL_DIR}/references/opencard/opencard.md` 及其关联 reference 为准。
- 一旦进入自定义 Feed 卡流程，禁止把本文件的 Tailwind、组件库、页面跳转、TabBar、跨端兼容、Feed 数据型卡片或主应用校验规则套用到 `opencard/` 子应用，除非 opencard reference 明确要求复用。

## 必读顺序

普通小程序场景按以下顺序读取：

1. `${SKILL_DIR}/references/microapp/microapp.md`
2. `${SKILL_DIR}/references/common/fullstack.md`
3. 命中 Canvas / 小游戏 / 持续动画时，额外读取 `${SKILL_DIR}/references/common/canvas-2d.md`
4. 命中星座 / 运势 / 匹配分析时，额外读取 `${SKILL_DIR}/references/microapp/horoscope-template.md`

## 目标目录

| 变量 | 路径 |
| --- | --- |
| `APP_ROOT` | `/workspace/project/microapp` |
| `FRONTEND_SRC` | `/workspace/project/microapp/src` |
| `SERVER_ROOT` | `/workspace/project/microapp/server` |
| `RUNTIME_URL` | `http://localhost:10086/` |

## 初始化

进入本节前必须先排除自定义 Feed 卡：若 query 忽略大小写、空格和中英文间隔后命中 `自定义feed卡`，或同时包含「自定义」+「feed」+「卡」，必须立即转出 `${SKILL_DIR}/references/opencard/opencard.md` 全流程，禁止执行下面的普通初始化命令。

新建普通小程序项目时执行：

```bash
bash "${SKILL_DIR}/init.sh" /workspace/project/microapp
```

如果用户明确选择或说明创建**自定义 Feed 卡**，**必须立即转出** `${SKILL_DIR}/references/opencard/opencard.md` 全流程（`init.sh ... --with opencard` 或 `install-opencard.sh`），**不得**在本 reference 的 Feed 章节或主应用 `src/` 继续实现卡片。

`init.sh` 行为：

1. 将 `${SKILL_DIR}/templates/taro` 同步到 `/workspace/project/microapp`。
2. 自动执行依赖安装并启动 `pnpm dev`。
3. 开发日志写入项目初始化脚本输出的 log 文件；每次启动以 `--- DEV_RUN_START ---` 分隔。

## 模板结构

```text
/workspace/project/microapp/
├── src/                  # 普通小程序前端 Taro + React
├── server/               # 共享 NestJS 服务端
├── config/               # Taro 构建配置
├── icons/                # 本地 Lucide 兼容包
├── scripts/              # 构建、运行、校验脚本
├── pnpm-workspace.yaml
├── package.json
├── project.config.json
└── project.tt.json
```

关键约定：

| 项目 | 说明 |
| --- | --- |
| 前端端口 | H5 开发模式 `10086` |
| 后端端口 | `3000` |
| 启动命令 | `pnpm dev` |
| 构建命令 | `pnpm build` |
| 代码检查 | `pnpm lint`（git 增量） |
| 综合校验 | `pnpm verify`（详见 `fullstack.md`） |
| 轻量 runtime | `pnpm check-runtime-errors`（服务已启动时；详见 `fullstack.md`） |
| 前端网络层 | `src/network.ts` |
| 服务端模块 | `server/src/[module]/` |

## Microapp 专属流程

阶段 0：初始化到 `/workspace/project/microapp`。  
阶段 1：探查项目结构，确认是否命中 Feed 卡、Canvas 等专项场景。
阶段 2：读取 `${SKILL_DIR}/references/common/fullstack.md` 并按公共约束实现。  
阶段 3：如同时涉及服务端和前端，先实现并验收服务端接口规范，再实现前端。  
阶段 4：复杂需求 `pnpm verify`（见 `fullstack.md`）；有接口时 Python 脚本验收与联调匹配验证。简单需求见编排 prompt。
阶段 5：初始化类目信息，详情参考本文件「Microapp 基础信息 → 初始化类目信息」小节。首次生成小程序代码时，**必须**执行此步骤！

## 开发前注意事项

- 首页 `src/pages/index/index.tsx` 是默认入口。绝大多数需求直接改首页；生成正式业务时必须清理原 Demo 冗余代码，不保留无用示例。
- 新增页面后务必更新 `src/app.config.ts` 的 `pages` 列表；修改 `src/app.config.ts` 后必须重启编译或重新执行 `pnpm dev`。
- 新增后端模块必须注册到 `server/src/app.module.ts`；新接口 404 时按 `${SKILL_DIR}/references/common/fullstack.md` 的 404 排查顺序检查。
- 需要展示服务端数据或跨页面变更数据的首页，必须使用 `useDidShow` 在页面每次显示时刷新；不要只依赖 `useLoad`，否则从详情页/表单页返回首页时可能不重新拉取。
- 本地图片用 `@tarojs/components` 的 `Image` 时，稳妥写法是 import 资源再 `src={变量}`。`src="@/assets/..."` 或 `src="/assets/..."` 只有在路径对应 `src/assets/**` 下真实存在文件且模板插件支持时才会被自动改写。
- AI 生图 / 远端 CDN 返回的签名图片 URL（`GenImagesByText` 等）是长期有效链接应当直接使用, CDN URL（含 `x-expires`、`x-signature` 等 query）；禁止下载到本地使用或截断 query。
- 若需求涉及抖音 OpenAPI、抖音用户授权或用户态 token，必须继续读取 `${SKILL_DIR}/references/common/openapi.md`；不要在本文件里就地展开 OpenAPI 相关细节。

## Microapp 前端专属规范

本节只适用于普通小程序 / H5 主应用，不适用于自定义 Feed 卡。自定义 Feed 卡的样式、节点、滚动和渲染规则以自定义 Feed 卡 reference 为准。

### Tailwind First

- 普通 microapp 默认必须使用 TailwindCSS 实现静态样式：布局、间距、字号、圆角、阴影、颜色、响应式和状态样式优先写 `className`。
- SCSS / CSS Modules 只用于 Tailwind 难以表达的复杂动画、H5 兼容补丁或少量平台差异；不能用 CSS 文件替代本可用 Tailwind 表达的主要页面样式。
- 内联 `style` 只允许用于运行时动态值或 Taro 兼容补丁，例如接口返回背景图、主题色 token、动态尺寸/定位。
- 禁止使用带固定 px 的 Tailwind 任意值，如 `w-[340px]`、`text-[14px]`、`p-[16px]`；禁止用 `style={{ width: '200px', fontSize: '14px' }}` 承接静态尺寸。
- Tailwind `/N` 透明度类必须完整静态出现在源码中，例如 `bg-white/95`；不要拼接 `bg-${color}/30`。
- `ScrollView` 的 `className` 背景色在 H5 中可能不可靠；背景透明问题优先排查是否用了 `ScrollView`，必要时用小范围 inline style 并加 lint disable。
- 在 Tailwind 无法覆盖的兼容场景使用 inline style 时，必须在 style 所在行上一行预写 `// eslint-disable-next-line tailwind/no-inline-style`。

### 组件库使用

`src/components/ui` 是 Taro 适配的 shadcn/ui 风格组件库（Tailwind + `app.css` 变量、cva 等），没有 Radix。具体导出以 `src/components/ui/*.tsx` 为准，不要臆造 npm 包 API。

实现任何页面前，必须先检查 `src/components/ui` 是否已有可复用组件；存在则优先使用，不得绕过。

| 场景 | 做法 |
| --- | --- |
| 组件库已有通用 UI 组件 | 从 `@/components/ui/*` 导入，禁止在页面内自造同类通用组件 |
| 组件库缺失的通用组件 | 先补齐到 `src/components/ui`，再引用 |
| `View`、`Text`、`Image`、`Camera`、`Canvas` 等原语 | 直接使用 `@tarojs/components` |

常见组件清单：

| 分类 | 组件 |
| --- | --- |
| 按钮 | `button` `button-group` `toggle` `toggle-group` |
| 表单 | `input` `input-group` `input-otp` `textarea` `checkbox` `radio-group` `switch` `select` `combobox` `slider` `field` `label` |
| 卡片/布局 | `card` `separator` `resizable` `scroll-area` `aspect-ratio` |
| 弹窗/浮层 | `dialog` `alert-dialog` `drawer` `sheet` `popover` `dropdown-menu` `menubar` |
| 反馈 | `alert` `sonner` `spinner` `progress` `skeleton` |
| 导航 | `tabs` `navigation-menu` `pagination` |
| 数据展示 | `table` `badge` `avatar` `carousel` `accordion` `collapsible` `empty` `item` `calendar` |
| 工具 | `portal` `helpers` |

- `Input`、`Card`、`Badge` 等组件内部已有视觉容器时，禁止外面再套重复边框/背景的 `View`；覆写样式直接通过组件 `className`。
- 页面中连续的标题/说明 `Text` 必须加 `block`，确保 H5 纵向排版和 `mb-*` / `mt-*` 生效。
- `Button` 组件中的 `openType` 为 `addShortcut`，按钮功能为添加小程序到桌面。

代码示例为：

```tsx
import { Button } from "@tarojs/components";
export default function Index() {
  const onShortcutBind = useCallback(
    // 快捷方式添加回调，errNo 为 0 时成功，否则失败
    (e: { detail?: { errMsg?: string; errNo: number } }) => {
      console.log("触发了快捷方式回调：", e.detail);
    },
    [],
  );
  const buttonProps = {
    onAddShortcut: onShortcutBind,
  }
  return (
    <Button openType="addShortcut" {...buttonProps}>
      点击我添加到桌面
    </Button>
  );
}
```

- `Button` 组件中的 `openType` 为 `navigateToVideoView`，按钮功能为跳转到抖音视频播放页。
  - `dataVideoId` 必填：未加密的抖音视频 id，可通过 AI 工坊「抖音视频搜索」能力获取。
  - `dataVideoType` 默认传入 `raw`。
  - 事件 `onNavigateToVideoView` 的 `e.detail`：成功 `{ errMsg: 'navigateToVideoView:ok' }`；失败 `{ errMsg: 'navigateToVideoView:fail …', errNo }`，典型错误码 `20000` 参数错误、`10301` 宿主未实现、`10401` 打开 schema 失败 / 内部错误、`21508` 抖音号未开通能力、`21509` 视频不存在或已删除。
  - **优先使用本按钮形态**，仅在按钮形态无法满足时再调用 `ttRuntime?.navigateToVideoView`（已逐步废弃）。H5 没有该能力，需要降级处理。

代码示例为：

```tsx
import { Button } from "@tarojs/components";
export default function Index() {
  const onNavigateToVideoView = useCallback(
    (e: { detail?: { errMsg?: string; errNo?: number } }) => {
      if (e.detail?.errNo) {
        console.warn("跳转视频播放页失败", e.detail);
        return;
      }
      console.log("跳转视频播放页成功");
    },
    [],
  );
  const buttonProps = {
    dataVideoId: videoId,
    dataVideoType: 'raw',
    'data-video-id': videoId,
    'data-video-type': 'raw',
    onNavigateToVideoView,
  }
  return (
    <Button
      openType="navigateToVideoView"
      {...buttonProps}
    >
      去抖音看视频
    </Button>
  );
}
```
  
### 图标库

- 项目内置 `icons/` 本地 Lucide 兼容包，包名为 `lucide-taro`。它面向模型可按 `lucide-react` 的图标名和组件 API 理解，但业务代码必须统一 `import { ... } from 'lucide-taro'`，不要再生成 `lucide-react` 导入。
- 使用图标前必须搜索 `icons/dist/lucide-taro.d.ts` 确认图标名；不要猜测导出。
- 图标通过 `Image` 嵌套 SVG base64 渲染。`className` 只作用于外层 `Image`，不会改变 SVG 内部 `stroke/fill`，也不会继承 `currentColor`。
- 图标颜色、尺寸和描边必须通过 `color`、`size`、`strokeWidth` 显式传入。
- 所有图标容器必须固定宽高并居中：`size-*` 或 `w-* h-*` + `flex items-center justify-center`。禁止只靠 `p-*` 撑开圆形/圆角按钮。

### JSAPI 调用注意事项

- jsapi `getUserProfile`（获取用户昵称/头像等资料）**只能在用户点击事件的同步调用栈中直接调用**：必须写在 `Button` 等元素的 `onClick` / `onTap` 等点击回调里同步触发，不能在页面加载、`useEffect`、定时器、异步 `await` 之后调用。**即使身处点击事件，只要点击事件里先调用了另一个 API B，然后在 API B 的成功/失败回调（或 Promise `.then`）里再调 `getUserProfile`，同样会失败**——因为此时已脱离用户手势的同步栈。若确需先请求其他数据再取用户资料，请把 `getUserProfile` 前置到点击事件最开头调用，拿到结果后再触发后续逻辑。
- `createInnerAudioContext`：远程 `src` 依赖开发者**request 合法域名白名单**（与 `Taro.request` 同源校验），未配置则真机/正式环境无声。若 `onError` 出现 `internal error: src protocol is invalid`（即便 `src` 看起来已是 `https`），按以下顺序排查，**不要**误判为预览环境 / Taro 宿主标识导致走错 `InnerAudioContext` 分支而去改环境检测逻辑：
  1. **先检查链接**：`src` 是否可访问、是否为合法完整 `https` URL、签名/鉴权参数是否过期或损坏。
  2. **再检查域名白名单**：该音频域名是否已加入 request 合法域名白名单。
- **开放能力 / JSAPI 异常必须打日志**：凡调用小程序开放能力（`Taro.*`、`ttRuntime?.*`、音频/视频上下文、授权、定位、选图、文件读写等），`fail`、`onError`、Promise `catch` 等异常路径必须用 `console.warn` 或 `console.error` 打印可定位信息（`errMsg` / `errNo` / `errCode` 或完整 error；音频还需带上当前 `src`），禁止静默吞掉失败。成功路径不必打日志。

## 导航栏与页面布局

- 抖音小程序顶部原生导航栏由 `src/app.config.ts` 的 `window` 字段或页面级 `index.config.ts` 控制，必须与整体设计风格一致。
- **默认强制**不使用 `navigationStyle: 'custom'`。只有在用户**明确且主动要求**自定义导航栏时，才允许使用；否则一律保留原生导航栏，因为小程序默认并不具备自定义导航栏权限。自定义导航栏还需要单独权限以及状态栏/胶囊高度计算。
  - 若开启自定义导航栏（`navigationStyle: 'custom'`），禁止使用 `safe-area` 相关 css 变量设置安全区域。需要调用 `getCustomButtonBoundingClientRect` 获取相关数据并根据返回值调整布局，避免遮挡返回按钮、胶囊等。
- 未设置 `navigationStyle: 'custom'` 时，正文已经从系统标题栏下方开始排，不要在首块容器上再写 `pt-8` / `pt-10` / `pt-12` 等超大上内边距；优先用 `pt-4` 到 `pt-6` 或只控制 `pb-*`。
- 只有自定义导航栏时，才动态计算状态栏与胶囊高度；不要把原生导航 + 大 `pt-*` 混用。

页面级配置示例：

```ts
export default definePageConfig({
  navigationBarBackgroundColor: '#0d1117',
  navigationBarTitleText: '详情',
  navigationBarTextStyle: 'white',
});
```

## 页面跳转与 TabBar

本节只适用于普通小程序 / H5 主应用，不适用于自定义 Feed 卡。自定义 Feed 卡没有页面跳转和 TabBar，不要把本节规则带入自定义 Feed 卡子应用。

- 新增页面后必须同步更新 `src/app.config.ts` 的 `pages` 列表。
- `navigateTo` / `redirectTo` / `reLaunch` / `switchTab` 的 `url` 必须是已注册的小程序路由，禁止写 `src/...` 源码路径。
- 全局搜索跳转调用，逐一核对 `url` / `pagePath` 与 `pages` / TabBar 声明一致。
- 配置 TabBar 时，页面根容器禁止 `min-h-screen` / `h-screen`，改用 `h-full flex flex-col` 适配 `taro-tabbar__panel` 已计算好的可用高度；内容区使用 `flex-1 overflow-auto`。
- 修改 `src/app.config.ts` 后必须重启编译或重新执行 `pnpm dev`，Taro 编译器启动时读取页面入口列表。

### TabBar 图标生成

小程序的 TabBar 不支持 base64 或 SVG 图片，必须使用本地 PNG 文件。选择图标前，先搜索 `icons/dist/lucide-taro.d.ts` 确认图标名可用。

```bash
# 生成带选中状态的图标
node ./icons/dist/generate-tabbar-png.mjs House Settings User -o ./src/assets/tabbar -c "#999999" -a "#1890ff"

# 指定输出目录、尺寸和描边宽度
node ./icons/dist/generate-tabbar-png.mjs House Settings User -o ./src/assets/tabbar -c "#999999" -a "#1890ff" -s 81 -w 2

# 单个图标时可以指定输出文件名前缀，会额外生成 home-active.png
node ./icons/dist/generate-tabbar-png.mjs House -o ./src/assets/tabbar --output home -c "#999999" -a "#1890ff"
```

CLI 参数：

- `--out, --out-dir, -o`（必填）：输出目录。
- `--output`（仅单图生效）：输出文件名前缀，默认与图标名相同。
- `--color, -c`（默认 `#999999`）：普通态图标颜色。
- `--active-color, -a`：选中态图标颜色；传入后会额外生成 `*-active.png`。
- `--size, -s`（默认 `81`）：图标尺寸。
- `--stroke-width, -w`（默认 `2`）：描边宽度。

在 `src/app.config.ts` 中使用生成的图标时，`iconPath` 和 `selectedIconPath` 必须以 `./` 开头，否则小程序端无法渲染。

```ts
export default defineAppConfig({
  tabBar: {
    color: '#999999',
    selectedColor: '#1890ff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
        iconPath: './assets/tabbar/house.png',
        selectedIconPath: './assets/tabbar/house-active.png',
      },
      {
        pagePath: 'pages/settings/index',
        text: '设置',
        iconPath: './assets/tabbar/settings.png',
        selectedIconPath: './assets/tabbar/settings-active.png',
      },
      {
        pagePath: 'pages/user/index',
        text: '用户',
        iconPath: './assets/tabbar/user.png',
        selectedIconPath: './assets/tabbar/user-active.png',
      },
    ],
  },
});
```

## Microapp 跨端兼容细则

- 固定比例图片不要把尺寸和圆角直接放在裸 `Image` 上。外层 `View` 固定宽高、圆角和 `overflow-hidden`，内部 `Image` 用 `w-full h-full block` + `mode="aspectFill"`。
- H5 预览仍拉伸时，可为当前页面增加局部 SCSS，只针对该图片类及内部 `img` 补 `width/height: 100%`、`object-fit: cover`。
- 原生 `Input` / `Textarea` 必须用 `View` 包裹，背景、边框、圆角、padding 放外层；组件库 `Input` 例外，按组件库规则通过自身 `className` 覆写。
- `Textarea` 自适应填满容器时，不要外包 `ScrollView`；使用固定高度或 `flex-1 relative` 外层，`Textarea` 绝对定位填满。
- 横向滚动 `ScrollView`（`scrollX`）：必须显式设置高度；内部承接横向子项的 `View` 用 `flex flex-row w-max` + 子项 `shrink-0`，不要用 `inline-flex`（真机会压缩/换行）。
- Taro 原生 Input + Button 横向布局时，flex 放外层 `View`，Input 用 `width: 100%`，按钮外层控制 `flexShrink`。
- Fixed + Flex 在 H5 上不稳定时，inline style 显式写 `position: fixed`、`display: flex`、`bottom` 等，并提前写 `tailwind/no-inline-style` disable。
- 配置 TabBar 时，底部 fixed 元素要避开 TabBar，列表或内容区要留足底部内边距。
- H5 不可用的 Camera、Map、Video、RecorderManager 等原生组件，必须用 `Taro.getEnv()` 检测平台并提供 H5 降级。
- `Network.request` 中的 `timeout` 参数最大值为 `60000`。
- 文件上传统一走 `Network.uploadFile`。H5 上传图片如遇平台 service worker 拦截 blob，可按项目已有工具用原始 File 构建 FormData 上传。
- 文件下载统一走 `Network.downloadFile`。
- 页面默认只应纵向滚动。任何会撑出视口宽度的内容（绝对定位越界、`translate` / `scale`、大范围模糊、负 margin、过宽子项等）都必须在就近容器用 `overflow-hidden`（或独立裁剪层）裁掉，避免扩大整页可滚动区域导致非预期横滑；需要横向浏览时，用固定高度的 `scrollX` / 局部横向容器承接，不要靠整页横滑。
- 如果需要使用抖音云的tos服务上传和下载文件，同样需要使用 `Network.uploadFile` 和 `Network.downloadFile`。代码示例如下：

```tsx
import { Network } from "@/network";

export default function Index() {
  const onUploadFile = useCallback(async () => {
    // 上传文件到tos，Network.uploadFile中针对tos进行了特殊处理，所以不需要填入url以及name，但是需要填入filePath和fileName
    const res = await Network.uploadFile({
      filePath: "", // 本地文件路径
      fileName: "dir/bg.png", // 上传到tos的位置路径
    });
    console.log(res.errMsg);
  }, []);

  const onDownloadFile = useCallback(async () => {
    // 从tos下载文件到Network.downloadFile中针对tos进行了特殊处理，所以不需要填入url，但是需要填入filePath
    const res = await Network.downloadFile({
      filePath: "dir/bg.png", // tos中的文件路径
    });
    console.log(res.tempFilePath);
  }, []);

  return <View />;
}

```

- 发起SSE请求，需要使用 `Network.streamSse`。不需要填写 `timeout` 参数。
- 后端文件读取需要同时兼容小程序 `file.path` 和 H5 `file.buffer`。
- `Taro.getWindowInfo` 存在兼容性问题时，优先使用 `Taro.getSystemInfoSync`。
- `Taro` 中缺失的小程序 API，统一通过 `ttRuntime?.xxx` 调用（需做可选链兜底，H5 上不可用时降级处理）。常见映射见下表，详细参数 / 错误码 / 代码示例见 [ttRuntime API 详解](#ttruntime-api-详解)：

| Taro 缺失 API | 替代方案 | 适用场景 |
| --- | --- | --- |
| `canIUseVideoFormat` | `ttRuntime?.canIUseVideoFormat` | 判断是否支持指定编码格式的视频资源（仅 `.mp4` / `.m3u8`） |
| `prerenderVideo` | `ttRuntime?.prerenderVideo` | 视频预渲染，缩短首帧耗时（基础库 3.16.0+） |
| `navigateToVideoView` | `ttRuntime?.navigateToVideoView` | 跳转到被分享视频的播放页面（基础库 1.48.1+，已逐步废弃，优先用 `button(open-type)`） |
| `createSceneActivityContext` | `ttRuntime?.createSceneActivityContext` | 同步获取侧边栏复访营销活动 `SceneActivityContext` 实例（基础库 3.27.0+） |
| `getSidebarActivity` | `ttRuntime?.getSidebarActivity` | 获取生效中侧边栏活动 id 列表（基础库 3.6.0+，仅抖音宿主） |
| `navigateToScene` | `ttRuntime?.navigateToScene` | 跳转到指定小程序入口场景，目前仅 `'sidebar'`（基础库 3.6.0+，仅抖音宿主） |
| `startFacialRecognitionVerify` | `ttRuntime?.startFacialRecognitionVerify` | 实名认证活体检测（基础库 2.52.0+，仅抖音/抖音极速版 22.4+） |
| `showDouyinOpenAuth` | `ttRuntime?.showDouyinOpenAuth` | 调起抖音开放能力授权弹窗，获取 `ticket` 换取 `access_token`） |
| `getCustomButtonBoundingClientRect` | `ttRuntime?.getCustomButtonBoundingClientRect` | 同步获取自定义导航栏内不可改变元素（左上角 logo/返回、右上角胶囊）的位置信息 |

> **统一约定**（不再在各小节重复）：调用前一律 `ttRuntime?.xxx?.(...)` 双重可选链兜底；H5 / 非抖音宿主上没有这些能力，需要在入口处隐藏或降级到 H5 兜底链路。

### ttRuntime API 详解

`ttRuntime` 调用之前需要声明，示例如下：

```tsx
const ttRuntime: DouyinMiniProgramRuntime | undefined =
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  typeof tt !== "undefined" ? tt : undefined;
```

#### `canIUseVideoFormat`

- **作用**：判断当前宿主是否支持指定编码格式的视频资源；目前仅支持 `.mp4` 与 `.m3u8` 封装格式的视频判断。
- **入参**：`format`（string，编码格式标识，按官方文档枚举传入，常见用法是判断 H.265 是否支持）。
- **回调**：`success({ result: boolean })` / `fail({ errMsg })`。

```ts
ttRuntime?.canIUseVideoFormat?.({
  format: 'H.265',
  success: ({ result }) => setSupportH265(result),
  fail: ({ errMsg }) => console.warn(errMsg),
});
```

#### `prerenderVideo`

- **作用**：在 `<video>` 组件创建前预渲染视频，缩短首帧耗时（基础库 `3.16.0+`，异步方法）。
- **入参**：`src`（必填）；`size`（可选，单位 byte，默认 `400 * 1024`，取值范围 `(0, 10M]`）。
- **复用规则**：全局仅保存**一个**预渲染视频；只有**创建** `video` 组件时可以复用预渲染结果，更新 `src` 等属性**无法**复用，建议「预渲染 → 创建播放 → 再预渲染下一个」流水线。
- **回调**：`success({ errMsg })` / `fail({ errMsg })`。

```ts
ttRuntime?.prerenderVideo?.({
  src: nextVideoSrc,
  size: 1024 * 1024,
  success: () => setReadySrc(nextVideoSrc),
  fail: ({ errMsg }) => console.warn(errMsg),
});
```

#### `navigateToVideoView`

- **作用**：跳转到被分享视频的抖音播放页面（基础库 `1.48.1+`）。
- **入参**：`videoId` 与 `encryptedId` 二选一；同时传入时按 `encryptedId` 处理。
- **回调**：`success({ errMsg })` / `fail({ errMsg, errCode })`。
- **替代关系**：官方已标注**逐步废弃**，优先使用 `button(open-type="navigateToVideoView")`；仅在按钮形态不适用时才调用此 API。

```ts
ttRuntime?.navigateToVideoView?.({
  videoId,
  success: () => console.log('jump ok'),
  fail: ({ errMsg, errCode }) => console.warn(errMsg, errCode),
});
```

#### `createSceneActivityContext`

- **作用**：同步获取**侧边栏复访营销活动** `SceneActivityContext` 实例（基础库 `3.27.0+`），实例方法 `query` / `checkScene` / `bind` / `jump` / `receive` / `on`。
- **接入前置**：在控制台/OpenAPI 创建复访营销活动，引流方式选「小程序内组件调用」、弹窗样式选「自定义样式」，否则 `bind` 会返回 `21001` / `21011`。
- **调用顺序**：先 `checkScene` → 非侧边栏场景调 `bind`（成功后可 `jump` 跳转首页侧边栏；未先 `bind` 直接 `jump` 会得到 `21041`）；侧边栏场景调 `receive`（错误场景 `21021`）。
- **事件监听**：用 `on(cb)` 监听 `bind` / `receive` / `autoReceive`(≥3.32.0) / `toUse`(≥3.32.0) 四类事件，回调结构 `{ eventType, data: { welfareId } }`；建议在 `App.onLaunch` 中用 `Taro.canIUse?.('createSceneActivityContext')` 包一层。
- **`bind` 返回字段**：`mainTitle` / `subTitle` / `imageUrl` / `leftButtonText` / `rightButtonText` / `extra`。
- **调试**：不支持开发者工具，需真机线上调试。

```ts
// App.onLaunch
const ctx = ttRuntime?.createSceneActivityContext?.();
ctx?.on(({ eventType, data }) => console.log(eventType, data.welfareId));

// 非侧边栏页面：先 checkScene，再 bind → jump
if (ctx?.checkScene({ scene: 'bind' })) {
  ctx.bind({
    activityId: '', // 留空则使用最近创建的活动
    success: (res) => setWelfare(res),
    fail: ({ errMsg, errNo }) => console.warn(errMsg, errNo),
  });
}
ctx?.jump({ fail: ({ errMsg, errNo }) => console.warn(errMsg, errNo) });

// 侧边栏页面：先 checkScene，再 receive
if (ctx?.checkScene({ scene: 'receive' })) {
  ctx.receive({
    success: ({ welfareId }) => grantWelfare(welfareId),
    fail: ({ errMsg, errNo }) => console.warn(errMsg, errNo),
  });
}
```

#### `getSidebarActivity`

- **作用**：获取生效中**侧边栏活动 id 列表**（基础库 `3.6.0+`，仅抖音宿主），常与 `navigateToScene` 联动跳转侧边栏。
- **回调**：`success({ activityList: string[], errMsg })` / `fail({ errMsg, errorCode, errorType })`。
- **使用约束**：`activityList` 可能为空数组，调用 `navigateToScene` 前需判空；`172991`（server error）属框架内部问题，需重试或提工单；本接口仅**查询**生效活动 id，**不要**与 `createSceneActivityContext` 的复访绑定/领取流程混用。

```ts
ttRuntime?.getSidebarActivity?.({
  success: ({ activityList }) => {
    if (!activityList?.length) return;
    ttRuntime?.navigateToScene?.({
      scene: 'sidebar',
      activity: activityList[0],
      fail: ({ errMsg }) => console.warn(errMsg),
    });
  },
  fail: ({ errMsg, errorCode }) => console.warn(errMsg, errorCode),
});
```

#### `navigateToScene`

- **作用**：跳转到指定小程序入口场景（基础库 `3.6.0+`，仅抖音宿主），目前 `scene` 仅支持 `'sidebar'`。
- **入参**：`scene`（必填，目前只能传 `'sidebar'`，否则 `173099`）；`activity`（必填，但允许传空串——传空串或无效 id 会展示兜底样式）。
- **回调**：`success({ code, errMsg })`，`code` 取值 `0` 成功跳转 / `1` 用户取消；`fail({ errMsg, errorCode, errorType })`。
- **典型错误码**：`173086 invoke too frequently`（需做节流）、`173091 internal error`（框架内部错误）、`173099` 参数错误。

```ts
ttRuntime?.navigateToScene?.({
  scene: 'sidebar',
  activity: activityId,
  success: ({ code }) => {
    if (code === 0) trackJumpOk();
    if (code === 1) trackUserCancel();
  },
  fail: ({ errMsg, errorCode }) => console.warn(errMsg, errorCode),
});
```

#### `startFacialRecognitionVerify`

- **作用**：抖音小程序**实名认证活体检测**（基础库 `2.52.0+`，仅抖音 / 抖音极速版 `22.4+`），是三步流程的第二步：服务端 `get_ticket` → 端上调起活体 → 服务端 `get_res` 拉结果。
- **接入前置**：
  1. 火山引擎注册账号并开通「身份认证（有源认证）」服务，由 AI 中台同学分配 `scene`（形如 `microapp_xxx`）。
  2. 在 [开发者平台](https://developer.open-douyin.com/console) 生成公私钥并启用敏感数据加解密。
- **入参**：
  - `ticket`：由服务端 `https://ma.zijieapi.com/api/apps/facial_recognition/v3/get_ticket` 生成，请求体包含 `app_id` / `open_id` / `access_token` / `scene` / `aid` / `identity_code` / `identity_name` / `encryption_info`；身份证号与姓名不匹配会签 ticket 失败；`ticket` 有效期 30 天。
  - `scene`：必须与服务端签 ticket 时一致。
  - `certAppId`：抖音 = `1128`、抖音极速版 = `2329`（抖音火山版 `8663` 已下线）。
- **回调**：`success({ verifyResult, errMsg })`，`verifyResult` 即中台 `auth_ticket`，需回传服务端再调 `/v3/get_res` 拿 `flow_data`（`user_video` / `user_image` 链接 5 min 失效，最多重拉 3 次；`score` 取值 `0~100`，结合 `threshold1/2/3` 做误识率判断）；`fail({ errMsg, errNo })`。
- **典型错误码**：`10200` 用户拒绝认证、`10208` 拒绝相机权限、`10104` 单用户每日 15 次限流、`21101` 中台扣费失败、`21106` 二要素不匹配、`21107` 认证失败、`21108` 中途取消、`21111` 超时过期、`21112` 未成年人、`21113` 人脸未通过、`10301` 宿主不支持。
- **计费**：仅 `get_ticket` 成功 **且** 端上调用 `startFacialRecognitionVerify` 触发数据源比对后才会计费，按自然月结算。

```ts
// 1) 服务端先调 get_ticket 拿 ticket（此处省略）
ttRuntime?.startFacialRecognitionVerify?.({
  ticket,
  scene: 'microapp_xxx',
  certAppId: '1128',
  success: ({ verifyResult }) => {
    // 2) 把 verifyResult / ticket 回传服务端，由服务端调用 /v3/get_res 拉 flow_data
    reportAuthResult(verifyResult);
  },
  fail: ({ errMsg, errNo }) => {
    if (errNo === 10200 || errNo === 10208) return; // 用户拒绝 / 拒授权，按取消处理
    if (errNo === 10104) toast('今日认证次数已用完'); // 15 次/日
    console.warn(errMsg, errNo);
  },
});
```

#### `showDouyinOpenAuth`

- **作用**：调起**抖音开放能力授权弹窗**（基础库 `1.93.0+`，仅抖音宿主、异步方法），返回 `ticket`，由服务端换取长期 `access_token`。
- **接入前置**：小程序拥有者需先在抖音开放平台「应用详情 → 能力 → 用户数据能力 → 抖音账号数据」**申请并审批通过** 对应权限。仅可在抖音 App 内调起。
- **入参**：`scopeList` 与 `scopes` 二选一，推荐使用 `scopeList`；同时传入时 `scopeList` 优先生效。
  - `scopes` 为历史兼容参数，类型为 `Record<string, 2>`，key 是抖音开放平台已开通的 scope，value 仅支持 `2`（非必选，默认不选中），`0/1` 当前不支持。
  - 单次授权最多传入 `3` 个 scope，且仅支持同一场景内的能力组合；传入未开通或不符合平台规则的 scope 会直接失败。
  - 增量授权默认支持，无需传入 `incremental_authorization`。
- **回调成功**：`{ ticket, grantPermissions, errMsg: 'showDouyinOpenAuth:ok' }`；`ticket` 用于服务端按开放平台授权流程换取 `access_token`，`grantPermissions` 为用户实际授权的 scope 列表。
- **回调失败**：`{ errMsg: 'showDouyinOpenAuth:fail ...' }`，常见 `errNo`：
  - `10201` 用户拒绝隐私协议授权；`10202` 隐私协议中未定义相关隐私信息类型；
  - `10301` 当前宿主不支持该能力；`20000` `scopeList` 为空；
  - `21100` 登录失败、`21101` 获取权限票据失败、`21102` 获取权限信息失败、`21103` 获取权限授权码失败；
  - `21104` 没有可用的授权权限、`21105` 用户取消授权、`21106` 单次授权 scope 超过 `3` 个、`21107` 传入的 scope 不符合平台规则。
- **使用约束**：`ticket` 不要在端上换 `access_token`，必须由服务端持 `APP Secret` 完成换取；该接口仅支持在抖音 App 内调用。

```ts
ttRuntime?.showDouyinOpenAuth?.({
  scopeList: ['ma.item.data'],
  success: ({ ticket, grantPermissions }) => {
    // 把 ticket 回传服务端，由服务端调用开放平台接口换 access_token
    reportDouyinOpenAuth({ ticket, grantPermissions });
  },
  fail: ({ errMsg, errNo }) => {
    if (errNo === 21105) return; // 用户取消授权，按取消处理
    console.warn(errMsg, errNo);
  },
});
```

#### `getCustomButtonBoundingClientRect`

- **作用**：**同步**获取自定义导航栏下不可改变元素（左上角 logo / 返回按钮、右上角反馈 + 更多 + 关闭组成的胶囊）的位置信息，坐标以屏幕左上角为原点。常用于自定义导航栏布局时避让原生胶囊、对齐左上角返回区域。
- **入参**：`options` 可选；`measurementUnit`（string，默认 `px`，可选 `rpx`）设置返回值单位。
- **返回值**（同步返回 object）：
  - `leftIcon`（object | `undefined`）：左上角 logo / 返回按钮的位置信息；元素不存在或获取时机太早时为 `undefined`。字段：
    - `width`（number）：宽度。
    - `height`（number）：高度。
    - `top`（number）：上边界坐标。
    - `right`（number）：右边界坐标。
    - `bottom`（number）：下边界坐标。
    - `left`（number）：左边界坐标。
  - `capsule`（object | `undefined`）：右上角反馈 + more + close 组成的胶囊位置信息；元素不存在或获取时机太早时为 `undefined`。字段与 `leftIcon` 相同（`width`、`height`、`top`、`right`、`bottom`、`left`，含义同上）。
  - `customNavigation`（object）：自定义导航栏**可绘制区域**信息。字段：
    - `width`（number）：可绘制区域的宽度。
    - `height`（number）：可绘制区域的高度。
    - `marginLeft`（number）：可绘制区域距离可使用窗口的左边距。
    - `marginRight`（number）：可绘制区域距离可使用窗口的右边距。
    - `marginTop`（number）：可绘制区域距离可使用窗口的上边距。
    - `centerLineToTop`（number）：中线到顶部的距离。
- **使用约束**：
  - **仅在自定义导航栏（`navigationStyle: 'custom'`）下调用才返回真实数据**；默认导航栏下调用会返回失败。
  - 建议在 `Page.onReady` 或更后的时机（Taro 中即 `useReady` / `useDidShow`）调用，过早调用可能拿到不准确的宽高/位置；元素未真实显示时对应字段（如无左上角组件则 `leftIcon`）不返回。
  - 分屏场景返回还原为 100% 全屏时的布局信息。
  - 属同步方法，无 `success` / `fail` 回调。

```ts
// 需先在页面 config 设置 navigationStyle: 'custom'
const rect = ttRuntime?.getCustomButtonBoundingClientRect?.({ measurementUnit: 'px' });
if (rect?.capsule) {
  // 让自定义导航栏标题/按钮避让右上角原生胶囊
  const { left, top, height } = rect.capsule;
  setNavLayout({ capsuleLeft: left, capsuleTop: top, capsuleHeight: height });
}
```

## Feed 卡专属约束

本节只适用于**数据型 Feed 卡**（普通 microapp 主应用 + `feed/feed-card.json` 驱动的用户异形卡 / feed 落地页）。

**自定义 Feed 卡硬约束**：一旦判定为自定义 Feed 卡，**必须立即转出** `${SKILL_DIR}/references/opencard/opencard.md`，在 `opencard/` 子应用中实现；**禁止**在本节、`microapp` 主应用 `src/` 或 `microapp.md` Feed 流程中写卡片 UI / CardDataModel。

### 触发信号

用户提到以下任一内容时，先判断是否已明确 Feed 卡类型：

- Feed 卡
- dy_card
- 用户异形卡
- feed 落地页
- `feed/feed-card.json`
- `/api/dy_card/data`

### Feed 卡类型选择

- 用户只说要创建 Feed 卡、生成 Feed 卡或用户异形卡，但没有说明类型时，**必须先让用户选择 Feed 卡类型**，不要默认创建自定义 Feed 卡。
- 用户选择或明确说明「**自定义 Feed 卡**」时，**必须立即**进入 `${SKILL_DIR}/references/opencard/opencard.md`（含 `opencard/` 初始化/补装），**不得**继续按本节实现卡片。
- 用户选择**普通/数据型 Feed 卡**，或需求明确围绕 `feed/feed-card.json`、`DataSchema`、`/api/dy_card/data`、主应用 feed 落地页时，继续按本节处理。

### Feed schema（数据型）

- 数据型 Feed 卡以 **`feed/feed-card.json`（项目根目录，与 `package.json` 同级）** 的 **DataSchema** 为 SSOT；**不读** `${SKILL_DIR}/references/common/card-data-model.md`，**不使用** `opencard/card-data/types.ts` 的 `CardData` 包装结构。
- **禁止**在 `server/src/feed/` 或其他路径维护副本；Feed 卡 Skill 产出、verify 与 schema 校验均只认根目录 `feed/feed-card.json`。
- 读取项目中的 `feed/feed-card.json`，将其 `DataSchema` 字段映射到业务类型（如 `HoroscopeCardContent`、项目内 TS interface）；禁止脱离 DataSchema 自行设计返回结构。
- 有业务 reference 时，以对应业务 reference 的 controller/service 与响应形态为准；在业务 module 中实现 `ALL /api/dy_card/data`（默认模板**不含** `CardDataModule`，仅 `--with opencard` 或 `install-opencard.sh` 会注入占位 module）。
- 需要千人千面时，在业务 module 的 `dy_card/data` Service 中按用户态组装符合 DataSchema 的 payload。

### 服务端接口

- 只要需求包含数据型 Feed 卡数据，必须实现并注册正式接口 `ALL /api/dy_card/data`（放在业务 module 中，如 `HoroscopeModule`；**不要**沿用模板占位 `server/src/card-data/`）。
- 自定义 Feed 卡同样必须实现该接口，规则见 opencard reference + `card-data-model.md`。
- 模板中的 `ALL /api/examples/dy_card/data` 只是示例，不能替代正式接口。
- 正式接口必须放在独立业务 module 中，不要继续堆在 `server/src/app.controller.ts`。
- Feed 卡数据属于真实数据，除非用户明确要求本地 demo；服务端模块、数据库、OpenAPI 和接口验收必须同时遵循 `${SKILL_DIR}/references/common/fullstack.md`。
- 返回体固定为 `{ success: boolean; data: string }`；`data` 字符串内 JSON 须符合 `feed/feed-card.json` DataSchema / 业务类型定义。
- 提交/投票/保存等写操作走独立 mutation API，禁止在 mutation 响应中返回 UI 字段。
- 如需读取用户身份，优先从 Header 中提取 `x-tt-openid`。
- 如需调用抖音 OpenAPI，按业务需要读取委托令牌 `x-dy-delegatetoken`。
- 如需调用抖音 AI 平台 Agent / workflow 的 `chat_outer` 非流式接口，优先复用 `server/src/lib/douyin_ai_agent.ts`；`apiKey`、`agent_id`、`tenant_id`、`user_id` 由业务层显式传入，其中 `user_id` 优先按运行时实际用户上下文透传，`openid/openId/open_id` 按用户上下文透传。

示例骨架：

```ts
@All('dy_card/data')
@HttpCode(200)
async getDyCardData(
  @Headers('x-tt-openid') openId?: string,
  @Headers('x-dy-delegatetoken') delegateToken?: string,
): Promise<{ success: boolean; data: string }> {
  // data = JSON.stringify(payload)；须符合 feed/feed-card.json DataSchema
}
```


## 星座 / 运势 / 匹配分析专属约束

命中星座、运势、占卜、匹配分析、星座 Feed 或星座落地页时，必须读取 `${SKILL_DIR}/references/microapp/horoscope-template.md`。

推荐读取顺序：

1. `${SKILL_DIR}/references/microapp/horoscope-template.md`
2. `${SKILL_DIR}/references/horoscope/frontend/pages/`
3. `${SKILL_DIR}/references/horoscope/server/`

关键规则：

- 前端只参考 `references/horoscope/frontend/pages/` 的页面编排，不要整份搬运。
- UI、类型、Hook 优先使用模板内置 `src/components/horoscope-ui/`、`src/hooks/use-horoscope-landing-requests` 与相关 `src/utils/`。
- 小程序端不渲染 `VideoList`。
- 有后端时，首屏先 `layoutMode: 'resolving'`，用 `fetchUserConstellationLockedSign()` 获取用户星座；拿到后立即 `await fetchHoroscope(userSign, dateStr)`。
- 无用户星座时才展示星座 Tab。
- `selectedSign` 必须写 `useState<HoroscopeSign>(DEFAULT_SELECTED_SIGN)`。
- 服务端必须先复制 `${SKILL_DIR}/references/horoscope/server/src/horoscope/` 与 `${SKILL_DIR}/references/horoscope/server/sql/` 到业务仓对应路径，再注册 `HoroscopeModule`；DB/LLM/抖音 AI 平台能力适配项目内置 `server/src/lib/{db,llm,douyin_ai_agent}.ts`，OpenAPI 统一从 `@open-dy/ai_coding_sdk/openapi` 导入并按 `${SKILL_DIR}/references/common/openapi.md` 执行。
- 禁止只照接口清单重新设计 controller/service/repository；默认复用 reference server 的业务逻辑与响应形态。
- 星座服务端涉及数据库、OpenAPI 或 LLM 时，同时遵循 `${SKILL_DIR}/references/common/fullstack.md` 的环境预检、迁库初始化、延迟变量检查和接口验收规则。
- 星座 Feed 场景同时遵循本文件的 Feed 卡专属约束。

## Microapp 校验

复杂需求：`pnpm verify`（流程与前置验收见 `fullstack.md`）；简单需求见编排 prompt。

1. 如有服务端接口：路径、方法、入参、响应字段、错误形态逐项一致；涉及 DB/LLM/OpenAPI 时按 `fullstack.md` 专项检查。

2. 如有 Feed 卡：

- **数据型 Feed 卡**：确认 `feed/feed-card.json` DataSchema 与 `ALL /api/dy_card/data`；未误走 opencard。
- **自定义 Feed 卡**：确认 `opencard/` 初始化/补装、卡片 UI 在 `opencard/src/`、CardDataModel 与 `resolveCardData()`（涉及服务端时）。
- 确认 Feed 素材 URL 完整（含 `x-expires`/`x-signature` query），未 download 到本地。

## Microapp 基础信息

### 初始化类目信息

首次生成小程序时，需要初始化类目信息，根据用户需求选择不同的类目。具体步骤如下：

1. 调用工具 `microapp_category_get_list` 获取所有类目信息。
2. 根据用户需求，选择不同的类目。
3. 调用工具 `microapp_category_save` 设置类目信息。

注意：
- 最多选取 `5` 个类目，最少 `1` 个。
- 传入工具 `microapp_category_save` 的参数 `CategoryReqList` 数据类型为：
  
  ```ts
  type CategoryReqList = Array<{
    CategoryCertIds: string;
    CategoryCerts: string[];
    CategoryIds: string[];
  }>
  ```

  其中，`CategoryCertIds` 固定传空字符串，`CategoryCerts` 固定传空数组，`CategoryIds` 是类目的 ID，需要传入一二三级类目ID，通过逗号分隔。`microapp_category_get_list` 返回的结果中，level 为 `1`、`2`、`3` 分别对应一级类目、二级类目、三级类目；id 即为类目 ID。

- 与用户需求最相关的类目为主类目，传入工具 `microapp_category_save` 时，需要放在参数 `MainCategory` 中。`Fpid`为一级类目 ID。`Spid`为二级类目 ID。
- 当用户首次生成代码时，才需要初始化类目信息。你可以调用工具 `microapp_category_get` 获取当前小程序的类目信息，如果返回的结果为空，说明当前小程序没有类目信息，需要初始化；如果返回的结果不为空，说明当前小程序有类目信息，不需要初始化。
小程序的类目信息。
